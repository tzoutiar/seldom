import notch from '../assets/icons/ticket-notch.svg'
import dash from '../assets/icons/ticket-dash.svg'
import bell from '../assets/icons/bell.svg'
import checkCircle from '../assets/icons/check-circle.svg'
import { formatShortDate, IMAGES, type Reminder } from '../data/reminders'
import './ReminderCard.css'

type Props = {
  reminder: Reminder
  onOpen: (id: string) => void
  onComplete: (id: string) => void
}

/** "Ticket" card: title on top, perforation, repeat + next date + complete button below. */
export function ReminderCard({ reminder, onOpen, onComplete }: Props) {
  return (
    <div className="card" role="button" tabIndex={0} onClick={() => onOpen(reminder.id)}>
      <div className="card__upper">
        <div className="card__heading">
          {reminder.image && (
            <span className="card__icon">
              <img src={IMAGES[reminder.image]} alt="" />
            </span>
          )}
          <p className="card__title t-title2">{reminder.title}</p>
        </div>
      </div>

      <div className="card__stub" aria-hidden="true">
        <img className="card__notch" src={notch} width={12} height={24} alt="" />
        <span className="card__perforation">
          <img src={dash} width={337} height={1} alt="" />
        </span>
        <img className="card__notch card__notch--right" src={notch} width={12} height={24} alt="" />
      </div>

      <div className="card__lower">
        <div className="card__meta">
          <span className="t-label card__meta-text">{reminder.repeat}</span>
          <span className="card__next">
            <img src={bell} width={14} height={14} alt="" />
            <span className="t-label card__meta-text">{formatShortDate(reminder.nextDate)}</span>
          </span>
        </div>
        <button
          className="card__complete"
          aria-label={`Mark “${reminder.title}” as done`}
          onClick={(e) => {
            e.stopPropagation()
            onComplete(reminder.id)
          }}
        >
          <img src={checkCircle} width={24} height={24} alt="" />
        </button>
      </div>
    </div>
  )
}
