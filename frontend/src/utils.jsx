import { useEffect, useState } from 'react'
import { api } from './api'

export const STATUSES = [
  { value: 'todo', label: 'À faire', color: '#B9B9C6' },
  { value: 'in_progress', label: 'En cours', color: '#3B6EF0' },
  { value: 'delivered', label: 'Livrée', color: '#F2A04A' },
  { value: 'paid', label: 'Payée', color: '#1F9D55' },
]
const LABELS = Object.fromEntries(STATUSES.map((s) => [s.value, s.label]))

// Montants : l'API travaille en centimes (12345 = 123,45 €)
const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
export const formatEuros = (cents) => euros.format(cents / 100)
export const toCents = (text) => {
  const n = String(text).replace(/\s/g, '').replace(',', '.')
  return /^\d+(\.\d{1,2})?$/.test(n) ? Math.round(n * 100) : NaN
}
export const toEurosText = (cents) => (cents / 100).toFixed(2).replace('.', ',')

// Dates "YYYY-MM-DD"
export const today = () => new Date().toLocaleDateString('sv-SE') // donne "YYYY-MM-DD" en heure locale
export const formatDate = (iso, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  iso ? new Date(`${iso}T00:00`).toLocaleDateString('fr-FR', options) : 'Sans échéance'
export const byDueDate = (a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999')

// En retard = échéance dépassée et mission pas encore payée
export const isLate = (m) => Boolean(m.dueDate) && m.status !== 'paid' && m.dueDate < today()

export const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`

export const StatusPill = ({ status }) => <span className={`pill pill--${status}`}>{LABELS[status]}</span>
export const LateBadge = () => <span className="pill pill--late">En retard</span>

// Charge les missions du compte connecté
export function useMissions() {
  const [missions, setMissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .listMissions()
      .then(setMissions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return { missions, setMissions, loading, error }
}
