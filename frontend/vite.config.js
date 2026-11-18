import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// En développement, /api est redirigé vers l'API Express : pas de souci de CORS
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:5000' } },
})
