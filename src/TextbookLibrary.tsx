import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowUpRight, BookOpen, Plus, Trash2, Upload, X } from 'lucide-react'
import type { Row } from './data'
import { readingLevelLabel, recommendTextbookReadings, type ReadingChoice } from './textbook-match'
import { openTextbook, removeTextbook, saveTextbook, type Textbook } from './textbook-store'

function ReadingCard({ choice }: { choice: ReadingChoice<Textbook> }) {
  const { book, match, fit, level, reason } = choice
  const { section, matched } = match
  return <article className={'textbook-match fit-' + fit.toLowerCase()}>
    <small>{book.title} · {level} section · {fit === 'Now' ? 'Read for this topic' : fit === 'Check' ? 'Check the level first' : 'Save for later'}</small>
    <strong>{section.kind === 'page' ? `Relevant PDF page ${section.page}` : section.path}</strong>
    <span>PDF page {section.page} · Matched: {matched.join(', ')}</span>
    <p>{reason}</p>
    <button className="text-btn" type="button" onClick={() => openTextbook(book, section.page)}>Open at this page <ArrowUpRight size={13}/></button>
  </article>
}

function BookRow({ book, onRemove }: { book: Textbook; onRemove: (book: Textbook) => void }) {
  return <article className="textbook-book">
    <BookOpen size={18}/><div><strong>{book.title}</strong><small>{book.pageCount} PDF pages · {book.indexSource === 'bookmarks' ? `${book.sections.length} chapter bookmarks` : book.indexSource === 'page text' ? 'Page text indexed' : 'No readable text found'}</small><small>{book.filename}</small></div>
    <div className="button-row"><button className="text-btn" onClick={() => openTextbook(book)}>Open PDF <ArrowUpRight size={13}/></button><button className="text-btn danger" aria-label={'Remove ' + book.title} onClick={() => onRemove(book)}><Trash2 size={14}/>Remove</button></div>
  </article>
}

export function TextbookSuggestions({ topic, books, topics, programme, levelLabel }: { topic: Row; books: Textbook[]; topics: Row[]; programme: 'refresher' | 'school'; levelLabel: string }) {
  const subjectBooks = books.filter(book => book.subject === topic.subject)
  const context = { programme, levelLabel, week: Number(topic.week) || 1, topics }
  const readings = useMemo(() => recommendTextbookReadings(books, topic, context), [books, topic, topics, programme, levelLabel])
  const count = readings.now.length + readings.check.length + readings.later.length
  if (!count) return <p className="detail-line">{subjectBooks.every(book => book.indexSource === 'unreadable') ? 'These PDFs have no readable text or chapter bookmarks. Try a searchable copy.' : `No close match for this ${readingLevelLabel(context)} topic in ${subjectBooks.length} saved ${subjectBooks.length === 1 ? 'book' : 'books'}. Check the contents or search inside a PDF.`}</p>
  const key = (choice: ReadingChoice<Textbook>) => choice.book.id + ':' + choice.match.section.page + ':' + choice.match.section.path
  const cards = (choices: ReadingChoice<Textbook>[]) => <div className="textbook-matches">{choices.map(choice => <ReadingCard key={key(choice)} choice={choice}/>)}</div>
  return <div className="textbook-reading-results">
    <small>Compared {subjectBooks.length} {topic.subject} {subjectBooks.length === 1 ? 'book' : 'books'} · {readingLevelLabel(context)}</small>
    {readings.now.length > 0 && cards(readings.now.slice(0, 4))}
    {readings.now.length > 4 && <details><summary>More matching sections ({readings.now.length - 4})</summary>{cards(readings.now.slice(4))}</details>}
    {readings.check.length > 0 && (readings.now.length ? <details><summary>Check the level first ({readings.check.length})</summary>{cards(readings.check)}</details> : <>{cards(readings.check.slice(0, 4))}{readings.check.length > 4 && <details><summary>More sections to check ({readings.check.length - 4})</summary>{cards(readings.check.slice(4))}</details>}</>)}
    {readings.later.length > 0 && <details><summary>Sections to save for later ({readings.later.length})</summary>{cards(readings.later)}</details>}
    {readings.unmatched.length > 0 && <small>{readings.unmatched.length} {readings.unmatched.length === 1 ? 'book has' : 'books have'} no close match for this topic.</small>}
  </div>
}

export function TextbookLibrary({ scope, subjects, topics, currentWeek, maxWeek, periodLabel, programme, levelLabel, books, error, refresh, uploadOpen, suggestedSubject, onUploadOpen, onUploadClose }: {
  scope: string
  subjects: readonly string[]
  topics: Row[]
  currentWeek: number
  maxWeek: number
  periodLabel: 'Week' | 'Study block'
  programme: 'refresher' | 'school'
  levelLabel: string
  books: Textbook[]
  error: string
  refresh: () => Promise<void>
  uploadOpen: boolean
  suggestedSubject: string
  onUploadOpen: (subject?: string) => void
  onUploadClose: () => void
}) {
  const [week, setWeek] = useState(currentWeek)
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState(subjects[0] || '')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [uploadError, setUploadError] = useState('')
  useEffect(() => { setWeek(currentWeek) }, [currentWeek, scope])
  useEffect(() => { if (uploadOpen) setSubject(suggestedSubject) }, [uploadOpen, suggestedSubject])

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file || !title.trim() || !subject) return
    setBusy(true)
    setUploadError('')
    try {
      const { readTextbookPdf } = await import('./textbook-pdf')
      const index = await readTextbookPdf(file, setProgress)
      setProgress('Saving PDF in this browser…')
      await saveTextbook({
        id: crypto.randomUUID(), scope, subject, title: title.trim(), filename: file.name,
        file, ...index, uploadedAt: new Date().toISOString()
      })
      await refresh()
      setFile(null)
      setTitle('')
      setProgress('')
      onUploadClose()
    } catch (cause) {
      setUploadError(cause instanceof DOMException && cause.name === 'QuotaExceededError' ? 'Browser storage is full. Remove an unused textbook or free device space, then try again.' : cause instanceof Error ? cause.message : 'Could not read or save this PDF.')
    } finally { setBusy(false) }
  }

  async function remove(book: Textbook) {
    if (!window.confirm(`Remove “${book.title}” from this browser? You can upload the PDF again later.`)) return
    try { await removeTextbook(book.id); await refresh() }
    catch (cause) { setUploadError(cause instanceof Error ? cause.message : 'Could not remove the textbook.') }
  }

  const weekTopics = topics.filter(topic => Number(topic.week) === week)
  const textbookSubjects = [...new Set([...subjects, ...books.map(book => book.subject)])]
  return <section className="panel textbook-library">
    <header className="panel-header"><div><h2>My PDF textbooks</h2><p>Save several books per subject. Reading suggestions compare them for this week and level.</p></div><button className="button primary" onClick={() => onUploadOpen()}><Upload size={15}/>Add textbook</button></header>
    <p className="detail-line">PDFs and chapter indexes stay in this browser. They are not included in account sync or JSON backups. You can re-upload a book on another device.</p>
    {error && <p className="error" role="alert">{error}</p>}
    {uploadError && !uploadOpen && <p className="error" role="alert">{uploadError}</p>}
    <h3 className="textbook-list-heading">Your textbooks <small>{books.length} saved</small></h3>
    <div className="textbook-subjects">{textbookSubjects.map(name => {
      const subjectBooks = books.filter(book => book.subject === name)
      return <details className="textbook-subject" key={name}>
        <summary><span>{name}</span><small>{subjectBooks.length} {subjectBooks.length === 1 ? 'textbook' : 'textbooks'}</small></summary>
        {subjectBooks.length ? <><div className="textbook-books">{subjectBooks.slice(0, 5).map(book => <BookRow key={book.id} book={book} onRemove={item => void remove(item)}/>)}</div>
          {subjectBooks.length > 5 && <details className="textbook-more"><summary>Show {subjectBooks.length - 5} more {name} textbooks</summary><div className="textbook-books">{subjectBooks.slice(5).map(book => <BookRow key={book.id} book={book} onRemove={item => void remove(item)}/>)}</div></details>}</> : <p className="detail-line">No {name} textbooks yet. Use Add textbook to save one.</p>}
      </details>
    })}</div>
    <div className="textbook-week-heading"><div><h3>Reading suggestions</h3><p>Each section is checked against the topics you have reached and the topics ahead. Check the actual pages before studying.</p></div><label>{periodLabel}<select value={week} onChange={event => setWeek(Number(event.target.value))}>{Array.from({ length: maxWeek }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></label></div>
    <p className="detail-line textbook-benchmark">Section benchmark: <strong>Introductory</strong> focuses on this topic; <strong>Developing</strong> mixes levels or has a broad match; <strong>Advanced</strong> points to later concepts; <strong>Unclear</strong> has too little readable text. These labels are relative to the selected week or grade.</p>
    <div className="textbook-week-subjects">{subjects.map(name => {
      const subjectTopics = weekTopics.filter(topic => topic.subject === name)
      if (!subjectTopics.length) return null
      return <details className="textbook-subject" key={name}>
        <summary><span>{name}</span><small>{subjectTopics.length} {subjectTopics.length === 1 ? 'topic' : 'topics'} · {periodLabel} {week}</small></summary>
        <div className="textbook-week-topics">{subjectTopics.map(topic => <details className="textbook-week-topic" key={topic.id} open><summary>{topic.title}</summary><div>{books.some(book => book.subject === name) ? <TextbookSuggestions topic={topic} books={books} topics={topics} programme={programme} levelLabel={levelLabel}/> : <button className="text-btn textbook-missing" onClick={() => onUploadOpen(name)}>Upload a {name} textbook to see matching chapters</button>}</div></details>)}</div>
      </details>
    })}</div>
    {!weekTopics.length && <p className="detail-line">No curriculum topics are listed for this week.</p>}
    {uploadOpen && <div className="overlay"><section className="modal textbook-upload" role="dialog" aria-modal="true" aria-labelledby="textbook-upload-title"><header><h2 id="textbook-upload-title">Upload PDF textbook</h2><button className="icon" aria-label="Close" disabled={busy} onClick={onUploadClose}><X size={20}/></button></header>
      <form onSubmit={event => void upload(event)}><p className="detail-line">Choose a downloaded PDF. StudySpace reads its chapter bookmarks or searchable page text on this device. Image-only scans cannot produce reading suggestions.</p>
        <div className="form-grid"><label className="wide">PDF file (up to 500 MB)<input type="file" accept=".pdf,application/pdf" required onChange={event => { const picked = event.target.files?.[0] || null; setFile(picked); setTitle(picked?.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ') || ''); setUploadError('') }}/></label>
          <label>Book title<input value={title} required onChange={event => setTitle(event.target.value)}/></label>
          <label>Subject<select value={subject} onChange={event => setSubject(event.target.value)}>{subjects.map(name => <option key={name}>{name}</option>)}</select></label></div>
        {progress && <p className="detail-line" role="status">{progress}</p>}
        {uploadError && <p className="error" role="alert">{uploadError}</p>}
        <footer><button type="button" className="button secondary" disabled={busy} onClick={onUploadClose}>Cancel</button><button className="button primary" disabled={busy || !file}><Plus size={15}/>{busy ? 'Reading PDF…' : 'Save textbook'}</button></footer>
      </form></section></div>}
  </section>
}
