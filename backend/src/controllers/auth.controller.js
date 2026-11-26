import { authService } from '../services/auth.service.js'

/**
 * Controllers: sólo leen la request, llaman al service y arman la response.
 * Los errores se propagan solos al errorHandler (Express 5 captura promesas rechazadas).
 */

export const authController = {
  async register (request, response) {
    const user = await authService.register(request.body)
    response.status(201).json({
      ok: true,
      message: 'Cuenta creada. Te enviamos un email para confirmarla.',
      data: { user }
    })
  },

  async login (request, response) {
    const { token, user } = await authService.login(request.body)
    response.json({ ok: true, message: 'Sesión iniciada', data: { token, user } })
  },

  async verifyEmail (request, response) {
    const { alreadyVerified } = await authService.verifyEmail(request.validatedQuery.token)
    response.json({
      ok: true,
      message: alreadyVerified ? 'Tu email ya estaba confirmado' : 'Email confirmado. Ya podés iniciar sesión.',
      data: { alreadyVerified }
    })
  },

  async resendVerification (request, response) {
    await authService.resendVerification(request.body)
    response.json({
      ok: true,
      message: 'Si el email corresponde a una cuenta sin confirmar, te enviamos un nuevo link.'
    })
  },

  async forgotPassword (request, response) {
    await authService.forgotPassword(request.body)
    response.json({
      ok: true,
      message: 'Si el email corresponde a una cuenta, te enviamos un link para restablecer la contraseña.'
    })
  },

  async resetPassword (request, response) {
    await authService.resetPassword(request.body)
    response.json({ ok: true, message: 'Contraseña actualizada. Ya podés iniciar sesión.' })
  }
}
