import { Router } from 'express'
import { channelController } from '../controllers/channel.controller.js'
import { loadChannel, loadWorkspace } from '../middlewares/workspace-access.js'
import { validate } from '../middlewares/validate.js'
import { schemas } from '../validation/schemas.js'
import { ROLES } from '../models/membership.model.js'
import { messageRouter } from './message.routes.js'

const { channels } = schemas
const { OWNER, ADMIN } = ROLES

export const channelRouter = Router({ mergeParams: true })

channelRouter.get('/', loadWorkspace(), channelController.list)
channelRouter.post('/', validate(channels.create), loadWorkspace(OWNER, ADMIN), channelController.create)

channelRouter.get('/:channelId', validate(channels.params), loadWorkspace(), loadChannel, channelController.getById)
channelRouter.put('/:channelId', validate(channels.update), loadWorkspace(OWNER, ADMIN), loadChannel, channelController.update)
channelRouter.delete('/:channelId', validate(channels.params), loadWorkspace(OWNER, ADMIN), loadChannel, channelController.remove)

channelRouter.use('/:channelId/messages', validate(channels.params), loadWorkspace(), loadChannel, messageRouter)
