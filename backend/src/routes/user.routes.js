import { Router } from 'express'
import { userController } from '../controllers/user.controller.js'
import { requireAuth } from '../middlewares/require-auth.js'
import { validate } from '../middlewares/validate.js'
import { schemas } from '../validation/schemas.js'

export const userRouter = Router()

userRouter.use(requireAuth)

userRouter.get('/me', userController.me)
userRouter.put('/me', validate(schemas.users.updateMe), userController.updateMe)
