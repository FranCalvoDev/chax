import { useSyncExternalStore } from 'react'

function subscribeOnline (callback) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

/** true mientras el navegador cree tener conexión */
export function useOnlineStatus () {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true)
}

function subscribeVisibility (callback) {
  document.addEventListener('visibilitychange', callback)
  return () => document.removeEventListener('visibilitychange', callback)
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function subscribeReducedMotion (callback) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}

/** true si la persona pidió menos animaciones en su sistema */
export function useReducedMotion () {
  return useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false)
}

/** true mientras la pestaña está a la vista */
export function usePageVisible () {
  return useSyncExternalStore(subscribeVisibility, () => document.visibilityState === 'visible', () => true)
}
