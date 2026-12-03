import { useEffect, useRef } from 'react'

const canPoll = () => document.visibilityState === 'visible' && navigator.onLine !== false

/**
 * Llama a `poll` cada `intervalMs`, de a una por vez (nunca se superponen).
 *
 * - Pausa con la pestaña oculta o sin conexión, y al volver pide al instante.
 * - Si `poll` devuelve false o lanza, espera el doble (hasta `maxIntervalMs`);
 *   con el primer éxito vuelve al intervalo normal.
 */
export function usePolling (poll, intervalMs, maxIntervalMs = 60_000) {
  const pollRef = useRef(poll)
  useEffect(() => { pollRef.current = poll })

  useEffect(() => {
    let timer
    let delay = intervalMs
    let inFlight = false
    let stopped = false

    function schedule () {
      clearTimeout(timer)
      if (!stopped && canPoll()) timer = setTimeout(tick, delay)
    }

    async function tick () {
      if (inFlight || !canPoll()) return
      inFlight = true
      let ok
      try {
        ok = (await pollRef.current()) !== false
      } catch {
        ok = false
      }
      inFlight = false
      delay = ok ? intervalMs : Math.min(delay * 2, maxIntervalMs)
      schedule()
    }

    function wake () {
      clearTimeout(timer)
      if (!canPoll()) return
      delay = intervalMs
      tick()
    }

    schedule()
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('online', wake)
    return () => {
      stopped = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('online', wake)
    }
  }, [intervalMs, maxIntervalMs])
}
