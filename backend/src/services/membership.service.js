import { membershipRepository } from '../repositories/membership.repository.js'
import { userRepository } from '../repositories/user.repository.js'
import { mailService } from './mail.service.js'
import { ROLES } from '../models/membership.model.js'
import { HttpError } from '../utils/http-error.js'
import { serializeMember } from '../utils/serializers.js'

/** Roles que puede asignar cada rol al sumar a alguien */
const ASSIGNABLE_ROLES = {
  [ROLES.OWNER]: [ROLES.ADMIN, ROLES.MEMBER],
  [ROLES.ADMIN]: [ROLES.MEMBER]
}

async function getTargetMembership (workspace, memberId) {
  const target = await membershipRepository.findById(memberId)
  if (!target || String(target.workspace) !== String(workspace._id)) {
    throw HttpError.notFound('Miembro no encontrado')
  }
  return target
}

export const membershipService = {
  async list (workspace) {
    const memberships = await membershipRepository.findByWorkspace(workspace._id)
    return memberships.filter(membership => membership.user).map(serializeMember)
  },

  /**
   * Suma a un usuario registrado por su email. El aviso por mail es "best effort":
   * si falla, el miembro igual queda agregado y se registra el error.
   */
  async add (workspace, actor, actorMembership, { email, role = ROLES.MEMBER }) {
    const allowed = ASSIGNABLE_ROLES[actorMembership.role] ?? []
    if (!allowed.includes(role)) {
      throw HttpError.forbidden(`Tu rol no permite sumar miembros con rol "${role}"`)
    }

    const user = await userRepository.findByEmail(email)
    if (!user || !user.active) {
      throw HttpError.notFound('No hay ninguna cuenta registrada con ese email')
    }
    if (!user.emailVerified) {
      throw HttpError.badRequest('Esa persona todavía no confirmó su email')
    }

    const existing = await membershipRepository.findOne(user._id, workspace._id)
    if (existing) {
      throw HttpError.conflict('Esa persona ya es miembro del espacio de trabajo')
    }

    const created = await membershipRepository.create({ user: user._id, workspace: workspace._id, role })

    mailService.sendAddedToWorkspaceEmail(user, workspace, actor)
      .catch(error => console.warn('[members] No se pudo avisar por mail al nuevo miembro:', error.message))

    created.user = user
    return serializeMember(created)
  },

  /** Sólo el owner cambia roles, y nunca el propio ni hacia/desde owner */
  async changeRole (workspace, memberId, { role }) {
    const target = await getTargetMembership(workspace, memberId)

    if (target.role === ROLES.OWNER) {
      throw HttpError.forbidden('No se puede cambiar el rol del owner')
    }

    const updated = await membershipRepository.updateRole(target._id, role)
    return serializeMember(updated)
  },

  /**
   * - Cualquier miembro puede salir del espacio (excepto el owner).
   * - owner puede quitar a cualquiera; admin sólo a miembros con rol member.
   */
  async remove (workspace, actorMembership, memberId) {
    const target = await getTargetMembership(workspace, memberId)
    const isSelf = String(target._id) === String(actorMembership._id)

    if (target.role === ROLES.OWNER) {
      throw HttpError.forbidden(isSelf
        ? 'El owner no puede abandonar su espacio de trabajo; podés eliminarlo'
        : 'No se puede quitar al owner')
    }

    if (!isSelf) {
      const canRemove =
        actorMembership.role === ROLES.OWNER ||
        (actorMembership.role === ROLES.ADMIN && target.role === ROLES.MEMBER)
      if (!canRemove) throw HttpError.forbidden('Tu rol no permite quitar a este miembro')
    }

    await membershipRepository.deleteById(target._id)
    return { id: target._id, left: isSelf }
  }
}
