import { Router } from 'express'
import { workspaceController } from '../controllers/workspace.controller.js'
import { requireAuth } from '../middlewares/require-auth.js'
import { loadWorkspace } from '../middlewares/workspace-access.js'
import { validate } from '../middlewares/validate.js'
import { schemas } from '../validation/schemas.js'
import { ROLES } from '../models/membership.model.js'
import { membershipRouter } from './membership.routes.js'
import { channelRouter } from './channel.routes.js'

const { workspaces } = schemas
const { OWNER, ADMIN } = ROLES

export const workspaceRouter = Router()

// Todas las rutas de espacios de trabajo requieren sesión
workspaceRouter.use(requireAuth)

workspaceRouter.get('/', workspaceController.list)
workspaceRouter.post('/', validate(workspaces.create), workspaceController.create)

workspaceRouter.get('/:workspaceId', validate(workspaces.params), loadWorkspace(), workspaceController.getById)
workspaceRouter.put('/:workspaceId', validate(workspaces.update), loadWorkspace(OWNER, ADMIN), workspaceController.update)
workspaceRouter.delete('/:workspaceId', validate(workspaces.params), loadWorkspace(OWNER), workspaceController.remove)

// Recursos anidados
workspaceRouter.use('/:workspaceId/members', validate(workspaces.params), membershipRouter)
workspaceRouter.use('/:workspaceId/channels', validate(workspaces.params), channelRouter)
