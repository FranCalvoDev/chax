import { ROLES } from '../models/membership.model.js'

/**
 * Reglas de validación de cada endpoint (ver middlewares/validate.js).
 */

const email = { type: 'string', required: true, email: true, lowercase: true, max: 254, label: 'El email' }
const password = { type: 'string', required: true, min: 8, max: 72, trim: false, label: 'La contraseña' }
const userName = { type: 'string', required: true, min: 2, max: 50, label: 'El nombre' }
const token = { type: 'string', required: true, max: 2000, label: 'El token' }

const id = label => ({ type: 'objectId', required: true, label })

const workspaceName = { type: 'string', min: 2, max: 40, label: 'El nombre' }
const workspaceDescription = { type: 'string', max: 200, label: 'La descripción' }

const channelName = {
  type: 'string',
  min: 2,
  max: 30,
  lowercase: true,
  pattern: /^[a-z0-9ñ_-]+$/,
  patternMessage: 'sólo puede tener letras minúsculas, números, guiones y guiones bajos (sin espacios)',
  label: 'El nombre del canal'
}
const channelDescription = { type: 'string', max: 250, label: 'La descripción' }

const messageContent = { type: 'string', required: true, min: 1, max: 2000, label: 'El mensaje' }

export const schemas = {
  auth: {
    register: { body: { name: userName, email, password } },
    login: {
      body: {
        email,
        password: { type: 'string', required: true, max: 72, trim: false, label: 'La contraseña' }
      }
    },
    verifyEmail: { query: { token } },
    emailOnly: { body: { email } },
    resetPassword: { body: { token, password } }
  },

  users: {
    updateMe: { body: { name: userName } }
  },

  workspaces: {
    params: { params: { workspaceId: id('El id del espacio de trabajo') } },
    create: {
      body: {
        name: { ...workspaceName, required: true },
        description: workspaceDescription
      }
    },
    update: {
      params: { workspaceId: id('El id del espacio de trabajo') },
      body: { name: workspaceName, description: workspaceDescription },
      requireAnyOf: ['name', 'description']
    }
  },

  members: {
    add: {
      params: { workspaceId: id('El id del espacio de trabajo') },
      body: {
        email,
        role: { type: 'string', enum: [ROLES.ADMIN, ROLES.MEMBER], label: 'El rol' }
      }
    },
    changeRole: {
      params: { workspaceId: id('El id del espacio de trabajo'), memberId: id('El id del miembro') },
      body: { role: { type: 'string', required: true, enum: [ROLES.ADMIN, ROLES.MEMBER], label: 'El rol' } }
    },
    params: {
      params: { workspaceId: id('El id del espacio de trabajo'), memberId: id('El id del miembro') }
    }
  },

  channels: {
    params: {
      params: { workspaceId: id('El id del espacio de trabajo'), channelId: id('El id del canal') }
    },
    create: {
      params: { workspaceId: id('El id del espacio de trabajo') },
      body: { name: { ...channelName, required: true }, description: channelDescription }
    },
    update: {
      params: { workspaceId: id('El id del espacio de trabajo'), channelId: id('El id del canal') },
      body: { name: channelName, description: channelDescription },
      requireAnyOf: ['name', 'description']
    }
  },

  messages: {
    list: {
      params: { workspaceId: id('El id del espacio de trabajo'), channelId: id('El id del canal') },
      query: {
        limit: { type: 'int', min: 1, max: 100, label: 'El límite' },
        before: { type: 'date', label: 'La fecha "before"' }
      }
    },
    create: {
      params: { workspaceId: id('El id del espacio de trabajo'), channelId: id('El id del canal') },
      body: { content: messageContent }
    },
    update: {
      params: {
        workspaceId: id('El id del espacio de trabajo'),
        channelId: id('El id del canal'),
        messageId: id('El id del mensaje')
      },
      body: { content: messageContent }
    },
    params: {
      params: {
        workspaceId: id('El id del espacio de trabajo'),
        channelId: id('El id del canal'),
        messageId: id('El id del mensaje')
      }
    }
  }
}
