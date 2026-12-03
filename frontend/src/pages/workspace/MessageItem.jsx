import { useMemo, useState } from 'react'
import { Icon } from '../../components/Icon.jsx'
import { Avatar, Button, ErrorAlert } from '../../components/ui.jsx'
import { formatTime } from '../../utils/format.js'
import { splitLinks } from '../../utils/linkify.js'

/** Texto del mensaje con los links clickeables (abren en otra pestaña) */
function MessageText ({ content }) {
  const parts = useMemo(() => splitLinks(content), [content])
  return parts.map((part, index) => (part.type === 'link'
    ? <a key={index} className="message__link" href={part.href} target="_blank" rel="noopener noreferrer nofollow">{part.text}</a>
    : part.text))
}

export function MessageItem ({ message, grouped, fresh = false, isOwn, canModerate, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(message.content)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  // Se fija al montar: el resaltado de "recién llegado" corre una sola vez
  const [arrivedLive] = useState(fresh)
  const authorName = message.author?.name ?? 'Usuario eliminado'
  const time = formatTime(message.createdAt)

  function startEditing () {
    setDraft(message.content)
    setError(null)
    setEditing(true)
  }

  async function save () {
    const content = draft.trim()
    if (!content || content === message.content) {
      setEditing(false)
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onEdit(message.id, content)
      setEditing(false)
    } catch (caught) {
      setError(caught)
    } finally {
      setSaving(false)
    }
  }

  function handleKeyDown (event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      save()
    }
    if (event.key === 'Escape') {
      event.stopPropagation()
      setEditing(false)
    }
  }

  const classes = [
    'message',
    grouped && 'message--grouped',
    arrivedLive && 'message--fresh',
    editing && 'message--editing'
  ].filter(Boolean).join(' ')

  return (
    // tabIndex: en pantallas táctiles tocar el mensaje muestra sus acciones
    <article
      className={classes}
      aria-label={`${authorName}, ${time}`}
      tabIndex={isOwn || canModerate ? 0 : undefined}
    >
      <div className="message__gutter">
        {grouped
          ? <time className="message__gutter-time" dateTime={message.createdAt}>{time}</time>
          : <Avatar name={authorName} />}
      </div>

      <div className="message__body">
        {!grouped && (
          <div className="message__head">
            <span className="message__author">{authorName}</span>
            {isOwn && <span className="message__you">vos</span>}
            <time className="message__time" dateTime={message.createdAt}>{time}</time>
          </div>
        )}

        {editing
          ? (
            <div className="message__edit">
              <textarea
                className="input"
                value={draft}
                maxLength={2000}
                onChange={event => setDraft(event.target.value)}
                onKeyDown={handleKeyDown}
                aria-label="Editar mensaje"
                autoFocus
              />
              <ErrorAlert error={error} />
              <div className="message__edit-actions">
                <span className="message__edit-hint">Enter guarda · Esc cancela</span>
                <Button variant="secondary" size="sm" onClick={() => setEditing(false)} disabled={saving}>Cancelar</Button>
                <Button size="sm" onClick={save} loading={saving}>Guardar</Button>
              </div>
            </div>
            )
          : (
            <p className="message__content">
              <MessageText content={message.content} />
              {message.edited && <span className="message__edited"> (editado)</span>}
            </p>
            )}
      </div>

      {!editing && (isOwn || canModerate) && (
        <div className="message__tools">
          {isOwn && (
            <button type="button" className="icon-btn" onClick={startEditing} aria-label="Editar mensaje" title="Editar">
              <Icon name="edit" />
            </button>
          )}
          <button type="button" className="icon-btn" onClick={onDelete} aria-label="Eliminar mensaje" title="Eliminar">
            <Icon name="trash" />
          </button>
        </div>
      )}
    </article>
  )
}
