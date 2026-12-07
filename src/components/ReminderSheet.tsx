import type { ReactNode } from 'react'
import caret from '../assets/icons/caret-right.svg'
import notch from '../assets/icons/ticket-notch.svg'
import dash from '../assets/icons/ticket-dash.svg'
import { formatDate, IMAGES, todayISO, type Reminder } from '../data/reminders'
import { AREAS, REPEAT_CHOICES, repeatLabel } from '../data/predictions'
import './ReminderSheet.css'

export type SheetValues = {
  area?: string
  repeatMonths: number
  nextDate: string
  note: string
}

type Props = {
  title: string
  image?: Reminder['image']
  values: SheetValues
  /** Which values are only a default guess (shown grey) */
  guessed?: { repeat?: boolean; date?: boolean }
  onArea: (area: string) => void
  onRepeat: (months: number) => void
  onDate: (iso: string) => void
  onNote: (note: string) => void
  /** Buttons above the ticket (close, more…) */
  top: ReactNode
  /** The big button at the bottom */
  action: { label: string; onClick: () => void }
}

/** The big ticket with editable rows, used for a new reminder and for an existing one */
export function ReminderSheet({ title, image, values, guessed = {}, onArea, onRepeat, onDate, onNote, top, action }: Props) {
  return (
    <main className="sheet-screen">
      <div className="sheet-top">{top}</div>

      <article className="sheet">
        <div className="sheet__upper">
          <div className="sheet__heading">
            {image && (
              <span className="sheet__image">
                <img src={IMAGES[image]} alt="" />
              </span>
            )}
            <h1 className="t-title1 sheet__title">{title}</h1>
          </div>

          <div className="rows">
            <label className="row">
              <span className="t-label row__label">Area</span>
              <span className={`t-body row__value ${values.area ? '' : 'row__value--empty'}`}>{values.area ?? 'Choose'}</span>
              <img className="row__caret" src={caret} width={24} height={24} alt="" />
              {/* Invisible native picker over the row: iOS shows its own menu */}
              <select className="row__picker" value={values.area ?? ''} onChange={(e) => onArea(e.target.value)}>
                <option value="" disabled>
                  Choose
                </option>
                {AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>

            <label className="row">
              <span className="t-label row__label">Repeats</span>
              <span className={`t-body row__value ${guessed.repeat ? 'row__value--empty' : ''}`}>
                {repeatLabel(values.repeatMonths)}
              </span>
              <img className="row__caret" src={caret} width={24} height={24} alt="" />
              <select className="row__picker" value={values.repeatMonths} onChange={(e) => onRepeat(Number(e.target.value))}>
                {[...new Set([...REPEAT_CHOICES, values.repeatMonths])]
                  .sort((a, b) => a - b)
                  .map((m) => (
                    <option key={m} value={m}>
                      {repeatLabel(m)}
                    </option>
                  ))}
              </select>
            </label>

            <label className="row">
              <span className="t-label row__label">Remind on</span>
              <span className={`t-body row__value ${guessed.date ? 'row__value--empty' : ''}`}>{formatDate(values.nextDate)}</span>
              <img className="row__caret" src={caret} width={24} height={24} alt="" />
              <input
                className="row__picker"
                type="date"
                min={todayISO()}
                value={values.nextDate}
                onChange={(e) => e.target.value && onDate(e.target.value)}
              />
            </label>

            <label className="row row--note">
              <span className="t-label row__label">Note</span>
              <textarea
                className="t-body row__note"
                rows={1}
                placeholder="Add a note"
                value={values.note}
                onChange={(e) => onNote(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="sheet__stub" aria-hidden="true">
          <img src={notch} width={12} height={24} alt="" />
          <span className="sheet__perforation">
            <img src={dash} width={337} height={1} alt="" />
          </span>
          <img className="sheet__notch--right" src={notch} width={12} height={24} alt="" />
        </div>

        <div className="sheet__lower">
          <button className="t-label-bold sheet-action" onClick={action.onClick}>
            {action.label}
          </button>
        </div>
      </article>
    </main>
  )
}
