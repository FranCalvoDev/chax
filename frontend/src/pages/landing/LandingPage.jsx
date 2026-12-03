import { Link } from 'react-router'
import { Icon } from '../../components/Icon.jsx'
import { Logo, Wordmark } from '../../components/Logo.jsx'
import { Avatar, RoleBadge } from '../../components/ui.jsx'
import { useInView } from '../../hooks/useInView.js'
import { LiveDemo } from './LiveDemo.jsx'
import '../../styles/landing.css'

const REPO_URL = 'https://github.com/FranCalvoDev/chax'

/* ---------- Ilustraciones de los pasos: usan las mismas piezas que la app ---------- */

function FieldArt () {
  return (
    <div className="art art--field" aria-hidden="true">
      <span className="art__label">Nombre del espacio</span>
      <span className="art__input">Estudio Norte<i className="art__caret" /></span>
      <span className="art__btn">Crear espacio</span>
    </div>
  )
}

function ChannelsArt () {
  return (
    <ul className="art art--channels" aria-hidden="true">
      {['general', 'diseño-web', 'soporte', 'random'].map(name => (
        <li key={name} className={name === 'diseño-web' ? 'is-active' : undefined}>
          <span>#</span>{name}
        </li>
      ))}
    </ul>
  )
}

function MembersArt () {
  return (
    <ul className="art art--members" aria-hidden="true">
      {[['Francisco Calvo', 'owner'], ['Lucía Ferreyra', 'admin'], ['Martín Ruiz', 'member']].map(([name, role]) => (
        <li key={name}>
          <Avatar name={name} size="sm" />
          <span>{name}</span>
          <RoleBadge role={role} />
        </li>
      ))}
    </ul>
  )
}

const STEPS = [
  {
    title: 'Creás tu espacio',
    text: 'Uno por equipo, empresa o proyecto. Nace con un canal #general listo para escribir.',
    art: <FieldArt />
  },
  {
    title: 'Lo ordenás en canales',
    text: 'Un canal por tema: #diseño, #soporte, #random. Cada conversación queda donde corresponde y lo viejo no se mezcla con lo nuevo.',
    art: <ChannelsArt />
  },
  {
    title: 'Sumás a tu equipo',
    text: 'Agregás a tu gente por email (tienen que tener cuenta en Chax) y le das un rol. Cada quien puede hacer lo que le toca.',
    art: <MembersArt />
  }
]

const DETAILS = [
  ['Roles claros', 'Owner, admin o miembro. Sólo los owners y admins crean canales, suman gente y moderan mensajes; el resto escribe y edita lo suyo.'],
  ['Se actualiza solo', 'Los mensajes nuevos aparecen sin recargar. Si se corta la conexión, Chax te avisa y retoma apenas vuelve.'],
  ['Tu cuenta, protegida', 'Confirmás tu email al registrarte, las contraseñas nunca se guardan en texto plano y las sesiones vencen solas.'],
  ['Claro u oscuro', 'Sigue el modo de tu sistema, o lo elegís a mano desde el menú de tu cuenta.'],
  ['En cualquier pantalla', 'Del celular a un monitor ancho. Y la podés agregar a tu pantalla de inicio para abrirla como si fuera una app.'],
  ['Hecha en español', 'Todo el texto, los mensajes de error y los mails están pensados para hablarle a tu equipo en su idioma.']
]

/* ---------- Piezas chicas ---------- */

/** Subrayado dibujado a mano que se traza solo al cargar */
function Scribble () {
  return (
    <svg className="scribble" viewBox="0 0 320 16" aria-hidden="true" focusable="false">
      <path d="M4 10.5C48 4.5 92 13 140 7.5S236 4 316 9" pathLength="1" />
    </svg>
  )
}

/** Flecha de "nota al margen" que apunta a la maqueta */
function NoteArrow () {
  return (
    <svg className="hero__arrow" viewBox="0 0 44 30" aria-hidden="true" focusable="false">
      <path d="M3 5C15 2 31 7 37 23" pathLength="1" />
      <path d="M30 20l7 4 3-8" pathLength="1" />
    </svg>
  )
}

/** Muestra sus hijos de a uno cuando entran en pantalla; cada hijo lleva su --i */
function Reveal ({ as: Tag = 'div', className = '', children }) {
  const [ref, inView] = useInView({ once: true, rootMargin: '0px 0px -12% 0px' })
  return <Tag ref={ref} className={`reveal ${className}`} data-in={inView || undefined}>{children}</Tag>
}

/**
 * Portada de Chax: lo primero que ve quien todavía no inició sesión.
 * Mismos tokens que la app (papel, tinta, pino); el ámbar sólo marca lo "vivo".
 */
export default function LandingPage () {
  const [wordRef, wordIn] = useInView({ once: true, threshold: 0.35 })

  return (
    <div className="landing">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>

      <header className="land-header">
        <div className="land-header__inner">
          <Logo to="/" />
          <nav className="land-nav" aria-label="Secciones">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#detalles">Detalles</a>
          </nav>
          <div className="land-header__actions">
            <Link className="btn btn--ghost btn--sm" to="/login">Ingresar</Link>
            <Link className="btn btn--primary btn--sm land-header__signup" to="/register">Crear cuenta</Link>
          </div>
        </div>
      </header>

      <main id="contenido">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__inner">
            <div className="hero__copy">
              <p className="hero__eyebrow" data-rise style={{ '--d': '0ms' }}>mensajería para equipos</p>

              <h1 id="hero-title" className="hero__title" data-rise style={{ '--d': '90ms' }}>
                Cada conversación,{' '}
                <span className="hero__underline">en su lugar<Scribble /></span>
                <span className="hero__dot" aria-hidden="true" />
              </h1>

              <p className="hero__lede" data-rise style={{ '--d': '200ms' }}>
                Chax ordena a tu equipo en espacios de trabajo y canales por tema. Cada charla tiene su lugar y nadie pierde el hilo entre cien mensajes mezclados.
              </p>

              <div className="hero__actions" data-rise style={{ '--d': '300ms' }}>
                <Link className="btn btn--primary btn--lg" to="/register">
                  Crear mi espacio <Icon name="arrowRight" />
                </Link>
                <Link className="btn btn--secondary btn--lg" to="/login">Ya tengo cuenta</Link>
              </div>

              <ul className="hero__tags" data-rise style={{ '--d': '400ms' }}>
                <li><span aria-hidden="true">#</span> Canales por tema</li>
                <li><span aria-hidden="true">#</span> Roles por persona</li>
                <li><span aria-hidden="true">#</span> Se actualiza solo</li>
              </ul>
            </div>

            <div className="hero__stage" data-rise style={{ '--d': '240ms' }}>
              <p className="hero__note" aria-hidden="true"><NoteArrow /> así se ve un canal</p>
              <LiveDemo />
            </div>
          </div>
        </section>

        <section id="como-funciona" className="land-section" aria-labelledby="steps-title">
          <p className="land-eyebrow">cómo funciona</p>
          <h2 id="steps-title" className="land-title">Tres pasos y tu equipo ya está hablando.</h2>
          <Reveal as="ol" className="steps">
            {STEPS.map((step, index) => (
              <li key={step.title} className="step" style={{ '--i': index }}>
                <span className="step__num" aria-hidden="true">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                {step.art}
              </li>
            ))}
          </Reveal>
        </section>

        <section id="detalles" className="land-section land-section--details" aria-labelledby="details-title">
          <div className="details">
            <div className="details__head">
              <p className="land-eyebrow">detalles</p>
              <h2 id="details-title" className="land-title">Lo que importa, sin vueltas.</h2>
            </div>
            <Reveal as="dl" className="facts">
              {DETAILS.map(([title, text], index) => (
                <div key={title} className="fact" style={{ '--i': index }}>
                  <dt><span aria-hidden="true">#</span>{title}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </Reveal>
          </div>
        </section>
      </main>

      <div className="finale on-dark">
        <section className="cta" aria-labelledby="cta-title">
          <div className={`cta__stage${wordIn ? ' is-in' : ''}`} ref={wordRef}>
            <Wordmark className="cta__word" />
          </div>
          <h2 id="cta-title" className="cta__title">Armá tu primer espacio de trabajo.</h2>
          <p className="cta__text">Crear la cuenta lleva un minuto. Confirmás tu email y ya podés sumar a tu equipo.</p>
          <div className="cta__actions">
            <Link className="btn btn--paper btn--lg" to="/register">
              Crear mi espacio <Icon name="arrowRight" />
            </Link>
            <Link className="btn btn--outline-dark btn--lg" to="/login">Ya tengo cuenta</Link>
          </div>
        </section>

        <footer className="land-footer">
          <span>© 2026 franciscocalvo.dev</span>
          <nav aria-label="Enlaces del pie">
            <Link to="/login">Ingresar</Link>
            <Link to="/register">Crear cuenta</Link>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">Código en GitHub</a>
          </nav>
        </footer>
      </div>
    </div>
  )
}
