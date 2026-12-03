import { Icon } from './Icon.jsx'
import { Logo } from './Logo.jsx'

const FEATURES = [
  { icon: 'grid', text: 'Organizá a tu equipo en espacios de trabajo independientes.' },
  { icon: 'hash', text: 'Separá las conversaciones por tema con canales.' },
  { icon: 'shield', text: 'Roles de owner, admin y miembro para controlar quién hace qué.' }
]

/** Layout de dos columnas para registro, login y recuperación de cuenta */
export function AuthLayout ({ title, subtitle, children }) {
  return (
    <div className="auth">
      <aside className="auth__aside">
        <Logo to="/login" inverse />
        <div className="auth__pitch">
          <h2>Las conversaciones de tu equipo, en un solo lugar.</h2>
          <p>Chax reúne a tu equipo en espacios de trabajo con canales temáticos y mensajes ordenados.</p>
        </div>
        <ul className="auth__features">
          {FEATURES.map(feature => (
            <li key={feature.icon}><Icon name={feature.icon} />{feature.text}</li>
          ))}
        </ul>
      </aside>

      <main className="auth__main">
        <div className="auth__panel">
          <div className="auth__mobile-logo"><Logo to="/login" /></div>
          <h1 className="auth__title">{title}</h1>
          {subtitle && <p className="auth__subtitle">{subtitle}</p>}
          {children}
        </div>
      </main>
    </div>
  )
}
