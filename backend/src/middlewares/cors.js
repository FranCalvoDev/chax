import cors from 'cors'
import { env } from '../config/env.js'

/**
 * CORS con lista blanca de orígenes (CORS_ORIGINS en el .env, separados por coma).
 * Requests sin origen (Postman, curl, server-to-server) se permiten.
 * CORS_ORIGINS=* permite cualquier origen (útil sólo para pruebas).
 */
const allowAll = env.corsOrigins.includes('*')

export const corsMiddleware = cors({
  origin (origin, callback) {
    if (!origin || allowAll || env.corsOrigins.includes(origin)) {
      return callback(null, true)
    }
    const error = new Error(`Origen no permitido por CORS: ${origin}`)
    error.code = 'CORS_NOT_ALLOWED'
    return callback(error)
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600
})
