import { messageRepository } from '../repositories/message.repository.js'
import { ROLES } from '../models/membership.model.js'
import { HttpError } from '../utils/http-error.js'
import { serializeMessage } from '../utils/serializers.js'

const DEFAULT_PAGE_SIZE = 50

async function getMessage (channel, messageId) {
  const message = await messageRepository.findInChannel(messageId, channel._id)
  if (!message) throw HttpError.notFound('Mensaje no encontrado')
  return message
}

function isAuthor (message, user) {
  return String(message.author) === String(user._id)
}

export const messageService = {
  async list (channel, { limit = DEFAULT_PAGE_SIZE, before } = {}) {
    const messages = await messageRepository.findByChannel(channel._id, {
      limit,
      before: before ? new Date(before) : undefined
    })
    return messages.map(serializeMessage)
  },

  async create (channel, user, { content }) {
    const message = await messageRepository.create({
      content,
      channel: channel._id,
      workspace: channel.workspace,
      author: user._id
    })
    return serializeMessage(message)
  },

  /** Sólo el autor puede editar su mensaje */
  async update (channel, user, messageId, { content }) {
    const message = await getMessage(channel, messageId)
    if (!isAuthor(message, user)) {
      throw HttpError.forbidden('Sólo podés editar tus propios mensajes')
    }
    const updated = await messageRepository.updateContent(message._id, content)
    return serializeMessage(updated)
  },

  /** El autor puede borrar su mensaje; owner y admin pueden moderar cualquiera */
  async remove (channel, user, membership, messageId) {
    const message = await getMessage(channel, messageId)
    const canModerate = membership.role === ROLES.OWNER || membership.role === ROLES.ADMIN
    if (!isAuthor(message, user) && !canModerate) {
      throw HttpError.forbidden('Sólo podés borrar tus propios mensajes')
    }
    await messageRepository.deleteById(message._id)
    return { id: message._id }
  }
}
