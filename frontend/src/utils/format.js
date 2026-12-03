// Tonos terrosos que conviven con la paleta (todos con texto blanco ≥ 4.5:1)
const AVATAR_COLORS = ['#2f6f62', '#8a4f7d', '#a8502f', '#476a9c', '#6f6128', '#5b5f97', '#377583', '#94443f']

/** Color estable a partir de un texto (el mismo nombre siempre da el mismo color) */
export function colorFor (text = '') {
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)) >>> 0
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

export function initials (name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = [...parts[0]][0] ?? ''
  const second = parts.length > 1 ? [...parts.at(-1)][0] : ''
  return (first + second).toUpperCase()
}

const timeFormatter = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const dayFormatter = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
const dateFormatter = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })

export const formatTime = value => timeFormatter.format(new Date(value))
export const formatDate = value => dateFormatter.format(new Date(value))
/** "miércoles, 3 de diciembre" (sin argumento: hoy) */
export const formatLongDate = (value = Date.now()) => dayFormatter.format(new Date(value))

export function formatDay (value) {
  const date = new Date(value)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Hoy'
  if (date.toDateString() === yesterday.toDateString()) return 'Ayer'
  const text = dayFormatter.format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const ROLE_LABELS = { owner: 'Owner', admin: 'Admin', member: 'Miembro' }

export const canManage = role => role === 'owner' || role === 'admin'

export function plural (count, singular, pluralWord) {
  return `${count} ${count === 1 ? singular : pluralWord}`
}
