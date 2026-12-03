import { MongoMemoryServer } from 'mongodb-memory-server'
import { MONGO_VERSION } from '../src/config/mongo-version.js'

/**
 * Levanta un MongoDB en memoria y configura el entorno de test ANTES de
 * importar la app (env.js lee las variables al cargarse).
 */
export async function startTestEnvironment () {
  const mongo = await MongoMemoryServer.create({ binary: { version: MONGO_VERSION } })

  process.env.NODE_ENV = 'test'
  process.env.MONGODB_URI = mongo.getUri()
  process.env.MONGODB_DB_NAME = 'chax_test'
  process.env.JWT_SECRET = 'test-secret-que-solo-existe-en-los-tests-0123456789'
  process.env.JWT_EXPIRES_IN = '1h'
  process.env.FRONTEND_URL = 'http://localhost:5173'
  process.env.CORS_ORIGINS = 'http://localhost:5173'
  process.env.GMAIL_USER = ''
  process.env.GMAIL_APP_PASSWORD = ''

  const { createApp } = await import('../src/app.js')
  const { connectDatabase, disconnectDatabase } = await import('../src/config/database.js')
  const { testOutbox } = await import('../src/services/mail.service.js')

  await connectDatabase()

  return {
    app: createApp(),
    outbox: testOutbox,
    async stop () {
      await disconnectDatabase()
      await mongo.stop()
    }
  }
}

/** Extrae el token de la query ?token= de un link */
export function tokenFromLink (link) {
  return new URL(link).searchParams.get('token')
}
