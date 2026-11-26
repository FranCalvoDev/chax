import { useState } from 'react'
import { Link } from 'react-router'
import { authApi } from '../../api/auth.api.js'
import { useAction } from '../../hooks/useAsync.js'
import { useFormFields } from '../../hooks/useFormFields.js'
import { AuthLayout } from '../../components/AuthLayout.jsx'
import { Alert, Button, Field } from '../../components/ui.jsx'

export default function RegisterPage () {
  const { values, bind } = useFormFields({ name: '', email: '', password: '', confirm: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [registeredEmail, setRegisteredEmail] = useState(null)
  const { run, loading, error } = useAction(authApi.register)

  async function handleSubmit (event) {
    event.preventDefault()
    if (values.password !== values.confirm) {
      setFieldErrors({ confirm: 'Las contraseñas no coinciden' })
      return
    }
    setFieldErrors({})
    try {
      await run(values)
      setRegisteredEmail(values.email.trim().toLowerCase())
    } catch (caught) {
      setFieldErrors(caught.fieldErrors ?? {})
    }
  }

  if (registeredEmail) {
    return (
      <AuthLayout title="Revisá tu correo" subtitle="Ya casi terminamos.">
        <div className="auth__status">
          <Alert type="success">
            Te enviamos un email a <strong>{registeredEmail}</strong> con un link para confirmar tu cuenta.
            El link vence en 24 horas.
          </Alert>
          <p className="field__hint">¿No te llegó? Revisá la carpeta de spam o pedí uno nuevo.</p>
          <Link className="btn btn--secondary btn--block" to="/resend-verification" state={{ email: registeredEmail }}>
            Reenviar email de confirmación
          </Link>
          <Link className="btn btn--primary btn--block" to="/login">Ir a iniciar sesión</Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Creá tu cuenta" subtitle="Empezá a organizar a tu equipo en minutos.">
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field label="Nombre" autoComplete="name" required maxLength={50} {...bind('name')} error={fieldErrors.name} />
        <Field label="Email" type="email" autoComplete="email" required {...bind('email')} error={fieldErrors.email} />
        <Field
          label="Contraseña"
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

        {error && !error.details.length && <Alert type="error">{error.message}</Alert>}

        <Button type="submit" block loading={loading} loadingText="Creando cuenta…">Crear cuenta</Button>
      </form>

      <div className="auth__links">
        <span>¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></span>
      </div>
    </AuthLayout>
  )
}
