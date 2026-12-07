import { useState } from 'react'
import close from '../assets/icons/close.svg'
import caret from '../assets/icons/caret-right.svg'
import notch from '../assets/icons/ticket-notch.svg'
import dash from '../assets/icons/ticket-dash.svg'
import { addMonths, formatDate, IMAGES, todayISO } from '../data/reminders'
import { AREAS, REPEAT_CHOICES, repeatLabel, type Prediction } from '../data/predictions'
import './ReminderPreview.css'

type Props = {
  title: string
  prediction: Prediction
  onClose: () => void
  onSave: (details: Details) => void
}

export type Details = { area?: string; repeatMonths: number; nextDate: string; note: string }

/** After Next: predicted details as a big ticket. Grey values = defaults, not a real match. */
export function ReminderPreview({ title, prediction, onClose, onSave }: Props) {
  const [note, setNote] = useState('')
  const [area, setArea] = useState(prediction.area)
  const [repeatMonths, setRepeatMonths] = useState(prediction.repeatMonths)
  const [nextDate, setNextDate] = useState(prediction.nextDate)
  // A value is "confirmed" (black) if it was predicted or the person picked it; grey = default guess
  const [picked, setPicked] = useState({ repeat: false, date: false })
  const repeatConfirmed = prediction.matched || picked.repeat
  const dateConfirmed = prediction.matched || picked.date

  function changeRepeat(months: number) {
    setRepeatMonths(months)
    setPicked((p) => ({ ...p, repeat: true }))
    // Until a date is picked by hand, the date follows the repeat
    if (!picked.date) setNextDate(addMonths(todayISO(), months))
  }

  return (
    <main className="preview-screen">
      <div className="preview-top">
        <button className="preview-close" aria-label="Close" onClick={onClose}>
          <img src={close} width={24} height={24} alt="" />
        </button>
      </div>

      <article className="sheet">
        <div className="sheet__upper">
          <div className="sheet__heading">
            {prediction.image && (
              <span className="sheet__image">
                <img src={IMAGES[prediction.image]} alt="" />
              </span>
            )}
            <h1 className="t-title1 sheet__title">{title}</h1>
          </div>

          <div className="rows">
            <label className="row">
              <span className="t-label row__label">Area</span>
              <span className={`t-body row__value ${area ? '' : 'row__value--empty'}`}>{area ?? 'Choose'}</span>
              <img className="row__caret" src={caret} width={24} height={24} alt="" />
              {/* Invisible native picker over the row: iOS shows its own menu */}
              <select className="row__picker" value={area ?? ''} onChange={(e) => setArea(e.target.value || undefined)}>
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
              <span className={`t-body row__value ${repeatConfirmed ? '' : 'row__value--empty'}`}>
                {repeatLabel(repeatMonths)}
              </span>
              <img className="row__caret" src={caret} width={24} height={24} alt="" />
              <select className="row__picker" value={repeatMonths} onChange={(e) => changeRepeat(Number(e.target.value))}>
                {[...new Set([...REPEAT_CHOICES, repeatMonths])]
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
              <span className={`t-body row__value ${dateConfirmed ? '' : 'row__value--empty'}`}>{formatDate(nextDate)}</span>
              <img className="row__caret" src={caret} width={24} height={24} alt="" />
              <input
                className="row__picker"
                type="date"
                min={todayISO()}
                value={nextDate}
                onChange={(e) => {
                  if (!e.target.value) return
                  setNextDate(e.target.value)
                  setPicked((p) => ({ ...p, date: true }))
                }}
              />
            </label>
            <label className="row row--note">
              <span className="t-label row__label">Note</span>
              <textarea
                className="t-body row__note"
                rows={1}
                placeholder="Add a note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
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
          <button className="t-label-bold save-button" onClick={() => onSave({ area, repeatMonths, nextDate, note: note.trim() })}>
            Save
          </button>
        </div>
      </article>
    </main>
  )
}
