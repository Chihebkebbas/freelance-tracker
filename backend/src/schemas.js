import { z } from 'zod'
import { STATUSES } from './models/Mission.js'

// --- Authentification ---
const email = z.string().trim().toLowerCase().pipe(z.email())

export const registerSchema = z.strictObject({ email, password: z.string().min(8) })
export const loginSchema = z.strictObject({ email, password: z.string().min(1) })

// --- Missions ---
// Vraie date du calendrier : "2026-02-30" est refusé
const isRealDate = (s) => {
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s)
}
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'format YYYY-MM-DD attendu').refine(isRealDate, 'date impossible')

const fields = {
  title: z.string().trim().min(1).max(120),
  client: z.string().trim().min(1).max(120),
  amount: z.number().int().positive(), // centimes : 12.34, 0, -5 et "100" sont refusés
  status: z.enum(STATUSES),
  dueDate: date.nullable(),
  description: z.string().max(1000),
  deliverable: z.string().trim().max(500),
}

// strictObject : tout champ inconnu (dont id et ownerId) donne 400
export const createMissionSchema = z.strictObject({
  ...fields,
  dueDate: fields.dueDate.optional(),
  description: fields.description.optional(),
  deliverable: fields.deliverable.optional(),
})

export const updateMissionSchema = z
  .strictObject(fields)
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'le PATCH ne peut pas être vide')
