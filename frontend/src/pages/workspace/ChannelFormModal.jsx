import { useState } from 'react'
import { channelsApi } from '../../api/workspaces.api.js'
import { useAction } from '../../hooks/useAsync.js'
import { useFormFields } from '../../hooks/useFormFields.js'
import { Modal } from '../../components/Modal.jsx'
import { Button, ErrorAlert, Field } from '../../components/ui.jsx'

const ACCENTS = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', à: 'a', è: 'e', ì: 'i', ò: 'o', ù: 'u' }

/** Normaliza lo que escribe el usuario al formato de nombre de canal (sin espacios ni tildes) */
function toChannelName (text) {
  return text
    .toLowerCase()
    .replace(/[áéíóúüàèìòù]/g, char => ACCENTS[char])
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9ñ_-]/g, '')
}

/** Crear canal (sin `channel`) o editarlo (con `channel`) */
export function ChannelFormModal ({ workspaceId, channel, onClose, onSaved }) {
  const isEdit = Boolean(channel)
  const { values, setValues, bind } = useFormFields({
    name: channel?.name ?? '',
    description: channel?.description ?? ''
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const save = useAction(data => (isEdit
    ? channelsApi.update(workspaceId, channel.id, data)
    : channelsApi.create(workspaceId, data)))

  async function handleSubmit (event) {
    event.preventDefault()
    setFieldErrors({})
    try {
      const { data } = await save.run({ name: values.name, description: values.description })
      onSaved(data.channel)
    } catch (caught) {
      setFieldErrors(caught.fieldErrors ?? {})
    }
  }

  return (
    <Modal title={isEdit ? `Editar #${channel.name}` : 'Crear un canal'} onClose={onClose} busy={save.loading}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field
          label="Nombre"
          required
          maxLength={30}
          placeholder="ej: proyecto-web"
          hint="Minúsculas, números y guiones. Los espacios se convierten en guiones."
          name="name"
          value={values.name}
          onChange={event => setValues(previous => ({ ...previous, name: toChannelName(event.target.value) }))}
          error={fieldErrors.name}
        />
        <Field
          label="Descripción (opcional)"
          as="textarea"
          maxLength={250}
          placeholder="¿De qué se habla en este canal?"
          {...bind('description')}
          error={fieldErrors.description}
        />
        {save.error && !save.error.details.length && <ErrorAlert error={save.error} />}
        <div className="modal__actions">
          <Button variant="secondary" onClick={onClose} disabled={save.loading}>Cancelar</Button>
          <Button type="submit" loading={save.loading} loadingText="Guardando…">
            {isEdit ? 'Guardar cambios' : 'Crear canal'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
