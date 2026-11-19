import { createContext, useContext, useEffect, useState } from 'react'
import { api, setOnUnauthorized } from './api'

// Session : le JWT et l'utilisateur sont gardés dans localStorage (survivent au rechargement)
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') ?? 'null'))

  function save(session) {
    localStorage.setItem('token', session.token)
    localStorage.setItem('user', JSON.stringify(session.user))
    setUser(session.user)
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  // Si l'API répond 401 (jeton expiré), on déconnecte
  useEffect(() => {
    setOnUnauthorized(logout)
  })

  const value = {
    user,
    login: async (email, password) => save(await api.login(email, password)),
    register: async (email, password) => save(await api.register(email, password)),
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
