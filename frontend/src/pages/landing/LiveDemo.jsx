import { useEffect, useState } from 'react'
import { Avatar } from '../../components/ui.jsx'
import { usePageVisible, useReducedMotion } from '../../hooks/useBrowserState.js'
import { useInView } from '../../hooks/useInView.js'

const CHANNELS = ['general', 'diseño-web', 'soporte', 'random']

/** Guion de la conversación de ejemplo (lo que "escribe" el equipo) */
export const SCRIPT = [
  { author: 'Lucía Ferreyra', time: '09:12', text: 'Subí los wireframes nuevos del alta. ¿Los miran antes de la daily?' },
  { author: 'Martín Ruiz', time: '09:14', text: 'Dale. El flujo me cierra mucho más así.' },
  { author: 'Martín Ruiz', time: '09:14', text: 'Lo único: en mobile el botón de "Continuar" queda muy abajo.' },
  { author: 'Sofía Benítez', time: '09:21', text: 'Lo subo arriba del pliegue hoy y les aviso por acá.' },
  { author: 'Lucía Ferreyra', time: '09:23', text: 'Perfecto. Cuando esté lo paso a #soporte para que lo prueben.' },
  { author: 'Diego Paz', time: '09:26', text: 'Yo lo pruebo en el Android viejo, que ahí siempre se rompe algo.' }
]

export const DEMO_TIMING = {
  visible: 4, // mensajes que caben a la vez
  initial: 3, // mensajes con los que arranca (nunca se ve vacío)
  typingMs: 1300,
  gapMs: 2100,
  holdMs: 4200 // pausa al terminar, antes de volver a empezar
}

/**
 * Canal de ejemplo que se escribe solo: aparece "está escribiendo…" y después
 * llega el mensaje con la barra ámbar de "recién llegado" (igual que en la app).
 *
 * Es decorativo (aria-hidden): el mismo contenido está explicado en el texto de
 * la página. Se detiene si la pestaña está oculta o la maqueta fuera de pantalla,
 * y con "reducir movimiento" queda quieta con la conversación completa.
 */
export function LiveDemo () {
  const reduced = useReducedMotion()
  const pageVisible = usePageVisible()
  const [ref, inView] = useInView()
  const [count, setCount] = useState(DEMO_TIMING.initial)
  const [typing, setTyping] = useState(false)

  const running = pageVisible && inView && !reduced
  const finished = count >= SCRIPT.length

  useEffect(() => {
    if (!running) {
      setTyping(false) // si se pausa a mitad de "escribiendo", no queda colgado
      return
    }
    const wait = typing ? DEMO_TIMING.typingMs : finished ? DEMO_TIMING.holdMs : DEMO_TIMING.gapMs
    const timer = setTimeout(() => {
      if (typing) {
        setTyping(false)
        setCount(value => value + 1)
      } else if (finished) {
        setCount(DEMO_TIMING.initial)
      } else {
        setTyping(true)
      }
    }, wait)
    return () => clearTimeout(timer)
  }, [running, typing, finished])

  const shown = reduced ? SCRIPT.length : count
  const start = Math.max(0, shown - DEMO_TIMING.visible)
  const messages = SCRIPT.slice(start, shown)
  const next = SCRIPT[shown]

  return (
    <div className="mock demo" ref={ref} aria-hidden="true">
      <div className="mock__side">
        <span className="mock__ws">Estudio Norte</span>
        <span className="mock__label">Canales</span>
        {CHANNELS.map(name => (
          <span key={name} className={`mock__channel${name === 'diseño-web' ? ' mock__channel--active' : ''}`}>
            <span className="mock__hash">#</span>{name}
          </span>
        ))}
      </div>

      <div className="mock__pane">
        <div className="mock__head"><span className="mock__hash">#</span>diseño-web</div>

        <div className="mock__body">
          {messages.map((message, offset) => {
            const index = start + offset
            const grouped = offset > 0 && messages[offset - 1].author === message.author
            const fresh = !reduced && index === shown - 1 && shown > DEMO_TIMING.initial
            return (
              <div key={index} className={`message${grouped ? ' message--grouped' : ''}${fresh ? ' message--fresh' : ''}`}>
                <div className="message__gutter">{!grouped && <Avatar name={message.author} />}</div>
                <div className="message__body">
                  {!grouped && (
                    <div className="message__head">
                      <span className="message__author">{message.author}</span>
                      <span className="message__time">{message.time}</span>
                    </div>
                  )}
                  <p className="message__content">{message.text}</p>
                </div>
              </div>
            )
          })}

          {typing && next && (
            <div className="demo__typing">
              <Avatar name={next.author} />
              <span className="demo__typing-body">
                <span className="demo__dots"><i /><i /><i /></span>
                {next.author.split(' ')[0]} escribe…
              </span>
            </div>
          )}
        </div>

        <div className="mock__composer">Mensaje en #diseño-web</div>
      </div>
    </div>
  )
}
