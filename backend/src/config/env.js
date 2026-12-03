import dotenv from 'dotenv'

dotenv.config({ quiet: true })

/**
 * Configuración centralizada de la API.
 * Todas las variables de entorno se leen acá y en ningún otro lugar,
 * así el resto del código depende de `env` y no de `process.env`.
 */

const NODE_ENV = process.env.NODE_ENV ?? 'development'
const isProduction = NODE_ENV === 'production'
const isTest = NODE_ENV === 'test'

function required (name) {
  const value = process.env[name]
  if (!value || value.trim() === '') {
    throw new Error(`[config] Falta la variable de entorno obligatoria ${name}. Revisá tu archivo .env (ver .env.example).`)
  }
  return value.trim()
}

function optional (name, fallback) {
  const value = process.env[name]
  return value && value.trim() !== '' ? value.trim() : fallback
}

function list (value) {
  return value
    .split(',')
    .map(item => item.trim().replace(/\/+$/, ''))
    .filter(Boolean)
}

const frontendUrl = optional('FRONTEND_URL', 'http://localhost:5173').replace(/\/+$/, '')

export const env = Object.freeze({
  nodeEnv: NODE_ENV,
  isProduction,
  isTest,
  port: Number(optional('PORT', '3000')),

  mongoUri: isProduction ? required('MONGODB_URI') : optional('MONGODB_URI', 'mongodb://127.0.0.1:27017'),
  mongoDbName: optional('MONGODB_DB_NAME', 'chax'),

  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: optional('JWT_EXPIRES_IN', '1d'),

  frontendUrl,
  corsOrigins: list(optional('CORS_ORIGINS', frontendUrl)),

  mail: {
    user: isProduction ? required('GMAIL_USER') : optional('GMAIL_USER', ''),
    appPassword: isProduction ? required('GMAIL_APP_PASSWORD') : optional('GMAIL_APP_PASSWORD', ''),
    fromName: optional('MAIL_FROM_NAME', 'Chax')
  }
})

if (env.jwtSecret.length < 32 && isProduction) {
  throw new Error('[config] JWT_SECRET debe tener al menos 32 caracteres en producción.')
}
