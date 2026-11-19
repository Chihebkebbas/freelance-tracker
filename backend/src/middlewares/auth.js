import jwt from 'jsonwebtoken'
import { unauthorized } from './errors.js'

// Vérifie "Authorization: Bearer <JWT>" et place l'id du compte dans req.userId.
// Le propriétaire des données vient uniquement du jeton, jamais du client.
export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ')
  if (scheme !== 'Bearer' || !token) throw unauthorized()

  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).sub
  } catch {
    throw unauthorized('Jeton invalide ou expiré.')
  }
  next()
}
