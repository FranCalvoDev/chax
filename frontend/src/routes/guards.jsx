import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { LoadingBlock } from '../components/ui.jsx'

/** Sólo usuarios con sesión; si no, redirige a /login recordando a dónde querían ir */
export function ProtectedRoute () {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'checking') return <LoadingBlock label="Verificando tu sesión…" />
  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}

/** Login/registro: si ya hay sesión, va directo al inicio */
export function GuestRoute () {
  const { status } = useAuth()
  if (status === 'checking') return <LoadingBlock label="Verificando tu sesión…" />
  if (status === 'authenticated') return <Navigate to="/" replace />
  return <Outlet />
}
