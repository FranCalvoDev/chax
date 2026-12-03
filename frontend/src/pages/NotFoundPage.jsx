import { Link } from 'react-router'
import { LogoMark } from '../components/Logo.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export default function NotFoundPage () {
  useDocumentTitle('Página no encontrada')
  return (
    <main className="not-found">
      <div className="not-found__body">
        <LogoMark className="logo__mark" />
        <p className="not-found__code">404</p>
        <h1>No encontramos esta página</h1>
        <p className="page__subtitle">Puede que el link esté mal escrito o que la página ya no exista.</p>
        <Link className="btn btn--primary" to="/">Volver al inicio</Link>
      </div>
    </main>
  )
}
