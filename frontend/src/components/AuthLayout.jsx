import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Logo } from './Logo.jsx'
import { Avatar } from './ui.jsx'

/* Conversación de muestra: muestra el producto en vez de describirlo */
const MOCK_CHANNELS = ['general', 'diseño-web', 'soporte', 'random']
const MOCK_MESSAGES = [
  { author: 'Lucía Ferreyra', time: '09:12', text: 'Subí los wireframes nuevos del alta. ¿Los miran antes de la daily?' },
  { author: 'Martín Ruiz', time: '09:14', text: 'Dale. El flujo me cierra mucho más así.' },
  { author: 'Martín Ruiz', time: '09:14', text: 'Lo único: en mobile el botón de "Continuar" queda muy abajo.', grouped: true },
  { author: 'Sofía Benítez', time: '09:21', text: 'Lo subo arriba del pliegue hoy y les aviso por acá.' }
]

function MockWindow () {
  return (
    <div className="mock" aria-hidden="true">
      <div className="mock__side">
        <span className="mock__ws">Estudio Norte</span>
        <span className="mock__label">Canales</span>
        {MOCK_CHANNELS.map(name => (
          <span key={name} className={`mock__channel${name === 'diseño-web' ? ' mock__channel--active' : ''}`}>
            <span className="mock__hash">#</span>{name}
          </span>
        ))}
      </div>
      <div className="mock__pane">
        <div className="mock__head"><span className="mock__hash">#</span>diseño-web</div>
        <div className="mock__body">
          <div className="messages__day"><span>Hoy</span></div>
          {MOCK_MESSAGES.map((message, index) => (
            <div key={index} className={`message${message.grouped ? ' message--grouped' : ''}`}>
              <div className="message__gutter">{!message.grouped && <Avatar name={message.author} />}</div>
              <div className="message__body">
                {!message.grouped && (
                  <div className="message__head">
                    <span className="message__author">{message.author}</span>
                    <span className="message__time">{message.time}</span>
                  </div>
                )}
                <p className="message__content">{message.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mock__composer">Mensaje en #diseño-web</div>
      </div>
    </div>
  )
}

/** Layout de dos columnas para registro, login y recuperación de cuenta */
export function AuthLayout ({ title, subtitle, children }) {
  useDocumentTitle(title)
  return (
    <div className="auth">
      <aside className="auth__aside on-dark">
        <Logo to="/login" inverse />
        <div className="auth__showcase">
          <p className="auth__lede">Las conversaciones de tu equipo, ordenadas por tema.</p>
          <MockWindow />
        </div>
        <p className="auth__fine">Espacios de trabajo · canales · roles por persona</p>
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
