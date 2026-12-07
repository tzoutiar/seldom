import { useRef, useState } from 'react'
import { ReminderList, type Toast } from './screens/ReminderList'
import { NewReminder } from './screens/NewReminder'
import { ReminderPreview } from './screens/ReminderPreview'
import { ReminderDetails } from './screens/ReminderDetails'
import { NotificationsAsk } from './screens/NotificationsAsk'
import { canAskForNotifications, wasAsked } from './data/notifications'
import type { SheetValues } from './components/ReminderSheet'
import { completeReminder, newId, useReminders, type Reminder } from './data/reminders'
import { predict, repeatLabel, type Prediction } from './data/predictions'

type Screen =
  | { name: 'list'; notice?: Toast }
  | { name: 'new' }
  | { name: 'preview'; title: string; prediction: Prediction }
  | { name: 'details'; id: string }
  | { name: 'notify'; after: Toast }

export default function App() {
  const [reminders, setReminders] = useReminders()
  const [screen, setScreen] = useState<Screen>({ name: 'list' })
  // iOS only opens the keyboard if focus happens during the tap itself
  const keyboardPrimer = useRef<HTMLInputElement>(null)

  const toList = (notice?: Toast) => setScreen({ name: 'list', notice })

  function openNew() {
    keyboardPrimer.current?.focus()
    setScreen({ name: 'new' })
  }

  function save(title: string, p: Prediction, v: SheetValues) {
    const reminder: Reminder = {
      id: newId(),
      title,
      image: p.image,
      area: v.area,
      repeat: repeatLabel(v.repeatMonths),
      repeatMonths: v.repeatMonths,
      nextDate: v.nextDate,
      ...(v.note ? { note: v.note } : {}),
    }
    setReminders((list) => [...list, reminder])
    const notice: Toast = { kind: 'saved', reminder }
    // Ask for notifications once, right after the first reminder
    if (canAskForNotifications() && !wasAsked()) setScreen({ name: 'notify', after: notice })
    else toList(notice)
  }

  function update(id: string, patch: Partial<Reminder>) {
    setReminders((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  const current = screen.name === 'details' ? reminders.find((r) => r.id === screen.id) : undefined

  return (
    <>
      <input ref={keyboardPrimer} aria-hidden="true" tabIndex={-1} className="keyboard-primer" />

      {screen.name === 'list' && (
        <ReminderList
          reminders={reminders}
          setReminders={setReminders}
          onAdd={openNew}
          onOpen={(id) => setScreen({ name: 'details', id })}
          notice={screen.notice}
        />
      )}

      {screen.name === 'new' && (
        <NewReminder onClose={() => toList()} onNext={(title) => setScreen({ name: 'preview', title, prediction: predict(title) })} />
      )}

      {screen.name === 'preview' && (
        <ReminderPreview
          title={screen.title}
          prediction={screen.prediction}
          onClose={() => toList()}
          onSave={(values) => save(screen.title, screen.prediction, values)}
        />
      )}

      {screen.name === 'notify' && (
        <NotificationsAsk
          onDone={(result) =>
            toList(
              result === 'on'
                ? { kind: 'info', message: 'Notifications are on' }
                : result === 'failed'
                  ? { kind: 'info', message: "Couldn't turn on notifications" }
                  : screen.after,
            )
          }
        />
      )}

      {screen.name === 'details' && current && (
        <ReminderDetails
          key={current.id}
          reminder={current}
          onChange={(patch) => update(current.id, patch)}
          onClose={() => {
            // Drop an empty note when leaving
            if (current.note !== undefined && !current.note.trim()) update(current.id, { note: undefined })
            toList()
          }}
          onComplete={() => {
            setReminders((list) => list.map((r) => (r.id === current.id ? completeReminder(r) : r)))
            toList({ kind: 'done', reminder: current })
          }}
          onDuplicate={() => {
            const copy = { ...current, id: newId(), doneAt: undefined }
            setReminders((list) => [...list, copy])
            setScreen({ name: 'details', id: copy.id })
          }}
          onDelete={() => {
            setReminders((list) => list.filter((r) => r.id !== current.id))
            toList({ kind: 'deleted', reminder: current })
          }}
        />
      )}
    </>
  )
}
