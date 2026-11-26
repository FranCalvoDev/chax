/**
 * Formas públicas de cada entidad que devuelve la API.
 * Centralizarlas evita filtrar campos internos y mantiene respuestas consistentes.
 */

function refUser (user) {
  if (!user) return null
  // Si el usuario fue eliminado el populate devuelve null; si no se populó es un ObjectId
  if (!user.name) return { id: user._id ?? user }
  return { id: user._id, name: user.name }
}

export function serializeWorkspace (workspace, extra = {}) {
  return {
    id: workspace._id,
    name: workspace.name,
    description: workspace.description,
    owner: workspace.owner?._id ?? workspace.owner,
    createdAt: workspace.createdAt,
    updatedAt: workspace.updatedAt,
    ...extra
  }
}

export function serializeMember (membership) {
  return {
    id: membership._id,
    role: membership.role,
    joinedAt: membership.createdAt,
    user: membership.user
      ? { id: membership.user._id, name: membership.user.name, email: membership.user.email }
      : null
  }
}

export function serializeChannel (channel) {
  return {
    id: channel._id,
    name: channel.name,
    description: channel.description,
    workspace: channel.workspace,
    createdBy: refUser(channel.createdBy),
    createdAt: channel.createdAt,
    updatedAt: channel.updatedAt
  }
}

export function serializeMessage (message) {
  return {
    id: message._id,
    content: message.content,
    channel: message.channel,
    author: refUser(message.author),
    edited: message.edited,
    createdAt: message.createdAt,
    updatedAt: message.updatedAt
  }
}
