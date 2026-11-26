import { Schema, model } from 'mongoose'

const workspaceSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
    description: { type: String, trim: true, maxlength: 200, default: '' },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
)

export const Workspace = model('Workspace', workspaceSchema)
