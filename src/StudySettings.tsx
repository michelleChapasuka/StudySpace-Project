import { useState } from 'react'
import { ArrowDownToLine, Settings, Trash2, X } from 'lucide-react'
import type { Data } from './data'
import { planStudyReset, type ResetOptions } from './study-reset.ts'
import { OpenRouterSetup } from './OpenRouterSetup.tsx'
import type { OpenRouterSession } from './openrouter.ts'

export function StudySettings({ data, workspace, programmeName, preferences, dark, onDark, onEdit, onBackup, resetReady, onReset, openRouter, onOpenStudyHelp }: {
  data: Data
  workspace: string
  programmeName: string
  preferences: Record<string, string>
  dark: boolean
  onDark: (value: boolean) => void
  onEdit: () => void
  onBackup: () => void
  resetReady: boolean
  onReset: (options: ResetOptions) => Promise<void>
  openRouter: OpenRouterSession
  onOpenStudyHelp: () => void
}) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<ResetOptions['mode']>('progress')
  const [diagnostics, setDiagnostics] = useState(false)
  const [lessons, setLessons] = useState(false)
  const [documents, setDocuments] = useState(false)
  const [notesAndPlans, setNotesAndPlans] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const options: ResetOptions = { mode, diagnostics, lessons, documents, notesAndPlans }
  const count = planStudyReset(data, workspace, options).length
  const phrase = mode === 'everything' ? 'RESET EVERYTHING' : 'RESET PROGRESS'

  async function apply() {
    if (typed !== phrase || busy) return
    setBusy(true)
    setError('')
    try {
      await onReset(options)
      setOpen(false)
      setTyped('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The reset did not finish. Check your saved data before retrying.')
    } finally { setBusy(false) }
  }

  return <>
    <section className="panel"><header className="panel-header"><div><h2>Study preferences</h2><p>Choose your weekly goals, reminder types and timer defaults.</p></div><button className="button secondary" onClick={onEdit}><Settings size={15}/>Edit preferences</button></header>
      <div className="report-stack">
        <div className="split"><span>Weekly study target</span><strong>{preferences.weeklyMin}–{preferences.weeklyMax} hours</strong></div>
        <div className="split"><span>Default timer</span><strong>{preferences.timerMode === 'Pomodoro' ? `${preferences.focusMinutes} min focus / ${preferences.breakMinutes} min break` : 'Stopwatch'}</strong></div>
        <div className="split"><span>In-app reminders</span><strong>{preferences.reminders?.split(',').filter(Boolean).length || 0} enabled</strong></div>
      </div>
    </section>
    <section className="panel"><header className="panel-header"><div><h2>Appearance</h2><p>Choose how StudySpace looks on this device.</p></div></header>
      <label className="settings-select">Theme<select value={dark ? 'Dark' : 'Light'} onChange={event => onDark(event.target.value === 'Dark')}><option>Light</option><option>Dark</option></select></label>
    </section>
    <OpenRouterSetup session={openRouter} onOpenStudyHelp={onOpenStudyHelp} />
    <section className="panel"><header className="panel-header"><div><h2>Your data</h2><p>Export a backup before clearing study records. Uploaded textbook PDFs are stored separately and are not in the JSON backup.</p></div></header>
      <div className="button-row"><button className="button secondary" onClick={onBackup}><ArrowDownToLine size={15}/>Export records backup</button><button className="button danger" disabled={!resetReady} onClick={() => { setOpen(true); setError(''); setTyped('') }}><Trash2 size={15}/>Reset study data</button></div>
      {!resetReady && <p className="detail-line" role="status">Wait for account sync to finish before resetting study data.</p>}
    </section>
    {open && <div className="overlay"><section className="modal study-reset" role="alertdialog" aria-modal="true" aria-labelledby="reset-title">
      <header><h2 id="reset-title">Reset study data</h2><button className="icon" aria-label="Close" disabled={busy} onClick={() => setOpen(false)}><X size={20}/></button></header>
      <p className="detail-line">Choose what to clear. This cannot be undone after the reset syncs to your account.</p>
      <div className="reset-options">
        <label><input type="radio" name="reset-mode" checked={mode === 'progress'} onChange={() => { setMode('progress'); setTyped('') }}/><span><strong>Progress and study time in {programmeName}</strong><small>Reset topic status; remove study sessions, completed plans, reviews, completed assessments and their mistakes. Keep upcoming plans and assessments, notes, goals, resources and credentials.</small></span></label>
        <label><input type="radio" name="reset-mode" checked={mode === 'everything'} onChange={() => { setMode('everything'); setTyped('') }}/><span><strong>Everything in this account</strong><small>Remove all learning records in every programme, school profiles, preferences, diagnostics, lesson progress, credentials, attachments, saved textbook PDFs and the saved OpenRouter key on this browser. Your sign-in account stays.</small></span></label>
      </div>
      {mode === 'progress' && <fieldset className="reset-extras"><legend>Also include</legend>
        <label><input type="checkbox" checked={diagnostics} onChange={event => setDiagnostics(event.target.checked)}/>Diagnostic tests and school checkpoints</label>
        <label><input type="checkbox" checked={lessons} onChange={event => setLessons(event.target.checked)}/>Spanish lesson progress</label>
        <label><input type="checkbox" checked={documents} onChange={event => setDocuments(event.target.checked)}/>Uploaded textbook PDFs and record attachments in this programme</label>
        <label><input type="checkbox" checked={notesAndPlans} onChange={event => setNotesAndPlans(event.target.checked)}/>Study plans, journal notes, goals and tasks</label>
      </fieldset>}
      <p className="detail-line">{count} saved {count === 1 ? 'record' : 'records'} will be removed or reset{mode === 'progress' && !documents ? '; uploaded PDFs will stay' : ''}. Active timers and exam drafts in the selected {mode === 'everything' ? 'account' : 'programme'} will be cleared.</p>
      <label className="reset-phrase">Type <strong>{phrase}</strong> to confirm<input autoComplete="off" value={typed} onChange={event => setTyped(event.target.value)} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <footer><button className="button secondary" disabled={busy} onClick={() => setOpen(false)}>Cancel</button><button className="button danger" disabled={busy || typed !== phrase} onClick={() => void apply()}>{busy ? 'Resetting…' : phrase}</button></footer>
    </section></div>}
  </>
}
