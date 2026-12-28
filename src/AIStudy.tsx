import { useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react'
import type { Active, Data, Row } from './data'
import type { Textbook } from './textbook-store'
import { rankStudyModels, type OpenRouterSession, type StudyAnswer } from './openrouter.ts'
import { buildWorkspaceContext } from './workspace-context.ts'

export function AIStudy({ session, subjects, topics, data, books, active, programme, onOpenSettings }: {
  session: OpenRouterSession
  subjects: string[]
  topics: Row[]
  data: Data
  books: Textbook[]
  active: Active | null
  programme: string
  onOpenSettings: () => void
}) {
  const areas = [...new Set([...subjects, 'Spanish'])]
  const [subject, setSubject] = useState(areas[0] || 'Mathematics')
  const [topicId, setTopicId] = useState('')
  const [modelId, setModelId] = useState('')
  const [question, setQuestion] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [includeWorkspace, setIncludeWorkspace] = useState(true)
  const [answer, setAnswer] = useState<StudyAnswer | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const suggestions = useMemo(() => rankStudyModels(session.models, subject).slice(0, 5), [session.models, subject])
  const selected = suggestions.find(item => item.model.id === modelId) || suggestions[0]
  const matchingTopics = topics.filter(row => row.subject === subject)
  const workspace = useMemo(() => includeWorkspace ? buildWorkspaceContext({ data, topics, books, page: 'AI Study Help', question, active, programme }) : '', [includeWorkspace, data, topics, books, question, active, programme])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pending || !selected || !question.trim()) return
    setPending(true); setError(''); setAnswer(null)
    try {
      setAnswer(await session.ask({ modelId: selected.model.id, subject, topic: matchingTopics.find(row => row.id === topicId)?.title || '', question: question.trim(), excerpt: excerpt.trim(), workspace }))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not get an answer. Try another free model.')
    } finally { setPending(false) }
  }

  return <>
    {!session.connected ? <section className="panel ai-empty"><Sparkles size={25}/><h2>{session.restoring ? 'Reconnecting OpenRouter…' : session.saved ? 'Reconnect your saved key' : 'Connect OpenRouter first'}</h2><p>{session.restoring ? 'Checking this browser for a saved key.' : session.saved ? 'The key is saved here, but StudySpace could not load free models. Try again when you are online.' : 'Enter your API key in Settings to find suitable free text models.'}</p>{session.saved && !session.restoring && <button className="button secondary" disabled={session.busy} onClick={() => void session.refresh()}>Try saved key</button>}<button className="button primary" onClick={onOpenSettings}>Open Settings <ArrowRight size={15}/></button></section> : <>
      <section className="panel"><header className="panel-header"><div><h2>Ask a study question</h2><p>Choose a subject and topic. StudySpace suggests free text models with relevant catalog descriptions.</p></div><BookOpen size={18}/></header>
        <form className="ai-study-form" onSubmit={event => void submit(event)}>
          <div className="form-grid">
            <label>Subject<select value={subject} onChange={event => { setSubject(event.target.value); setTopicId(''); setModelId(''); setAnswer(null) }}>{areas.map(area => <option key={area}>{area}</option>)}</select></label>
            <label>Topic<select value={topicId} onChange={event => setTopicId(event.target.value)}><option value="">General {subject} question</option>{matchingTopics.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}</select></label>
          </div>
          <label>Your question<textarea required maxLength={2000} value={question} onChange={event => setQuestion(event.target.value)} placeholder="What are you trying to understand or solve?" /></label>
          <label>Textbook excerpt (optional)<textarea maxLength={6000} value={excerpt} onChange={event => setExcerpt(event.target.value)} placeholder="Paste a short passage if you want the answer to use it." /></label>
          <label className="workspace-ai-checkbox"><input type="checkbox" checked={includeWorkspace} onChange={event => setIncludeWorkspace(event.target.checked)}/>Include my workspace summary</label>
          {includeWorkspace && <details className="workspace-ai-preview"><summary>See exactly what workspace details will be sent</summary><pre>{workspace}</pre></details>}
          <p className="detail-line">The selected subject, topic, question and any excerpt you paste are sent. When checked, the workspace summary shown above is sent too. Uploaded PDF contents, attachments and your API key are excluded.</p>
          <div className="ai-model-list"><strong>Suggested free models for {subject}</strong>{suggestions.length ? suggestions.map((item, index) => <label key={item.model.id} className="ai-model-option"><input type="radio" name="study-model" value={item.model.id} checked={selected?.model.id === item.model.id} onChange={() => { setModelId(item.model.id); setAnswer(null) }}/><span><b>{item.model.name}</b>{index === 0 && <em>Best catalog match</em>}<small>{item.reason} · {Math.round((item.model.context_length || 0) / 1024)}K context</small></span></label>) : <p>No free text chat model in the current catalog has enough subject evidence. Refresh models in Settings and try again later.</p>}</div>
          <p className="detail-line">A catalog match cannot guarantee a correct answer. Check calculations and scientific claims against your textbook or teacher’s materials.</p>
          <button className="button primary" disabled={pending || !selected || !question.trim()}>{pending ? 'Working…' : 'Ask selected model'}</button>
        </form>
      </section>
      {error && <section className="panel"><p className="error" role="alert">{error}</p></section>}
      {answer && <section className="panel"><header className="panel-header"><div><h2>Answer</h2><p>Answered by {answer.model}</p></div></header><div className="ai-answer">{answer.text}</div></section>}
    </>}
  </>
}
