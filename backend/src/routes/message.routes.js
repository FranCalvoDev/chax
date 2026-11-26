import { Router } from 'express'
import { messageController } from '../controllers/message.controller.js'
import { validate } from '../middlewares/validate.js'
import { schemas } from '../validation/schemas.js'

const { messages } = schemas

/**
 * Montado bajo /channels/:channelId/messages, donde channel.routes.js ya cargó
 * request.workspace, request.membership y request.channel (cualquier miembro).
 */
export const messageRouter = Router({ mergeParams: true })

messageRouter.get('/', validate(messages.list), messageController.list)
messageRouter.post('/', validate(messages.create), messageController.create)
messageRouter.put('/:messageId', validate(messages.update), messageController.update)
messageRouter.delete('/:messageId', validate(messages.params), messageController.remove)
