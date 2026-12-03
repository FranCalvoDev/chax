import { env } from '../config/env.js'
import { hasRealMailer, mailFrom, mailTransporter } from '../config/mailer.js'
import { HttpError } from '../utils/http-error.js'
import {
  addedToWorkspaceTemplate,
  emailAttachments,
  resetPasswordTemplate,
  verifyEmailTemplate
} from '../utils/email-templates.js'

/**
 * En tests guardamos los mails "enviados" en memoria para poder leer los links.
 */
export const testOutbox = []

async function send ({ to, subject, html, link }) {
  try {
    await mailTransporter.sendMail({ from: mailFrom, to, subject, html, attachments: emailAttachments })
  } catch (error) {
    console.error('[mail] Error enviando correo:', error.message)
    throw new HttpError(502, 'No pudimos enviar el correo. Intentá de nuevo en unos minutos.', { code: 'MAIL_FAILED' })
  }

  if (env.isTest) {
    testOutbox.push({ to, subject, link })
  } else if (!hasRealMailer) {
    // Modo desarrollo sin Gmail configurado: mostramos el link para poder seguir el flujo
    console.info(`[mail] (simulado) Para: ${to} | ${subject}\n        ${link}`)
  }
}

export const mailService = {
  sendVerificationEmail (user, token) {
    const link = `${env.frontendUrl}/verify-email?token=${encodeURIComponent(token)}`
    return send({
      to: user.email,
      subject: 'Confirmá tu email en Chax',
      html: verifyEmailTemplate({ name: user.name, url: link }),
      link
    })
  },

  sendPasswordResetEmail (user, token) {
    const link = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(token)}`
    return send({
      to: user.email,
      subject: 'Restablecé tu contraseña de Chax',
      html: resetPasswordTemplate({ name: user.name, url: link }),
      link
    })
  },

  sendAddedToWorkspaceEmail (user, workspace, invitedBy) {
    const link = `${env.frontendUrl}/workspaces/${workspace._id}`
    return send({
      to: user.email,
      subject: `Te sumaron a ${workspace.name} en Chax`,
      html: addedToWorkspaceTemplate({
        name: user.name,
        workspaceName: workspace.name,
        invitedBy: invitedBy.name,
        url: link
      }),
      link
    })
  }
}
