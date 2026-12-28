import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, Headphones, Mic, MicOff, RotateCcw, Volume2 } from 'lucide-react'
import type { Row } from './data'
import { matchesSpanishAnswer, normalizeSpanish, spanishLessons } from './spanish-data'
import { SpanishAIPractice } from './SpanishAIPractice.tsx'
import type { OpenRouterSession } from './openrouter.ts'

type SpeechResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> }
type SpeechErrorEvent = { error: string }
type Recognition = {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: SpeechResultEvent) => void) | null
  onerror: ((event: SpeechErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}
type RecognitionWindow = Window & {
  SpeechRecognition?: new () => Recognition
  webkitSpeechRecognition?: new () => Recognition
}

const progressId = 'spanish-lessons-v1'

export function SpanishLessons({ progress, onSave, session, onOpenSettings }: { progress?: Row; onSave: (row: Row) => boolean; session: OpenRouterSession; onOpenSettings: () => void }) {
  const [mode, setMode] = useState<'ai' | 'guided'>('ai')
  const [lessonId, setLessonId] = useState(spanishLessons[0].id)
  const [turnIndex, setTurnIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [reply, setReply] = useState('')
  const [heard, setHeard] = useState('')
  const [listening, setListening] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const recognition = useRef<Recognition | null>(null)
  const lesson = spanishLessons.find(item => item.id === lessonId) || spanishLessons[0]
  const completed = (progress?.completed || '').split(',').filter(Boolean)
  const SpeechRecognition = typeof window === 'undefined' ? undefined : (window as RecognitionWindow).SpeechRecognition || (window as RecognitionWindow).webkitSpeechRecognition
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
  const turn = lesson.turns[turnIndex]

  useEffect(() => () => {
    recognition.current?.stop()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  function speak(text: string) {
    if (!canSpeak) { setFeedback('Audio playback is unavailable in this browser.'); return }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'es-ES'
    utterance.rate = 0.86
    const voice = window.speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith('es'))
    if (voice) utterance.voice = voice
    window.speechSynthesis.speak(utterance)
  }

  function chooseLesson(id: string) {
    recognition.current?.stop()
    recognition.current = null
    if (canSpeak) window.speechSynthesis.cancel()
    setLessonId(id)
    setTurnIndex(0)
    setAnswer('')
    setFeedback('')
    setReply('')
    setHeard('')
    setListening(false)
  }

  function completeLesson() {
    if (completed.includes(lesson.id)) return true
    const next = [...completed, lesson.id]
    if (!onSave({ id: progressId, completed: next.join(',') })) {
      setFeedback('Your progress could not be saved. Try again.')
      return false
    }
    return true
  }

  function checkAnswer(value: string) {
    const trimmed = value.trim()
    setHeard(trimmed)
    if (!trimmed) { setFeedback('Say or type a response first.'); return }
    if (matchesSpanishAnswer(trimmed, turn.answers)) {
      setFeedback('That works! Compare your response with the example, then continue.')
      setReply(turn.reply)
      if (autoSpeak) speak(turn.reply)
      if (turnIndex === lesson.turns.length - 1) completeLesson()
    } else {
      setReply('')
      setFeedback(`Try again. ${turn.hint}`)
    }
  }

  function listen(mode: 'repeat' | 'answer', phrase?: string) {
    if (!SpeechRecognition) { setFeedback('Microphone transcription is unavailable here. Type your answer instead.'); return }
    recognition.current?.stop()
    const current = new SpeechRecognition()
    recognition.current = current
    current.lang = 'es-ES'
    current.interimResults = false
    current.maxAlternatives = 1
    current.onresult = event => {
      const transcript = event.results[0]?.[0]?.transcript || ''
      if (mode === 'repeat') {
        setHeard(transcript)
        setFeedback(normalizeSpanish(transcript) === normalizeSpanish(phrase || '')
          ? 'The transcript matches. Listen again and compare how you sound.'
          : `I heard “${transcript}”. Try the phrase again. Transcription cannot grade pronunciation.`)
      } else {
        setAnswer(transcript)
        checkAnswer(transcript)
      }
    }
    current.onerror = event => {
      setFeedback(event.error === 'not-allowed' ? 'Microphone access was denied. Allow it in the browser, or type your answer.' : 'Speech recognition could not hear you. Try again or type your answer.')
    }
    current.onend = () => { if (recognition.current === current) { recognition.current = null; setListening(false) } }
    try { current.start(); setListening(true); setFeedback('Listening… speak in Spanish.') }
    catch { setListening(false); setFeedback('Could not start the microphone. Type your answer instead.') }
  }

  function stopListening() {
    recognition.current?.stop()
    recognition.current = null
    setListening(false)
    setFeedback('Listening stopped. You can try again or type your answer.')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    checkAnswer(answer)
  }

  function nextTurn() {
    if (turnIndex >= lesson.turns.length - 1) return
    setTurnIndex(turnIndex + 1)
    setAnswer('')
    setFeedback('')
    setReply('')
    setHeard('')
  }

  return <div className="spanish-page">
    <section className="panel spanish-intro">
      <div><span className="badge">SPEAK • LISTEN • RESPOND</span><h2>Practice Spanish out loud</h2>
        <p>Choose a short lesson, then practise in an open AI conversation or the guided dialogue.</p></div>
      <div className="spanish-progress"><strong>{completed.length} / {spanishLessons.length}</strong><span>lessons completed</span></div>
    </section>
    <div className="tabs spanish-mode-tabs"><button className={mode === 'ai' ? 'selected' : ''} onClick={() => setMode('ai')}>Open AI conversation</button><button className={mode === 'guided' ? 'selected' : ''} onClick={() => setMode('guided')}>Guided practice</button></div>
    <div className="spanish-layout">
      <section className="panel spanish-list" aria-label="Spanish lessons">
        <h2>Lessons</h2><p>Start with everyday situations.</p>
        <div>{spanishLessons.map(item => <button key={item.id} className={item.id === lessonId ? 'selected' : ''} aria-current={item.id === lessonId ? 'step' : undefined} onClick={() => chooseLesson(item.id)}>
          <span><strong>{item.title}</strong><small>{item.goal}</small></span>{completed.includes(item.id) && <Check size={17} aria-label="Completed" />}
        </button>)}</div>
      </section>
      <div className="spanish-work">
        <section className="panel spanish-phrases">
          <header className="panel-header"><div><h2>{lesson.title}</h2><p>{lesson.goal}</p></div></header>
          <h3>Listen and repeat</h3>
          <p className="spanish-help">Listen first. Then try saying each phrase without looking at the translation.</p>
          <div className="spanish-phrase-list">{lesson.phrases.map(phrase => <article key={phrase.spanish}>
            <div><strong lang="es">{phrase.spanish}</strong><small>{phrase.english}</small></div>
            <div className="button-row"><button className="button secondary" onClick={() => speak(phrase.spanish)} disabled={!canSpeak}><Volume2 size={15}/>Hear</button>
            <button className="button secondary" onClick={() => listen('repeat', phrase.spanish)} disabled={!SpeechRecognition || listening}><Mic size={15}/>Repeat</button></div>
          </article>)}</div>
        </section>
        {mode === 'ai' ? <SpanishAIPractice key={lesson.id} lesson={lesson} session={session} completed={completed.includes(lesson.id)} onComplete={completeLesson} onOpenSettings={onOpenSettings}/> : <section className="panel spanish-dialogue">
          <header className="panel-header"><div><h2>Guided conversation</h2><p>Turn {turnIndex + 1} of {lesson.turns.length} · Answer in Spanish</p></div><Headphones size={20}/></header>
          <div className="spanish-bubble tutor"><small>Practice partner</small><strong lang="es">{turn.prompt}</strong><span>{turn.english}</span>
            <button className="text-btn" onClick={() => speak(turn.prompt)} disabled={!canSpeak}><Volume2 size={14}/>Hear question</button></div>
          {heard && <div className="spanish-bubble learner"><small>Your response</small><span lang="es">{heard}</span></div>}
          {reply && <div className="spanish-bubble tutor"><small>Practice partner</small><strong lang="es">{reply}</strong><button className="text-btn" onClick={() => speak(reply)} disabled={!canSpeak}><Volume2 size={14}/>Hear reply</button></div>}
          <form onSubmit={submit} className="spanish-answer"><label htmlFor="spanish-answer">Your answer in Spanish</label><div><input id="spanish-answer" value={answer} onChange={event => setAnswer(event.target.value)} placeholder="Speak or type your answer" autoComplete="off" />
            <button type="button" className="button secondary" onClick={listening ? stopListening : () => listen('answer')} disabled={!SpeechRecognition}>{listening ? <MicOff size={15}/> : <Mic size={15}/>}{listening ? 'Stop' : 'Speak'}</button>
            <button type="submit" className="button primary">Check answer</button></div></form>
          <p className="spanish-feedback" role="status">{feedback || 'Try answering from memory. You can always type if the microphone is unavailable.'}</p>
          <div className="spanish-dialogue-actions"><label><input type="checkbox" checked={autoSpeak} onChange={event => setAutoSpeak(event.target.checked)}/> Speak partner replies aloud</label>
            <div className="button-row">{reply && turnIndex < lesson.turns.length - 1 && <button className="button secondary" onClick={nextTurn}>Next turn</button>}
              {reply && turnIndex === lesson.turns.length - 1 && <button className="button secondary" onClick={() => chooseLesson(spanishLessons[(spanishLessons.findIndex(item => item.id === lessonId) + 1) % spanishLessons.length].id)}>Choose next lesson</button>}
              <button className="text-btn" onClick={() => chooseLesson(lesson.id)}><RotateCcw size={14}/>Start over</button></div></div>
          {reply && <details className="spanish-example"><summary>Compare with an example answer</summary><p lang="es">{turn.model}</p></details>}
        </section>}
        {mode === 'guided' && <p className="spanish-note">The guided partner follows prepared dialogues. Browser speech features vary. Some browsers send microphone audio to their speech service for transcription. No AI key is needed for guided practice.</p>}
      </div>
    </div>
  </div>
}
