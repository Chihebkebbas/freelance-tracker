import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { STATUSES, toCents, toEurosText } from '../utils'

const EMPTY = { title: '', client: '', amount: '', status: 'todo', dueDate: '', description: '', deliverable: '' }

// Création (/missions/nouvelle) et modification (/missions/:id) avec le même formulaire
export default function MissionForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    api
      .getMission(id)
      .then((m) => setForm({ ...m, amount: toEurosText(m.amount), dueDate: m.dueDate ?? '' }))
      .catch((err) => setError(err.message))
  }, [id])

  const field = (name) => ({ id: name, name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) })

  async function submit(e) {
    e.preventDefault()
    const amount = toCents(form.amount)
    if (!(amount > 0)) return setError('Le montant doit être un nombre supérieur à 0, par exemple 1250,50.')

    const mission = {
      title: form.title,
      client: form.client,
      amount,
      status: form.status,
      dueDate: form.dueDate || null,
      description: form.description,
      deliverable: form.deliverable,
    }
    try {
      await (id ? api.updateMission(id, mission) : api.createMission(mission))
      navigate('/missions')
    } catch (err) {
      setError(err.message) // l'API revalide tout et renvoie un message clair
    }
  }

  return (
    <form className="sheet" onSubmit={submit}>
      <h1 className="title-lg">{id ? 'Modifier la mission' : 'Nouvelle mission'}</h1>
      {error && <p role="alert" className="alert">{error}</p>}

      <div className="grid-2">
        <div className="field full">
          <label htmlFor="title">Titre *</label>
          <input className="input" required maxLength={120} {...field('title')} />
        </div>
        <div className="field">
          <label htmlFor="client">Client *</label>
          <input className="input" required maxLength={120} {...field('client')} />
        </div>
        <div className="field">
          <label htmlFor="amount">Montant (€) *</label>
          <input className="input" required inputMode="decimal" placeholder="0,00" {...field('amount')} />
        </div>
        <div className="field">
          <label htmlFor="status">Statut *</label>
          <select className="input" {...field('status')}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="dueDate">Échéance</label>
          <input className="input" type="date" {...field('dueDate')} />
        </div>
        <div className="field full">
          <label htmlFor="deliverable">Rendu final (lien)</label>
          <input className="input" type="url" placeholder="Figma, GitHub, Drive…" maxLength={500} {...field('deliverable')} />
        </div>
        <div className="field full">
          <label htmlFor="description">Description</label>
          <textarea className="input" rows={4} maxLength={1000} {...field('description')} />
        </div>
      </div>

      <div className="actions">
        <Link to="/missions" className="btn btn--ghost">Annuler</Link>
        <button type="submit" className="btn btn--primary">{id ? 'Enregistrer' : 'Créer la mission'}</button>
      </div>
    </form>
  )
}
