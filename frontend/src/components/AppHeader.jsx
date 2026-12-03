import { Logo } from './Logo.jsx'
import { UserMenu } from './UserMenu.jsx'

/** Cabecera de las pantallas autenticadas (inicio, perfil, formularios, ajustes) */
export function AppHeader () {
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Logo />
        <UserMenu />
      </div>
    </header>
  )
}
