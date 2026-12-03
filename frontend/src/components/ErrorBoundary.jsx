import { Component } from 'react'
import { useLocation } from 'react-router'
import { LogoMark } from './Logo.jsx'

/**
 * Atrapa errores de render: en vez de una pantalla en blanco muestra un aviso
 * con "Recargar". Se reinicia solo al cambiar de ruta (resetKey).
 */
export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError (error) {
    return { error }
  }

  componentDidCatch (error, info) {
    console.error('[chax] Error de render', error, info.componentStack)
  }

  componentDidUpdate (previousProps) {
    if (this.state.error && previousProps.resetKey !== this.props.resetKey) this.setState({ error: null })
  }

  render () {
    if (!this.state.error) return this.props.children
    return <CrashScreen />
  }
}

function CrashScreen () {
  return (
    <main className="not-found" role="alert">
      <div className="not-found__body">
        <LogoMark className="logo__mark" />
        <h1>Algo se rompió en esta pantalla</h1>
        <p className="page__subtitle">
          No perdiste nada de lo que ya estaba enviado. Recargá la página para seguir; si vuelve a pasar, probá desde el inicio.
        </p>
        <div className="not-found__actions">
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>Recargar</button>
          {/* <a> y no <Link>: sale del árbol roto con una carga limpia */}
          <a className="btn btn--secondary" href="/">Ir al inicio</a>
        </div>
      </div>
    </main>
  )
}

/** Boundary que se reinicia al navegar a otra ruta */
export function RouteErrorBoundary ({ children }) {
  const { pathname } = useLocation()
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>
}
