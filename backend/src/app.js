import { readFileSync } from 'node:fs'
import cors from 'cors'
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import YAML from 'yaml'
import { errorHandler, notFound } from './middlewares/errors.js'
import authRoutes from './routes/auth.js'
import missionRoutes from './routes/missions.js'

const openapi = YAML.parse(readFileSync(new URL('./openapi.yaml', import.meta.url), 'utf8'))

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', authRoutes)
app.use('/api/missions', missionRoutes)
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi))

app.use((req, res, next) => next(notFound('Route introuvable.')))
app.use(errorHandler)

export default app
