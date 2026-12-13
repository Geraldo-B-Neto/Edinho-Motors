import { createPortal } from 'react-dom'
import './Toast.css'

export default function Toast({ toast, actionLabel, onAction, onClose }) {
  return createPortal(
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.message}>
          <span className="toast__check" aria-hidden="true">
            ✓
          </span>
          <p className="toast__msg">{toast.message}</p>
          <button type="button" className="toast__action" onClick={onAction}>
            {actionLabel}
          </button>
          <button type="button" className="toast__close" onClick={onClose} aria-label="Fechar aviso">
            ×
          </button>
        </div>
      )}
    </div>,
    document.body,
  )
}
