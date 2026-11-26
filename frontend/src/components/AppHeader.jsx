import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { Logo } from './Logo.jsx'
import { Avatar } from './ui.jsx'

/** Cabecera de las pantallas autenticadas, con menú de usuario */
export function AppHeader ({ full = false, leading = null }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function handleOutside (event) {
      if (!menuRef.current?.contains(event.target)) setOpen(false)
    }
    function handleKey (event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  function handleLogout () {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className={`app-header${full ? ' app-header--full' : ''}`}>
      <div className="app-header__inner">
        <div className="app-header__left">
          {leading}
          <Logo />
        </div>

        {user && (
          <div className="user-menu" ref={menuRef}>
            <button
              type="button"
              className="user-menu__trigger"
              aria-haspopup="menu"
              aria-label={`Menú de ${user.name}`}
              aria-expanded={open}
              onClick={() => setOpen(value => !value)}
            >
              <Avatar name={user.name} size="sm" />
              <span className="user-menu__name">{user.name}</span>
            </button>

            {open && (
              <div className="user-menu__dropdown" role="menu">
                <div className="user-menu__info">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <Link role="menuitem" className="user-menu__item" to="/" onClick={() => setOpen(false)}>
                  Mis espacios de trabajo
                </Link>
                <Link role="menuitem" className="user-menu__item" to="/profile" onClick={() => setOpen(false)}>
                  Mi perfil
                </Link>
                <button role="menuitem" type="button" className="user-menu__item user-menu__item--danger" onClick={handleLogout}>
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
