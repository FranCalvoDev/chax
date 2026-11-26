import { Link } from 'react-router'
import { workspacesApi } from '../api/workspaces.api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useAsync } from '../hooks/useAsync.js'
import { AppHeader } from '../components/AppHeader.jsx'
import { Icon } from '../components/Icon.jsx'
import { Avatar, Button, EmptyState, ErrorAlert, LoadingBlock, RoleBadge } from '../components/ui.jsx'
import { plural } from '../utils/format.js'

export default function HomePage () {
  const { user } = useAuth()
  const { data, error, loading, reload } = useAsync(() => workspacesApi.list(), [])
  const workspaces = data?.data.workspaces ?? []
  const firstName = user?.name.split(' ')[0]

  return (
    <>
      <AppHeader />
      <main className="page">
        <div className="page__header">
          <div>
            <h1 className="page__title">Hola, {firstName} 👋</h1>
            <p className="page__subtitle">Elegí un espacio de trabajo para continuar o creá uno nuevo.</p>
          </div>
          <Link className="btn btn--primary" to="/workspaces/new">
            <Icon name="plus" width="18" height="18" /> Nuevo espacio
          </Link>
        </div>

        {loading && <LoadingBlock label="Cargando tus espacios de trabajo…" />}

        {!loading && error && (
          <div className="form">
            <ErrorAlert error={error} />
            <div><Button variant="secondary" onClick={() => reload()}>Reintentar</Button></div>
          </div>
        )}

        {!loading && !error && workspaces.length === 0 && (
          <div className="card">
            <EmptyState
              icon="grid"
              title="Todavía no tenés espacios de trabajo"
              action={<Link className="btn btn--primary" to="/workspaces/new">Crear mi primer espacio</Link>}
            >
              Creá uno para tu equipo, o pedile a alguien que te sume al suyo con tu email.
            </EmptyState>
          </div>
        )}

        {!loading && workspaces.length > 0 && (
          <ul className="workspace-grid">
            {workspaces.map(workspace => (
              <li key={workspace.id}>
                <Link className="card workspace-card" to={`/workspaces/${workspace.id}`}>
                  <div className="workspace-card__top">
                    <Avatar name={workspace.name} size="lg" />
                    <h2 className="workspace-card__name">{workspace.name}</h2>
                  </div>
                  <p className="workspace-card__desc">{workspace.description || 'Sin descripción'}</p>
                  <div className="workspace-card__meta">
                    <span><Icon name="users" />{plural(workspace.memberCount, 'miembro', 'miembros')}</span>
                    <span><Icon name="hash" />{plural(workspace.channelCount, 'canal', 'canales')}</span>
                    <RoleBadge role={workspace.role} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  )
}
