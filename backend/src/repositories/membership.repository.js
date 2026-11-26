import { Membership } from '../models/membership.model.js'

const USER_FIELDS = 'name email'
const WORKSPACE_FIELDS = 'name description owner createdAt updatedAt'

export const membershipRepository = {
  create ({ user, workspace, role }) {
    return Membership.create({ user, workspace, role })
  },

  findById (id) {
    return Membership.findById(id)
  },

  findOne (userId, workspaceId) {
    return Membership.findOne({ user: userId, workspace: workspaceId })
  },

  /** Membresías de un usuario con los datos del espacio de trabajo (populate) */
  findByUser (userId) {
    return Membership.find({ user: userId })
      .populate('workspace', WORKSPACE_FIELDS)
      .sort({ createdAt: -1 })
  },

  /** Miembros de un espacio de trabajo con nombre y email de cada usuario (populate) */
  findByWorkspace (workspaceId) {
    return Membership.find({ workspace: workspaceId })
      .populate('user', USER_FIELDS)
      .sort({ createdAt: 1 })
  },

  countByWorkspace (workspaceId) {
    return Membership.countDocuments({ workspace: workspaceId })
  },

  updateRole (id, role) {
    return Membership.findByIdAndUpdate(id, { role }, { returnDocument: 'after', runValidators: true })
      .populate('user', USER_FIELDS)
  },

  deleteById (id) {
    return Membership.findByIdAndDelete(id)
  },

  deleteByWorkspace (workspaceId) {
    return Membership.deleteMany({ workspace: workspaceId })
  }
}
