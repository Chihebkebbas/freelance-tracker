import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { emailUsed, unauthorized } from '../middlewares/errors.js'
import User from '../models/User.js'

function session(user) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' })
  return { user, token }
}

export async function register({ email, password }) {
  if (await User.exists({ email })) throw emailUsed()
  const user = await User.create({ email, passwordHash: await bcrypt.hash(password, 10) })
  return session(user)
}

export async function login({ email, password }) {
  const user = await User.findOne({ email })
  // Même erreur si l'email ou le mot de passe est faux
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw unauthorized('Email ou mot de passe incorrect.')
  }
  return session(user)
}
