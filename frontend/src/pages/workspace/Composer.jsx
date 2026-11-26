import { useRef, useState } from 'react'
import { Icon } from '../../components/Icon.jsx'
import { ErrorAlert, Spinner } from '../../components/ui.jsx'

const MAX_LENGTH = 2000

/** Caja para escribir mensajes: Enter envía, Shift+Enter hace salto de línea */
export function Composer ({ channelName, onSend }) {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)

  function autoResize (element) {
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, 180)}px`
    element.style.overflowY = element.scrollHeight > 180 ? 'auto' : 'hidden'
  }

  async function submit () {
    const content = text.trim()
    if (!content || sending) return
    setSending(true)
    setError(null)
    try {
      await onSend(content)
      setText('')
      if (inputRef.current) inputRef.current.style.height = 'auto'
    } catch (caught) {
      setError(caught)
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  function handleKeyDown (event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form className="composer" onSubmit={event => { event.preventDefault(); submit() }}>
      {error && <div className="composer__hint" style={{ marginBottom: 8 }}><ErrorAlert error={error} /></div>}
      <div className="composer__box">
        <label className="visually-hidden" htmlFor="composer-input">Mensaje para #{channelName}</label>
        <textarea
          id="composer-input"
          ref={inputRef}
          className="composer__input"
          rows={1}
          maxLength={MAX_LENGTH}
          placeholder={`Mensaje en #${channelName}`}
          value={text}
          onChange={event => { setText(event.target.value); autoResize(event.target) }}
          onKeyDown={handleKeyDown}
        />
        <button
          type="submit"
          className="btn btn--primary btn--sm"
          disabled={!text.trim() || sending}
          aria-label="Enviar mensaje"
        >
          {sending ? <Spinner /> : <Icon name="send" width="18" height="18" />}
        </button>
      </div>
      <p className="composer__hint">
        <strong>Enter</strong> para enviar · <strong>Shift + Enter</strong> para un salto de línea
      </p>
    </form>
  )
}
