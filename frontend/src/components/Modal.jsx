import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon.jsx'
import { Button, ErrorAlert } from './ui.jsx'

/**
 * Diálogo modal accesible: se cierra con Escape o clic afuera,
 * enfoca el primer campo al abrir y devuelve el foco al cerrar.
 */
export function Modal ({ title, onClose, children, busy = false }) {
  const titleId = useId()
  const dialogRef = useRef(null)
  // Refs para no re-ejecutar el efecto (y robar el foco) en cada render del padre
  const onCloseRef = useRef(onClose)
  const busyRef = useRef(busy)
  onCloseRef.current = onClose
  busyRef.current = busy

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const firstFocusable = dialogRef.current?.querySelector('input, textarea, select, button:not([data-close])')
    firstFocusable?.focus()

    function handleKey (event) {
      if (event.key === 'Escape' && !busyRef.current) onCloseRef.current()
    }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
      previouslyFocused?.focus?.()
    }
  }, [])

  return createPortal(
    <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !busy) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={dialogRef}>
        <div className="modal__header">
          <h2 className="modal__title" id={titleId}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} disabled={busy} aria-label="Cerrar" data-close>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  )
}

/** Confirmación para acciones destructivas */
export function ConfirmDialog ({
  title,
  children,
  confirmLabel = 'Eliminar',
  onConfirm,
  onClose,
  loading = false,
  error
}) {
  return (
    <Modal title={title} onClose={onClose} busy={loading}>
      <div className="form">
        <div>{children}</div>
        <ErrorAlert error={error} />
        <div className="modal__actions">
          <Button variant="secondary" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  )
}
