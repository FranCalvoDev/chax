import { membershipService } from '../services/membership.service.js'

export const membershipController = {
  async list (request, response) {
    const members = await membershipService.list(request.workspace)
    response.json({ ok: true, data: { members } })
  },

  async add (request, response) {
    const member = await membershipService.add(request.workspace, request.user, request.membership, request.body)
    response.status(201).json({ ok: true, message: 'Miembro agregado', data: { member } })
  },

  async changeRole (request, response) {
    const member = await membershipService.changeRole(request.workspace, request.params.memberId, request.body)
    response.json({ ok: true, message: 'Rol actualizado', data: { member } })
  },

  async remove (request, response) {
    const result = await membershipService.remove(request.workspace, request.membership, request.params.memberId)
    response.json({
      ok: true,
      message: result.left ? 'Saliste del espacio de trabajo' : 'Miembro eliminado',
      data: result
    })
  }
}
