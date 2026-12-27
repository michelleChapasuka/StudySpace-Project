import { useState, type FormEvent } from 'react'
import { RefreshCw, KeyRound, PlugZap, Trash2 } from 'lucide-react'
import type { OpenRouterSession } from './openrouter.ts'

export function OpenRouterSetup({ session, onOpenStudyHelp }: { session: OpenRouterSession; onOpenStudyHelp: () => void }) {
  const [value, setValue] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (await session.connect(value)) setValue('')
  }

  return <section className="panel">
    <header className="panel-header"><div><h2>OpenRouter AI</h2><p>Connect a key to find free text models for maths, science and study questions.</p></div><KeyRound size={18}/></header>
    <p className="detail-line">Your key stays in this tab’s memory until you reload, sign out or disconnect. It is not saved in your study records or backup. StudySpace sends it directly to OpenRouter when you connect or ask a question. Use a key with a spending cap.</p>
    <form className="openrouter-key-form" onSubmit={event => void submit(event)}>
      <label>OpenRouter API key<input type="password" autoComplete="off" spellCheck={false} value={value} onChange={event => setValue(event.target.value)} placeholder="sk-or-v1-…" aria-label="OpenRouter API key" /></label>
      <button className="button primary" disabled={session.busy || !value.trim()}><PlugZap size={15}/>{session.busy ? 'Checking catalog…' : session.connected ? 'Replace key' : 'Connect and find models'}</button>
    </form>
    {session.error && <p className="error" role="alert">{session.error}</p>}
    {session.connected && <div className="openrouter-status"><strong>Connected for this tab</strong><span>{session.models.length} free text chat {session.models.length === 1 ? 'model' : 'models'} passed the price and capability checks.</span><div className="button-row"><button className="button secondary" disabled={session.busy} onClick={() => void session.refresh()}><RefreshCw size={15}/>Refresh models</button><button className="button secondary" onClick={onOpenStudyHelp}>Open AI Study Help</button><button className="text-btn danger" onClick={() => { session.forget(); setValue('') }}><Trash2 size={14}/>Disconnect</button></div></div>}
    <p className="detail-line"><a href="https://openrouter.ai/settings/keys" target="_blank" rel="noreferrer">Create or manage an OpenRouter key</a> · <a href="https://openrouter.ai/docs/api_reference/limits" target="_blank" rel="noreferrer">Free model limits</a></p>
  </section>
}
