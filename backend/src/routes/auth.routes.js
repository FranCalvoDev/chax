import { Router } from 'express'
import { authController } from '../controllers/auth.controller.js'
import { validate } from '../middlewares/validate.js'
import { schemas } from '../validation/schemas.js'

const { auth } = schemas

export const authRouter = Router()

authRouter.post('/register', validate(auth.register), authController.register)
authRouter.post('/login', validate(auth.login), authController.login)
authRouter.get('/verify-email', validate(auth.verifyEmail), authController.verifyEmail)
authRouter.post('/resend-verification', validate(auth.emailOnly), authController.resendVerification)
authRouter.post('/forgot-password', validate(auth.emailOnly), authController.forgotPassword)
authRouter.post('/reset-password', validate(auth.resetPassword), authController.resetPassword)
