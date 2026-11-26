import { Message } from '../models/message.model.js'

const AUTHOR_FIELDS = 'name'

export const messageRepository = {
  async create ({ content, channel, workspace, author }) {
    const message = await Message.create({ content, channel, workspace, author })
    return message.populate('author', AUTHOR_FIELDS)
  },

  findInChannel (messageId, channelId) {
    return Message.findOne({ _id: messageId, channel: channelId })
  },

  /**
   * Últimos `limit` mensajes del canal (opcionalmente anteriores a `before`),
   * devueltos en orden cronológico para mostrarlos tal cual en el chat.
   */
  async findByChannel (channelId, { limit, before }) {
    const filter = { channel: channelId }
    if (before) filter.createdAt = { $lt: before }

    const newestFirst = await Message.find(filter)
      .populate('author', AUTHOR_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit)

    return newestFirst.reverse()
  },

  updateContent (id, content) {
    return Message.findByIdAndUpdate(id, { content, edited: true }, { returnDocument: 'after', runValidators: true })
      .populate('author', AUTHOR_FIELDS)
  },

  deleteById (id) {
    return Message.findByIdAndDelete(id)
  },

  deleteByChannel (channelId) {
    return Message.deleteMany({ channel: channelId })
  },

  deleteByWorkspace (workspaceId) {
    return Message.deleteMany({ workspace: workspaceId })
  }
}
