import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { channelsApi, messagesApi } from '../../api/workspaces.api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useAction, useAsync } from '../../hooks/useAsync.js'
import { ConfirmDialog } from '../../components/Modal.jsx'
import { Icon } from '../../components/Icon.jsx'
import { Alert, EmptyState, ErrorAlert, LoadingBlock } from '../../components/ui.jsx'
import { formatDay } from '../../utils/format.js'
import { MessageItem } from './MessageItem.jsx'
import { Composer } from './Composer.jsx'

const POLL_INTERVAL_MS = 4000
const PAGE_SIZE = 100
const GROUP_WINDOW_MS = 5 * 60 * 1000

/** Decide si un mensaje se muestra con cabecera (autor) o agrupado con el anterior */
function withLayoutHints (messages) {
  return messages.map((message, index) => {
    const previous = messages[index - 1]
    const day = new Date(message.createdAt).toDateString()
    const newDay = !previous || new Date(previous.createdAt).toDateString() !== day
    const grouped = Boolean(
      previous &&
      !newDay &&
      previous.author?.id === message.author?.id &&
      new Date(message.createdAt) - new Date(previous.createdAt) < GROUP_WINDOW_MS
    )
    return { message, newDay, grouped }
  })
}

export function ChannelView ({ workspace, channel, canManage, onEditChannel, onChannelDeleted }) {
  const { user } = useAuth()
  const listRef = useRef(null)
  const stickToBottom = useRef(true)
  const [toDelete, setToDelete] = useState(null) // mensaje a borrar
  const [confirmChannelDelete, setConfirmChannelDelete] = useState(false)

  const { data, error, loading, reload, setData } = useAsync(
    () => messagesApi.list(workspace.id, channel.id, { limit: PAGE_SIZE }).then(response => response.data.messages),
    [workspace.id, channel.id]
  )
  const messages = data ?? []

  // Actualización periódica (sólo con la pestaña visible)
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') reload({ silent: true })
    }, POLL_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [reload])

  // Mantener el scroll abajo si el usuario ya estaba abajo
  useLayoutEffect(() => {
    const list = listRef.current
    if (list && stickToBottom.current) list.scrollTop = list.scrollHeight
  }, [messages])

  function handleScroll () {
    const list = listRef.current
    stickToBottom.current = list.scrollHeight - list.scrollTop - list.clientHeight < 120
  }

  function upsertMessage (saved) {
    setData(previous => {
      const list = previous ?? []
      const exists = list.some(message => message.id === saved.id)
      return exists ? list.map(message => (message.id === saved.id ? saved : message)) : [...list, saved]
    })
  }

  async function handleSend (content) {
    const { data: response } = await messagesApi.send(workspace.id, channel.id, content)
    stickToBottom.current = true
    upsertMessage(response.message)
  }

  async function handleEdit (messageId, content) {
    const { data: response } = await messagesApi.update(workspace.id, channel.id, messageId, content)
    upsertMessage(response.message)
  }

  const deleteMessage = useAction(async message => {
    await messagesApi.remove(workspace.id, channel.id, message.id)
    setData(previous => (previous ?? []).filter(item => item.id !== message.id))
    setToDelete(null)
  })

  const deleteChannel = useAction(async () => {
    await channelsApi.remove(workspace.id, channel.id)
    setConfirmChannelDelete(false)
    onChannelDeleted(channel.id)
  })

  return (
    <>
      <header className="channel__header">
        <div className="channel__title">
          <h1># {channel.name}</h1>
          {channel.description && <p title={channel.description}>{channel.description}</p>}
        </div>
        {canManage && (
          <div className="channel__actions">
            <button type="button" className="icon-btn" onClick={onEditChannel} aria-label="Editar canal" title="Editar canal">
              <Icon name="edit" />
            </button>
            <button type="button" className="icon-btn" onClick={() => setConfirmChannelDelete(true)} aria-label="Eliminar canal" title="Eliminar canal">
              <Icon name="trash" />
            </button>
          </div>
        )}
      </header>

      <div className="messages" ref={listRef} onScroll={handleScroll} aria-live="polite">
        <div className="messages__inner">
          {loading && !data && <LoadingBlock label="Cargando mensajes…" />}
          {error && !data && <ErrorAlert error={error} />}
          {error && data && <Alert type="error">Se perdió la conexión. Reintentando…</Alert>}

          {data && messages.length === 0 && (
            <EmptyState icon="chat" title={`Este es el comienzo de #${channel.name}`}>
              Todavía no hay mensajes. ¡Escribí el primero!
            </EmptyState>
          )}

          {withLayoutHints(messages).map(({ message, newDay, grouped }) => (
            <div key={message.id}>
              {newDay && <div className="messages__day">{formatDay(message.createdAt)}</div>}
              <MessageItem
                message={message}
                grouped={grouped}
                isOwn={message.author?.id === user.id}
                canModerate={canManage}
                onEdit={handleEdit}
                onDelete={() => setToDelete(message)}
              />
            </div>
          ))}
        </div>
      </div>

      <Composer channelName={channel.name} onSend={handleSend} />

      {toDelete && (
        <ConfirmDialog
          title="¿Eliminar mensaje?"
          onClose={() => { setToDelete(null); deleteMessage.setError(null) }}
          onConfirm={() => deleteMessage.run(toDelete).catch(() => {})}
          loading={deleteMessage.loading}
          error={deleteMessage.error}
        >
          <p>El mensaje se va a borrar para todos. Esta acción no se puede deshacer.</p>
        </ConfirmDialog>
      )}

      {confirmChannelDelete && (
        <ConfirmDialog
          title={`¿Eliminar #${channel.name}?`}
          confirmLabel="Eliminar canal"
          onClose={() => { setConfirmChannelDelete(false); deleteChannel.setError(null) }}
          onConfirm={() => deleteChannel.run().catch(() => {})}
          loading={deleteChannel.loading}
          error={deleteChannel.error}
        >
          <p>Se van a borrar el canal y <strong>todos sus mensajes</strong>. Esta acción no se puede deshacer.</p>
        </ConfirmDialog>
      )}
    </>
  )
}
