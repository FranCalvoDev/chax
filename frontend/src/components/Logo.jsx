import { Link } from 'react-router'
import { MARK_DOT, MARK_PATH, WORDMARK_DOT, WORDMARK_PATH, WORDMARK_VIEWBOX } from './logoPaths.js'

/** Isotipo: la "C" manuscrita sobre pino, con el punto ámbar de "en vivo" */
export function LogoMark ({ className = 'logo__mark' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="9" fill="#1e4d45" />
      <path d={MARK_PATH} fill="#f6f4ef" />
      <circle {...MARK_DOT} fill="#e39a2f" />
    </svg>
  )
}

/** Wordmark manuscrito "Chax"; toma el color del texto (currentColor) */
export function Wordmark ({ className = 'logo__word' }) {
  return (
    <svg className={className} viewBox={WORDMARK_VIEWBOX} aria-hidden="true">
      <path d={WORDMARK_PATH} fill="currentColor" />
      <circle {...WORDMARK_DOT} fill="#e39a2f" />
    </svg>
  )
}

export function Logo ({ to = '/', inverse = false }) {
  return (
    <Link to={to} className={`logo${inverse ? ' logo--inverse' : ''}`} aria-label="Chax, ir al inicio">
      <Wordmark />
    </Link>
  )
}
