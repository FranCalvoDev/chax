import { messageService } from '../services/message.service.js'

export const messageController = {
  async list (request, response) {
    const messages = await messageService.list(request.channel, request.validatedQuery)
    response.json({ ok: true, data: { messages } })
  },

  async create (request, response) {
    const message = await messageService.create(request.channel, request.user, request.body)
    response.status(201).json({ ok: true, message: 'Mensaje enviado', data: { message } })
  },

  async update (request, response) {
    const message = await messageService.update(request.channel, request.user, request.params.messageId, request.body)
    response.json({ ok: true, message: 'Mensaje editado', data: { message } })
  },

  async remove (request, response) {
    const result = await messageService.remove(request.channel, request.user, request.membership, request.params.messageId)
    response.json({ ok: true, message: 'Mensaje eliminado', data: result })
  }
}
