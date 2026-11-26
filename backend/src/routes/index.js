import { Router } from 'express'
import { authRouter } from './auth.routes.js'
import { userRouter } from './user.routes.js'
import { workspaceRouter } from './workspace.routes.js'

export const apiRouter = Router()

apiRouter.get('/health', (_request, response) => {
  response.json({ ok: true, message: 'Nexo API funcionando', data: { time: new Date().toISOString() } })
})

apiRouter.use('/auth', authRouter)
apiRouter.use('/users', userRouter)
apiRouter.use('/workspaces', workspaceRouter)
