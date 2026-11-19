import jwt from 'jsonwebtoken'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import app from '../src/app.js'

// Base MongoDB en mémoire, séparée de la base de développement
let mongo
beforeAll(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
})
afterEach(() => mongoose.connection.db.dropDatabase())
afterAll(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

const api = () => request(app)
const auth = (token) => ({ Authorization: `Bearer ${token}` })
const signup = async (email = 'alice@test.fr') =>
  (await api().post('/api/auth/register').send({ email, password: 'MotDePasse123' })).body.token

const mission = { title: 'Refonte du site', client: 'Maison Vert', amount: 220000, status: 'todo', dueDate: '2026-12-15' }
const ABSENT_ID = '507f1f77bcf86cd799439011'

test('GET /api/health répond {"status":"ok"}', async () => {
  const res = await api().get('/api/health')
  expect(res.status).toBe(200)
  expect(res.body).toEqual({ status: 'ok' })
})

describe('Authentification', () => {
  test('inscription : 201, JWT valide, aucun mot de passe renvoyé', async () => {
    const res = await api().post('/api/auth/register').send({ email: 'Alice@Test.fr', password: 'MotDePasse123' })
    expect(res.status).toBe(201)
    expect(res.body.user).toEqual({ id: expect.any(String), email: 'alice@test.fr' })
    expect(jwt.verify(res.body.token, process.env.JWT_SECRET).sub).toBe(res.body.user.id)
    expect(JSON.stringify(res.body)).not.toMatch(/password|MotDePasse/i)
  })

  test('email déjà utilisé (casse ignorée) : 409', async () => {
    await signup('alice@test.fr')
    const res = await api().post('/api/auth/register').send({ email: 'ALICE@test.fr', password: 'MotDePasse123' })
    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('EMAIL_ALREADY_USED')
  })

  test('email invalide ou mot de passe trop court : 400', async () => {
    for (const body of [{ email: 'nope', password: 'MotDePasse123' }, { email: 'bob@test.fr', password: 'court' }]) {
      const res = await api().post('/api/auth/register').send(body)
      expect(res.status).toBe(400)
      expect(res.body.error.code).toBe('INVALID_INPUT')
    }
  })

  test('connexion : 200 si correct, 401 sinon', async () => {
    await signup()
    const ok = await api().post('/api/auth/login').send({ email: 'alice@test.fr', password: 'MotDePasse123' })
    const ko = await api().post('/api/auth/login').send({ email: 'alice@test.fr', password: 'mauvais-mdp' })
    expect(ok.status).toBe(200)
    expect(ok.body.token).toEqual(expect.any(String))
    expect(ko.status).toBe(401)
    expect(ko.body.error.code).toBe('UNAUTHORIZED')
  })
})

describe('Missions', () => {
  test('sans JWT ou avec un JWT falsifié : 401', async () => {
    const forged = jwt.sign({ sub: ABSENT_ID }, 'autre-cle')
    expect((await api().get('/api/missions')).status).toBe(401)
    expect((await api().get('/api/missions').set(auth(forged))).status).toBe(401)
  })

  test('parcours CRUD complet', async () => {
    const token = await signup()

    expect((await api().get('/api/missions').set(auth(token))).body).toEqual({ items: [] })

    const created = await api().post('/api/missions').set(auth(token)).send(mission)
    expect(created.status).toBe(201)
    expect(created.body).toMatchObject({ ...mission, id: expect.any(String) })
    expect(created.body).not.toHaveProperty('ownerId')
    const url = `/api/missions/${created.body.id}`

    expect((await api().get('/api/missions').set(auth(token))).body.items).toHaveLength(1)
    expect((await api().get(url).set(auth(token))).body.title).toBe('Refonte du site')

    const patched = await api().patch(url).set(auth(token)).send({ status: 'paid' })
    expect(patched.status).toBe(200)
    expect(patched.body).toMatchObject({ status: 'paid', amount: 220000 })

    const deleted = await api().delete(url).set(auth(token))
    expect(deleted.status).toBe(204)
    expect((await api().get(url).set(auth(token))).status).toBe(404)
  })

  test.each([
    ['statut inconnu', { ...mission, status: 'archived' }],
    ['montant décimal', { ...mission, amount: 12.34 }],
    ['montant nul', { ...mission, amount: 0 }],
    ['montant en texte', { ...mission, amount: '100' }],
    ['titre vide après trim', { ...mission, title: '   ' }],
    ['date impossible', { ...mission, dueDate: '2026-02-30' }],
    ['ownerId envoyé', { ...mission, ownerId: ABSENT_ID }],
    ['champ inconnu', { ...mission, priority: 'high' }],
  ])('POST invalide (%s) : 400', async (_, body) => {
    const res = await api().post('/api/missions').set(auth(await signup())).send(body)
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('INVALID_INPUT')
  })

  test('PATCH vide : 400 ; id mal formé : 400 ; id absent : 404', async () => {
    const token = await signup()
    const { id } = (await api().post('/api/missions').set(auth(token)).send(mission)).body
    expect((await api().patch(`/api/missions/${id}`).set(auth(token)).send({})).status).toBe(400)
    expect((await api().get('/api/missions/123').set(auth(token))).status).toBe(400)
    expect((await api().get(`/api/missions/${ABSENT_ID}`).set(auth(token))).status).toBe(404)
  })

  test("le compte B n'a aucun accès aux missions du compte A", async () => {
    const alice = await signup('alice@test.fr')
    const bob = await signup('bob@test.fr')
    const { id } = (await api().post('/api/missions').set(auth(alice)).send(mission)).body
    const url = `/api/missions/${id}`

    expect((await api().get('/api/missions').set(auth(bob))).body).toEqual({ items: [] })
    expect((await api().get(url).set(auth(bob))).status).toBe(404)
    expect((await api().patch(url).set(auth(bob)).send({ status: 'paid' })).status).toBe(404)
    expect((await api().delete(url).set(auth(bob))).status).toBe(404)

    expect((await api().get(url).set(auth(alice))).body.status).toBe('todo')
  })
})
