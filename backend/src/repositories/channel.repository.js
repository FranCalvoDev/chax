import { Channel } from '../models/channel.model.js'

export const channelRepository = {
  create ({ name, description, workspace, createdBy }) {
    return Channel.create({ name, description, workspace, createdBy })
  },

  findInWorkspace (channelId, workspaceId) {
    return Channel.findOne({ _id: channelId, workspace: workspaceId })
      .populate('createdBy', 'name')
  },

  findByName (workspaceId, name) {
    return Channel.findOne({ workspace: workspaceId, name: name.toLowerCase() })
  },

  findByWorkspace (workspaceId) {
    return Channel.find({ workspace: workspaceId })
      .populate('createdBy', 'name')
      .sort({ name: 1 })
  },

  countByWorkspace (workspaceId) {
    return Channel.countDocuments({ workspace: workspaceId })
  },

  updateById (id, changes) {
    return Channel.findByIdAndUpdate(id, changes, { returnDocument: 'after', runValidators: true })
      .populate('createdBy', 'name')
  },

  deleteById (id) {
    return Channel.findByIdAndDelete(id)
  },

  deleteByWorkspace (workspaceId) {
    return Channel.deleteMany({ workspace: workspaceId })
  }
}
