import { useState } from 'react'
import close from '../assets/icons/close.svg'
import { ReminderSheet, type SheetValues } from '../components/ReminderSheet'
import { addMonths, todayISO } from '../data/reminders'
import type { Prediction } from '../data/predictions'

type Props = {
  title: string
  prediction: Prediction
  onClose: () => void
  onSave: (values: SheetValues) => void
}

/** After Next: predicted details. Grey values = default guess, not a real match. */
export function ReminderPreview({ title, prediction, onClose, onSave }: Props) {
  const [values, setValues] = useState<SheetValues>({
    area: prediction.area,
    repeatMonths: prediction.repeatMonths,
    nextDate: prediction.nextDate,
    note: '',
  })
  const [picked, setPicked] = useState({ repeat: false, date: false })

  return (
    <ReminderSheet
      title={title}
      image={prediction.image}
      values={values}
      guessed={{ repeat: !prediction.matched && !picked.repeat, date: !prediction.matched && !picked.date }}
      onArea={(area) => setValues((v) => ({ ...v, area }))}
      onRepeat={(months) => {
        // Until a date is picked by hand, the date follows the repeat
        setValues((v) => ({ ...v, repeatMonths: months, ...(picked.date ? {} : { nextDate: addMonths(todayISO(), months) }) }))
        setPicked((p) => ({ ...p, repeat: true }))
      }}
      onDate={(nextDate) => {
        setValues((v) => ({ ...v, nextDate }))
        setPicked((p) => ({ ...p, date: true }))
      }}
      onNote={(note) => setValues((v) => ({ ...v, note }))}
      top={
        <button className="round-button" aria-label="Close" onClick={onClose}>
          <img src={close} width={24} height={24} alt="" />
        </button>
      }
      action={{ label: 'Save', onClick: () => onSave({ ...values, note: values.note.trim() }) }}
    />
  )
}
