import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { channelsApi, messagesApi } from '../../api/workspaces.api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useAction, useAsync } from '../../hooks/useAsync.js'
import { ConfirmDialog } from '../../components/Modal.jsx'
import { Icon } from '../../components/Icon.jsx'
import { Button, ErrorAlert } from '../../components/ui.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { usePolling } from '../../hooks/usePolling.js'
import { useOnlineStatus, usePageVisible } from '../../hooks/useBrowserState.js'
import { groupByDay } from './groupMessages.js'
import { MessageItem } from './MessageItem.jsx'
import { Composer } from './Composer.jsx'

const POLL_INTERVAL_MS = 4000
const PAGE_SIZE = 100
const NEAR_BOTTOM_PX = 120

/** Filas grises con la forma de un mensaje: la estructura no salta al cargar */
function MessageSkeleton () {
  const rows = [[96, 78], [128, 52], [84, 90], [110, 36], [72, 64]]
  return (
    <div className="skeleton" aria-busy="true">
      <span className="visually-hidden" role="status">Cargando mensajes…</span>
      {rows.map(([name, text], index) => (
        <div className="skeleton__row" key={index}>
          <span className="skeleton__block skeleton__avatar" />
          <span className="skeleton__lines">
            <span className="skeleton__block" style={{ width: name, height: 10 }} />
            <span className="skeleton__block" style={{ width: `${text}%`, height: 10 }} />
          </span>
        </div>
      ))}
    </div>
  )
}

function ChannelIntro ({ channel, empty }) {
  return (
    <div className="channel-intro">
      <span className="channel-intro__mark" aria-hidden="true">#</span>
      <h2>Este es el comienzo de #{channel.name}</h2>
      {channel.description && <p>{channel.description}</p>}
      {empty && <p className="channel-intro__hint">Todavía no hay mensajes. Escribí el primero abajo.</p>}
    </div>
  )
}

export function ChannelView ({ workspace, channel, canManage, leading, onEditChannel, onChannelDeleted }) {
  const { user } = useAuth()
  const listRef = useRef(null)
  const stickToBottom = useRef(true)
  const knownIds = useRef(null) // ids ya vistos: sólo los que llegan después se resaltan
  const [hasNew, setHasNew] = useState(false)
  const [toDelete, setToDelete] = useState(null) // mensaje a borrar
  const [confirmChannelDelete, setConfirmChannelDelete] = useState(false)

  const { data, error, loading, reload, setData } = useAsync(
    () => messagesApi.list(workspace.id, channel.id, { limit: PAGE_SIZE }).then(response => response.data.messages),
    [workspace.id, channel.id]
  )
  const messages = data ?? []
  if (data && knownIds.current === null) knownIds.current = new Set(data.map(message => message.id))

  // Actualización periódica: se pausa con la pestaña oculta o sin red (ver usePolling)
  usePolling(async () => (await reload({ silent: true })) !== undefined, POLL_INTERVAL_MS)

  // Mensajes de otros que llegaron con la pestaña oculta: van al título como "(3)"
  const visible = usePageVisible()
  const [unseen, setUnseen] = useState(0)
  useEffect(() => { if (visible) setUnseen(0) }, [visible])
  useDocumentTitle(`${unseen ? `(${unseen}) ` : ''}#${channel.name} · ${workspace.name}`)

  // Mantener el scroll abajo si el usuario ya estaba abajo; si no, avisar que hay mensajes nuevos
  useLayoutEffect(() => {
    const list = listRef.current
    const arrived = messages.filter(message => !knownIds.current?.has(message.id))
    if (list && stickToBottom.current) list.scrollTop = list.scrollHeight
    else if (arrived.length) setHasNew(true)
    if (document.visibilityState !== 'visible') {
      const fromOthers = arrived.filter(message => message.author?.id !== user.id).length
      if (fromOthers) setUnseen(count => count + fromOthers)
    }
    messages.forEach(message => knownIds.current?.add(message.id))
  }, [messages, user.id])

  function handleScroll () {
    const list = listRef.current
    stickToBottom.current = list.scrollHeight - list.scrollTop - list.clientHeight < NEAR_BOTTOM_PX
    if (stickToBottom.current && hasNew) setHasNew(false)
  }

  function jumpToLatest () {
    const list = listRef.current
    list.scrollTo({ top: list.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    setHasNew(false)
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

  const online = useOnlineStatus()
  const connectionNotice = !data
    ? null
    : !online
        ? 'Sin conexión. Los mensajes nuevos van a aparecer cuando vuelva.'
        : error
          ? 'Se perdió la conexión. Reintentando…'
          : null

  return (
    <>
      <header className="channel__header">
        {leading}
        <div className="channel__title">
          <h1><span className="channel__hash" aria-hidden="true">#</span>{channel.name}</h1>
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

      <div className="messages" ref={listRef} onScroll={handleScroll}>
        {loading && !data && <MessageSkeleton />}

        {error && !data && (
          <div className="messages__error">
            <ErrorAlert error={error} />
            <Button variant="secondary" size="sm" onClick={() => reload()}>Reintentar</Button>
          </div>
        )}

        {/* El log se monta con los mensajes ya adentro: el lector de pantalla
            anuncia sólo los que llegan después, no el historial entero */}
        {data && (
          <div className="messages__log" role="log" aria-label={`Mensajes de #${channel.name}`}>
            {messages.length < PAGE_SIZE && <ChannelIntro channel={channel} empty={messages.length === 0} />}

            {groupByDay(messages).map(day => (
              <section className="day" key={day.key} aria-label={day.label}>
                <div className="messages__day"><span>{day.label}</span></div>
                {day.items.map(({ message, grouped }) => (
                  <MessageItem
                    key={message.id}
                    message={message}
                    grouped={grouped}
                    fresh={!knownIds.current?.has(message.id)}
                    isOwn={message.author?.id === user.id}
                    canModerate={canManage}
                    onEdit={handleEdit}
                    onDelete={() => setToDelete(message)}
                  />
                ))}
              </section>
            ))}
          </div>
        )}
      </div>

      <div className="channel__foot">
        {hasNew && (
          <button type="button" className="jump-pill" onClick={jumpToLatest}>
            <Icon name="arrowDown" /> Mensajes nuevos
          </button>
        )}
        <div role="status" className="conn-status">
          {connectionNotice && (
            <p className="conn-strip">
              <span className="conn-strip__dot" aria-hidden="true" />
              {connectionNotice} <span className="conn-strip__note">Lo que ya cargó sigue acá.</span>
            </p>
          )}
        </div>
        <Composer channelName={channel.name} onSend={handleSend} />
      </div>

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
