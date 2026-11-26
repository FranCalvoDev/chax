import { Link, useSearchParams } from 'react-router'
import { authApi } from '../../api/auth.api.js'
import { useAsync } from '../../hooks/useAsync.js'
import { AuthLayout } from '../../components/AuthLayout.jsx'
import { Alert, LoadingBlock } from '../../components/ui.jsx'

/** Se abre desde el link del email: /verify-email?token=... */
export default function VerifyEmailPage () {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const { data, error, loading } = useAsync(
    () => (token ? authApi.verifyEmail(token) : Promise.reject(new Error('El link no tiene un token de verificación.'))),
    [token]
  )

  return (
    <AuthLayout title="Confirmación de email">
      <div className="auth__status">
        {loading && <LoadingBlock label="Confirmando tu email…" />}
        {/* Mismo mensaje si recién se confirmó o si ya estaba confirmado (el link puede abrirse dos veces) */}
        {!loading && data && <Alert type="success">¡Listo! Tu email está confirmado. Ya podés iniciar sesión.</Alert>}
        {!loading && error && (
          <Alert type="error">
            {error.message} Podés <Link to="/resend-verification">pedir un link nuevo</Link>.
          </Alert>
        )}
        {!loading && <Link className="btn btn--primary btn--block" to="/login">Ir a iniciar sesión</Link>}
      </div>
    </AuthLayout>
  )
}
