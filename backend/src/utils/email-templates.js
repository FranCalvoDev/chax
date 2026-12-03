/**
 * Plantillas HTML de los correos de Chax.
 * Se usan tablas y estilos inline porque la mayoría de los clientes de correo
 * ignoran las hojas de estilo externas y las etiquetas <style>.
 */

const BRAND = '#0F766E'
const INK = '#0F172A'
const MUTED = '#475569'

function escapeHtml (value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function layout ({ title, intro, actionLabel, actionUrl, footnote }) {
  const url = escapeHtml(actionUrl)
  return `<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:0;background:#F1F5F9;font-family:Segoe UI,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;">
          <tr><td align="center" style="padding-bottom:20px;">
            <span style="display:inline-block;width:36px;height:36px;line-height:36px;border-radius:10px;background:${BRAND};color:#fff;font-weight:700;font-size:20px;text-align:center;">N</span>
            <span style="font-size:22px;font-weight:700;color:${INK};vertical-align:middle;margin-left:8px;">Chax</span>
          </td></tr>
          <tr><td style="background:#fff;border-radius:14px;padding:36px 28px;border:1px solid #E2E8F0;">
            <h1 style="margin:0 0 12px;font-size:21px;color:${INK};">${escapeHtml(title)}</h1>
            <p style="margin:0 0 26px;font-size:15px;line-height:1.6;color:${MUTED};">${intro}</p>
            <p style="margin:0 0 26px;text-align:center;">
              <a href="${url}" style="display:inline-block;background:${BRAND};color:#fff;text-decoration:none;font-weight:600;font-size:15px;padding:13px 32px;border-radius:9px;">${escapeHtml(actionLabel)}</a>
            </p>
            <p style="margin:0;font-size:13px;line-height:1.6;color:${MUTED};">
              Si el botón no funciona, copiá este link en tu navegador:<br>
              <a href="${url}" style="color:${BRAND};word-break:break-all;">${url}</a>
            </p>
          </td></tr>
          <tr><td style="padding-top:14px;font-size:12px;line-height:1.6;color:#94A3B8;text-align:center;">${escapeHtml(footnote)}</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`
}

export function verifyEmailTemplate ({ name, url }) {
  return layout({
    title: `¡Hola, ${name}! Confirmá tu email`,
    intro: 'Gracias por crear tu cuenta en Chax. Para activarla necesitamos confirmar que este correo es tuyo.',
    actionLabel: 'Confirmar mi email',
    actionUrl: url,
    footnote: 'El link vence en 24 horas. Si no creaste esta cuenta, ignorá este mensaje.'
  })
}

export function resetPasswordTemplate ({ name, url }) {
  return layout({
    title: 'Restablecé tu contraseña',
    intro: `Hola ${escapeHtml(name)}, recibimos un pedido para cambiar la contraseña de tu cuenta.`,
    actionLabel: 'Elegir nueva contraseña',
    actionUrl: url,
    footnote: 'El link vence en 1 hora y sirve una sola vez. Si no lo pediste, tu contraseña sigue igual.'
  })
}

export function addedToWorkspaceTemplate ({ name, workspaceName, invitedBy, url }) {
  return layout({
    title: `Te sumaron a "${workspaceName}"`,
    intro: `Hola ${escapeHtml(name)}, ${escapeHtml(invitedBy)} te agregó al espacio de trabajo <strong>${escapeHtml(workspaceName)}</strong> en Chax.`,
    actionLabel: 'Abrir el espacio de trabajo',
    actionUrl: url,
    footnote: 'Recibiste este correo porque tenés una cuenta en Chax.'
  })
}
