import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../components/Icon.jsx'
import { ErrorAlert, Spinner } from '../../components/ui.jsx'

const MAX_LENGTH = 2000
const MAX_HEIGHT = 180

/** Caja para escribir mensajes: Enter envía, Shift+Enter hace salto de línea */
export function Composer ({ channelName, onSend }) {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)

  // Al abrir un canal, el cursor queda listo para escribir (sólo con mouse:
  // en el celular abriría el teclado sin que nadie lo pida)
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true })
  }, [])

  function autoResize (element) {
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, MAX_HEIGHT)}px`
    element.style.overflowY = element.scrollHeight > MAX_HEIGHT ? 'auto' : 'hidden'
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

  const remaining = MAX_LENGTH - text.length

  return (
    <form className="composer" onSubmit={event => { event.preventDefault(); submit() }}>
      {error && <div className="composer__error"><ErrorAlert error={error} /></div>}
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
          aria-describedby="composer-hint"
        />
        <button
          type="submit"
          className="composer__send"
          disabled={!text.trim() || sending}
          aria-label="Enviar mensaje"
        >
          {sending ? <Spinner /> : <Icon name="send" />}
        </button>
      </div>
      <p className="composer__hint" id="composer-hint">
        <span><kbd>Enter</kbd> envía · <kbd>Shift</kbd>+<kbd>Enter</kbd> salto de línea</span>
        {remaining <= 200 && <span className="composer__count" aria-live="polite">{remaining}</span>}
      </p>
    </form>
  )
}
