import mongoose from 'mongoose'

export const STATUSES = ['todo', 'in_progress', 'delivered', 'paid']

const missionSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    client: { type: String, required: true },
    amount: { type: Number, required: true }, // en centimes
    status: { type: String, enum: STATUSES, required: true },
    dueDate: { type: String, default: null }, // "YYYY-MM-DD"
    description: { type: String, default: '' },
    deliverable: { type: String, default: '' },
  },
  { timestamps: true },
)

// Forme publique : "id" au lieu de "_id", sans ownerId ni __v
missionSchema.set('toJSON', {
  transform: (doc, { _id, ownerId, __v, ...rest }) => ({ id: _id.toString(), ...rest }), // eslint-disable-line no-unused-vars
})

export default mongoose.model('Mission', missionSchema)
