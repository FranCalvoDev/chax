import { channelService } from '../services/channel.service.js'
import { serializeChannel } from '../utils/serializers.js'

export const channelController = {
  async list (request, response) {
    const channels = await channelService.list(request.workspace)
    response.json({ ok: true, data: { channels } })
  },

  async create (request, response) {
    const channel = await channelService.create(request.workspace, request.user, request.body)
    response.status(201).json({ ok: true, message: 'Canal creado', data: { channel } })
  },

  getById (request, response) {
    response.json({ ok: true, data: { channel: serializeChannel(request.channel) } })
  },

  async update (request, response) {
    const channel = await channelService.update(request.channel, request.body)
    response.json({ ok: true, message: 'Canal actualizado', data: { channel } })
  },

  async remove (request, response) {
    const channel = await channelService.remove(request.channel)
    response.json({ ok: true, message: 'Canal eliminado', data: { channel } })
  }
}
