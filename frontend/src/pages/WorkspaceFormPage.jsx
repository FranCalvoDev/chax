import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { workspacesApi } from '../api/workspaces.api.js'
import { useAction, useAsync } from '../hooks/useAsync.js'
import { useFormFields } from '../hooks/useFormFields.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { AppHeader } from '../components/AppHeader.jsx'
import { Icon } from '../components/Icon.jsx'
import { Alert, Button, ErrorAlert, Field, LoadingBlock } from '../components/ui.jsx'
import { canManage } from '../utils/format.js'

/** Crear (/workspaces/new) o editar (/workspaces/:id/edit) un espacio de trabajo */
export default function WorkspaceFormPage () {
  const { workspaceId } = useParams()
  const isEdit = Boolean(workspaceId)
  const navigate = useNavigate()
  const { values, bind, setValues } = useFormFields({ name: '', description: '' })
  const [fieldErrors, setFieldErrors] = useState({})

  const current = useAsync(
    () => (isEdit ? workspacesApi.get(workspaceId) : Promise.resolve(null)),
    [workspaceId]
  )
  const workspace = current.data?.data.workspace
  useDocumentTitle(isEdit ? (workspace ? `Editar · ${workspace.name}` : 'Editar espacio') : 'Nuevo espacio de trabajo')

  useEffect(() => {
    if (workspace) setValues({ name: workspace.name, description: workspace.description ?? '' })
  }, [workspace, setValues])

  const save = useAction(data => (isEdit ? workspacesApi.update(workspaceId, data) : workspacesApi.create(data)))

  async function handleSubmit (event) {
    event.preventDefault()
    setFieldErrors({})
    try {
      const { data } = await save.run({ name: values.name, description: values.description })
      navigate(isEdit ? `/workspaces/${workspaceId}/settings` : `/workspaces/${data.workspace.id}`, { replace: true })
    } catch (caught) {
      setFieldErrors(caught.fieldErrors ?? {})
    }
  }

  const backTo = isEdit ? `/workspaces/${workspaceId}/settings` : '/'

  return (
    <>
      <AppHeader />
      <main className="page page--narrow">
        <Link className="page__back" to={backTo}><Icon name="arrowLeft" /> Volver</Link>
        <div className="page__header">
          <div>
            <h1 className="page__title">{isEdit ? 'Editar espacio de trabajo' : 'Nuevo espacio de trabajo'}</h1>
            <p className="page__subtitle">
              {isEdit
                ? 'Actualizá el nombre o la descripción.'
                : 'Lo creamos con un canal #general para que tu equipo empiece a hablar.'}
            </p>
          </div>
        </div>

        {current.loading && <LoadingBlock />}
        {current.error && <ErrorAlert error={current.error} />}
        {workspace && !canManage(workspace.role) && (
          <Alert type="error">Sólo el owner o un admin pueden editar este espacio de trabajo.</Alert>
        )}

        {!current.loading && !current.error && (!workspace || canManage(workspace.role)) && (
          <form className="card section form" onSubmit={handleSubmit} noValidate>
            <Field
              label="Nombre"
              required
              maxLength={40}
              placeholder="Ej: Equipo de diseño"
              {...bind('name')}
              error={fieldErrors.name}
            />
            <Field
              label="Descripción (opcional)"
              as="textarea"
              maxLength={200}
              placeholder="¿Para qué es este espacio?"
              {...bind('description')}
              error={fieldErrors.description}
            />
            {save.error && !save.error.details.length && <ErrorAlert error={save.error} />}
            <div className="section__actions">
              <Link className="btn btn--secondary" to={backTo}>Cancelar</Link>
              <Button type="submit" loading={save.loading} loadingText="Guardando…">
                {isEdit ? 'Guardar cambios' : 'Crear espacio'}
              </Button>
            </div>
          </form>
        )}
      </main>
    </>
  )
}
