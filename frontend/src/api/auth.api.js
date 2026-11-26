import { apiRequest } from './client.js'

export const authApi = {
  register: ({ name, email, password }) =>
    apiRequest('/auth/register', { method: 'POST', body: { name, email, password }, auth: false }),

  login: ({ email, password }) =>
    apiRequest('/auth/login', { method: 'POST', body: { email, password }, auth: false }),

  verifyEmail: token =>
    apiRequest('/auth/verify-email', { query: { token }, auth: false }),

  resendVerification: email =>
    apiRequest('/auth/resend-verification', { method: 'POST', body: { email }, auth: false }),

  forgotPassword: email =>
    apiRequest('/auth/forgot-password', { method: 'POST', body: { email }, auth: false }),

  resetPassword: ({ token, password }) =>
    apiRequest('/auth/reset-password', { method: 'POST', body: { token, password }, auth: false }),

  me: () => apiRequest('/users/me'),

  updateMe: ({ name }) => apiRequest('/users/me', { method: 'PUT', body: { name } })
}
