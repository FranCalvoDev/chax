import { Link } from 'react-router'
import { workspacesApi } from '../api/workspaces.api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useAsync } from '../hooks/useAsync.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { AppHeader } from '../components/AppHeader.jsx'
import { Icon } from '../components/Icon.jsx'
import { Avatar, Button, EmptyState, ErrorAlert, RoleBadge } from '../components/ui.jsx'
import { formatLongDate } from '../utils/format.js'

function WorkspaceListSkeleton () {
  return (
    <ul className="ws-list card" aria-busy="true">
      <li className="visually-hidden" role="status">Cargando tus espacios de trabajo…</li>
      {[180, 120, 150].map(width => (
        <li key={width} className="ws-row ws-row--skeleton" aria-hidden="true">
          <span className="skeleton__block skeleton__avatar skeleton__avatar--lg" />
          <span className="skeleton__lines">
            <span className="skeleton__block" style={{ width, height: 11 }} />
            <span className="skeleton__block" style={{ width: width * 1.6, maxWidth: '90%', height: 9 }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function HomePage () {
  const { user } = useAuth()
  useDocumentTitle('Mis espacios de trabajo')
  const { data, error, loading, reload } = useAsync(() => workspacesApi.list(), [])
  const workspaces = data?.data.workspaces ?? []
  const firstName = user?.name.split(' ')[0]

  return (
    <>
      <AppHeader />
      <main className="page">
        <div className="page__header">
          <div>
            <p className="page__eyebrow">{formatLongDate()}</p>
            <h1 className="page__title">Hola, {firstName}.</h1>
          </div>
          <Link className="btn btn--primary" to="/workspaces/new">
            <Icon name="plus" /> Nuevo espacio
          </Link>
        </div>

        <section aria-labelledby="workspaces-heading">
          <div className="list-head">
            <h2 id="workspaces-heading" className="list-head__title">Tus espacios de trabajo</h2>
            {!loading && !error && <span className="list-head__count">{workspaces.length}</span>}
          </div>

          {loading && <WorkspaceListSkeleton />}

          {!loading && error && (
            <div className="card section form">
              <ErrorAlert error={error} />
              <div><Button variant="secondary" onClick={() => reload()}>Reintentar</Button></div>
            </div>
          )}

          {!loading && !error && workspaces.length === 0 && (
            <div className="card">
              <EmptyState
                icon="grid"
                title="Todavía no estás en ningún espacio"
                action={<Link className="btn btn--primary" to="/workspaces/new"><Icon name="plus" /> Crear mi primer espacio</Link>}
              >
                Creá uno para tu equipo, o pasale tu email ({user.email}) a alguien que ya tenga uno para que te sume.
              </EmptyState>
            </div>
          )}

          {!loading && workspaces.length > 0 && (
            <ul className="ws-list card">
              {workspaces.map(workspace => (
                <li key={workspace.id}>
                  <Link className="ws-row" to={`/workspaces/${workspace.id}`}>
                    <Avatar name={workspace.name} size="lg" />
                    <span className="ws-row__main">
                      <span className="ws-row__name">{workspace.name}</span>
                      <span className="ws-row__desc">{workspace.description || 'Sin descripción'}</span>
                    </span>
                    <span className="ws-row__stats">
                      <span title="Miembros"><Icon name="users" />{workspace.memberCount}<span className="visually-hidden"> miembros,</span></span>
                      <span title="Canales"><Icon name="hash" />{workspace.channelCount}<span className="visually-hidden"> canales,</span></span>
                    </span>
                    <RoleBadge role={workspace.role} />
                    <Icon name="chevronRight" className="ws-row__go" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  )
}
