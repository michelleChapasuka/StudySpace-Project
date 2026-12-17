import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { day, type Row } from './data'
import { type MilestoneQuestion } from './milestone-questions'

export function MilestoneAssessment({ subject, endWeek, questions, topics, onClose, onSave }: {
  subject: string
  endWeek: number
  questions: MilestoneQuestion[]
  topics: Row[]
  onClose: () => void
  onSave: (assessment: Row, errors: Row[]) => boolean
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [started] = useState(Date.now)
  const [now, setNow] = useState(Date.now)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (submitted) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [submitted])
  const correct = questions.filter(question => answers[question.id] === question.correct).length
  const elapsed = Math.max(0, Math.floor((now - started) / 1000))
  const topicTitle = (id: string) => topics.find(topic => topic.id === id)?.title || id

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (questions.length !== 4 || questions.some(question => answers[question.id] === undefined)) {
      setError('Answer all four questions before scoring the assessment.')
      return
    }
    const id = crypto.randomUUID()
    const finished = Date.now()
    const mistakes = questions.filter(question => answers[question.id] !== question.correct)
    const assessment: Row = {
      id,
      title: `${subject} · Week ${endWeek} milestone`,
      subject,
      scope: 'Phase',
      week: String(endWeek),
      date: day(),
      max: String(questions.length),
      mark: String(correct),
      minutes: String(Math.max(1, Math.ceil((finished - started) / 60000))),
      provider: 'StudySpace · built-in milestone check',
      topicsAssessed: questions.map(question => topicTitle(question.topic)).join('; '),
      questionSet: JSON.stringify(questions),
      answers: JSON.stringify(answers),
      recordedAt: new Date(finished).toISOString(),
      notes: 'Four short questions, one from each week in this milestone. This is a StudySpace self-check, not a provider exam or certificate.'
    }
    const errors: Row[] = mistakes.map(question => ({
      id: crypto.randomUUID(),
      assessmentId: id,
      topic: question.topic,
      title: question.prompt,
      incorrect: question.options[answers[question.id]],
      correct: question.options[question.correct],
      explanation: question.explanation,
      gap: topicTitle(question.topic),
      date: day()
    }))
    if (onSave(assessment, errors)) { setNow(finished); setSubmitted(true); setError('') }
    else setError('Could not save your result. Try again.')
  }

  return <div className="overlay"><section className="modal milestone-modal" role="dialog" aria-modal="true" aria-labelledby="milestone-heading">
    <header><h2 id="milestone-heading">{subject} · Week {endWeek} check</h2><button className="icon" aria-label="Close assessment" onClick={onClose}><X size={20}/></button></header>
    <form onSubmit={submit}>
      <p className="detail-line">{submitted ? `${correct} of ${questions.length} correct. Your result and mistakes were saved.` : 'Answer one question from each of the previous four weeks. Use this to find gaps before a longer past-paper session.'}</p>
      <p className="detail-line">Elapsed time: {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</p>
      {questions.map(question => <fieldset className="question" key={question.id} disabled={submitted}>
        <legend>{topicTitle(question.topic)} · {question.prompt}</legend>
        {question.options.map((option, index) => <label key={option}><input required type="radio" name={question.id} checked={answers[question.id] === index} onChange={() => setAnswers(current => ({ ...current, [question.id]: index }))}/>{option}</label>)}
        {submitted && <p>{answers[question.id] === question.correct ? 'Correct. ' : `Correct answer: ${question.options[question.correct]}. `}{question.explanation}</p>}
      </fieldset>)}
      {error && <p className="error" role="alert">{error}</p>}
      <footer>{submitted ? <button type="button" className="button primary" onClick={onClose}>Done</button> : <button className="button primary">Score and save</button>}</footer>
    </form>
  </section></div>
}
