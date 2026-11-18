import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
})

// Forme publique : { id, email }, jamais le hash
userSchema.set('toJSON', { transform: (doc, ret) => ({ id: ret._id.toString(), email: ret.email }) })

export default mongoose.model('User', userSchema)
