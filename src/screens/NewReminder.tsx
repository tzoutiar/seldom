import { useEffect, useRef, useState } from 'react'
import close from '../assets/icons/close.svg'
import './NewReminder.css'

/** Grey hints that rotate while the field is empty */
const HINTS = ['e.g. dentist', 'e.g. passport renewal', 'e.g. boiler service', 'e.g. smoke alarm battery', 'e.g. call grandma']
const HINT_MS = 2500

type Props = {
  onClose: () => void
  onNext: (title: string) => void
}

/** "+" → "What should I remember?" — type a name, tap Next */
export function NewReminder({ onClose, onNext }: Props) {
  const [title, setTitle] = useState('')
  const [hint, setHint] = useState(0)
  const [keyboardInset, setKeyboardInset] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const trimmed = title.trim()

  // Rotate the hint only while the field is empty
  useEffect(() => {
    if (trimmed) return
    const t = window.setInterval(() => setHint((h) => (h + 1) % HINTS.length), HINT_MS)
    return () => window.clearInterval(t)
  }, [trimmed])

  // Keep the Next button right above the iPhone keyboard
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const update = () => setKeyboardInset(Math.max(0, window.innerHeight - vv.height - vv.offsetTop))
    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function submit() {
    if (trimmed) onNext(trimmed)
  }

  return (
    <main className="new-screen">
      <header className="new-header">
        <button className="new-header__close" aria-label="Close" onClick={onClose}>
          <img src={close} width={24} height={24} alt="" />
        </button>
        <h1 className="t-large-title new-header__title">What should I remember?</h1>
      </header>

      <form
        className="new-form"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label className="new-input">
          <span className="visually-hidden">Reminder name</span>
          <input
            ref={inputRef}
            className="t-body new-input__field"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={HINTS[hint]}
            enterKeyHint="next"
            autoCapitalize="sentences"
            autoComplete="off"
            maxLength={60}
          />
        </label>

        <div className="new-actions" style={{ bottom: keyboardInset }}>
          <button
            type="submit"
            className={`t-label-bold new-next ${trimmed ? 'new-next--ready' : ''}`}
            disabled={!trimmed}
          >
            Next
          </button>
        </div>
      </form>
    </main>
  )
}
