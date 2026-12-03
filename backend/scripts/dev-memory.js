/**
 * Levanta la API con un MongoDB temporal en memoria (no necesita Atlas ni .env).
 * Ideal para probar el proyecto rápido: los datos se pierden al cortar el proceso.
 *
 *   npm run dev:memory
 */
import { MongoMemoryServer } from 'mongodb-memory-server'
import { MONGO_VERSION } from '../src/config/mongo-version.js'

const mongo = await MongoMemoryServer.create({ binary: { version: MONGO_VERSION } })

process.env.MONGODB_URI = mongo.getUri()
process.env.JWT_SECRET ||= 'secreto-solo-para-desarrollo-local-cambiar-en-produccion'

console.info('[dev-memory] MongoDB en memoria listo. Los datos se borran al detener el servidor.')

await import('../src/server.js')

async function shutdown () {
  await mongo.stop()
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
