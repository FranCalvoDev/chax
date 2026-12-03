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

/** true mientras la pestaña está a la vista */
export function usePageVisible () {
  return useSyncExternalStore(subscribeVisibility, () => document.visibilityState === 'visible', () => true)
}
