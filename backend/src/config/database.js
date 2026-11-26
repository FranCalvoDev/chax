import mongoose from 'mongoose'
import { env } from './env.js'

/**
 * Conexión a MongoDB reutilizable.
 * En un entorno serverless (Vercel) cada invocación puede reutilizar el mismo
 * proceso, así que guardamos la promesa de conexión y no reconectamos de más.
 */

mongoose.set('strictQuery', true)

let pendingConnection = null

export async function connectDatabase (uri = env.mongoUri, dbName = env.mongoDbName) {
  if (mongoose.connection.readyState === 1) return mongoose.connection

  if (!pendingConnection) {
    pendingConnection = mongoose
      .connect(uri, { dbName, serverSelectionTimeoutMS: 10_000 })
      .catch(error => {
        pendingConnection = null
        throw error
      })
  }

  await pendingConnection
  return mongoose.connection
}

export async function disconnectDatabase () {
  pendingConnection = null
  await mongoose.disconnect()
}
