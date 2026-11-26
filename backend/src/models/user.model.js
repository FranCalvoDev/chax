import { Schema, model } from 'mongoose'

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    emailVerified: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    // Se incrementa al restablecer la contraseña para invalidar tokens viejos
    tokenVersion: { type: Number, default: 0 }
  },
  { timestamps: true }
)

/** Representación pública: nunca expone el hash ni campos internos */
userSchema.methods.toPublic = function toPublic () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    emailVerified: this.emailVerified,
    createdAt: this.createdAt
  }
}

export const User = model('User', userSchema)
