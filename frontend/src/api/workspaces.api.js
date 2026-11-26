import { apiRequest } from './client.js'

const ws = id => `/workspaces/${id}`
const ch = (workspaceId, channelId) => `${ws(workspaceId)}/channels/${channelId}`

export const workspacesApi = {
  list: () => apiRequest('/workspaces'),
  get: id => apiRequest(ws(id)),
  create: data => apiRequest('/workspaces', { method: 'POST', body: data }),
  update: (id, data) => apiRequest(ws(id), { method: 'PUT', body: data }),
  remove: id => apiRequest(ws(id), { method: 'DELETE' })
}

export const membersApi = {
  list: workspaceId => apiRequest(`${ws(workspaceId)}/members`),
  add: (workspaceId, data) => apiRequest(`${ws(workspaceId)}/members`, { method: 'POST', body: data }),
  changeRole: (workspaceId, memberId, role) =>
    apiRequest(`${ws(workspaceId)}/members/${memberId}`, { method: 'PUT', body: { role } }),
  remove: (workspaceId, memberId) =>
    apiRequest(`${ws(workspaceId)}/members/${memberId}`, { method: 'DELETE' })
}

export const channelsApi = {
  list: workspaceId => apiRequest(`${ws(workspaceId)}/channels`),
  get: (workspaceId, channelId) => apiRequest(ch(workspaceId, channelId)),
  create: (workspaceId, data) => apiRequest(`${ws(workspaceId)}/channels`, { method: 'POST', body: data }),
  update: (workspaceId, channelId, data) => apiRequest(ch(workspaceId, channelId), { method: 'PUT', body: data }),
  remove: (workspaceId, channelId) => apiRequest(ch(workspaceId, channelId), { method: 'DELETE' })
}

export const messagesApi = {
  list: (workspaceId, channelId, { limit, before, signal } = {}) =>
    apiRequest(`${ch(workspaceId, channelId)}/messages`, { query: { limit, before }, signal }),
  send: (workspaceId, channelId, content) =>
    apiRequest(`${ch(workspaceId, channelId)}/messages`, { method: 'POST', body: { content } }),
  update: (workspaceId, channelId, messageId, content) =>
    apiRequest(`${ch(workspaceId, channelId)}/messages/${messageId}`, { method: 'PUT', body: { content } }),
  remove: (workspaceId, channelId, messageId) =>
    apiRequest(`${ch(workspaceId, channelId)}/messages/${messageId}`, { method: 'DELETE' })
}
