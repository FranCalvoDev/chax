import { Workspace } from '../models/workspace.model.js'

export const workspaceRepository = {
  create ({ name, description, owner }) {
    return Workspace.create({ name, description, owner })
  },

  findById (id) {
    return Workspace.findById(id)
  },

  updateById (id, changes) {
    return Workspace.findByIdAndUpdate(id, changes, { returnDocument: 'after', runValidators: true })
  },

  deleteById (id) {
    return Workspace.findByIdAndDelete(id)
  }
}
