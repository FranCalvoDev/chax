import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { usePolling } from './usePolling.js'

function setVisibility (state) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
  document.dispatchEvent(new Event('visibilitychange'))
}

// Avanza el reloj y deja resolver las promesas del poll
const advance = ms => act(() => vi.advanceTimersByTimeAsync(ms))

describe('usePolling', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setVisibility('visible')
  })
  afterEach(() => vi.useRealTimers())

  it('consulta cada intervalo mientras la pestaña está visible', async () => {
    const poll = vi.fn().mockResolvedValue(true)
    renderHook(() => usePolling(poll, 1000))

    await advance(999)
    expect(poll).not.toHaveBeenCalled()
    await advance(1)
    expect(poll).toHaveBeenCalledTimes(1)
    await advance(2000)
    expect(poll).toHaveBeenCalledTimes(3)
  })

  it('se pausa con la pestaña oculta y consulta apenas vuelve', async () => {
    const poll = vi.fn().mockResolvedValue(true)
    renderHook(() => usePolling(poll, 1000))

    act(() => setVisibility('hidden'))
    await advance(10_000)
    expect(poll).not.toHaveBeenCalled()

    act(() => setVisibility('visible'))
    await advance(0)
    expect(poll).toHaveBeenCalledTimes(1)
  })

  it('espera el doble tras cada fallo y vuelve al ritmo normal con un éxito', async () => {
    const poll = vi.fn()
      .mockResolvedValueOnce(false) // t=1000, próximo en 2000
      .mockRejectedValueOnce(new Error('caída')) // t=3000, próximo en 4000
      .mockResolvedValue(true) // t=7000, vuelve a 1000
    renderHook(() => usePolling(poll, 1000))

    await advance(1000)
    expect(poll).toHaveBeenCalledTimes(1)
    await advance(1999)
    expect(poll).toHaveBeenCalledTimes(1)
    await advance(1)
    expect(poll).toHaveBeenCalledTimes(2)
    await advance(4000)
    expect(poll).toHaveBeenCalledTimes(3)
    await advance(1000)
    expect(poll).toHaveBeenCalledTimes(4)
  })

  it('no sigue consultando después de desmontar', async () => {
    const poll = vi.fn().mockResolvedValue(true)
    const { unmount } = renderHook(() => usePolling(poll, 1000))
    unmount()
    await advance(5000)
    expect(poll).not.toHaveBeenCalled()
  })
})
