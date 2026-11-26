import { Router } from 'express'
import { membershipController } from '../controllers/membership.controller.js'
import { loadWorkspace } from '../middlewares/workspace-access.js'
import { validate } from '../middlewares/validate.js'
import { schemas } from '../validation/schemas.js'
import { ROLES } from '../models/membership.model.js'

const { members } = schemas
const { OWNER, ADMIN } = ROLES

// mergeParams: necesitamos :workspaceId del router padre
export const membershipRouter = Router({ mergeParams: true })

membershipRouter.get('/', loadWorkspace(), membershipController.list)
membershipRouter.post('/', validate(members.add), loadWorkspace(OWNER, ADMIN), membershipController.add)
membershipRouter.put('/:memberId', validate(members.changeRole), loadWorkspace(OWNER), membershipController.changeRole)
// Cualquier miembro puede usar DELETE (para salir); el service valida los permisos sobre otros
membershipRouter.delete('/:memberId', validate(members.params), loadWorkspace(), membershipController.remove)
