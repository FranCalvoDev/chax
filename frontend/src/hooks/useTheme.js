import { useSyncExternalStore } from 'react'

// La misma clave la lee el script de index.html antes de pintar (sin destello)
const STORAGE_KEY = 'chax-theme'
const listeners = new Set()

/** 'system' | 'light' | 'dark' */
function readTheme () {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : 'system'
  } catch {
    return 'system'
  }
}

function applyTheme (theme) {
  const root = document.documentElement
  if (theme === 'system') delete root.dataset.theme
  else root.dataset.theme = theme
}

export function setTheme (theme) {
  try {
    if (theme === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Sin storage (modo privado estricto): igual se aplica en esta pestaña
  }
  applyTheme(theme)
  listeners.forEach(listener => listener())
}

function subscribe (listener) {
  listeners.add(listener)
  // Otra pestaña cambió el tema: lo seguimos
  const onStorage = event => {
    if (event.key !== STORAGE_KEY) return
    applyTheme(readTheme())
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useTheme () {
  const theme = useSyncExternalStore(subscribe, readTheme, () => 'system')
  return [theme, setTheme]
}
