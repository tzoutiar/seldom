import { useEffect, useMemo, useRef, useState } from 'react'
import chevron from '../assets/icons/chevron-down.svg'
import earlierDash from '../assets/icons/earlier-dash.svg'
import avatar from '../assets/images/avatar.png'
import { ReminderCard } from '../components/ReminderCard'
import { BottomBar } from '../components/BottomBar'
import { sampleReminders, TODAY, type Reminder } from '../data/reminders'
import './ReminderList.css'

const TOAST_MS = 4000

function isSameMonth(iso: string, today: Date) {
  const d = new Date(iso)
  return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth()
}

export function ReminderList() {
  const [reminders, setReminders] = useState<Reminder[]>(sampleReminders)
  const [earlierOpen, setEarlierOpen] = useState(true)
  const [lastDone, setLastDone] = useState<Reminder | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const monthName = TODAY.toLocaleDateString('en-US', { month: 'long' })

  /*
    Counter = "this month's plate":
    everything on the screen (this month + carried over in Earlier)
    plus what was already finished this month.
    So "2 of 6 done" means 4 cards are still waiting on the screen.
  */
  const { thisMonth, earlier, doneCount, totalCount } = useMemo(() => {
    const open = reminders.filter((r) => !r.doneAt)
    const thisMonth = open.filter((r) => isSameMonth(r.nextDate, TODAY))
    const earlier = open.filter((r) => new Date(r.nextDate) < TODAY && !isSameMonth(r.nextDate, TODAY))
    const doneThisMonth = reminders.filter((r) => r.doneAt && isSameMonth(r.doneAt, TODAY))
    return {
      thisMonth,
      earlier,
      doneCount: doneThisMonth.length,
      totalCount: thisMonth.length + earlier.length + doneThisMonth.length,
    }
  }, [reminders])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  function complete(id: string) {
    const target = reminders.find((r) => r.id === id)
    if (!target) return
    setReminders((list) => list.map((r) => (r.id === id ? { ...r, doneAt: TODAY.toISOString().slice(0, 10) } : r)))
    setLastDone(target)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setLastDone(null), TOAST_MS)
  }

  function undo() {
    if (!lastDone) return
    setReminders((list) => list.map((r) => (r.id === lastDone.id ? lastDone : r)))
    setLastDone(null)
    window.clearTimeout(toastTimer.current)
  }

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
          {doneCount} of {totalCount} done
        </p>
        <button className="list-header__avatar" onClick={notYet} aria-label="Profile">
          <img src={avatar} width={42} height={42} alt="" />
        </button>
      </header>

      <section className="list-body">
        {thisMonth.length > 0 && (
          <div className="card-stack">
            {thisMonth.map((r) => (
              <ReminderCard key={r.id} reminder={r} onOpen={notYet} onComplete={complete} />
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
                  <ReminderCard key={r.id} reminder={r} onOpen={notYet} onComplete={complete} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <BottomBar
        onAdd={notYet}
        toast={lastDone ? { message: `${lastDone.title} done`, onUndo: undo } : null}
      />
    </main>
  )
}
