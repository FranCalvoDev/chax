import { createApp } from './app.js'
import { connectDatabase } from './config/database.js'
import { env } from './config/env.js'

const app = createApp()

// En Vercel la plataforma maneja el servidor HTTP; localmente levantamos uno.
if (!process.env.VERCEL) {
  connectDatabase()
    .then(() => console.info('[db] Conectado a MongoDB'))
    .catch(error => console.error('[db] No se pudo conectar a MongoDB:', error.message))

  app.listen(env.port, () => {
    console.info(`[api] Nexo API escuchando en http://localhost:${env.port}`)
  })
}

export default app
