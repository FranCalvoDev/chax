import { Schema, model } from 'mongoose'

const messageSchema = new Schema(
  {
    content: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
    channel: { type: Schema.Types.ObjectId, ref: 'Channel', required: true },
    workspace: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    edited: { type: Boolean, default: false }
  },
  { timestamps: true }
)

messageSchema.index({ channel: 1, createdAt: -1 })

export const Message = model('Message', messageSchema)
