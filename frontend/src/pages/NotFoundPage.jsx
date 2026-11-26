import { Link } from 'react-router'
import { LogoMark } from '../components/Logo.jsx'

export default function NotFoundPage () {
  return (
    <main className="not-found">
      <div className="form" style={{ alignItems: 'center' }}>
        <LogoMark className="logo__mark" />
        <p className="not-found__code">404</p>
        <h1>No encontramos esta página</h1>
        <p className="page__subtitle">Puede que el link esté mal escrito o que la página ya no exista.</p>
        <Link className="btn btn--primary" to="/">Volver al inicio</Link>
      </div>
    </main>
  )
}
