import { useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, Sparkles, X } from 'lucide-react'
import type { Active, Data, Row } from './data'
import type { Textbook } from './textbook-store'
import { rankStudyModels, type OpenRouterSession } from './openrouter.ts'
import { buildWorkspaceContext } from './workspace-context.ts'

type Exchange = { question: string; answer: string; model: string }

export function WorkspaceAssistant({ session, data, topics, books, subjects, page, active, programme, onOpenSettings }: {
  session: OpenRouterSession
  data: Data
  topics: Row[]
  books: Textbook[]
  subjects: string[]
  page: string
  active: Active | null
  programme: string
  onOpenSettings: () => void
}) {
  const [open, setOpen] = useState(false)
  const [subject, setSubject] = useState('General')
  const [modelId, setModelId] = useState('')
  const [includeWorkspace, setIncludeWorkspace] = useState(true)
  const [question, setQuestion] = useState('')
  const [history, setHistory] = useState<Exchange[]>([])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const suggestions = useMemo(() => rankStudyModels(session.models, subject).slice(0, 5), [session.models, subject])
  const selected = suggestions.find(item => item.model.id === modelId) || suggestions[0]
  const context = useMemo(() => includeWorkspace ? buildWorkspaceContext({ data, topics, books, page, question, active, programme }) : '', [includeWorkspace, data, topics, books, page, question, active, programme])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pending || !selected || !question.trim()) return
    const asked = question.trim()
    const previous = history.slice(-3).map(item => `Learner: ${item.question.slice(0, 900)}\nAssistant: ${item.answer.slice(0, 1200)}`).join('\n\n')
    setPending(true); setError('')
    try {
      const answer = await session.ask({
        modelId: selected.model.id, subject, topic: page, excerpt: '', workspace: context,
        question: previous ? `Previous conversation:\n${previous}\n\nCurrent question: ${asked}` : asked
      })
      setHistory(items => [...items, { question: asked, answer: answer.text, model: answer.model }])
      setQuestion('')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not get an answer.') }
    finally { setPending(false) }
  }

  return <>
    <button className="workspace-ai-launch" onClick={() => setOpen(true)} aria-expanded={open}><Sparkles size={17}/>Ask StudySpace AI</button>
    {open && <><button className="workspace-ai-scrim" aria-label="Close AI assistant" onClick={() => setOpen(false)}/><aside className="workspace-ai-drawer" aria-label="StudySpace AI assistant">
      <header><div><h2>StudySpace AI</h2><p>Ask about this page or your wider workspace.</p></div><button className="icon" aria-label="Close AI assistant" onClick={() => setOpen(false)}><X size={18}/></button></header>
      {!session.connected ? <div className="workspace-ai-connect"><p>{session.restoring ? 'Checking this browser for a saved key…' : session.saved ? 'Your saved key could not connect. Try again when you are online.' : 'Connect an OpenRouter key to ask questions here.'}</p>{session.saved && !session.restoring && <button className="button secondary" disabled={session.busy} onClick={() => void session.refresh()}>Try saved key</button>}<button className="button primary" onClick={() => { setOpen(false); onOpenSettings() }}>Open Settings <ArrowRight size={14}/></button></div> : <>
        <div className="workspace-ai-history" aria-live="polite">{history.length ? history.map((item, index) => <div key={index} className="workspace-ai-exchange"><p><strong>You:</strong> {item.question}</p><div className="ai-answer"><strong>{item.model}:</strong> {item.answer}</div></div>) : <p>Try “What should I study next?” or “Summarise my assessment mistakes.”</p>}</div>
        <form className="workspace-ai-form" onSubmit={event => void submit(event)}>
          <label>Subject<select value={subject} onChange={event => { setSubject(event.target.value); setModelId('') }}><option>General</option>{[...new Set([...subjects, 'Spanish'])].map(item => <option key={item}>{item}</option>)}</select></label>
          <label>Free model<select value={selected?.model.id || ''} onChange={event => setModelId(event.target.value)} disabled={!suggestions.length}>{suggestions.map(item => <option key={item.model.id} value={item.model.id}>{item.model.name}</option>)}</select></label>
          {selected && <small>{selected.reason}</small>}
          <label className="workspace-ai-checkbox"><input type="checkbox" checked={includeWorkspace} onChange={event => setIncludeWorkspace(event.target.checked)}/>Include my workspace summary</label>
          {includeWorkspace && <details><summary>See exactly what workspace details will be sent</summary><pre>{context}</pre></details>}
          <label>Your question<textarea maxLength={2000} required value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about your progress, plans, notes or study topics" /></label>
          <p className="detail-line">The selected model receives your question and, when checked, the workspace summary shown above. Uploaded PDF contents, attachments and your API key are excluded.</p>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="button primary" disabled={pending || !selected || !question.trim()}>{pending ? 'Thinking…' : 'Ask AI'}</button>
        </form>
      </>}
    </aside></>}
  </>
}
