import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Background, Logo } from '../App'
import { useAuth } from '../auth'

// Connexion et inscription : même formulaire, "mode" change les textes et l'appel API
export default function AuthPage({ mode }) {
  const isLogin = mode === 'login'
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (password.length < 8) return setError('Le mot de passe doit contenir au moins 8 caractères.')
    setError('')
    setSending(true)
    try {
      await (isLogin ? auth.login : auth.register)(email, password) // la redirection se fait dans App
    } catch (err) {
      setError(err.message)
      setSending(false)
    }
  }

  return (
    <div className="page page--center">
      <Background />
      <div className="auth">
        <div className="auth__intro">
          <div className="brand brand--large">
            <Logo /> Cadence
          </div>
          <h1 className="auth__title">Toutes tes missions freelance, au même endroit.</h1>
          <p className="auth__text">Suis chaque mission, du devis au paiement : échéances, rendus et argent encaissé.</p>
        </div>

        <form className="glass card auth__card" onSubmit={submit}>
          <h2 className="title-md">{isLogin ? 'Connexion' : 'Créer un compte'}</h2>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" className="input" required autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="field">
            <label htmlFor="password">Mot de passe</label>
            <input id="password" type="password" className="input" required minLength={8}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <span className="muted small">8 caractères minimum.</span>
          </div>

          {error && <p role="alert" className="alert">{error}</p>}

          <button type="submit" className="btn btn--primary" disabled={sending}>
            {isLogin ? 'Se connecter' : 'Créer mon compte'}
          </button>

          <p className="center small">
            {isLogin ? 'Pas encore de compte ? ' : 'Déjà un compte ? '}
            <Link to={isLogin ? '/inscription' : '/connexion'}>{isLogin ? 'Créer un compte' : 'Se connecter'}</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
