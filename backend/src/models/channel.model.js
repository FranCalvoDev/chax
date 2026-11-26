import { Schema, model } from 'mongoose'

const channelSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, lowercase: true, minlength: 2, maxlength: 30 },
    description: { type: String, trim: true, maxlength: 250, default: '' },
    workspace: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
)

// El nombre de un canal es único dentro de su espacio de trabajo
channelSchema.index({ workspace: 1, name: 1 }, { unique: true })

export const Channel = model('Channel', channelSchema)
