import { z } from 'zod'

z.config(z.locales.fr()) // messages de validation en français

// Erreur prévue : porte le code HTTP et le code du contrat API
export class AppError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

export const badRequest = (msg) => new AppError(400, 'INVALID_INPUT', msg)
export const unauthorized = (msg = 'Authentification requise.') => new AppError(401, 'UNAUTHORIZED', msg)
export const notFound = (msg = 'Mission introuvable.') => new AppError(404, 'NOT_FOUND', msg)
export const emailUsed = () => new AppError(409, 'EMAIL_ALREADY_USED', 'Cet email est déjà utilisé.')

// Valide req.body avec un schéma Zod et le remplace par les données nettoyées
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body)
  if (!result.success) {
    const { path, message } = result.error.issues[0]
    throw badRequest(path.length ? `${path.join('.')} : ${message}` : message)
  }
  req.body = result.data
  next()
}

// Dernier middleware : transforme toute erreur en {"error":{"code","message"}}.
// Express 5 y envoie aussi les erreurs des fonctions async.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') err = badRequest('JSON invalide.')
  if (!(err instanceof AppError)) {
    console.error(err)
    err = new AppError(500, 'INTERNAL_ERROR', 'Erreur interne du serveur.')
  }
  res.status(err.status).json({ error: { code: err.code, message: err.message } })
}
