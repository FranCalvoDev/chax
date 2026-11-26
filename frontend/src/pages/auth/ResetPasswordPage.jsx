import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { authApi } from '../../api/auth.api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useAction } from '../../hooks/useAsync.js'
import { useFormFields } from '../../hooks/useFormFields.js'
import { AuthLayout } from '../../components/AuthLayout.jsx'
import { Alert, Button, Field } from '../../components/ui.jsx'

/** Se abre desde el link del email: /reset-password?token=... */
export default function ResetPasswordPage () {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const { status, logout } = useAuth()
  const { values, bind } = useFormFields({ password: '', confirm: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [done, setDone] = useState(false)
  const { run, loading, error } = useAction(authApi.resetPassword)

  async function handleSubmit (event) {
    event.preventDefault()
    if (values.password !== values.confirm) {
      setFieldErrors({ confirm: 'Las contraseñas no coinciden' })
      return
    }
    setFieldErrors({})
    try {
      await run({ token, password: values.password })
      setDone(true)
      // El backend invalida las sesiones abiertas al cambiar la contraseña
      if (status === 'authenticated') logout()
    } catch (caught) {
      setFieldErrors(caught.fieldErrors ?? {})
    }
  }

  if (!token) {
    return (
      <AuthLayout title="Link inválido">
        <div className="auth__status">
          <Alert type="error">El link no tiene un token. Pedí uno nuevo.</Alert>
          <Link className="btn btn--primary btn--block" to="/forgot-password">Pedir un link nuevo</Link>
        </div>
      </AuthLayout>
    )
  }

  if (done) {
    return (
      <AuthLayout title="Contraseña actualizada">
        <div className="auth__status">
          <Alert type="success">Listo, ya podés iniciar sesión con tu nueva contraseña.</Alert>
          <Link className="btn btn--primary btn--block" to="/login">Iniciar sesión</Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Elegí una nueva contraseña" subtitle="Por seguridad, el link vence en 1 hora y sirve una sola vez.">
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field
          label="Nueva contraseña"
          type="password"
          autoComplete="new-password"
          required
          hint="Mínimo 8 caracteres."
          {...bind('password')}
          error={fieldErrors.password}
        />
        <Field
          label="Repetí la contraseña"
          type="password"
          autoComplete="new-password"
          required
          {...bind('confirm')}
          error={fieldErrors.confirm}
        />
        {error && !error.details.length && (
          <Alert type="error">
            {error.message} <Link to="/forgot-password">Pedir un link nuevo</Link>
          </Alert>
        )}
        <Button type="submit" block loading={loading} loadingText="Guardando…">Guardar contraseña</Button>
      </form>
    </AuthLayout>
  )
}
