import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAction } from '../../hooks/useAsync.js'
import { AuthLayout } from '../../components/AuthLayout.jsx'
import { Alert, Button, Field } from '../../components/ui.jsx'

/**
 * Formulario de un solo campo (email) reutilizado por
 * "reenviar confirmación" y "olvidé mi contraseña".
 */
export function EmailRequestForm ({ title, subtitle, submitLabel, request }) {
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [result, setResult] = useState(null)
  const { run, loading, error } = useAction(request)

  async function handleSubmit (event) {
    event.preventDefault()
    setResult(null)
    try {
      const response = await run(email)
      setResult(response.message)
    } catch {
      // el error queda en `error`
    }
  }

  const fieldError = error?.fieldErrors?.email

  return (
    <AuthLayout title={title} subtitle={subtitle}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={event => setEmail(event.target.value)}
          error={fieldError}
        />
        {error && !fieldError && <Alert type="error">{error.message}</Alert>}
        {result && <Alert type="success">{result}</Alert>}
        <Button type="submit" block loading={loading} loadingText="Enviando…">{submitLabel}</Button>
      </form>
      <div className="auth__links">
        <span><Link to="/login">Volver a iniciar sesión</Link></span>
      </div>
    </AuthLayout>
  )
}
