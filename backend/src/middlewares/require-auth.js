import { authService } from '../services/auth.service.js'
import { HttpError } from '../utils/http-error.js'

/**
 * Exige un header `Authorization: Bearer <token>` con un JWT de sesión válido.
 * Deja el usuario autenticado en request.user.
 */
export async function requireAuth (request, _response, next) {
  const header = request.get('authorization') ?? ''
  const [scheme, token] = header.split(' ')

  if (!/^bearer$/i.test(scheme ?? '') || !token) {
    throw HttpError.unauthorized('Falta el token de acceso (Authorization: Bearer <token>)', { code: 'TOKEN_MISSING' })
  }

  request.user = await authService.authenticate(token)
  next()
}
