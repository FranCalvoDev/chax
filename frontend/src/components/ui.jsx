import { useId } from 'react'
import { colorFor, initials } from '../utils/format.js'
import { Icon } from './Icon.jsx'

/* ---------- Botón ---------- */
export function Button ({
  variant = 'primary',
  size,
  block = false,
  loading = false,
  loadingText,
  disabled,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const classes = ['btn', `btn--${variant}`, size && `btn--${size}`, block && 'btn--block', className]
    .filter(Boolean)
    .join(' ')
  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {loading && loadingText ? loadingText : children}
    </button>
  )
}

/* ---------- Campo de formulario (input, textarea o select) ---------- */
export function Field ({ label, hint, error, as = 'input', maxLength, value, children, ...props }) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const Control = as
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="field">
      <div className="field__row">
        <label className="field__label" htmlFor={id}>{label}</label>
        {maxLength && as === 'textarea' && (
          <span className="field__hint" aria-live="polite">{String(value ?? '').length}/{maxLength}</span>
        )}
      </div>
      <Control
        id={id}
        className="input"
        value={value}
        maxLength={maxLength}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        {...props}
      >
        {children}
      </Control>
      {hint && !error && <span id={hintId} className="field__hint">{hint}</span>}
      {error && <span id={errorId} className="field__error">{error}</span>}
    </div>
  )
}

/* ---------- Alerta inline ---------- */
export function Alert ({ type = 'info', children }) {
  if (!children) return null
  return (
    <div className={`alert alert--${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <div>{children}</div>
    </div>
  )
}

/** Muestra el mensaje de un ApiError (o cualquier Error) */
export function ErrorAlert ({ error }) {
  if (!error) return null
  return <Alert type="error">{error.message}</Alert>
}

/* ---------- Carga ---------- */
export function Spinner () {
  return <span className="spinner" aria-hidden="true" />
}

export function LoadingBlock ({ label = 'Cargando…' }) {
  return (
    <div className="loading-block" role="status">
      <Spinner />
      <span>{label}</span>
    </div>
  )
}

/* ---------- Avatar con iniciales ---------- */
export function Avatar ({ name, size }) {
  return (
    <span
      className={`avatar${size ? ` avatar--${size}` : ''}`}
      style={{ backgroundColor: colorFor(name) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}

/* ---------- Estado vacío ---------- */
export function EmptyState ({ icon = 'chat', title, children, action, center = false }) {
  return (
    <div className={`empty-state${center ? ' empty-state--center' : ''}`}>
      <span className="empty-state__icon"><Icon name={icon} /></span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

/* ---------- Badge de rol ---------- */
const ROLE_TEXT = { owner: 'Owner', admin: 'Admin', member: 'Miembro' }

export function RoleBadge ({ role }) {
  return <span className={`badge badge--${role}`}>{ROLE_TEXT[role] ?? role}</span>
}
