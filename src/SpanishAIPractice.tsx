import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Mic, MicOff, RotateCcw, Volume2 } from 'lucide-react'
import type { SpanishLesson } from './spanish-data'
import { rankStudyModels, type OpenRouterSession } from './openrouter.ts'

type Line = { role: 'partner' | 'learner'; text: string }
type Recognition = {
  lang: string
  interimResults: boolean
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}
type RecognitionWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }

export function SpanishAIPractice({ lesson, session, completed, onComplete, onOpenSettings }: { lesson: SpanishLesson; session: OpenRouterSession; completed: boolean; onComplete: () => boolean; onOpenSettings: () => void }) {
  const [lines, setLines] = useState<Line[]>([])
  const [input, setInput] = useState('')
  const [modelId, setModelId] = useState('')
  const [pending, setPending] = useState(false)
  const [listening, setListening] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [error, setError] = useState('')
  const recognition = useRef<Recognition | null>(null)
  const SpeechRecognition = typeof window === 'undefined' ? undefined : (window as RecognitionWindow).SpeechRecognition || (window as RecognitionWindow).webkitSpeechRecognition
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
  const suggestions = rankStudyModels(session.models, 'Spanish').slice(0, 5)
  const selected = suggestions.find(item => item.model.id === modelId) || suggestions[0]

  useEffect(() => () => {
    recognition.current?.stop()
    if (canSpeak) window.speechSynthesis.cancel()
  }, [canSpeak])

  function speak(text: string) {
    if (!canSpeak) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'es-ES'
    utterance.rate = 0.86
    const voice = window.speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith('es'))
    if (voice) utterance.voice = voice
    window.speechSynthesis.speak(utterance)
  }

  async function continueConversation(learnerText = '') {
    if (!session.connected || !selected || pending) return
    const previous = lines.slice(-10).map(line => `${line.role === 'partner' ? 'Partner' : 'Learner'}: ${line.text}`).join('\n')
    const phrases = lesson.phrases.map(phrase => phrase.spanish).join('; ')
    const question = learnerText
      ? `Lesson goal: ${lesson.goal}\nUseful phrases: ${phrases}\nConversation so far:\n${previous}\nLearner: ${learnerText}\nRespond naturally to the learner and ask a new question. Use the lesson goal but vary the conversation.`
      : `Start a new, unscripted beginner Spanish conversation for this lesson. Goal: ${lesson.goal} Useful phrases: ${phrases} Greet the learner and ask an easy first question. Vary the wording from the fixed lesson.`
    setPending(true); setError('')
    try {
      const result = await session.ask({ modelId: selected.model.id, subject: 'Spanish', topic: lesson.title, question, excerpt: '', purpose: 'spanish' })
      setLines(current => [...current, ...(learnerText ? [{ role: 'learner' as const, text: learnerText }] : []), { role: 'partner', text: result.text }])
      setInput('')
      if (autoSpeak) speak(result.text)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The conversation could not continue. Try again.') }
    finally { setPending(false) }
  }

  function listen() {
    if (!SpeechRecognition) { setError('Microphone transcription is unavailable here. Type your answer instead.'); return }
    recognition.current?.stop()
    const current = new SpeechRecognition()
    recognition.current = current
    current.lang = 'es-ES'
    current.interimResults = false
    current.onresult = event => setInput(event.results[0]?.[0]?.transcript || '')
    current.onerror = event => setError(event.error === 'not-allowed' ? 'Microphone access was denied. Type your answer instead.' : 'Speech recognition could not hear you. Try again or type your answer.')
    current.onend = () => { if (recognition.current === current) { recognition.current = null; setListening(false) } }
    try { current.start(); setListening(true); setError('') }
    catch { setListening(false); setError('Could not start the microphone. Type your answer instead.') }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (input.trim() && lines.length) void continueConversation(input.trim())
  }

  return <section className="panel spanish-dialogue spanish-ai-practice">
    <header className="panel-header"><div><h2>Open conversation with AI</h2><p>{lesson.goal} The partner can respond to what you actually say.</p></div></header>
    {!session.connected ? <div className="spanish-ai-connect"><p>{session.restoring ? 'Checking for your saved OpenRouter key…' : 'Connect OpenRouter to start a live conversation.'}</p>{session.saved && !session.restoring && <button className="button secondary" disabled={session.busy} onClick={() => void session.refresh()}>Try saved key</button>}<button className="button secondary" onClick={onOpenSettings}>Open Settings</button></div> : <>
      <label>Free Spanish model<select value={selected?.model.id || ''} onChange={event => { setModelId(event.target.value); setLines([]) }} disabled={!suggestions.length}>{suggestions.map(item => <option key={item.model.id} value={item.model.id}>{item.model.name}</option>)}</select></label>
      {!selected && <p className="detail-line">No suitable free text model is available for Spanish right now. Refresh models in Settings.</p>}
      <div className="spanish-ai-lines" aria-live="polite">{lines.length ? lines.map((line, index) => <div key={index} className={'spanish-bubble ' + (line.role === 'partner' ? 'tutor' : 'learner')}><small>{line.role === 'partner' ? 'AI practice partner' : 'You'}</small><strong lang="es">{line.text}</strong>{line.role === 'partner' && <button className="text-btn" onClick={() => speak(line.text)} disabled={!canSpeak}><Volume2 size={14}/>Hear reply</button>}</div>) : <p className="detail-line">Start a conversation, then answer in Spanish by typing or speaking. The next reply is generated from your answer.</p>}</div>
      <div className="button-row"><button className="button secondary" disabled={pending || !selected} onClick={() => { setLines([]); void continueConversation() }}><RotateCcw size={14}/>{lines.length ? 'Start a new conversation' : 'Start conversation'}</button><label className="spanish-ai-autospeak"><input type="checkbox" checked={autoSpeak} onChange={event => setAutoSpeak(event.target.checked)}/> Speak replies aloud</label></div>
      {lines.length > 0 && <form className="spanish-answer" onSubmit={submit}><label>Your answer in Spanish</label><div><input value={input} maxLength={500} onChange={event => setInput(event.target.value)} placeholder="Speak or type your answer" autoComplete="off" /><button type="button" className="button secondary" disabled={!SpeechRecognition || pending} onClick={listening ? () => recognition.current?.stop() : listen}>{listening ? <MicOff size={15}/> : <Mic size={15}/>}{listening ? 'Stop' : 'Speak'}</button><button className="button primary" disabled={pending || !input.trim()}>{pending ? 'Replying…' : 'Send'}</button></div></form>}
      {lines.filter(line => line.role === 'learner').length >= 3 && <p className="detail-line">{completed ? 'This lesson is recorded as practised.' : <button className="button secondary" disabled={pending} onClick={() => { if (!onComplete()) setError('Your practice could not be saved. Try again.') }}>Mark this lesson practised</button>}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <p className="detail-line">Your conversation text goes to the selected OpenRouter model. Speech transcription depends on your browser and may use its speech service. AI feedback can make mistakes.</p>
    </>}
  </section>
}
