import plus from '../assets/icons/plus.svg'
import checkLight from '../assets/icons/check-light.svg'
import './BottomBar.css'

type Toast = { message: string; onUndo?: () => void } | null

type Props = {
  onAdd: () => void
  toast: Toast
}

/** Floating "+" button, plus the "… done · Undo" toast that slides in under it. */
export function BottomBar({ onAdd, toast }: Props) {
  return (
    <div className="bottom-bar">
      <button className="fab" aria-label="New reminder" onClick={onAdd}>
        <span className="fab__glass" aria-hidden="true" />
        <img className="fab__icon" src={plus} width={27} height={27} alt="" />
      </button>

      <div className={`toast ${toast ? 'toast--visible' : ''}`} role="status" aria-live="polite">
        {toast && (
          <>
            <div className="toast__message">
              <span className="toast__chip">
                <img src={checkLight} width={24} height={24} alt="" />
              </span>
              <p className="t-body toast__text">{toast.message}</p>
            </div>
            {toast.onUndo && (
              <button className="t-label toast__undo" onClick={toast.onUndo}>
                Undo
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
