// Tous les appels à l'API passent par ici : ajout du JWT et lecture des erreurs

let onUnauthorized = () => {}
export function setOnUnauthorized(fn) {
  onUnauthorized = fn
}

async function request(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) }).catch(() => {
    throw new Error('Serveur injoignable : vérifie que l’API est lancée.')
  })

  if (res.status === 204) return null
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth')) onUnauthorized() // jeton expiré -> déconnexion
    const error = new Error(data?.error?.message ?? 'Une erreur est survenue.')
    error.status = res.status
    throw error
  }
  return data
}

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (email, password) => request('/auth/register', { method: 'POST', body: { email, password } }),

  listMissions: async () => (await request('/missions')).items,
  getMission: (id) => request(`/missions/${id}`),
  createMission: (mission) => request('/missions', { method: 'POST', body: mission }),
  updateMission: (id, changes) => request(`/missions/${id}`, { method: 'PATCH', body: changes }),
  deleteMission: (id) => request(`/missions/${id}`, { method: 'DELETE' }),
}
