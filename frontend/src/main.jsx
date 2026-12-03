import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { AuthProvider } from './context/AuthContext.jsx'
import App from './App.jsx'
import '@fontsource-variable/ibm-plex-sans'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles/global.css'
import './styles/layout.css'

// Tras un deploy, los chunks viejos dejan de existir: recargamos una vez para
// tomar la versión nueva (si vuelve a fallar, lo muestra el ErrorBoundary)
// (como máximo una vez por minuto, para no entrar en un bucle de recargas)
const RELOAD_KEY = 'chax-chunk-reload-at'
window.addEventListener('vite:preloadError', event => {
  const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0)
  if (Date.now() - last < 60_000) return
  sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)
