import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/auth.api.js'
import { onUnauthorized, tokenStorage } from '../api/client.js'

/**
 * Estado de sesión de toda la app.
 * status: 'checking' (validando token guardado) | 'authenticated' | 'guest'
 */
const AuthContext = createContext(null)

/** Lee el `exp` del JWT (sin verificar la firma: eso lo hace el backend) */
function tokenExpiresAt (token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

function hasValidToken () {
  const token = tokenStorage.get()
  if (!token) return false
  const expiresAt = tokenExpiresAt(token)
  return Boolean(expiresAt && expiresAt > Date.now())
}

export function AuthProvider ({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => (hasValidToken() ? 'checking' : 'guest'))
  const [sessionNotice, setSessionNotice] = useState(null)

  const logout = useCallback((notice = null) => {
    tokenStorage.clear()
    setUser(null)
    setStatus('guest')
    setSessionNotice(notice)
  }, [])

  const login = useCallback((token, loggedUser) => {
    tokenStorage.set(token)
    setUser(loggedUser)
    setStatus('authenticated')
    setSessionNotice(null)
  }, [])

  // Al cargar la app validamos el token guardado contra la API
  useEffect(() => {
    if (!hasValidToken()) {
      tokenStorage.clear()
      return
    }
    let cancelled = false
    authApi.me()
      .then(({ data }) => {
        if (cancelled) return
        setUser(data.user)
        setStatus('authenticated')
      })
      .catch(() => {
        if (!cancelled) logout()
      })
    return () => { cancelled = true }
  }, [logout])

  // Cualquier 401 de la API cierra la sesión
  useEffect(() => {
    onUnauthorized(() => logout('Tu sesión expiró. Iniciá sesión de nuevo.'))
    return () => onUnauthorized(null)
  }, [logout])

  // Cierre automático cuando vence el JWT
  useEffect(() => {
    if (status !== 'authenticated') return
    const expiresAt = tokenExpiresAt(tokenStorage.get() ?? '')
    if (!expiresAt) return
    const timeout = setTimeout(
      () => logout('Tu sesión expiró. Iniciá sesión de nuevo.'),
      // setTimeout no admite más de ~24 días; si el token dura más, se revalida al recargar
      Math.min(Math.max(expiresAt - Date.now(), 0), 2_147_483_647)
    )
    return () => clearTimeout(timeout)
  }, [status, logout])

  const value = useMemo(
    () => ({ user, status, sessionNotice, login, logout, setUser }),
    [user, status, sessionNotice, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth () {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return context
}
