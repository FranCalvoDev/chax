import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { channelsApi, workspacesApi } from '../../api/workspaces.api.js'
import { useAsync } from '../../hooks/useAsync.js'
import { AppHeader } from '../../components/AppHeader.jsx'
import { Icon } from '../../components/Icon.jsx'
import { EmptyState, LoadingBlock } from '../../components/ui.jsx'
import { canManage } from '../../utils/format.js'
import { Sidebar } from './Sidebar.jsx'
import { ChannelView } from './ChannelView.jsx'
import { ChannelFormModal } from './ChannelFormModal.jsx'

export default function WorkspacePage () {
  const { workspaceId, channelId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [channelModal, setChannelModal] = useState(null) // { mode: 'create' } | { mode: 'edit', channel }

  const { data, error, loading, setData } = useAsync(async () => {
    const [workspaceRes, channelsRes] = await Promise.all([
      workspacesApi.get(workspaceId),
      channelsApi.list(workspaceId)
    ])
    return { workspace: workspaceRes.data.workspace, channels: channelsRes.data.channels }
  }, [workspaceId])

  const workspace = data?.workspace
  const channels = data?.channels ?? []
  const activeChannel = channels.find(channel => channel.id === channelId)
  const manage = canManage(workspace?.role)

  // Sin canal en la URL: abrimos #general (o el primero)
  useEffect(() => {
    if (!channelId && channels.length > 0) {
      const target = channels.find(channel => channel.name === 'general') ?? channels[0]
      navigate(`/workspaces/${workspaceId}/channels/${target.id}`, { replace: true })
    }
  }, [channelId, channels, workspaceId, navigate])

  // En móvil cerramos el panel lateral al cambiar de canal
  useEffect(() => { setSidebarOpen(false) }, [location.pathname])

  function handleChannelSaved (saved, mode) {
    setData(previous => {
      const others = previous.channels.filter(channel => channel.id !== saved.id)
      const channelsSorted = [...others, saved].sort((a, b) => a.name.localeCompare(b.name))
      return {
        ...previous,
        channels: channelsSorted,
        workspace: { ...previous.workspace, channelCount: channelsSorted.length }
      }
    })
    setChannelModal(null)
    if (mode === 'create') navigate(`/workspaces/${workspaceId}/channels/${saved.id}`)
  }

  function handleChannelDeleted (deletedId) {
    const remaining = channels.filter(channel => channel.id !== deletedId)
    setData(previous => ({ ...previous, channels: remaining }))
    navigate(remaining[0] ? `/workspaces/${workspaceId}/channels/${remaining[0].id}` : `/workspaces/${workspaceId}`, { replace: true })
  }

  const menuToggle = (
    <button
      type="button"
      className="icon-btn menu-toggle"
      aria-label={sidebarOpen ? 'Cerrar lista de canales' : 'Abrir lista de canales'}
      aria-expanded={sidebarOpen}
      onClick={() => setSidebarOpen(open => !open)}
    >
      <Icon name={sidebarOpen ? 'close' : 'menu'} />
    </button>
  )

  if (loading) {
    return (<><AppHeader full /><LoadingBlock label="Abriendo el espacio de trabajo…" /></>)
  }

  if (error) {
    return (
      <>
        <AppHeader />
        <main className="page page--narrow">
          <div className="card">
            <EmptyState
              icon="shield"
              title={error.status === 404 ? 'Este espacio de trabajo no existe' : 'No podés ver este espacio de trabajo'}
              action={<Link className="btn btn--primary" to="/">Ir a mis espacios</Link>}
            >
              {error.message}
            </EmptyState>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <AppHeader full leading={menuToggle} />
      <div className="workspace">
        {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />}
        <Sidebar
          open={sidebarOpen}
          workspace={workspace}
          channels={channels}
          canManage={manage}
          onCreateChannel={() => setChannelModal({ mode: 'create' })}
        />

        <section className="workspace__main" aria-label="Canal">
          {activeChannel && (
            <ChannelView
              key={activeChannel.id}
              workspace={workspace}
              channel={activeChannel}
              canManage={manage}
              onEditChannel={() => setChannelModal({ mode: 'edit', channel: activeChannel })}
              onChannelDeleted={handleChannelDeleted}
            />
          )}

          {!activeChannel && channels.length === 0 && (
            <EmptyState icon="hash" title="Este espacio no tiene canales">
              {manage ? 'Creá el primer canal desde la barra lateral.' : 'Pedile a un admin que cree un canal.'}
            </EmptyState>
          )}

          {!activeChannel && channels.length > 0 && channelId && (
            <EmptyState icon="hash" title="Canal no encontrado">
              Puede que lo hayan eliminado. Elegí otro canal de la lista.
            </EmptyState>
          )}
        </section>
      </div>

      {channelModal && (
        <ChannelFormModal
          workspaceId={workspaceId}
          channel={channelModal.channel}
          onClose={() => setChannelModal(null)}
          onSaved={saved => handleChannelSaved(saved, channelModal.mode)}
        />
      )}
    </>
  )
}
