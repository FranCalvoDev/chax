import { userService } from '../services/user.service.js'

export const userController = {
  me (request, response) {
    response.json({ ok: true, data: { user: request.user.toPublic() } })
  },

  async updateMe (request, response) {
    const user = await userService.updateProfile(request.user._id, request.body)
    response.json({ ok: true, message: 'Perfil actualizado', data: { user } })
  }
}
