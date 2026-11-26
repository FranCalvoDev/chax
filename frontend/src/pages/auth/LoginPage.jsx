import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { authApi } from '../../api/auth.api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useAction } from '../../hooks/useAsync.js'
import { useFormFields } from '../../hooks/useFormFields.js'
import { AuthLayout } from '../../components/AuthLayout.jsx'
import { Alert, Button, Field } from '../../components/ui.jsx'

export default function LoginPage () {
  const { login, sessionNotice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { values, bind } = useFormFields({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const { run, loading, error } = useAction(authApi.login)

  async function handleSubmit (event) {
    event.preventDefault()
    setFieldErrors({})
    try {
      const { data } = await run(values)
      login(data.token, data.user)
      navigate(location.state?.from ?? '/', { replace: true })
    } catch (caught) {
      setFieldErrors(caught.fieldErrors ?? {})
    }
  }

  const notVerified = error?.code === 'EMAIL_NOT_VERIFIED'

  return (
    <AuthLayout title="Iniciá sesión" subtitle="Ingresá con tu email y contraseña para volver a tu equipo.">
      <form className="form" onSubmit={handleSubmit} noValidate>
        {sessionNotice && !error && <Alert type="info">{sessionNotice}</Alert>}

        <Field label="Email" type="email" autoComplete="email" required {...bind('email')} error={fieldErrors.email} />
        <Field
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          required
          {...bind('password')}
          error={fieldErrors.password}
        />

        {error && !error.details.length && (
          <Alert type="error">
            {error.message}
            {notVerified && (
              <> · <Link to="/resend-verification" state={{ email: values.email }}>Reenviar email de confirmación</Link></>
            )}
          </Alert>
        )}

        <Button type="submit" block loading={loading} loadingText="Ingresando…">Iniciar sesión</Button>
      </form>

      <div className="auth__links">
        <span><Link to="/forgot-password">¿Olvidaste tu contraseña?</Link></span>
        <span>¿Todavía no tenés cuenta? <Link to="/register">Creá una gratis</Link></span>
      </div>
    </AuthLayout>
  )
}
