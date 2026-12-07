import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import chevron from '../assets/icons/chevron-down.svg'
import earlierDash from '../assets/icons/earlier-dash.svg'
import avatar from '../assets/images/avatar.png'
import plus from '../assets/icons/plus.svg'
import { ReminderCard } from '../components/ReminderCard'
import { BottomBar } from '../components/BottomBar'
import { completeReminder, formatDate, todayISO, type Reminder } from '../data/reminders'
import './ReminderList.css'

const TOAST_MS = 4000

const TODAY = new Date()

function isSameMonth(iso: string, today: Date) {
  return iso.slice(0, 7) === todayISO(today).slice(0, 7)
}

type Props = {
  reminders: Reminder[]
  setReminders: Dispatch<SetStateAction<Reminder[]>>
  onAdd: () => void
  onOpen: (id: string) => void
  /** Something that just happened on another screen, to confirm with a toast */
  notice?: Toast
}

/** reminder = the state before the action, so Undo can put it back */
export type Toast = { kind: 'done' | 'saved' | 'deleted'; reminder: Reminder } | { kind: 'info'; message: string }

export function ReminderList({ reminders, setReminders, onAdd, onOpen, notice }: Props) {
  const [earlierOpen, setEarlierOpen] = useState(true)
  const [toast, setToast] = useState<Toast | null>(notice ?? null)
  const toastTimer = useRef<number | undefined>(undefined)

  const monthName = TODAY.toLocaleDateString('en-US', { month: 'long' })

  /*
    Counter = "this month's plate":
    everything on the screen (this month + carried over in Earlier)
    plus what was already finished this month.
    Done reminders move on to their next date, so they leave the screen but still count.
    So "2 of 6 done" means 4 cards are still waiting on the screen.
  */
  const { thisMonth, earlier, doneCount, totalCount } = useMemo(() => {
    const open = [...reminders].sort((a, b) => a.nextDate.localeCompare(b.nextDate))
    const thisMonth = open.filter((r) => isSameMonth(r.nextDate, TODAY))
    const earlier = open.filter((r) => r.nextDate < todayISO(TODAY) && !isSameMonth(r.nextDate, TODAY))
    const doneThisMonth = reminders.filter((r) => r.doneAt && isSameMonth(r.doneAt, TODAY))
    return {
      thisMonth,
      earlier,
      doneCount: doneThisMonth.length,
      totalCount: thisMonth.length + earlier.length + doneThisMonth.length,
    }
  }, [reminders])

  // Hide the toast after a few seconds
  useEffect(() => {
    if (!toast) return
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_MS)
    return () => window.clearTimeout(toastTimer.current)
  }, [toast])

  function complete(id: string) {
    const target = reminders.find((r) => r.id === id)
    if (!target) return
    setReminders((list) => list.map((r) => (r.id === id ? completeReminder(r) : r)))
    setToast({ kind: 'done', reminder: target })
  }

  function undo() {
    if (!toast || toast.kind === 'info') return
    const { kind, reminder } = toast
    setReminders((list) => {
      if (kind === 'done') return list.map((r) => (r.id === reminder.id ? reminder : r))
      if (kind === 'saved') return list.filter((r) => r.id !== reminder.id)
      return [...list, reminder] // deleted
    })
    setToast(null)
  }

  const toastMessage = !toast
    ? ''
    : toast.kind === 'info'
      ? toast.message
      : toast.kind === 'saved'
      ? `Saved for ${formatDate(toast.reminder.nextDate)}`
      : toast.kind === 'deleted'
        ? `${toast.reminder.title} deleted`
        : `${toast.reminder.title} done`

  // When this month is empty, point to the closest upcoming reminder
  const nextUp = reminders
    .filter((r) => r.nextDate > todayISO(TODAY))
    .sort((a, b) => a.nextDate.localeCompare(b.nextDate))[0]

  // Not built yet: month picker, reminder modal, profile, new reminder
  const notYet = () => {}

  return (
    <main className="list-screen">
      <header className="list-header">
        <button className="list-header__month" onClick={notYet} aria-label="Change month">
          <h1 className="t-large-title">{monthName}</h1>
          <img src={chevron} width={24} height={24} alt="" />
        </button>
        <p className="t-body list-header__progress">
          {reminders.length === 0
            ? 'No reminders yet'
            : totalCount === 0
              ? 'Nothing due this month'
              : `${doneCount} of ${totalCount} done`}
        </p>
        <button className="list-header__avatar" onClick={notYet} aria-label="Profile">
          <img src={avatar} width={42} height={42} alt="" />
        </button>
      </header>

      {totalCount === 0 && (
        <section className="empty">
          {reminders.length === 0 ? (
            <>
              <p className="t-title1 empty__title">Add your first reminder</p>
              <button className="empty__add" aria-label="New reminder" onClick={onAdd}>
                <img src={plus} width={27} height={27} alt="" />
              </button>
            </>
          ) : (
            nextUp && (
              <>
                <p className="t-title1 empty__title">Next up: {nextUp.title}</p>
                <p className="t-body empty__date">{formatDate(nextUp.nextDate)}</p>
              </>
            )
          )}
        </section>
      )}

      <section className="list-body">
        {thisMonth.length > 0 && (
          <div className="card-stack">
            {thisMonth.map((r) => (
              <ReminderCard key={r.id} reminder={r} onOpen={onOpen} onComplete={complete} />
            ))}
          </div>
        )}

        {earlier.length > 0 && (
          <div className="earlier">
            <button
              className="earlier__toggle"
              aria-expanded={earlierOpen}
              onClick={() => setEarlierOpen((v) => !v)}
            >
              <span className="t-label earlier__label">Earlier</span>
              <img className="earlier__line" src={earlierDash} width={275} height={1} alt="" />
              <img
                className={`earlier__chevron ${earlierOpen ? '' : 'earlier__chevron--closed'}`}
                src={chevron}
                width={24}
                height={24}
                alt=""
              />
            </button>
            {earlierOpen && (
              <div className="card-stack">
                {earlier.map((r) => (
                  <ReminderCard key={r.id} reminder={r} onOpen={onOpen} onComplete={complete} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <BottomBar
        onAdd={onAdd}
        toast={toast ? { message: toastMessage, onUndo: toast.kind === 'info' ? undefined : undo } : null}
      />
    </main>
  )
}
