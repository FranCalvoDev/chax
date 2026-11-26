import { authApi } from '../../api/auth.api.js'
import { EmailRequestForm } from './EmailRequestForm.jsx'

export default function ForgotPasswordPage () {
  return (
    <EmailRequestForm
      title="Recuperá tu contraseña"
      subtitle="Ingresá tu email y te enviamos un link para elegir una nueva."
      submitLabel="Enviar link"
      request={authApi.forgotPassword}
    />
  )
}
