/**
 * Error de negocio con código HTTP.
 * Todo lo que se lance con HttpError llega al errorHandler y se responde
 * con su status y mensaje; cualquier otro error se trata como 500.
 */
export class HttpError extends Error {
  constructor (status, message, { code, details } = {}) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
    this.details = details
  }

  static badRequest (message, options) { return new HttpError(400, message, options) }
  static unauthorized (message = 'Necesitás iniciar sesión', options) { return new HttpError(401, message, options) }
  static forbidden (message = 'No tenés permisos para realizar esta acción', options) { return new HttpError(403, message, options) }
  static notFound (message = 'Recurso no encontrado', options) { return new HttpError(404, message, options) }
  static conflict (message, options) { return new HttpError(409, message, options) }
}
