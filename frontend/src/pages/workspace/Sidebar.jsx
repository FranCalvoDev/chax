import { Link, NavLink } from 'react-router'
import { Icon } from '../../components/Icon.jsx'
import { RoleBadge } from '../../components/ui.jsx'
import { plural } from '../../utils/format.js'

export function Sidebar ({ open, workspace, channels, canManage, onCreateChannel }) {
  return (
    <nav className={`sidebar${open ? ' sidebar--open' : ''}`} aria-label="Canales del espacio de trabajo">
      <div className="sidebar__header">
        <div className="sidebar__workspace">
          <h2 title={workspace.name}>{workspace.name}</h2>
          <span>{plural(workspace.memberCount, 'miembro', 'miembros')} · <RoleBadge role={workspace.role} /></span>
        </div>
        <Link className="icon-btn" to={`/workspaces/${workspace.id}/settings`} aria-label="Ajustes del espacio de trabajo" title="Ajustes">
          <Icon name="settings" />
        </Link>
      </div>

      <div className="sidebar__body">
        <div className="sidebar__section-title">
          <span>Canales</span>
          {canManage && (
            <button type="button" className="icon-btn" onClick={onCreateChannel} aria-label="Crear canal" title="Crear canal">
              <Icon name="plus" />
            </button>
          )}
        </div>
        <ul className="sidebar__list">
          {channels.map(channel => (
            <li key={channel.id}>
              <NavLink className="sidebar__link" to={`/workspaces/${workspace.id}/channels/${channel.id}`}>
                <span className="sidebar__link-hash">#</span>
                <span>{channel.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar__footer">
        <Link className="sidebar__link" to={`/workspaces/${workspace.id}/settings`}>
          <Icon name="users" /> <span>Miembros y ajustes</span>
        </Link>
        <Link className="sidebar__link" to="/">
          <Icon name="grid" /> <span>Todos mis espacios</span>
        </Link>
      </div>
    </nav>
  )
}
