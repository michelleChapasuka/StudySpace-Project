import { useState, type FormEvent } from 'react'
import { RefreshCw, KeyRound, PlugZap, Trash2 } from 'lucide-react'
import type { OpenRouterSession } from './openrouter.ts'

export function OpenRouterSetup({ session, onOpenStudyHelp }: { session: OpenRouterSession; onOpenStudyHelp: () => void }) {
  const [value, setValue] = useState('')
  const [remember, setRemember] = useState(true)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (await session.connect(value, remember)) setValue('')
  }

  return <section className="panel">
    <header className="panel-header"><div><h2>OpenRouter AI</h2><p>Connect a key to find free text models for maths, science and study questions.</p></div><KeyRound size={18}/></header>
    <p className="detail-line">With Remember on, your key is saved in this browser profile and reconnects after a refresh. It is not put in GitHub, study records, account sync or backups. Anyone who can use this browser profile can use the saved key. StudySpace sends it directly to OpenRouter when connecting or asking a question. Use a key with a spending cap.</p>
    <form className="openrouter-key-form" onSubmit={event => void submit(event)}>
      <label>OpenRouter API key<input type="password" autoComplete="off" spellCheck={false} value={value} onChange={event => setValue(event.target.value)} placeholder="sk-or-v1-…" aria-label="OpenRouter API key" /></label>
      <label className="openrouter-remember"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} />Remember on this browser</label>
      <button className="button primary" disabled={session.busy || !value.trim()}><PlugZap size={15}/>{session.busy ? 'Checking…' : session.connected ? 'Replace key' : 'Connect and find models'}</button>
    </form>
    {session.restoring && <p className="detail-line" role="status">Checking for a saved key…</p>}
    {session.error && <p className="error" role="alert">{session.error}</p>}
    {(session.connected || session.saved) && <div className="openrouter-status"><strong>{session.connected ? session.saved ? 'Connected · remembered on this browser' : 'Connected for this tab' : 'Saved key found on this browser'}</strong>{session.connected && <span>{session.models.length} free text chat {session.models.length === 1 ? 'model' : 'models'} passed the price and capability checks.</span>}<div className="button-row"><button className="button secondary" disabled={session.busy} onClick={() => void session.refresh()}><RefreshCw size={15}/>{session.connected ? 'Refresh models' : 'Try saved key'}</button>{session.connected && <button className="button secondary" onClick={onOpenStudyHelp}>Open AI Study Help</button>}<button className="text-btn danger" disabled={session.busy} onClick={() => { void session.forget(); setValue('') }}><Trash2 size={14}/>{session.saved ? 'Remove saved key' : 'Disconnect'}</button></div></div>}
    <p className="detail-line"><a href="https://openrouter.ai/settings/keys" target="_blank" rel="noreferrer">Create or manage an OpenRouter key</a> · <a href="https://openrouter.ai/docs/api_reference/limits" target="_blank" rel="noreferrer">Free model limits</a></p>
  </section>
}
