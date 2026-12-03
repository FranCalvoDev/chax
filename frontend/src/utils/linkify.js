// Detecta links en texto plano. Sólo http(s) y "www.": nunca javascript:, data:, etc.
const URL_PATTERN = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi
const TRAILING_PUNCTUATION = /[.,;:!?'*_~]+$/

/** Saca la puntuación final que es parte de la oración, no del link */
function trimUrl (raw) {
  let url = raw.replace(TRAILING_PUNCTUATION, '')
  // ")" final sólo es del link si abre un "(" adentro: (ver https://x.com/a_(b))
  while (url.endsWith(')') && (url.match(/\(/g)?.length ?? 0) < (url.match(/\)/g)?.length ?? 0)) {
    url = url.slice(0, -1).replace(TRAILING_PUNCTUATION, '')
  }
  return url
}

function toHref (text) {
  try {
    const url = new URL(/^www\./i.test(text) ? `https://${text}` : text)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

/**
 * Parte un texto en segmentos de texto y links:
 *   splitLinks('mirá https://a.com.') →
 *   [{ type: 'text', text: 'mirá ' }, { type: 'link', text: 'https://a.com', href: 'https://a.com/' }, { type: 'text', text: '.' }]
 */
export function splitLinks (content) {
  const parts = []
  let last = 0
  for (const match of content.matchAll(URL_PATTERN)) {
    const text = trimUrl(match[0])
    const href = text && toHref(text)
    if (!href) continue
    if (match.index > last) parts.push({ type: 'text', text: content.slice(last, match.index) })
    parts.push({ type: 'link', text, href })
    last = match.index + text.length
  }
  if (last < content.length) parts.push({ type: 'text', text: content.slice(last) })
  return parts
}
