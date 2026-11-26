import { authApi } from '../../api/auth.api.js'
import { EmailRequestForm } from './EmailRequestForm.jsx'

export default function ResendVerificationPage () {
  return (
    <EmailRequestForm
      title="Reenviar confirmación"
      subtitle="Te mandamos un nuevo link para activar tu cuenta."
      submitLabel="Reenviar email"
      request={authApi.resendVerification}
    />
  )
}
