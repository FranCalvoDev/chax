import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import { startTestEnvironment, tokenFromLink } from './setup.js'

let env
let api

const password = 'clave-segura-123'

function lastMailTo (email) {
  const mails = env.outbox.filter(mail => mail.to === email)
  return mails.at(-1)
}

/** Registra, verifica y loguea un usuario. Devuelve { token, user } */
async function createVerifiedUser (name, email) {
  await api.post('/api/auth/register').send({ name, email, password }).expect(201)
  const token = tokenFromLink(lastMailTo(email).link)
  await api.get('/api/auth/verify-email').query({ token }).expect(200)
  const login = await api.post('/api/auth/login').send({ email, password }).expect(200)
  return login.body.data
}

const bearer = token => ({ Authorization: `Bearer ${token}` })

before(async () => {
  env = await startTestEnvironment()
  api = request(env.app)
})

after(async () => {
  await env.stop()
})

describe('General', () => {
  test('health check y 404 para rutas inexistentes', async () => {
    await api.get('/api/health').expect(200)
    const res = await api.get('/api/no-existe').expect(404)
    assert.equal(res.body.ok, false)
  })

  test('CORS permite el frontend configurado y rechaza otros orígenes', async () => {
    const ok = await api.get('/api/health').set('Origin', 'http://localhost:5173').expect(200)
    assert.equal(ok.headers['access-control-allow-origin'], 'http://localhost:5173')

    const rejected = await api.get('/api/health').set('Origin', 'https://sitio-malicioso.com')
    assert.equal(rejected.status, 403)
    assert.equal(rejected.headers['access-control-allow-origin'], undefined)
  })

  test('JSON mal formado devuelve 400 con formato de error uniforme', async () => {
    const res = await api.post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ')
      .expect(400)
    assert.equal(res.body.code, 'INVALID_JSON')
  })
})

describe('Autenticación', () => {
  const email = 'ana@example.com'

  test('validación de input en el registro', async () => {
    const res = await api.post('/api/auth/register')
      .send({ name: 'A', email: 'no-es-email', password: '123' })
      .expect(400)
    assert.equal(res.body.code, 'VALIDATION_ERROR')
    const fields = res.body.details.map(detail => detail.field).sort()
    assert.deepEqual(fields, ['email', 'name', 'password'])
  })

  test('rechaza operadores de MongoDB en lugar de strings', async () => {
    const res = await api.post('/api/auth/login')
      .send({ email: { $gt: '' }, password: { $gt: '' } })
      .expect(400)
    assert.equal(res.body.code, 'VALIDATION_ERROR')
  })

  test('registro: guarda hash bcrypt y envía mail de verificación', async () => {
    const res = await api.post('/api/auth/register')
      .send({ name: 'Ana', email: 'ANA@example.com', password })
      .expect(201)
    assert.equal(res.body.data.user.email, email)
    assert.equal(res.body.data.user.passwordHash, undefined)

    const { User } = await import('../src/models/user.model.js')
    const stored = await User.findOne({ email }).select('+passwordHash')
    assert.match(stored.passwordHash, /^\$2[aby]\$12\$/)
    assert.equal(stored.emailVerified, false)

    assert.ok(lastMailTo(email), 'debería haberse enviado un mail')
    assert.match(lastMailTo(email).link, /^http:\/\/localhost:5173\/verify-email\?token=/)
  })

  test('registro duplicado devuelve 409', async () => {
    await api.post('/api/auth/register').send({ name: 'Ana', email, password }).expect(409)
  })

  test('no puede iniciar sesión sin verificar el email', async () => {
    const res = await api.post('/api/auth/login').send({ email, password }).expect(403)
    assert.equal(res.body.code, 'EMAIL_NOT_VERIFIED')
  })

  test('reenvío de verificación responde igual exista o no la cuenta', async () => {
    const existing = await api.post('/api/auth/resend-verification').send({ email }).expect(200)
    const missing = await api.post('/api/auth/resend-verification').send({ email: 'nadie@example.com' }).expect(200)
    assert.equal(existing.body.message, missing.body.message)
  })

  test('un token de verificación no sirve como sesión', async () => {
    const verificationToken = tokenFromLink(lastMailTo(email).link)
    await api.get('/api/users/me').set(bearer(verificationToken)).expect(401)
  })

  test('verificación de email (idempotente) y login con JWT con expiración', async () => {
    const token = tokenFromLink(lastMailTo(email).link)
    const first = await api.get('/api/auth/verify-email').query({ token }).expect(200)
    assert.equal(first.body.data.alreadyVerified, false)
    const second = await api.get('/api/auth/verify-email').query({ token }).expect(200)
    assert.equal(second.body.data.alreadyVerified, true)

    const login = await api.post('/api/auth/login').send({ email, password }).expect(200)
    const payload = jwt.decode(login.body.data.token)
    assert.ok(payload.exp, 'el token debe tener expiración')
    assert.ok(payload.exp - payload.iat <= 3600)
  })

  test('verify-email con token inválido devuelve 400', async () => {
    await api.get('/api/auth/verify-email').query({ token: 'basura' }).expect(400)
    await api.get('/api/auth/verify-email').expect(400)
  })

  test('credenciales incorrectas devuelven 401 con mensaje genérico', async () => {
    const wrongPass = await api.post('/api/auth/login').send({ email, password: 'otra-clave-123' }).expect(401)
    const noUser = await api.post('/api/auth/login').send({ email: 'x@example.com', password }).expect(401)
    assert.equal(wrongPass.body.message, noUser.body.message)
  })

  test('rutas protegidas sin token, con token malformado o expirado devuelven 401', async () => {
    await api.get('/api/users/me').expect(401)
    await api.get('/api/users/me').set('Authorization', 'Bearer abc.def.ghi').expect(401)
    await api.get('/api/users/me').set('Authorization', 'Token xyz').expect(401)

    const { User } = await import('../src/models/user.model.js')
    const user = await User.findOne({ email })
    const expired = jwt.sign(
      { sub: String(user._id), purpose: 'session', tv: 0 },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    )
    await api.get('/api/users/me').set(bearer(expired)).expect(401)
  })

  test('perfil: GET y PUT /api/users/me', async () => {
    const { token } = (await api.post('/api/auth/login').send({ email, password })).body.data
    const me = await api.get('/api/users/me').set(bearer(token)).expect(200)
    assert.equal(me.body.data.user.email, email)

    const updated = await api.put('/api/users/me').set(bearer(token)).send({ name: 'Ana López' }).expect(200)
    assert.equal(updated.body.data.user.name, 'Ana López')
  })

  test('olvidé mi contraseña: el link es de un solo uso y cierra sesiones viejas', async () => {
    const { token: oldSession } = (await api.post('/api/auth/login').send({ email, password })).body.data

    await api.post('/api/auth/forgot-password').send({ email }).expect(200)
    const resetToken = tokenFromLink(lastMailTo(email).link)
    assert.match(lastMailTo(email).link, /\/reset-password\?token=/)

    const newPassword = 'nueva-clave-456'
    await api.post('/api/auth/reset-password').send({ token: resetToken, password: newPassword }).expect(200)
    await api.post('/api/auth/reset-password').send({ token: resetToken, password: 'otra-clave-789' }).expect(400)

    await api.get('/api/users/me').set(bearer(oldSession)).expect(401)
    await api.post('/api/auth/login').send({ email, password }).expect(401)
    await api.post('/api/auth/login').send({ email, password: newPassword }).expect(200)
  })
})

describe('Espacios de trabajo, miembros, canales y mensajes', () => {
  let owner
  let colleague
  let outsider
  let workspaceId
  let generalChannelId

  before(async () => {
    owner = await createVerifiedUser('Owner', 'owner@example.com')
    colleague = await createVerifiedUser('Colega', 'colega@example.com')
    outsider = await createVerifiedUser('Ajeno', 'ajeno@example.com')
  })

  test('CRUD de espacio de trabajo: crear (con canal #general) y listar', async () => {
    await api.post('/api/workspaces').set(bearer(owner.token)).send({ description: 'sin nombre' }).expect(400)

    const created = await api.post('/api/workspaces')
      .set(bearer(owner.token))
      .send({ name: 'Equipo Producto', description: 'Todo lo del producto' })
      .expect(201)
    workspaceId = created.body.data.workspace.id
    assert.equal(created.body.data.workspace.role, 'owner')

    const list = await api.get('/api/workspaces').set(bearer(owner.token)).expect(200)
    assert.equal(list.body.data.workspaces.length, 1)
    assert.equal(list.body.data.workspaces[0].memberCount, 1)

    const channels = await api.get(`/api/workspaces/${workspaceId}/channels`).set(bearer(owner.token)).expect(200)
    assert.deepEqual(channels.body.data.channels.map(channel => channel.name), ['general'])
    generalChannelId = channels.body.data.channels[0].id
  })

  test('detalle y permisos: un no-miembro recibe 403, un id inválido 400 y uno inexistente 404', async () => {
    const detail = await api.get(`/api/workspaces/${workspaceId}`).set(bearer(owner.token)).expect(200)
    assert.equal(detail.body.data.workspace.name, 'Equipo Producto')

    await api.get(`/api/workspaces/${workspaceId}`).set(bearer(outsider.token)).expect(403)
    await api.get('/api/workspaces/123').set(bearer(owner.token)).expect(400)
    await api.get('/api/workspaces/507f1f77bcf86cd799439011').set(bearer(owner.token)).expect(404)
  })

  test('editar espacio de trabajo (owner/admin) con validación', async () => {
    await api.put(`/api/workspaces/${workspaceId}`).set(bearer(owner.token)).send({}).expect(400)
    const updated = await api.put(`/api/workspaces/${workspaceId}`)
      .set(bearer(owner.token))
      .send({ name: 'Equipo Core' })
      .expect(200)
    assert.equal(updated.body.data.workspace.name, 'Equipo Core')
    assert.equal(updated.body.data.workspace.description, 'Todo lo del producto')
  })

  test('miembros: agregar por email, duplicado 409, inexistente 404', async () => {
    const added = await api.post(`/api/workspaces/${workspaceId}/members`)
      .set(bearer(owner.token))
      .send({ email: 'colega@example.com' })
      .expect(201)
    assert.equal(added.body.data.member.role, 'member')
    assert.equal(added.body.data.member.user.name, 'Colega')

    await api.post(`/api/workspaces/${workspaceId}/members`)
      .set(bearer(owner.token)).send({ email: 'colega@example.com' }).expect(409)
    await api.post(`/api/workspaces/${workspaceId}/members`)
      .set(bearer(owner.token)).send({ email: 'nadie@example.com' }).expect(404)

    const members = await api.get(`/api/workspaces/${workspaceId}/members`).set(bearer(colleague.token)).expect(200)
    assert.equal(members.body.data.members.length, 2)
  })

  test('un member no puede editar, borrar el espacio ni crear canales', async () => {
    await api.put(`/api/workspaces/${workspaceId}`).set(bearer(colleague.token)).send({ name: 'Hack' }).expect(403)
    await api.delete(`/api/workspaces/${workspaceId}`).set(bearer(colleague.token)).expect(403)
    await api.post(`/api/workspaces/${workspaceId}/channels`).set(bearer(colleague.token)).send({ name: 'random' }).expect(403)
  })

  test('CRUD de canales con nombre único por espacio', async () => {
    await api.post(`/api/workspaces/${workspaceId}/channels`)
      .set(bearer(owner.token)).send({ name: 'con espacios' }).expect(400)

    const created = await api.post(`/api/workspaces/${workspaceId}/channels`)
      .set(bearer(owner.token))
      .send({ name: 'Diseño', description: 'Cosas de UI' })
      .expect(201)
    const channelId = created.body.data.channel.id
    assert.equal(created.body.data.channel.name, 'diseño')
    assert.equal(created.body.data.channel.createdBy.name, 'Owner')

    await api.post(`/api/workspaces/${workspaceId}/channels`)
      .set(bearer(owner.token)).send({ name: 'diseño' }).expect(409)

    const detail = await api.get(`/api/workspaces/${workspaceId}/channels/${channelId}`).set(bearer(colleague.token)).expect(200)
    assert.equal(detail.body.data.channel.description, 'Cosas de UI')

    const updated = await api.put(`/api/workspaces/${workspaceId}/channels/${channelId}`)
      .set(bearer(owner.token)).send({ name: 'ux' }).expect(200)
    assert.equal(updated.body.data.channel.name, 'ux')

    await api.delete(`/api/workspaces/${workspaceId}/channels/${channelId}`).set(bearer(owner.token)).expect(200)
    await api.get(`/api/workspaces/${workspaceId}/channels/${channelId}`).set(bearer(owner.token)).expect(404)
  })

  test('mensajes: enviar, listar, editar sólo el autor, moderar owner/admin', async () => {
    const base = `/api/workspaces/${workspaceId}/channels/${generalChannelId}/messages`

    await api.post(base).set(bearer(colleague.token)).send({ content: '   ' }).expect(400)
    const sent = await api.post(base).set(bearer(colleague.token)).send({ content: 'Hola equipo 👋' }).expect(201)
    const messageId = sent.body.data.message.id
    assert.equal(sent.body.data.message.author.name, 'Colega')
    await api.post(base).set(bearer(owner.token)).send({ content: 'Bienvenida' }).expect(201)

    const list = await api.get(base).set(bearer(owner.token)).expect(200)
    assert.deepEqual(list.body.data.messages.map(message => message.content), ['Hola equipo 👋', 'Bienvenida'])
    await api.get(base).query({ limit: 500 }).set(bearer(owner.token)).expect(400)
    const limited = await api.get(base).query({ limit: 1 }).set(bearer(owner.token)).expect(200)
    assert.deepEqual(limited.body.data.messages.map(message => message.content), ['Bienvenida'])

    await api.put(`${base}/${messageId}`).set(bearer(owner.token)).send({ content: 'editado por otro' }).expect(403)
    const edited = await api.put(`${base}/${messageId}`).set(bearer(colleague.token)).send({ content: 'Hola equipo!' }).expect(200)
    assert.equal(edited.body.data.message.edited, true)

    await api.get(base).set(bearer(outsider.token)).expect(403)
    await api.delete(`${base}/${messageId}`).set(bearer(owner.token)).expect(200)
    await api.delete(`${base}/${messageId}`).set(bearer(owner.token)).expect(404)
  })

  test('roles: sólo el owner cambia roles; nadie quita al owner; un miembro puede salir', async () => {
    const members = (await api.get(`/api/workspaces/${workspaceId}/members`).set(bearer(owner.token))).body.data.members
    const ownerMember = members.find(member => member.role === 'owner')
    const colleagueMember = members.find(member => member.user.email === 'colega@example.com')

    await api.put(`/api/workspaces/${workspaceId}/members/${colleagueMember.id}`)
      .set(bearer(colleague.token)).send({ role: 'admin' }).expect(403)
    await api.put(`/api/workspaces/${workspaceId}/members/${colleagueMember.id}`)
      .set(bearer(owner.token)).send({ role: 'owner' }).expect(400)

    const promoted = await api.put(`/api/workspaces/${workspaceId}/members/${colleagueMember.id}`)
      .set(bearer(owner.token)).send({ role: 'admin' }).expect(200)
    assert.equal(promoted.body.data.member.role, 'admin')

    // Un admin no puede sumar admins, pero sí members
    await api.post(`/api/workspaces/${workspaceId}/members`)
      .set(bearer(colleague.token)).send({ email: 'ajeno@example.com', role: 'admin' }).expect(403)

    await api.delete(`/api/workspaces/${workspaceId}/members/${ownerMember.id}`).set(bearer(colleague.token)).expect(403)
    await api.delete(`/api/workspaces/${workspaceId}/members/${ownerMember.id}`).set(bearer(owner.token)).expect(403)

    const left = await api.delete(`/api/workspaces/${workspaceId}/members/${colleagueMember.id}`)
      .set(bearer(colleague.token)).expect(200)
    assert.equal(left.body.data.left, true)
    await api.get(`/api/workspaces/${workspaceId}`).set(bearer(colleague.token)).expect(403)
  })

  test('eliminar el espacio de trabajo borra en cascada canales, mensajes y membresías', async () => {
    await api.delete(`/api/workspaces/${workspaceId}`).set(bearer(owner.token)).expect(200)

    const { Channel } = await import('../src/models/channel.model.js')
    const { Message } = await import('../src/models/message.model.js')
    const { Membership } = await import('../src/models/membership.model.js')
    assert.equal(await Channel.countDocuments({ workspace: workspaceId }), 0)
    assert.equal(await Message.countDocuments({ workspace: workspaceId }), 0)
    assert.equal(await Membership.countDocuments({ workspace: workspaceId }), 0)

    const list = await api.get('/api/workspaces').set(bearer(owner.token)).expect(200)
    assert.equal(list.body.data.workspaces.length, 0)
  })
})
