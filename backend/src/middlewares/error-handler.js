import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { HttpError } from '../utils/http-error.js'

/** 404 para cualquier ruta que no exista */
export function notFoundHandler (request, _response, next) {
  next(HttpError.notFound(`No existe la ruta ${request.method} ${request.originalUrl.split('?')[0]}`))
}

/**
 * Manejo centralizado de errores: todos los errores de la API terminan acá
 * y se responden con el mismo formato { ok: false, message, code?, details? }.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler (error, _request, response, _next) {
  const normalized = normalize(error)

  if (normalized.status >= 500) {
    console.error('[error]', error)
  }

  const body = { ok: false, message: normalized.message }
  if (normalized.code) body.code = normalized.code
  if (normalized.details) body.details = normalized.details

  response.status(normalized.status).json(body)
}

function normalize (error) {
  if (error instanceof HttpError) return error

  // JSON mal formado en el body
  if (error.type === 'entity.parse.failed') {
    return HttpError.badRequest('El body no es un JSON válido', { code: 'INVALID_JSON' })
  }
  if (error.type === 'entity.too.large') {
    return new HttpError(413, 'El body es demasiado grande')
  }

  // Errores de CORS lanzados por la configuración de orígenes
  if (error.code === 'CORS_NOT_ALLOWED') {
    return HttpError.forbidden(error.message, { code: error.code })
  }

  if (error instanceof mongoose.Error.CastError) {
    return HttpError.badRequest(`El valor de "${error.path}" no es válido`, { code: 'INVALID_ID' })
  }
  if (error instanceof mongoose.Error.ValidationError) {
    const details = Object.values(error.errors).map(item => ({ field: item.path, message: item.message }))
    return HttpError.badRequest('Hay datos inválidos en la solicitud', { code: 'VALIDATION_ERROR', details })
  }
  if (error.code === 11000) {
    return HttpError.conflict('Ya existe un registro con esos datos', { code: 'DUPLICATE' })
  }

  if (error.name === 'MongooseServerSelectionError' || error.name === 'MongoServerSelectionError') {
    return new HttpError(503, 'La base de datos no está disponible en este momento')
  }

  return new HttpError(500, env.isProduction ? 'Error interno del servidor' : `Error interno: ${error.message}`)
}
