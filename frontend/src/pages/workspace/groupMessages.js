import { formatDay } from '../../utils/format.js'

export const GROUP_WINDOW_MS = 5 * 60 * 1000

/**
 * Agrupa los mensajes por día (para el separador fijo) y marca cuáles van
 * pegados al anterior: mismo autor, mismo día y dentro de los 5 minutos.
 */
export function groupByDay (messages) {
  const days = []
  messages.forEach((message, index) => {
    const previous = messages[index - 1]
    const dayKey = new Date(message.createdAt).toDateString()
    if (days.at(-1)?.key !== dayKey) days.push({ key: dayKey, label: formatDay(message.createdAt), items: [] })
    const grouped = Boolean(
      previous &&
      new Date(previous.createdAt).toDateString() === dayKey &&
      previous.author?.id != null &&
      previous.author.id === message.author?.id &&
      new Date(message.createdAt) - new Date(previous.createdAt) < GROUP_WINDOW_MS
    )
    days.at(-1).items.push({ message, grouped })
  })
  return days
}
