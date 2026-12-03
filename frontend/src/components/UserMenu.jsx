import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useTheme } from '../hooks/useTheme.js'
import { Icon } from './Icon.jsx'
import { Avatar } from './ui.jsx'

const THEMES = [['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Oscuro']]
const ITEM_SELECTOR = '[role="menuitem"], [role="menuitemradio"]'

/**
 * Menú de la cuenta. Se usa en la cabecera (abre hacia abajo) y al pie de la
 * barra lateral del espacio de trabajo (abre hacia arriba, sobre fondo oscuro).
 * Teclado: flechas para moverse, Escape para cerrar y volver al botón.
 */
export function UserMenu ({ placement = 'down', tone = 'light' }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [theme, setTheme] = useTheme()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const items = () => [...rootRef.current.querySelectorAll(ITEM_SELECTOR)]
    items()[0]?.focus()

    function handleOutside (event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    function handleKey (event) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
        return
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      const list = items()
      const index = list.indexOf(document.activeElement)
      const step = event.key === 'ArrowDown' ? 1 : -1
      list[(index + step + list.length) % list.length]?.focus()
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  if (!user) return null

  function handleLogout () {
    logout()
    navigate('/login', { replace: true })
  }

  const close = () => setOpen(false)

  return (
    <div className={`user-menu user-menu--${placement} user-menu--${tone}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="user-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Cuenta de ${user.name}`}
        onClick={() => setOpen(value => !value)}
      >
        <Avatar name={user.name} size="sm" />
        <span className="user-menu__name">{user.name}</span>
        <Icon name={placement === 'up' ? 'chevronUp' : 'chevronDown'} className="user-menu__chevron" />
      </button>

      {open && (
        <div className="user-menu__dropdown" role="menu" id={menuId} aria-label="Cuenta">
          <div className="user-menu__info">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
          <Link role="menuitem" className="user-menu__item" to="/" onClick={close}>
            <Icon name="grid" /> Mis espacios de trabajo
          </Link>
          <Link role="menuitem" className="user-menu__item" to="/profile" onClick={close}>
            <Icon name="user" /> Mi perfil
          </Link>
          <div className="user-menu__theme" role="group" aria-labelledby={`${menuId}-theme`}>
            <span className="user-menu__label" id={`${menuId}-theme`}>Tema</span>
            <div className="user-menu__segments">
              {THEMES.map(([value, label]) => (
                <button
                  key={value}
                  role="menuitemradio"
                  type="button"
                  aria-checked={theme === value}
                  className="user-menu__segment"
                  onClick={() => setTheme(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <button role="menuitem" type="button" className="user-menu__item user-menu__item--danger" onClick={handleLogout}>
            <Icon name="logout" /> Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
