import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { LateBadge, STATUSES, StatusPill, byDueDate, formatDate, formatEuros, isLate, useMissions } from '../utils'

export default function Missions() {
  const { missions, setMissions, loading, error } = useMissions()
  const [filter, setFilter] = useState('all')
  const [toDelete, setToDelete] = useState(null)
  const [actionError, setActionError] = useState('')

  const visible = missions.filter((m) => filter === 'all' || m.status === filter).sort(byDueDate)

  async function remove(id) {
    try {
      await api.deleteMission(id)
      setMissions(missions.filter((m) => m.id !== id))
    } catch (err) {
      setActionError(err.message)
    }
    setToDelete(null)
  }

  if (loading) return <p className="muted">Chargement…</p>
  if (error) return <p role="alert" className="alert">{error}</p>

  return (
    <>
      <h1 className="title-lg">Mes missions</h1>

      <div className="glass segmented" role="group" aria-label="Filtrer par statut">
        {[{ value: 'all', label: 'Toutes' }, ...STATUSES].map((s) => (
          <button key={s.value} type="button" aria-pressed={filter === s.value} onClick={() => setFilter(s.value)}>
            {s.label}
          </button>
        ))}
      </div>

      {actionError && <p role="alert" className="alert">{actionError}</p>}

      {visible.length === 0 ? (
        <div className="glass card stack">
          <p className="muted">Aucune mission ici.</p>
          <Link to="/missions/nouvelle" className="btn btn--primary btn--pill">+ Ajouter une mission</Link>
        </div>
      ) : (
        <div className="glass table-box">
          <table className="table">
            <thead>
              <tr>
                <th>Mission</th>
                <th>Statut</th>
                <th>Échéance</th>
                <th>Rendu final</th>
                <th className="right">Montant</th>
                <th className="right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.title}</strong>
                    <br />
                    <span className="muted small">{m.client}</span>
                  </td>
                  <td><StatusPill status={m.status} /></td>
                  <td>{formatDate(m.dueDate)} {isLate(m) && <LateBadge />}</td>
                  <td>{m.deliverable ? <a href={m.deliverable} target="_blank" rel="noreferrer">Ouvrir</a> : '—'}</td>
                  <td className="right"><strong>{formatEuros(m.amount)}</strong></td>
                  <td className="right actions">
                    {toDelete === m.id ? (
                      <>
                        <button type="button" className="btn btn--danger btn--sm" onClick={() => remove(m.id)}>Confirmer</button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setToDelete(null)}>Annuler</button>
                      </>
                    ) : (
                      <>
                        <Link to={`/missions/${m.id}`} className="btn btn--ghost btn--sm">Modifier</Link>
                        <button type="button" className="btn btn--ghost btn--sm danger" onClick={() => setToDelete(m.id)}>Supprimer</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
