import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { HttpError } from './http-error.js'

/**
 * Todos los JWT de la app llevan un `purpose`, así un token pensado para
 * verificar el email no puede usarse como sesión ni para cambiar la contraseña.
 * Además llevan `tv` (token version) del usuario: cuando se restablece la
 * contraseña la versión aumenta y todos los tokens anteriores dejan de servir.
 */
export const TOKEN_PURPOSE = Object.freeze({
  SESSION: 'session',
  VERIFY_EMAIL: 'verify-email',
  RESET_PASSWORD: 'reset-password'
})

const EXPIRATION = {
  [TOKEN_PURPOSE.SESSION]: env.jwtExpiresIn,
  [TOKEN_PURPOSE.VERIFY_EMAIL]: '24h',
  [TOKEN_PURPOSE.RESET_PASSWORD]: '1h'
}

export function signToken (purpose, user) {
  return jwt.sign(
    { sub: String(user._id), purpose, tv: user.tokenVersion ?? 0 },
    env.jwtSecret,
    { expiresIn: EXPIRATION[purpose], algorithm: 'HS256' }
  )
}

/**
 * Verifica firma, expiración y propósito. Devuelve el payload o lanza HttpError.
 */
export function readToken (token, expectedPurpose, { status = 400, message = 'El link es inválido o expiró' } = {}) {
  let payload
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] })
  } catch (error) {
    const expired = error instanceof jwt.TokenExpiredError
    throw new HttpError(status, message, { code: expired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID' })
  }

  if (payload.purpose !== expectedPurpose) {
    throw new HttpError(status, message, { code: 'TOKEN_INVALID' })
  }

  return payload
}
