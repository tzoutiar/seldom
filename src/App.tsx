import { useRef, useState } from 'react'
import { ReminderList } from './screens/ReminderList'
import { NewReminder } from './screens/NewReminder'
import { newId, todayISO, useReminders } from './data/reminders'

type Screen = 'list' | 'new'

export default function App() {
  const [reminders, setReminders] = useReminders()
  const [screen, setScreen] = useState<Screen>('list')
  // iOS only opens the keyboard if focus happens during the tap itself
  const keyboardPrimer = useRef<HTMLInputElement>(null)

  function openNew() {
    keyboardPrimer.current?.focus()
    setScreen('new')
  }

  function create(title: string) {
    // Temporary until the prediction screen exists: save with defaults
    setReminders((list) => [...list, { id: newId(), title, repeat: 'Every year', nextDate: todayISO() }])
    setScreen('list')
  }

  return (
    <>
      <input ref={keyboardPrimer} aria-hidden="true" tabIndex={-1} className="keyboard-primer" />
      {screen === 'list' && <ReminderList reminders={reminders} setReminders={setReminders} onAdd={openNew} />}
      {screen === 'new' && <NewReminder onClose={() => setScreen('list')} onNext={create} />}
    </>
  )
}
