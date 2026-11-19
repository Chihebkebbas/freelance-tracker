import { Link } from 'react-router-dom'
import { useAuth } from '../auth'
import { LateBadge, STATUSES, StatusPill, byDueDate, formatDate, formatEuros, isLate, plural, today, useMissions } from '../utils'

const sum = (list) => list.reduce((total, m) => total + m.amount, 0)

export default function Dashboard() {
  const { user } = useAuth()
  const { missions, loading, error } = useMissions()

  if (loading) return <p className="muted">Chargement…</p>
  if (error) return <p role="alert" className="alert">{error}</p>
  if (!missions.length) {
    return (
      <div className="glass card stack">
        <h1 className="title-lg">Bienvenue !</h1>
        <p className="muted">Ajoute ta première mission pour remplir ton tableau de bord.</p>
        <Link to="/missions/nouvelle" className="btn btn--primary btn--pill">+ Ajouter une mission</Link>
      </div>
    )
  }

  const paid = missions.filter((m) => m.status === 'paid')
  const delivered = missions.filter((m) => m.status === 'delivered')
  const late = missions.filter(isLate)
  const counts = STATUSES.map((s) => ({ ...s, count: missions.filter((m) => m.status === s.value).length }))
  const upcoming = missions.filter((m) => m.status !== 'paid' && m.dueDate).sort(byDueDate).slice(0, 5)

  const kpis = [
    ['Missions', missions.length, `${missions.length - paid.length} en cours de traitement`],
    ['Encaissé', formatEuros(sum(paid)), plural(paid.length, 'mission payée', 'missions payées')],
    ['À encaisser', formatEuros(sum(delivered)), `${plural(delivered.length, 'mission livrée', 'missions livrées')}, en attente de paiement`],
    ['En retard', late.length, 'Échéance dépassée, mission non payée'],
  ]

  return (
    <>
      <div>
        <h1 className="title-lg">Bonjour {user.email.split('@')[0]}</h1>
        <p className="muted">Voici l’état de tes missions au {formatDate(today(), { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
      </div>

      <section className="grid-auto" aria-label="Indicateurs">
        {kpis.map(([label, value, hint]) => (
          <div key={label} className="glass card kpi">
            <span className="muted">{label}</span>
            <strong className={`kpi__value${label === 'En retard' && late.length ? ' danger' : ''}`}>{value}</strong>
            <span className="muted small">{hint}</span>
          </div>
        ))}
      </section>

      <div className="row">
        <section className="glass card stack" style={{ flex: '1 1 340px' }}>
          <h2 className="title-md">Missions par statut</h2>
          <div className="status-bar">
            {counts.filter((s) => s.count).map((s) => <div key={s.value} style={{ flex: s.count, background: s.color }} />)}
          </div>
          <div className="grid-2">
            {counts.map((s) => (
              <div key={s.value} className="tile">
                <span><span className="dot" style={{ background: s.color }} /> {s.label}</span>
                <strong>{s.count}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="glass card stack" style={{ flex: '1.4 1 420px' }}>
          <h2 className="title-md">Prochaines échéances</h2>
          {upcoming.length === 0 && <p className="muted">Aucune échéance à venir.</p>}
          {upcoming.map((m) => (
            <Link key={m.id} to={`/missions/${m.id}`} className="tile tile--link">
              <span className="date-chip">{formatDate(m.dueDate, { day: 'numeric', month: 'short' })}</span>
              <span className="grow">
                <strong>{m.title}</strong>
                <br />
                <span className="muted small">{m.client}</span>
              </span>
              {isLate(m) && <LateBadge />}
              <StatusPill status={m.status} />
              <strong>{formatEuros(m.amount)}</strong>
            </Link>
          ))}
        </section>
      </div>
    </>
  )
}
