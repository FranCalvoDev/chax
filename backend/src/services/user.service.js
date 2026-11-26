import { userRepository } from '../repositories/user.repository.js'
import { HttpError } from '../utils/http-error.js'

export const userService = {
  async updateProfile (userId, { name }) {
    const user = await userRepository.updateById(userId, { name })
    if (!user) throw HttpError.notFound('Usuario no encontrado')
    return user.toPublic()
  }
}
