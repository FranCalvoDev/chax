import { userRepository } from '../repositories/user.repository.js'
import { mailService } from './mail.service.js'
import { hashPassword, verifyPassword } from '../utils/password.js'
import { readToken, signToken, TOKEN_PURPOSE } from '../utils/tokens.js'
import { HttpError } from '../utils/http-error.js'

const INVALID_CREDENTIALS = 'Email o contraseña incorrectos'

export const authService = {
  /**
   * Crea la cuenta (sin verificar) y envía el mail de activación.
   */
  async register ({ name, email, password }) {
    const existing = await userRepository.findByEmail(email)
    if (existing) {
      throw HttpError.conflict('Ya existe una cuenta con ese email', { code: 'EMAIL_IN_USE' })
    }

    const passwordHash = await hashPassword(password)
    const user = await userRepository.create({ name, email, passwordHash })

    const token = signToken(TOKEN_PURPOSE.VERIFY_EMAIL, user)
    await mailService.sendVerificationEmail(user, token)

    return user.toPublic()
  },

  /**
   * Valida credenciales y devuelve un JWT de sesión con expiración.
   */
  async login ({ email, password }) {
    const user = await userRepository.findByEmailWithPassword(email)

    // Mismo mensaje si el email no existe o la contraseña es incorrecta (evita enumerar cuentas)
    const passwordMatches = user ? await verifyPassword(password, user.passwordHash) : false
    if (!user || !passwordMatches) {
      throw HttpError.unauthorized(INVALID_CREDENTIALS, { code: 'INVALID_CREDENTIALS' })
    }

    if (!user.active) {
      throw HttpError.forbidden('Tu cuenta está desactivada', { code: 'ACCOUNT_DISABLED' })
    }

    if (!user.emailVerified) {
      throw HttpError.forbidden('Tenés que confirmar tu email antes de iniciar sesión', { code: 'EMAIL_NOT_VERIFIED' })
    }

    return {
      token: signToken(TOKEN_PURPOSE.SESSION, user),
      user: user.toPublic()
    }
  },

  /**
   * Marca el email como verificado. Es idempotente: si ya estaba verificado
   * responde OK (el link puede abrirse más de una vez).
   */
  async verifyEmail (token) {
    const payload = readToken(token, TOKEN_PURPOSE.VERIFY_EMAIL, {
      message: 'El link de verificación es inválido o expiró'
    })

    const user = await userRepository.findById(payload.sub)
    if (!user) throw HttpError.notFound('La cuenta ya no existe')
    if (!user.active) throw HttpError.forbidden('Tu cuenta está desactivada', { code: 'ACCOUNT_DISABLED' })

    if (user.emailVerified) {
      return { alreadyVerified: true }
    }

    await userRepository.updateById(user._id, { emailVerified: true })
    return { alreadyVerified: false }
  },

  /**
   * Reenvía el mail de verificación sólo si corresponde. La respuesta al
   * cliente es siempre la misma para no revelar qué emails están registrados.
   */
  async resendVerification ({ email }) {
    const user = await userRepository.findByEmail(email)
    if (user && user.active && !user.emailVerified) {
      const token = signToken(TOKEN_PURPOSE.VERIFY_EMAIL, user)
      await mailService.sendVerificationEmail(user, token)
    }
  },

  /** Misma idea que resendVerification: respuesta uniforme. */
  async forgotPassword ({ email }) {
    const user = await userRepository.findByEmail(email)
    if (user && user.active) {
      const token = signToken(TOKEN_PURPOSE.RESET_PASSWORD, user)
      await mailService.sendPasswordResetEmail(user, token)
    }
  },

  /**
   * Cambia la contraseña con el token del mail. Al incrementar tokenVersion
   * el link deja de servir (un solo uso) y se cierran las sesiones abiertas.
   */
  async resetPassword ({ token, password }) {
    const payload = readToken(token, TOKEN_PURPOSE.RESET_PASSWORD, {
      message: 'El link para restablecer la contraseña es inválido o expiró'
    })

    const user = await userRepository.findById(payload.sub)
    if (!user || !user.active || payload.tv !== user.tokenVersion) {
      throw HttpError.badRequest('El link para restablecer la contraseña es inválido o expiró', { code: 'TOKEN_INVALID' })
    }

    const passwordHash = await hashPassword(password)
    await userRepository.updateById(user._id, {
      passwordHash,
      tokenVersion: user.tokenVersion + 1,
      // Quien llega desde su casilla de correo demostró ser dueño del email
      emailVerified: true
    })
  },

  /**
   * Usado por el middleware de autenticación: valida el JWT de sesión y que
   * el usuario siga existiendo, activo y con la misma versión de token.
   */
  async authenticate (token) {
    const payload = readToken(token, TOKEN_PURPOSE.SESSION, {
      status: 401,
      message: 'Tu sesión expiró o es inválida. Iniciá sesión de nuevo.'
    })

    const user = await userRepository.findById(payload.sub)
    if (!user || !user.active || !user.emailVerified || payload.tv !== user.tokenVersion) {
      throw HttpError.unauthorized('Tu sesión expiró o es inválida. Iniciá sesión de nuevo.', { code: 'TOKEN_INVALID' })
    }

    return user
  }
}
