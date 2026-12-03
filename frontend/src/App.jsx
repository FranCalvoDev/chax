import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes } from 'react-router'
import { GuestRoute, ProtectedRoute } from './routes/guards.jsx'
import { useAuth } from './context/AuthContext.jsx'
import { RouteErrorBoundary } from './components/ErrorBoundary.jsx'
import { LoadingBlock, Spinner } from './components/ui.jsx'

// Cada pantalla es su propio chunk: quien entra al login no baja el chat y viceversa
const load = {
  landing: () => import('./pages/landing/LandingPage.jsx'),
  login: () => import('./pages/auth/LoginPage.jsx'),
  register: () => import('./pages/auth/RegisterPage.jsx'),
  home: () => import('./pages/HomePage.jsx'),
  workspace: () => import('./pages/workspace/WorkspacePage.jsx')
}
const LandingPage = lazy(load.landing)
const LoginPage = lazy(load.login)
const RegisterPage = lazy(load.register)
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage.jsx'))
const ResendVerificationPage = lazy(() => import('./pages/auth/ResendVerificationPage.jsx'))
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage.jsx'))
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage.jsx'))
const HomePage = lazy(load.home)
const WorkspaceFormPage = lazy(() => import('./pages/WorkspaceFormPage.jsx'))
const WorkspacePage = lazy(load.workspace)
const WorkspaceSettingsPage = lazy(() => import('./pages/WorkspaceSettingsPage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))

function PageFallback () {
  return (
    <div className="page-fallback" role="status">
      <Spinner />
      <span className="visually-hidden">Cargando…</span>
    </div>
  )
}

/** Baja en segundo plano las pantallas que casi seguro siguen: el chat si hay sesión, login y registro si no */
function usePrefetchNextScreens () {
  const { status } = useAuth()
  useEffect(() => {
    const next = status === 'authenticated'
      ? [load.home, load.workspace]
      : status === 'guest' ? [load.login, load.register] : []
    if (!next.length) return
    const prefetch = () => next.forEach(importScreen => importScreen())
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(prefetch, 1500)
    return () => clearTimeout(id)
  }, [status])
}

/** "/" es la portada para quien no inició sesión y "Mis espacios" para quien sí */
function HomeRoute () {
  const { status } = useAuth()
  if (status === 'checking') return <LoadingBlock label="Verificando tu sesión…" />
  return status === 'authenticated' ? <HomePage /> : <LandingPage />
}

export default function App () {
  usePrefetchNextScreens()
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomeRoute />} />

          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/resend-verification" element={<ResendVerificationPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Llegan desde links del mail: funcionan con o sin sesión */}
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/workspaces/new" element={<WorkspaceFormPage />} />
            <Route path="/workspaces/:workspaceId/edit" element={<WorkspaceFormPage />} />
            <Route path="/workspaces/:workspaceId/settings" element={<WorkspaceSettingsPage />} />
            <Route path="/workspaces/:workspaceId" element={<WorkspacePage />} />
            <Route path="/workspaces/:workspaceId/channels/:channelId" element={<WorkspacePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  )
}
