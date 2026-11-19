import { Link } from 'react-router-dom'
import { api } from '../api'
import { STATUSES, byDueDate, formatDate, formatEuros, isLate, useMissions } from '../utils'

// Glisser-déposer natif HTML5 : déplacer une carte = PATCH { status }
export default function Kanban() {
  const { missions, setMissions, loading, error } = useMissions()

  async function move(id, status) {
    const before = missions
    setMissions(missions.map((m) => (m.id === id ? { ...m, status } : m))) // l'écran bouge tout de suite
    try {
      await api.updateMission(id, { status })
    } catch {
      setMissions(before) // l'API a refusé : on annule
    }
  }

  if (loading) return <p className="muted">Chargement…</p>
  if (error) return <p role="alert" className="alert">{error}</p>

  return (
    <>
      <div>
        <h1 className="title-lg">Kanban</h1>
        <p className="muted">Glisse une carte vers une autre colonne pour changer son statut.</p>
      </div>

      <div className="grid-auto kanban">
        {STATUSES.map((col) => {
          const cards = missions.filter((m) => m.status === col.value).sort(byDueDate)
          return (
            <section key={col.value} className="glass card stack" aria-label={col.label}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => move(e.dataTransfer.getData('id'), col.value)}>
              <h2 className="title-sm">
                <span className="dot" style={{ background: col.color }} /> {col.label} ({cards.length})
              </h2>

              {cards.map((m) => (
                <article key={m.id} className="kanban__card" draggable onDragStart={(e) => e.dataTransfer.setData('id', m.id)}>
                  <Link to={`/missions/${m.id}`}><strong>{m.title}</strong></Link>
                  <span className="muted small">{m.client}</span>
                  <div className="spread">
                    <span className={`pill ${isLate(m) ? 'pill--late' : 'pill--todo'}`}>
                      {formatDate(m.dueDate, { day: 'numeric', month: 'short' })}
                    </span>
                    <strong>{formatEuros(m.amount)}</strong>
                  </div>
                  {/* Alternative au glisser-déposer, utilisable au clavier */}
                  <select className="input input--sm" aria-label={`Statut de ${m.title}`} value={m.status}
                    onChange={(e) => move(m.id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </article>
              ))}
            </section>
          )
        })}
      </div>
    </>
  )
}
