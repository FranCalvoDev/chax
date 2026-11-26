import express from 'express'
import { connectDatabase } from './config/database.js'
import { corsMiddleware } from './middlewares/cors.js'
import { errorHandler, notFoundHandler } from './middlewares/error-handler.js'
import { apiRouter } from './routes/index.js'

export function createApp () {
  const app = express()

  app.disable('x-powered-by')
  app.set('trust proxy', 1) // Vercel / proxies: IP real del cliente

  // Cabeceras de seguridad básicas
  app.use((_request, response, next) => {
    response.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer'
    })
    next()
  })

  app.use(corsMiddleware)
  app.use(express.json({ limit: '100kb' }))

  // Asegura la conexión a MongoDB antes de atender (reutiliza la conexión si ya existe)
  app.use(async (_request, _response, next) => {
    await connectDatabase()
    next()
  })

  app.get('/', (_request, response) => {
    response.json({ ok: true, message: 'Nexo API. Los endpoints están bajo /api' })
  })
  app.use('/api', apiRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
