/**
 * Cliente HTTP único para hablar con la API de Chax.
 * - Agrega el token (Authorization: Bearer) automáticamente.
 * - Convierte cualquier error en ApiError con status, code y detalles por campo.
 * - Si la API responde 401 en una ruta autenticada avisa al AuthContext (sesión vencida).
 */

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '')
const TOKEN_KEY = 'chax.session'

export class ApiError extends Error {
  constructor (message, { status = 0, code, details } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details ?? []
  }

  /** { campo: 'mensaje' } a partir de los detalles de validación */
  get fieldErrors () {
    return Object.fromEntries(this.details.map(detail => [detail.field, detail.message]))
  }
}

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: token => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
}

let unauthorizedHandler = null
export function onUnauthorized (handler) {
  unauthorizedHandler = handler
}

export async function apiRequest (path, { method = 'GET', body, query, auth = true, signal } = {}) {
  const url = new URL(`${API_URL}/api${path}`)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value)
    }
  }

  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = tokenStorage.get()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.', { code: 'NETWORK_ERROR' })
  }

  const payload = await response.json().catch(() => null)

  if (!response.ok || !payload?.ok) {
    const error = new ApiError(payload?.message ?? `Error inesperado (${response.status})`, {
      status: response.status,
      code: payload?.code,
      details: payload?.details
    })
    if (response.status === 401 && auth && token) unauthorizedHandler?.(error)
    throw error
  }

  return payload
}
