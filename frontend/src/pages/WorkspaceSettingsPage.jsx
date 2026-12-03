import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { membersApi, workspacesApi } from '../api/workspaces.api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useAction, useAsync } from '../hooks/useAsync.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { AppHeader } from '../components/AppHeader.jsx'
import { ConfirmDialog } from '../components/Modal.jsx'
import { Icon } from '../components/Icon.jsx'
import { Alert, Avatar, Button, EmptyState, ErrorAlert, Field, LoadingBlock, RoleBadge } from '../components/ui.jsx'
import { canManage, formatDate } from '../utils/format.js'

/** Ajustes: datos del espacio, gestión de miembros y zona de peligro */
export default function WorkspaceSettingsPage () {
  const { workspaceId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [pendingAction, setPendingAction] = useState(null) // { type: 'remove'|'leave'|'delete', member? }

  const { data, error, loading, setData } = useAsync(async () => {
    const [workspaceRes, membersRes] = await Promise.all([
      workspacesApi.get(workspaceId),
      membersApi.list(workspaceId)
    ])
    return { workspace: workspaceRes.data.workspace, members: membersRes.data.members }
  }, [workspaceId])

  const workspace = data?.workspace
  const members = data?.members ?? []
  const myRole = workspace?.role
  const me = members.find(member => member.user?.id === user.id)
  useDocumentTitle(workspace ? `Ajustes · ${workspace.name}` : 'Ajustes')

  const confirm = useAction(async () => {
    const { type, member } = pendingAction
    if (type === 'delete') {
      await workspacesApi.remove(workspaceId)
      navigate('/', { replace: true })
      return
    }
    await membersApi.remove(workspaceId, member.id)
    if (type === 'leave') {
      navigate('/', { replace: true })
      return
    }
    setData(previous => ({ ...previous, members: previous.members.filter(item => item.id !== member.id) }))
    setPendingAction(null)
  })

  function closeDialog () {
    setPendingAction(null)
    confirm.setError(null)
  }

  if (loading) return (<><AppHeader /><LoadingBlock /></>)

  if (error) {
    return (
      <>
        <AppHeader />
        <main className="page page--narrow">
          <div className="card">
            <EmptyState icon="shield" title="No podés ver este espacio de trabajo" action={<Link className="btn btn--primary" to="/">Ir a mis espacios</Link>}>
              {error.message}
            </EmptyState>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <AppHeader />
      <main className="page page--narrow">
        <Link className="page__back" to={`/workspaces/${workspaceId}`}><Icon name="arrowLeft" /> Volver a los canales</Link>

        <div className="page__header">
          <div>
            <h1 className="page__title">{workspace.name}</h1>
            <p className="page__subtitle">Creado el {formatDate(workspace.createdAt)} · Tu rol: <RoleBadge role={myRole} /></p>
          </div>
        </div>

        <section className="card section">
          <h2 className="section__title">Detalles</h2>
          <p className="section__subtitle">{workspace.description || 'Este espacio de trabajo no tiene descripción.'}</p>
          {canManage(myRole) && (
            <Link className="btn btn--secondary" to={`/workspaces/${workspaceId}/edit`}>
              <Icon name="edit" width="16" height="16" /> Editar nombre y descripción
            </Link>
          )}
        </section>

        <section className="card section">
          <h2 className="section__title">Miembros ({members.length})</h2>
          <p className="section__subtitle">
            {canManage(myRole)
              ? 'Sumá personas con el email con el que se registraron en Chax.'
              : 'Las personas que forman parte de este espacio de trabajo.'}
          </p>

          {canManage(myRole) && (
            <AddMemberForm
              workspaceId={workspaceId}
              myRole={myRole}
              onAdded={member => setData(previous => ({ ...previous, members: [...previous.members, member] }))}
            />
          )}

          <ul className="member-list">
            {members.map(member => (
              <MemberRow
                key={member.id}
                member={member}
                workspaceId={workspaceId}
                myRole={myRole}
                isMe={member.id === me?.id}
                onUpdated={updated => setData(previous => ({
                  ...previous,
                  members: previous.members.map(item => (item.id === updated.id ? updated : item))
                }))}
                onRemove={() => setPendingAction({ type: 'remove', member })}
              />
            ))}
          </ul>
        </section>

        <section className="card section section--danger">
          <h2 className="section__title">Zona de peligro</h2>
          {myRole === 'owner'
            ? (
              <>
                <p className="section__subtitle">Eliminar el espacio borra para siempre todos sus canales, mensajes y miembros.</p>
                <Button variant="danger" onClick={() => setPendingAction({ type: 'delete' })}>
                  <Icon name="trash" width="16" height="16" /> Eliminar espacio de trabajo
                </Button>
              </>
              )
            : (
              <>
                <p className="section__subtitle">Si salís, vas a necesitar que alguien te vuelva a sumar para entrar.</p>
                <Button variant="danger" onClick={() => setPendingAction({ type: 'leave', member: me })} disabled={!me}>
                  <Icon name="logout" width="16" height="16" /> Salir del espacio de trabajo
                </Button>
              </>
              )}
        </section>
      </main>

      {pendingAction && (
        <ConfirmDialog
          title={{
            delete: `¿Eliminar "${workspace.name}"?`,
            leave: `¿Salir de "${workspace.name}"?`,
            remove: `¿Quitar a ${pendingAction.member?.user?.name}?`
          }[pendingAction.type]}
          confirmLabel={{ delete: 'Eliminar para siempre', leave: 'Salir', remove: 'Quitar' }[pendingAction.type]}
          onClose={closeDialog}
          onConfirm={() => confirm.run().catch(() => {})}
          loading={confirm.loading}
          error={confirm.error}
        >
          <p>
            {pendingAction.type === 'delete' && 'Se van a borrar todos los canales y mensajes. Esta acción no se puede deshacer.'}
            {pendingAction.type === 'leave' && 'Vas a dejar de ver los canales y mensajes de este espacio.'}
            {pendingAction.type === 'remove' && 'Va a dejar de tener acceso a este espacio de trabajo.'}
          </p>
        </ConfirmDialog>
      )}
    </>
  )
}

function AddMemberForm ({ workspaceId, myRole, onAdded }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('member')
  const [success, setSuccess] = useState(null)
  const add = useAction(() => membersApi.add(workspaceId, { email, role }))

  async function handleSubmit (event) {
    event.preventDefault()
    setSuccess(null)
    try {
      const { data } = await add.run()
      onAdded(data.member)
      setSuccess(`${data.member.user.name} ahora es parte del espacio de trabajo.`)
      setEmail('')
    } catch {
      // add.error
    }
  }

  const emailError = add.error?.fieldErrors?.email

  return (
    <form className="form" onSubmit={handleSubmit} noValidate style={{ marginBottom: 12 }}>
      <div className="add-member">
        <Field
          label="Email"
          type="email"
          name="email"
          placeholder="persona@ejemplo.com"
          value={email}
          onChange={event => { setEmail(event.target.value); setSuccess(null) }}
          error={emailError}
        />
        <Field label="Rol" as="select" name="role" value={role} onChange={event => setRole(event.target.value)}>
          <option value="member">Miembro</option>
          {myRole === 'owner' && <option value="admin">Admin</option>}
        </Field>
        <Button type="submit" loading={add.loading} disabled={!email.trim()}>
          <Icon name="plus" width="16" height="16" /> Agregar
        </Button>
      </div>
      {add.error && !emailError && <ErrorAlert error={add.error} />}
      {success && <Alert type="success">{success}</Alert>}
    </form>
  )
}

function MemberRow ({ member, workspaceId, myRole, isMe, onUpdated, onRemove }) {
  const changeRole = useAction(role => membersApi.changeRole(workspaceId, member.id, role))
  const canChangeRole = myRole === 'owner' && member.role !== 'owner'
  const canRemove = !isMe && member.role !== 'owner' &&
    (myRole === 'owner' || (myRole === 'admin' && member.role === 'member'))

  async function handleRoleChange (event) {
    try {
      const { data } = await changeRole.run(event.target.value)
      onUpdated(data.member)
    } catch {
      // changeRole.error
    }
  }

  return (
    <li className="member-row">
      <Avatar name={member.user.name} />
      <div className="member-row__info">
        <strong>{member.user.name}{isMe && ' (vos)'}</strong>
        <span>{member.user.email}</span>
        {changeRole.error && <span className="field__error">{changeRole.error.message}</span>}
      </div>
      <div className="member-row__actions">
        {canChangeRole
          ? (
            <select
              className="input"
              value={member.role}
              onChange={handleRoleChange}
              disabled={changeRole.loading}
              aria-label={`Rol de ${member.user.name}`}
            >
              <option value="member">Miembro</option>
              <option value="admin">Admin</option>
            </select>
            )
          : <RoleBadge role={member.role} />}
        {canRemove && (
          <Button variant="ghost" size="sm" onClick={onRemove} aria-label={`Quitar a ${member.user.name}`}>
            Quitar
          </Button>
        )}
      </div>
    </li>
  )
}
