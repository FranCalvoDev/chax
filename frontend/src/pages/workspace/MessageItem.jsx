import { useState } from 'react'
import { Icon } from '../../components/Icon.jsx'
import { Avatar, Button, ErrorAlert } from '../../components/ui.jsx'
import { formatTime } from '../../utils/format.js'

export function MessageItem ({ message, grouped, isOwn, canModerate, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(message.content)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const authorName = message.author?.name ?? 'Usuario eliminado'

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
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      save()
    }
    if (event.key === 'Escape') setEditing(false)
  }

  return (
    // tabIndex: en pantallas táctiles tocar el mensaje muestra sus acciones
    <article className={`message${grouped ? ' message--grouped' : ''}`}aria-label={`Mensaje de ${authorName}`} tabIndex={isOwn || canModerate ? 0 : undefined}>
      <div>{!grouped && <Avatar name={authorName} />}</div>
      <div>
        {!grouped && (
          <div className="message__head">
            <span className="message__author">{authorName}</span>
            <time className="message__time" dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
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
                <Button variant="secondary" size="sm" onClick={() => setEditing(false)} disabled={saving}>Cancelar</Button>
                <Button size="sm" onClick={save} loading={saving}>Guardar</Button>
              </div>
            </div>
            )
          : (
            <p className="message__content">
              {message.content}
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
