import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { day, type Row } from './data'
import type { ExamQuestion } from './milestone-exams'
import type { OpenRouterSession } from './openrouter.ts'
import { rankStudyModels } from './openrouter.ts'
import { markingPrompt, readSuggestedMarks } from './ai-marking.ts'

export function MilestoneAssessment({ account, subject, endWeek, questions, topics, onClose, onSave, openRouter }: {
  account: string
  subject: string
  endWeek: number
  questions: ExamQuestion[]
  topics: Row[]
  onClose: () => void
  onSave: (assessment: Row, errors: Row[]) => boolean
  openRouter: OpenRouterSession
}) {
  const draftKey = `studyspace.milestone-draft.v2.${account}.${subject}.${endWeek}`
  const [answers, setAnswers] = useState<Record<string, string | number>>(() => {
    try { return JSON.parse(localStorage.getItem(draftKey) || '{}') }
    catch { return {} }
  })
  const [selfMarks, setSelfMarks] = useState<Record<string, number>>({})
  const [started] = useState(Date.now)
  const [now, setNow] = useState(Date.now)
  const [finished, setFinished] = useState<number | null>(null)
  const [reviewing, setReviewing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [aiPending, setAiPending] = useState(false)
  const [aiFeedback, setAiFeedback] = useState<Record<string, string>>({})
  const [aiUsed, setAiUsed] = useState(false)
  const [page, setPage] = useState(0)
  const pageSize = 10
  const pageCount = Math.ceil(questions.length / pageSize)
  const visibleQuestions = questions.slice(page * pageSize, (page + 1) * pageSize)
  const visibleTheory = visibleQuestions.filter(question => question.kind === 'theory')
  useEffect(() => {
    if (finished) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [finished])
  useEffect(() => { if (!saved) localStorage.setItem(draftKey, JSON.stringify(answers)) }, [answers, draftKey, saved])
  const theory = questions.filter(question => question.kind === 'theory')
  const max = questions.reduce((sum, question) => sum + question.marks, 0)
  const choiceScore = questions.filter(question => question.kind === 'choice' && answers[question.id] === question.correct).length
  const total = choiceScore + theory.reduce((sum, question) => sum + (selfMarks[question.id] || 0), 0)
  const elapsed = Math.max(0, Math.floor(((finished || now) - started) / 1000))
  const topicTitle = (id: string) => topics.find(topic => topic.id === id)?.title || id

  async function markVisibleTheory() {
    if (!reviewing || aiPending || saved || !openRouter.connected || !visibleTheory.length) return
    const model = rankStudyModels(openRouter.models, subject)[0]
    if (!model) { setError('No suitable free text model is available to mark this subject.'); return }
    setAiPending(true); setError('')
    try {
      const items = visibleTheory.map(question => ({
        id: question.id, prompt: question.prompt, modelAnswer: question.modelAnswer,
        rubric: question.rubric, marks: question.marks, answer: String(answers[question.id] || '')
      }))
      const result = await openRouter.ask({ modelId: model.model.id, subject, topic: `Week ${endWeek} written assessment`, question: markingPrompt(items), excerpt: '', purpose: 'assessment' })
      const suggestions = readSuggestedMarks(result.text, items)
      setSelfMarks(current => ({ ...current, ...Object.fromEntries(suggestions.map(item => [item.id, item.mark])) }))
      setAiFeedback(current => ({ ...current, ...Object.fromEntries(suggestions.map(item => [item.id, item.feedback])) }))
      setAiUsed(true)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'AI marking failed. Mark this page using the rubric.') }
    finally { setAiPending(false) }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!reviewing) {
      const firstMissing = questions.findIndex(question => answers[question.id] === undefined || (question.kind === 'theory' && !String(answers[question.id]).trim()))
      if (firstMissing >= 0) {
        setPage(Math.floor(firstMissing / pageSize))
        setError('Answer every question before reviewing your work.')
        return
      }
      setFinished(Date.now())
      setReviewing(true)
      setPage(0)
      setError('')
      return
    }
    const firstUnmarked = questions.findIndex(question => question.kind === 'theory' && selfMarks[question.id] === undefined)
    if (firstUnmarked >= 0) {
      setPage(Math.floor(firstUnmarked / pageSize))
      setError('Compare every theory answer with its marking points and assign a mark.')
      return
    }
    const id = crypto.randomUUID()
    const assessment: Row = {
      id,
      title: `${subject} · Week ${endWeek} milestone`,
      subject,
      scope: 'Phase',
      week: String(endWeek),
      date: day(),
      max: String(max),
      mark: String(total),
      minutes: String(Math.max(1, Math.ceil(((finished || Date.now()) - started) / 60000))),
      provider: 'StudySpace · built-in milestone exam',
      topicsAssessed: [...new Set(questions.map(question => topicTitle(question.topic)))].join('; '),
      questionSet: JSON.stringify(questions),
      answers: JSON.stringify(answers),
      selfMarks: JSON.stringify(selfMarks),
      markingMethod: aiUsed ? 'Multiple choice automatically scored; theory AI-suggested and reviewed by learner' : 'Multiple choice automatically scored; theory self-marked against rubrics',
      recordedAt: new Date().toISOString(),
      notes: `${questions.length} questions from the selected four-week block. This is a StudySpace self-check, not a provider exam or certificate.`
    }
    const errors: Row[] = questions.flatMap(question => {
      const earned = question.kind === 'choice' ? Number(answers[question.id] === question.correct) : selfMarks[question.id]
      if (earned === question.marks) return []
      return [{
      id: crypto.randomUUID(),
      assessmentId: id,
      topic: question.topic,
      title: question.prompt,
      incorrect: question.kind === 'choice' ? question.options[Number(answers[question.id])] : String(answers[question.id]),
      correct: question.kind === 'choice' ? question.options[question.correct] : question.modelAnswer,
      explanation: question.kind === 'choice' ? question.explanation : question.rubric.join('; '),
      gap: topicTitle(question.topic),
      date: day()
    }]
    })
    if (onSave(assessment, errors)) { localStorage.removeItem(draftKey); setSaved(true); setError('') }
    else setError('Could not save your result. Try again.')
  }

  return <div className="overlay"><section className="modal milestone-modal" role="dialog" aria-modal="true" aria-labelledby="milestone-heading">
    <header><h2 id="milestone-heading">{subject} · Week {endWeek} exam</h2><button className="icon" aria-label="Close assessment" onClick={onClose}><X size={20}/></button></header>
    <form onSubmit={submit}>
      <p className="detail-line">{saved ? `${total} of ${max} marks saved. Mistakes are in Assessment history.` : reviewing ? 'Compare each written answer with the marking points. You can ask AI for suggested marks, then review and adjust each one before saving.' : `${questions.length} questions from this four-week block. Answers are saved on this device while you work; feedback appears after submission.`}</p>
      <p className="detail-line">Questions {page * pageSize + 1}–{Math.min((page + 1) * pageSize, questions.length)} of {questions.length} · {questions.filter(question => answers[question.id] !== undefined && String(answers[question.id]).trim()).length} answered · {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')} elapsed</p>
      {visibleQuestions.map((question, index) => <fieldset className="question" key={question.id}>
        <legend>Question {page * pageSize + index + 1} · {topicTitle(question.topic)} · {question.marks} {question.marks === 1 ? 'mark' : 'marks'}</legend>
        <p>{question.prompt}</p>
        {question.kind === 'choice' ? question.options.map((option, choice) => <label key={option}><input disabled={reviewing} type="radio" name={question.id} checked={answers[question.id] === choice} onChange={() => setAnswers(current => ({ ...current, [question.id]: choice }))}/>{option}</label>) :
          <label>Your written answer<textarea disabled={reviewing} rows={5} value={String(answers[question.id] || '')} onChange={event => setAnswers(current => ({ ...current, [question.id]: event.target.value }))} placeholder="Explain your thinking and show your working where relevant"/></label>}
        {reviewing && (question.kind === 'choice' ? <p>{answers[question.id] === question.correct ? 'Correct. ' : `Correct answer: ${question.options[question.correct]}. `}{question.explanation}</p> :
          <div className="milestone-rubric"><strong>Model answer</strong><p>{question.modelAnswer}</p><strong>Marking points</strong><ul>{question.rubric.map(point => <li key={point}>{point}</li>)}</ul>{aiFeedback[question.id] && <p className="ai-mark-feedback"><strong>AI suggestion:</strong> {aiFeedback[question.id]} Check this against the points above.</p>}<label>Mark for this answer<select disabled={saved || aiPending} value={selfMarks[question.id] ?? ''} onChange={event => setSelfMarks(current => ({ ...current, [question.id]: Number(event.target.value) }))}><option value="">Choose a mark</option>{Array.from({ length: question.marks + 1 }, (_, mark) => <option key={mark} value={mark}>{mark} / {question.marks}</option>)}</select></label></div>)}
      </fieldset>)}
      {reviewing && !saved && visibleTheory.length > 0 && <div className="button-row ai-mark-action"><button type="button" className="button secondary" disabled={!openRouter.connected || aiPending} onClick={() => void markVisibleTheory()}>{aiPending ? 'Checking written answers…' : 'Suggest marks with AI for this page'}</button><small>{openRouter.connected ? 'This sends the visible questions, rubrics and your written answers to OpenRouter.' : 'Connect OpenRouter in Settings to use AI marking. You can still mark using the rubrics.'}</small></div>}
      {error && <p className="error" role="alert">{error}</p>}
      <footer className="milestone-page-actions">
        {page > 0 && <button type="button" className="button secondary" disabled={aiPending} onClick={() => setPage(page - 1)}>Previous questions</button>}
        {page < pageCount - 1 && <button type="button" className="button secondary" disabled={aiPending} onClick={() => setPage(page + 1)}>Next questions</button>}
        {saved ? <button type="button" className="button primary" onClick={onClose}>Done</button> : page === pageCount - 1 && <button className="button primary" disabled={aiPending}>{reviewing ? 'Save scored assessment' : 'Review answers'}</button>}
      </footer>
    </form>
  </section></div>
}
