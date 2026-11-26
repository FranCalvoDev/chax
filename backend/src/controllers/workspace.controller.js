import { workspaceService } from '../services/workspace.service.js'

export const workspaceController = {
  async list (request, response) {
    const workspaces = await workspaceService.listForUser(request.user._id)
    response.json({ ok: true, data: { workspaces } })
  },

  async create (request, response) {
    const workspace = await workspaceService.create(request.user, request.body)
    response.status(201).json({ ok: true, message: 'Espacio de trabajo creado', data: { workspace } })
  },

  async getById (request, response) {
    const workspace = await workspaceService.getDetail(request.workspace, request.membership)
    response.json({ ok: true, data: { workspace } })
  },

  async update (request, response) {
    const workspace = await workspaceService.update(request.workspace, request.membership, request.body)
    response.json({ ok: true, message: 'Espacio de trabajo actualizado', data: { workspace } })
  },

  async remove (request, response) {
    const workspace = await workspaceService.remove(request.workspace)
    response.json({ ok: true, message: 'Espacio de trabajo eliminado', data: { workspace } })
  }
}
