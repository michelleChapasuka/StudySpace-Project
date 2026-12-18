import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowUpRight, BookOpen, Plus, Trash2, Upload, X } from 'lucide-react'
import type { Row } from './data'
import { recommendTextbookSections } from './textbook-match'
import { openTextbook, removeTextbook, saveTextbook, type Textbook } from './textbook-store'

export function TextbookSuggestions({ topic, books }: { topic: Row; books: Textbook[] }) {
  const subjectBooks = books.filter(book => book.subject === topic.subject)
  const matches = useMemo(() => subjectBooks.flatMap(book =>
    recommendTextbookSections(book.sections, topic, 2).map(match => ({ book, ...match }))
  ).sort((a, b) => b.score - a.score).slice(0, 3), [books, topic])
  if (!matches.length) return <p className="detail-line">{subjectBooks.every(book => book.indexSource === 'unreadable') ? 'These PDFs have no readable text or chapter bookmarks. Try a searchable copy.' : 'No matching chapter found in the saved PDFs for this topic. Check the book’s contents or search inside the PDF.'}</p>
  return <div className="textbook-matches">{matches.map(({ book, section, matched, confidence }) => <article className="textbook-match" key={book.id + ':' + section.page + ':' + section.path}>
    <small>{book.title} · {confidence === 'Strong' ? 'Several topic words match' : 'Possible keyword match'}</small>
    <strong>{section.kind === 'page' ? `Relevant PDF page ${section.page}` : section.path}</strong>
    <span>PDF page {section.page} · Matched: {matched.join(', ')}</span>
    <button className="text-btn" type="button" onClick={() => openTextbook(book, section.page)}>Open at this page <ArrowUpRight size={13}/></button>
  </article>)}</div>
}

export function TextbookLibrary({ scope, subjects, topics, currentWeek, maxWeek, periodLabel, books, error, refresh, uploadOpen, suggestedSubject, onUploadOpen, onUploadClose }: {
  scope: string
  subjects: readonly string[]
  topics: Row[]
  currentWeek: number
  maxWeek: number
  periodLabel: 'Week' | 'Study block'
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
  return <section className="panel textbook-library">
    <header className="panel-header"><div><h2>My PDF textbooks</h2><p>Upload a book once, then use its chapter suggestions for each week’s subject topics.</p></div><button className="button primary" onClick={() => onUploadOpen()}><Upload size={15}/>Upload textbook</button></header>
    <p className="detail-line">PDFs and chapter indexes stay in this browser. They are not included in account sync or JSON backups. You can re-upload a book on another device.</p>
    {error && <p className="error" role="alert">{error}</p>}
    {uploadError && !uploadOpen && <p className="error" role="alert">{uploadError}</p>}
    {books.length ? <div className="textbook-books">{books.map(book => <article className="textbook-book" key={book.id}>
      <BookOpen size={18}/><div><strong>{book.title}</strong><small>{book.subject} · {book.pageCount} PDF pages · {book.indexSource === 'bookmarks' ? `${book.sections.length} chapter bookmarks` : book.indexSource === 'page text' ? 'Page text indexed' : 'No readable text found'}</small><small>{book.filename}</small></div>
      <div className="button-row"><button className="text-btn" onClick={() => openTextbook(book)}>Open PDF <ArrowUpRight size={13}/></button><button className="text-btn danger" aria-label={'Remove ' + book.title} onClick={() => void remove(book)}><Trash2 size={14}/>Remove</button></div>
    </article>)}</div> : <p className="detail-line">No textbooks uploaded yet. Start with a downloaded OpenStax PDF and choose its subject.</p>}
    <div className="textbook-week-heading"><div><h3>Reading suggestions</h3><p>Matches come from PDF bookmarks or readable page text. Check each section before studying.</p></div><label>{periodLabel}<select value={week} onChange={event => setWeek(Number(event.target.value))}>{Array.from({ length: maxWeek }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></label></div>
    <div className="textbook-week-topics">{subjects.map(name => {
      const subjectTopics = weekTopics.filter(topic => topic.subject === name)
      return subjectTopics.map(topic => <article className="textbook-week-topic" key={topic.id}><small>{name} · {periodLabel} {week}</small><strong>{topic.title}</strong>{books.some(book => book.subject === name) ? <TextbookSuggestions topic={topic} books={books}/> : <button className="text-btn textbook-missing" onClick={() => onUploadOpen(name)}>Upload a {name} textbook to see matching chapters</button>}</article>)
    })}</div>
    {!weekTopics.length && <p className="detail-line">No curriculum topics are listed for this week.</p>}
    {uploadOpen && <div className="overlay"><section className="modal textbook-upload" role="dialog" aria-modal="true" aria-labelledby="textbook-upload-title"><header><h2 id="textbook-upload-title">Upload PDF textbook</h2><button className="icon" aria-label="Close" disabled={busy} onClick={onUploadClose}><X size={20}/></button></header>
      <form onSubmit={event => void upload(event)}><p className="detail-line">Choose a downloaded PDF. StudySpace reads its chapter bookmarks or searchable page text on this device. Image-only scans cannot produce reading suggestions.</p>
        <div className="form-grid"><label className="wide">PDF file (up to 150 MB)<input type="file" accept=".pdf,application/pdf" required onChange={event => { const picked = event.target.files?.[0] || null; setFile(picked); setTitle(picked?.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ') || ''); setUploadError('') }}/></label>
          <label>Book title<input value={title} required onChange={event => setTitle(event.target.value)}/></label>
          <label>Subject<select value={subject} onChange={event => setSubject(event.target.value)}>{subjects.map(name => <option key={name}>{name}</option>)}</select></label></div>
        {progress && <p className="detail-line" role="status">{progress}</p>}
        {uploadError && <p className="error" role="alert">{uploadError}</p>}
        <footer><button type="button" className="button secondary" disabled={busy} onClick={onUploadClose}>Cancel</button><button className="button primary" disabled={busy || !file}><Plus size={15}/>{busy ? 'Reading PDF…' : 'Save textbook'}</button></footer>
      </form></section></div>}
  </section>
}
