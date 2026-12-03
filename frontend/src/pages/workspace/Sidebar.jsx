import { Link, NavLink } from 'react-router'
import { Icon } from '../../components/Icon.jsx'
import { LogoMark } from '../../components/Logo.jsx'
import { UserMenu } from '../../components/UserMenu.jsx'
import { RoleBadge } from '../../components/ui.jsx'
import { plural } from '../../utils/format.js'

export function Sidebar ({ id, open, workspace, channels, canManage, onCreateChannel }) {
  return (
    <nav id={id} className={`sidebar on-dark${open ? ' sidebar--open' : ''}`} aria-label="Canales del espacio de trabajo">
      <div className="sidebar__header">
        <Link to="/" className="sidebar__home" aria-label="Todos mis espacios de trabajo" title="Todos mis espacios">
          <LogoMark className="sidebar__mark" />
        </Link>
        <div className="sidebar__workspace">
          <h2 title={workspace.name}>{workspace.name}</h2>
          <span className="sidebar__meta">
            {plural(workspace.memberCount, 'miembro', 'miembros')} <RoleBadge role={workspace.role} />
          </span>
        </div>
        <Link className="icon-btn" to={`/workspaces/${workspace.id}/settings`} aria-label="Ajustes del espacio de trabajo" title="Ajustes">
          <Icon name="settings" />
        </Link>
      </div>

      <div className="sidebar__body">
        <div className="sidebar__section-title">
          <span id={`${id}-channels`}>Canales</span>
          {canManage && (
            <button type="button" className="icon-btn" onClick={onCreateChannel} aria-label="Crear canal" title="Crear canal">
              <Icon name="plus" />
            </button>
          )}
        </div>
        <ul className="sidebar__list" aria-labelledby={`${id}-channels`}>
          {channels.map(channel => (
            <li key={channel.id}>
              <NavLink className="sidebar__link" to={`/workspaces/${workspace.id}/channels/${channel.id}`}>
                <span className="sidebar__hash" aria-hidden="true">#</span>
                <span className="sidebar__label">{channel.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar__footer">
        <Link className="sidebar__link" to={`/workspaces/${workspace.id}/settings`}>
          <Icon name="users" /> <span className="sidebar__label">Miembros y ajustes</span>
        </Link>
        <Link className="sidebar__link" to="/">
          <Icon name="grid" /> <span className="sidebar__label">Todos mis espacios</span>
        </Link>
        <div className="sidebar__account">
          <UserMenu placement="up" tone="dark" />
        </div>
      </div>
    </nav>
  )
}
