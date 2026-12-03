import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes } from 'react-router'
import { GuestRoute, ProtectedRoute } from './routes/guards.jsx'
import { useAuth } from './context/AuthContext.jsx'
import { RouteErrorBoundary } from './components/ErrorBoundary.jsx'
import { Spinner } from './components/ui.jsx'

// Cada pantalla es su propio chunk: quien entra al login no baja el chat y viceversa
const load = {
  home: () => import('./pages/HomePage.jsx'),
  workspace: () => import('./pages/workspace/WorkspacePage.jsx')
}
const LoginPage = lazy(() => import('./pages/auth/LoginPage.jsx'))
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage.jsx'))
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

/** Con sesión iniciada, baja en segundo plano las pantallas que casi seguro siguen */
function usePrefetchAppScreens () {
  const { status } = useAuth()
  useEffect(() => {
    if (status !== 'authenticated') return
    const prefetch = () => { load.home(); load.workspace() }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(prefetch, 1500)
    return () => clearTimeout(id)
  }, [status])
}

export default function App () {
  usePrefetchAppScreens()
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<PageFallback />}>
        <Routes>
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
            <Route path="/" element={<HomePage />} />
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
