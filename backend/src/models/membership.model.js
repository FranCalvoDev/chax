import { Schema, model } from 'mongoose'

export const ROLES = Object.freeze({
  OWNER: 'owner',
  ADMIN: 'admin',
  MEMBER: 'member'
})

const membershipSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspace: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.MEMBER }
  },
  { timestamps: true }
)

// Un usuario tiene como máximo una membresía por espacio de trabajo
membershipSchema.index({ user: 1, workspace: 1 }, { unique: true })
membershipSchema.index({ workspace: 1 })

export const Membership = model('Membership', membershipSchema)
