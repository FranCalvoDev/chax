import { channelRepository } from '../repositories/channel.repository.js'
import { messageRepository } from '../repositories/message.repository.js'
import { HttpError } from '../utils/http-error.js'
import { serializeChannel } from '../utils/serializers.js'

async function assertNameAvailable (workspaceId, name, exceptChannelId) {
  const existing = await channelRepository.findByName(workspaceId, name)
  if (existing && String(existing._id) !== String(exceptChannelId)) {
    throw HttpError.conflict(`Ya existe un canal llamado #${name.toLowerCase()}`)
  }
}

export const channelService = {
  async list (workspace) {
    const channels = await channelRepository.findByWorkspace(workspace._id)
    return channels.map(serializeChannel)
  },

  async create (workspace, user, { name, description = '' }) {
    await assertNameAvailable(workspace._id, name)
    const channel = await channelRepository.create({
      name,
      description,
      workspace: workspace._id,
      createdBy: user._id
    })
    channel.createdBy = user
    return serializeChannel(channel)
  },

  /** Busca el canal dentro del espacio de trabajo (evita acceder a canales ajenos por id) */
  async getInWorkspace (workspace, channelId) {
    const channel = await channelRepository.findInWorkspace(channelId, workspace._id)
    if (!channel) throw HttpError.notFound('Canal no encontrado')
    return channel
  },

  async update (channel, changes) {
    if (changes.name) await assertNameAvailable(channel.workspace, changes.name, channel._id)
    const updated = await channelRepository.updateById(channel._id, changes)
    return serializeChannel(updated)
  },

  /** Borra el canal y todos sus mensajes */
  async remove (channel) {
    await messageRepository.deleteByChannel(channel._id)
    await channelRepository.deleteById(channel._id)
    return serializeChannel(channel)
  }
}
