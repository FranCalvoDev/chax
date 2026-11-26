import { workspaceRepository } from '../repositories/workspace.repository.js'
import { membershipRepository } from '../repositories/membership.repository.js'
import { channelRepository } from '../repositories/channel.repository.js'
import { messageRepository } from '../repositories/message.repository.js'
import { ROLES } from '../models/membership.model.js'
import { serializeWorkspace } from '../utils/serializers.js'

const DEFAULT_CHANNEL = {
  name: 'general',
  description: 'Canal para conversaciones de todo el equipo'
}

export const workspaceService = {
  /** Espacios de trabajo del usuario con su rol y cantidad de miembros/canales */
  async listForUser (userId) {
    const memberships = await membershipRepository.findByUser(userId)
    const valid = memberships.filter(membership => membership.workspace)

    return Promise.all(valid.map(async membership => {
      const [memberCount, channelCount] = await Promise.all([
        membershipRepository.countByWorkspace(membership.workspace._id),
        channelRepository.countByWorkspace(membership.workspace._id)
      ])
      return serializeWorkspace(membership.workspace, {
        role: membership.role,
        memberCount,
        channelCount
      })
    }))
  },

  /**
   * Crea el espacio de trabajo, la membresía owner del creador y un canal #general.
   */
  async create (user, { name, description = '' }) {
    const workspace = await workspaceRepository.create({ name, description, owner: user._id })

    try {
      await membershipRepository.create({ user: user._id, workspace: workspace._id, role: ROLES.OWNER })
      await channelRepository.create({ ...DEFAULT_CHANNEL, workspace: workspace._id, createdBy: user._id })
    } catch (error) {
      // Sin transacciones (Atlas free tier las permite, pero no un Mongo standalone) deshacemos a mano
      await Promise.allSettled([
        membershipRepository.deleteByWorkspace(workspace._id),
        channelRepository.deleteByWorkspace(workspace._id),
        workspaceRepository.deleteById(workspace._id)
      ])
      throw error
    }

    return serializeWorkspace(workspace, { role: ROLES.OWNER, memberCount: 1, channelCount: 1 })
  },

  async getDetail (workspace, membership) {
    const [memberCount, channelCount] = await Promise.all([
      membershipRepository.countByWorkspace(workspace._id),
      channelRepository.countByWorkspace(workspace._id)
    ])
    return serializeWorkspace(workspace, { role: membership.role, memberCount, channelCount })
  },

  async update (workspace, membership, changes) {
    const updated = await workspaceRepository.updateById(workspace._id, changes)
    return serializeWorkspace(updated, { role: membership.role })
  },

  /** Borrado en cascada: mensajes, canales, membresías y el espacio de trabajo */
  async remove (workspace) {
    await messageRepository.deleteByWorkspace(workspace._id)
    await channelRepository.deleteByWorkspace(workspace._id)
    await membershipRepository.deleteByWorkspace(workspace._id)
    await workspaceRepository.deleteById(workspace._id)
    return serializeWorkspace(workspace)
  }
}
