import { EMAIL_LOGO } from '../assets/email-logo.js'

/**
 * Plantillas HTML de los correos de Chax.
 * Tablas y estilos inline: la mayoría de los clientes de correo ignoran <style>,
 * SVG y fuentes web. Por eso el logo es un PNG inline (cid) y las fuentes caen
 * a equivalentes del sistema si IBM Plex no está instalada.
 *
 * Misma paleta que la app: papel cálido, tinta, pino y el punto ámbar del logo.
 */

const C = {
  paper: '#f6f4ef',
  surface: '#fdfcf9',
  rule: '#e4dfd5',
  ink: '#1c1a17',
  inkSoft: '#4f4a43',
  inkFaint: '#68625a',
  pine: '#1e4d45',
  pineDeep: '#16302b'
}
const SANS = "'IBM Plex Sans','Segoe UI',Helvetica,Arial,sans-serif"
const MONO = "'IBM Plex Mono',Consolas,'Courier New',monospace"

function escapeHtml (value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/** El logo viaja adjunto e inline: nodemailer lo referencia por su cid */
export const emailAttachments = [{
  filename: 'chax.png',
  content: Buffer.from(EMAIL_LOGO.base64, 'base64'),
  contentType: 'image/png',
  cid: EMAIL_LOGO.cid,
  contentDisposition: 'inline'
}]

function layout ({ preheader, title, intro, actionLabel, actionUrl, footnote }) {
  const url = escapeHtml(actionUrl)
  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:${C.paper};font-family:${SANS};-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper};padding:36px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;">
          <tr><td bgcolor="${C.pineDeep}" style="background:${C.pineDeep};border-radius:7px 7px 0 0;padding:22px 28px 20px;">
            <img src="cid:${EMAIL_LOGO.cid}" width="${EMAIL_LOGO.width}" height="${EMAIL_LOGO.height}" alt="Chax" style="display:block;border:0;outline:none;color:#f6f4ef;font-size:22px;font-family:${SANS};">
          </td></tr>
          <tr><td style="background:${C.surface};border:1px solid ${C.rule};border-top:0;border-radius:0 0 7px 7px;padding:34px 28px 30px;">
            <h1 style="margin:0 0 12px;font-family:${SANS};font-size:21px;line-height:1.3;font-weight:600;letter-spacing:-0.01em;color:${C.ink};">${escapeHtml(title)}</h1>
            <p style="margin:0 0 26px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.inkSoft};">${intro}</p>
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 30px;">
              <tr><td bgcolor="${C.pine}" style="background:${C.pine};border-radius:5px;">
                <a href="${url}" style="display:inline-block;padding:12px 24px;font-family:${SANS};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:5px;">${escapeHtml(actionLabel)}</a>
              </td></tr>
            </table>
            <p style="margin:0;padding-top:18px;border-top:1px solid ${C.rule};font-family:${SANS};font-size:13px;line-height:1.6;color:${C.inkFaint};">
              Si el botón no funciona, copiá este link en tu navegador:<br>
              <a href="${url}" style="font-family:${MONO};font-size:12px;color:${C.pine};word-break:break-all;">${url}</a>
            </p>
          </td></tr>
          <tr><td style="padding:16px 4px 0;font-family:${MONO};font-size:11.5px;line-height:1.6;color:${C.inkFaint};">${escapeHtml(footnote)}</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`
}

export function verifyEmailTemplate ({ name, url }) {
  return layout({
    preheader: 'Un clic y tu cuenta de Chax queda activa.',
    title: `Hola, ${name}. Confirmá tu email`,
    intro: 'Gracias por crear tu cuenta en Chax. Para activarla necesitamos confirmar que este correo es tuyo.',
    actionLabel: 'Confirmar mi email',
    actionUrl: url,
    footnote: 'El link vence en 24 horas. Si no creaste esta cuenta, ignorá este mensaje.'
  })
}

export function resetPasswordTemplate ({ name, url }) {
  return layout({
    preheader: 'Elegí una contraseña nueva. El link vence en 1 hora.',
    title: 'Restablecé tu contraseña',
    intro: `Hola ${escapeHtml(name)}, recibimos un pedido para cambiar la contraseña de tu cuenta.`,
    actionLabel: 'Elegir nueva contraseña',
    actionUrl: url,
    footnote: 'El link vence en 1 hora y sirve una sola vez. Si no lo pediste, tu contraseña sigue igual.'
  })
}

export function addedToWorkspaceTemplate ({ name, workspaceName, invitedBy, url }) {
  return layout({
    preheader: `${invitedBy} te sumó a ${workspaceName}.`,
    title: `Te sumaron a "${workspaceName}"`,
    intro: `Hola ${escapeHtml(name)}, ${escapeHtml(invitedBy)} te agregó al espacio de trabajo <strong style="color:${C.ink};">${escapeHtml(workspaceName)}</strong> en Chax.`,
    actionLabel: 'Abrir el espacio de trabajo',
    actionUrl: url,
    footnote: 'Recibiste este correo porque tenés una cuenta en Chax.'
  })
}
