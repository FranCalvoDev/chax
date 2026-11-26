import { User } from '../models/user.model.js'

export const userRepository = {
  create ({ name, email, passwordHash }) {
    return User.create({ name, email, passwordHash })
  },

  findById (id) {
    return User.findById(id)
  },

  findByEmail (email) {
    return User.findOne({ email: email.toLowerCase() })
  },

  /** Igual que findByEmail pero incluye el hash (necesario sólo para el login) */
  findByEmailWithPassword (email) {
    return User.findOne({ email: email.toLowerCase() }).select('+passwordHash')
  },

  updateById (id, changes) {
    return User.findByIdAndUpdate(id, changes, { returnDocument: 'after', runValidators: true })
  }
}
