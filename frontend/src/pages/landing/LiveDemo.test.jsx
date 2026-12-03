import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { DEMO_TIMING, LiveDemo, SCRIPT } from './LiveDemo.jsx'

const { gapMs, typingMs, holdMs, initial, visible } = DEMO_TIMING

// Cada paso depende de un efecto de React: hay que avanzar de a un timer por act()
const advance = ms => act(() => vi.advanceTimersByTimeAsync(ms))
async function addNextMessage () {
  await advance(gapMs) // aparece "escribe…"
  await advance(typingMs) // llega el mensaje
}

function setVisibility (state) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('LiveDemo', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    setVisibility('visible')
  })

  it('arranca con parte de la conversación y nunca se ve vacío', () => {
    render(<LiveDemo />)
    SCRIPT.slice(0, initial).forEach(message => expect(screen.getByText(message.text)).toBeInTheDocument())
    expect(screen.queryByText(SCRIPT[initial].text)).not.toBeInTheDocument()
  })

  it('primero muestra quién escribe y después llega el mensaje, resaltado como recién llegado', async () => {
    render(<LiveDemo />)
    await advance(gapMs)
    expect(screen.getByText(/escribe…/)).toBeInTheDocument()

    await advance(typingMs)
    expect(screen.queryByText(/escribe…/)).not.toBeInTheDocument()
    expect(screen.getByText(SCRIPT[initial].text).closest('.message')).toHaveClass('message--fresh')
  })

  it('agrupa mensajes seguidos del mismo autor (sin repetir nombre ni avatar)', () => {
    render(<LiveDemo />)
    // SCRIPT[1] y SCRIPT[2] son de Martín Ruiz
    expect(screen.getByText(SCRIPT[2].text).closest('.message')).toHaveClass('message--grouped')
    expect(screen.getAllByText('Martín Ruiz')).toHaveLength(1)
  })

  it('sólo conserva los últimos mensajes a la vista', async () => {
    render(<LiveDemo />)
    for (let i = 0; i < SCRIPT.length - initial; i++) await addNextMessage()

    expect(screen.getByText(SCRIPT.at(-1).text)).toBeInTheDocument()
    expect(screen.queryByText(SCRIPT[0].text)).not.toBeInTheDocument()
    expect(document.querySelectorAll('.demo .message')).toHaveLength(visible)
  })

  it('al terminar la conversación espera un rato y vuelve a empezar', async () => {
    render(<LiveDemo />)
    for (let i = 0; i < SCRIPT.length - initial; i++) await addNextMessage()
    await advance(holdMs)

    expect(screen.getByText(SCRIPT[0].text)).toBeInTheDocument()
    expect(screen.queryByText(SCRIPT.at(-1).text)).not.toBeInTheDocument()
  })

  it('se pausa con la pestaña oculta y sigue cuando vuelve', async () => {
    render(<LiveDemo />)
    setVisibility('hidden')
    await advance(gapMs * 4)
    expect(screen.queryByText(SCRIPT[initial].text)).not.toBeInTheDocument()

    setVisibility('visible')
    await addNextMessage()
    expect(screen.getByText(SCRIPT[initial].text)).toBeInTheDocument()
  })

  it('con "reducir movimiento" queda quieta, con la conversación completa y sin resaltados', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(query => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {}
    }))
    render(<LiveDemo />)
    SCRIPT.slice(-visible).forEach(message => expect(screen.getByText(message.text)).toBeInTheDocument())

    await advance(gapMs * 3)
    expect(screen.queryByText(/escribe…/)).not.toBeInTheDocument()
    expect(document.querySelector('.message--fresh')).toBeNull()
  })

  it('es decorativa para lectores de pantalla', () => {
    render(<LiveDemo />)
    expect(document.querySelector('.demo')).toHaveAttribute('aria-hidden', 'true')
  })
})
