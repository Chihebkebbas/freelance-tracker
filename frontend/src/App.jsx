import { Link, Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Kanban from './pages/Kanban'
import MissionForm from './pages/MissionForm'
import Missions from './pages/Missions'

export const Background = () => (
  <div className="bg" aria-hidden="true">
    <div className="blob blob--coral" />
    <div className="blob blob--lavender" />
    <div className="blob blob--peach" />
  </div>
)

export const Logo = () => <span className="logo" aria-hidden="true">C</span>

// Gabarit des pages connectées : en-tête + contenu de la page
function Layout() {
  const { user, logout } = useAuth()
  if (!user) return <Navigate to="/connexion" replace /> // cacher les pages ne protège rien : l'API vérifie le JWT

  return (
    <div className="page">
      <Background />
      <div className="container">
        <header className="glass header">
          <Link to="/" className="brand">
            <Logo /> Cadence
          </Link>
          <nav className="nav" aria-label="Navigation principale">
            <NavLink to="/" end>Tableau de bord</NavLink>
            <NavLink to="/kanban">Kanban</NavLink>
            <NavLink to="/missions" end>Missions</NavLink>
          </nav>
          <div className="header__actions">
            <Link to="/missions/nouvelle" className="btn btn--primary btn--pill">+ Nouvelle mission</Link>
            <button type="button" className="btn btn--ghost btn--pill" onClick={logout}>Se déconnecter</button>
          </div>
        </header>
        <main className="stack">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default function App() {
  const { user } = useAuth()
  const publicPage = (page) => (user ? <Navigate to="/" replace /> : page)

  return (
    <Routes>
      <Route path="/connexion" element={publicPage(<AuthPage mode="login" />)} />
      <Route path="/inscription" element={publicPage(<AuthPage mode="register" />)} />
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/missions" element={<Missions />} />
        <Route path="/missions/nouvelle" element={<MissionForm />} />
        <Route path="/missions/:id" element={<MissionForm />} />
        <Route path="/kanban" element={<Kanban />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
