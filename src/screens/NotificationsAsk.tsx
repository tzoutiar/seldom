import { useState } from 'react'
import back from '../assets/icons/chevron-left.svg'
import { enableNotifications, markAsked, type EnableResult } from '../data/notifications'
import './NotificationsAsk.css'

type Props = {
  onDone: (result: EnableResult | 'skipped') => void
}

/** Shown once, right after the first reminder is saved */
export function NotificationsAsk({ onDone }: Props) {
  const [busy, setBusy] = useState(false)

  async function sure() {
    setBusy(true)
    markAsked()
    onDone(await enableNotifications())
  }

  function notNow() {
    markAsked()
    onDone('skipped')
  }

  return (
    <main className="ask-screen">
      <header className="ask-header">
        <button className="round-button" aria-label="Back" onClick={notNow}>
          <img src={back} width={24} height={24} alt="" />
        </button>
        <h1 className="t-large-title ask-header__title">Let me send you notifications</h1>
        <p className="t-body ask-header__sub">No spam, I promise</p>
      </header>

      <div className="ask-actions">
        <button className="t-label-bold new-next new-next--ready" onClick={sure} disabled={busy}>
          {busy ? 'One moment…' : 'Sure'}
        </button>
        <button className="t-label-bold ask-later" onClick={notNow} disabled={busy}>
          Not now
        </button>
      </div>
    </main>
  )
}
