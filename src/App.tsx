import { useRef, useState } from 'react'
import { ReminderList } from './screens/ReminderList'
import { NewReminder } from './screens/NewReminder'
import { ReminderPreview } from './screens/ReminderPreview'
import { newId, useReminders } from './data/reminders'
import { predict, type Prediction } from './data/predictions'

type Screen = { name: 'list'; justSavedId?: string } | { name: 'new' } | { name: 'preview'; title: string; prediction: Prediction }

export default function App() {
  const [reminders, setReminders] = useReminders()
  const [screen, setScreen] = useState<Screen>({ name: 'list' })
  // iOS only opens the keyboard if focus happens during the tap itself
  const keyboardPrimer = useRef<HTMLInputElement>(null)

  function openNew() {
    keyboardPrimer.current?.focus()
    setScreen({ name: 'new' })
  }

  function save(title: string, p: Prediction, note: string) {
    const id = newId()
    setReminders((list) => [
      ...list,
      {
        id,
        title,
        image: p.image,
        area: p.area,
        repeat: p.repeat,
        nextDate: p.nextDate,
        ...(note ? { note } : {}),
      },
    ])
    setScreen({ name: 'list', justSavedId: id })
  }

  const toList = () => setScreen({ name: 'list' })

  return (
    <>
      <input ref={keyboardPrimer} aria-hidden="true" tabIndex={-1} className="keyboard-primer" />
      {screen.name === 'list' && <ReminderList reminders={reminders} setReminders={setReminders} onAdd={openNew} justSavedId={screen.justSavedId} />}
      {screen.name === 'new' && (
        <NewReminder onClose={toList} onNext={(title) => setScreen({ name: 'preview', title, prediction: predict(title) })} />
      )}
      {screen.name === 'preview' && (
        <ReminderPreview
          title={screen.title}
          prediction={screen.prediction}
          onClose={toList}
          onSave={(note) => save(screen.title, screen.prediction, note)}
        />
      )}
    </>
  )
}
