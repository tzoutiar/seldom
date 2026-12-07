import { useState } from 'react'
import close from '../assets/icons/close.svg'
import more from '../assets/icons/more.svg'
import copy from '../assets/icons/copy.svg'
import trash from '../assets/icons/trash.svg'
import { ReminderSheet } from '../components/ReminderSheet'
import { monthsOf, type Reminder } from '../data/reminders'
import { repeatLabel } from '../data/predictions'

type Props = {
  reminder: Reminder
  /** Every edit is saved right away */
  onChange: (patch: Partial<Reminder>) => void
  onClose: () => void
  onComplete: () => void
  onDuplicate: () => void
  onDelete: () => void
}

/** Tap a card → its full ticket: edit, mark done, duplicate, delete */
export function ReminderDetails({ reminder, onChange, onClose, onComplete, onDuplicate, onDelete }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const repeatMonths = monthsOf(reminder)

  return (
    <ReminderSheet
      title={reminder.title}
      image={reminder.image}
      values={{ area: reminder.area, repeatMonths, nextDate: reminder.nextDate, note: reminder.note ?? '' }}
      onArea={(area) => onChange({ area })}
      onRepeat={(months) => onChange({ repeatMonths: months, repeat: repeatLabel(months) })}
      onDate={(nextDate) => onChange({ nextDate })}
      onNote={(note) => onChange({ note })}
      top={
        <>
          <button className="round-button" aria-label="Close" onClick={onClose}>
            <img src={close} width={24} height={24} alt="" />
          </button>
          <button className="round-button" aria-label="More" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            <img src={more} width={24} height={24} alt="" />
          </button>
          {menuOpen && (
            <>
              <div className="menu-backdrop" onClick={() => setMenuOpen(false)} />
              <div className="menu" role="menu">
                <button className="t-body menu__item" role="menuitem" onClick={onDuplicate}>
                  <img src={copy} width={24} height={24} alt="" />
                  Duplicate
                </button>
                <button className="t-body menu__item" role="menuitem" onClick={onDelete}>
                  <img src={trash} width={24} height={24} alt="" />
                  Delete
                </button>
              </div>
            </>
          )}
        </>
      }
      action={{ label: 'Mark done', onClick: onComplete }}
    />
  )
}
