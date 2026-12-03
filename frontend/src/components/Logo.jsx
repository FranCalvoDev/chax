import { Link } from 'react-router'

/** Isotipo de Chax: dos nodos unidos (la idea de "conectar" al equipo) */
export function LogoMark ({ className = 'logo__mark' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#0f766e" />
      <path d="M13 27V13l14 14V13" fill="none" stroke="#ccfbf1" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="13" cy="13" r="3.2" fill="#f59e0b" />
      <circle cx="27" cy="27" r="3.2" fill="#f59e0b" />
    </svg>
  )
}

export function Logo ({ to = '/', inverse = false }) {
  return (
    <Link to={to} className={`logo${inverse ? ' logo--inverse' : ''}`} aria-label="Chax, ir al inicio">
      <LogoMark />
      <span className="logo__text">Chax</span>
    </Link>
  )
}
