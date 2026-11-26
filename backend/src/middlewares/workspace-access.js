import { workspaceRepository } from '../repositories/workspace.repository.js'
import { membershipRepository } from '../repositories/membership.repository.js'
import { channelService } from '../services/channel.service.js'
import { HttpError } from '../utils/http-error.js'

/**
 * Carga el espacio de trabajo de :workspaceId y verifica que el usuario sea miembro.
 * Si se pasan roles, además exige que la membresía tenga alguno de ellos.
 *   loadWorkspace()                   -> cualquier miembro
 *   loadWorkspace('owner', 'admin')   -> sólo owner o admin
 * Deja request.workspace y request.membership.
 */
export function loadWorkspace (...allowedRoles) {
  return async function workspaceAccess (request, _response, next) {
    const { workspaceId } = request.params

    const workspace = await workspaceRepository.findById(workspaceId)
    if (!workspace) throw HttpError.notFound('Espacio de trabajo no encontrado')

    const membership = await membershipRepository.findOne(request.user._id, workspace._id)
    if (!membership) throw HttpError.forbidden('No sos miembro de este espacio de trabajo')

    if (allowedRoles.length > 0 && !allowedRoles.includes(membership.role)) {
      throw HttpError.forbidden(`Esta acción requiere rol ${allowedRoles.join(' o ')}`)
    }

    request.workspace = workspace
    request.membership = membership
    next()
  }
}

/** Carga el canal :channelId del espacio ya cargado. Deja request.channel. */
export async function loadChannel (request, _response, next) {
  request.channel = await channelService.getInWorkspace(request.workspace, request.params.channelId)
  next()
}
