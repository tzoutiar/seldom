import { useState } from 'react'
import close from '../assets/icons/close.svg'
import caret from '../assets/icons/caret-right.svg'
import notch from '../assets/icons/ticket-notch.svg'
import dash from '../assets/icons/ticket-dash.svg'
import { formatDate, IMAGES } from '../data/reminders'
import type { Prediction } from '../data/predictions'
import './ReminderPreview.css'

type Props = {
  title: string
  prediction: Prediction
  onClose: () => void
  onSave: (note: string) => void
}

/** After Next: predicted details as a big ticket. Grey values = defaults, not a real match. */
export function ReminderPreview({ title, prediction, onClose, onSave }: Props) {
  const [note, setNote] = useState('')
  const guessed = !prediction.matched

  // Editing Area / Repeats / Remind on comes in the next step
  const notYet = () => {}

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
            <button className="row" onClick={notYet}>
              <span className="t-label row__label">Area</span>
              <span className={`t-body row__value ${prediction.area ? '' : 'row__value--empty'}`}>
                {prediction.area ?? 'Choose'}
              </span>
              <img className="row__caret" src={caret} width={24} height={24} alt="" />
            </button>
            <button className="row" onClick={notYet}>
              <span className="t-label row__label">Repeats</span>
              <span className={`t-body row__value ${guessed ? 'row__value--empty' : ''}`}>{prediction.repeat}</span>
              <img className="row__caret" src={caret} width={24} height={24} alt="" />
            </button>
            <button className="row" onClick={notYet}>
              <span className="t-label row__label">Remind on</span>
              <span className={`t-body row__value ${guessed ? 'row__value--empty' : ''}`}>
                {formatDate(prediction.nextDate)}
              </span>
              <img className="row__caret" src={caret} width={24} height={24} alt="" />
            </button>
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
          <button className="t-label-bold save-button" onClick={() => onSave(note.trim())}>
            Save
          </button>
        </div>
      </article>
    </main>
  )
}
