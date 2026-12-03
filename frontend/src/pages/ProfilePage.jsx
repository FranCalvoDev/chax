import { useState } from 'react'
import { Link } from 'react-router'
import { authApi } from '../api/auth.api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useAction } from '../hooks/useAsync.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { AppHeader } from '../components/AppHeader.jsx'
import { Icon } from '../components/Icon.jsx'
import { Alert, Avatar, Button, ErrorAlert, Field } from '../components/ui.jsx'
import { formatDate } from '../utils/format.js'

export default function ProfilePage () {
  const { user, setUser } = useAuth()
  useDocumentTitle('Mi perfil')
  const [name, setName] = useState(user.name)
  const [saved, setSaved] = useState(false)
  const save = useAction(authApi.updateMe)

  async function handleSubmit (event) {
    event.preventDefault()
    setSaved(false)
    try {
      const { data } = await save.run({ name })
      setUser(data.user)
      setSaved(true)
    } catch {
      // se muestra save.error
    }
  }

  return (
    <>
      <AppHeader />
      <main className="page page--narrow">
        <Link className="page__back" to="/"><Icon name="arrowLeft" /> Volver</Link>
        <div className="page__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Avatar name={user.name} size="lg" />
            <div>
              <h1 className="page__title">Mi perfil</h1>
              <p className="page__subtitle">Miembro desde {formatDate(user.createdAt)}</p>
            </div>
          </div>
        </div>

        <form className="card section form" onSubmit={handleSubmit} noValidate>
          <Field
            label="Nombre"
            name="name"
            required
            maxLength={50}
            value={name}
            onChange={event => { setName(event.target.value); setSaved(false) }}
            error={save.error?.fieldErrors.name}
          />
          <Field label="Email" name="email" value={user.email} disabled hint="El email no se puede cambiar." readOnly />
          {save.error && !save.error.details.length && <ErrorAlert error={save.error} />}
          {saved && <Alert type="success">Perfil actualizado.</Alert>}
          <div className="section__actions">
            <Button type="submit" loading={save.loading} disabled={name.trim() === user.name}>Guardar</Button>
          </div>
        </form>

        <div className="card section">
          <h2 className="section__title">Contraseña</h2>
          <p className="section__subtitle">Te enviamos un link a tu email para elegir una nueva contraseña.</p>
          <Link className="btn btn--secondary" to="/forgot-password" state={{ email: user.email }}>
            Cambiar contraseña
          </Link>
        </div>
      </main>
    </>
  )
}
