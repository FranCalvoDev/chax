import nodemailer from 'nodemailer'
import { env } from './env.js'

/**
 * Transporte de correo.
 * - Con GMAIL_USER y GMAIL_APP_PASSWORD configurados se envía por Gmail (SMTP).
 * - Sin credenciales (desarrollo / tests) se usa un transporte JSON que no envía
 *   nada: el servicio de mails imprime el link por consola para poder probar.
 */

export const hasRealMailer = Boolean(env.mail.user && env.mail.appPassword)

export const mailTransporter = hasRealMailer
  ? nodemailer.createTransport({
    service: 'gmail',
    auth: { user: env.mail.user, pass: env.mail.appPassword }
  })
  : nodemailer.createTransport({ jsonTransport: true })

export const mailFrom = hasRealMailer
  ? `"${env.mail.fromName}" <${env.mail.user}>`
  : `"${env.mail.fromName}" <no-reply@chax.local>`
