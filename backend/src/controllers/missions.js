import * as missions from '../services/missions.js'

export const list = async (req, res) => res.json({ items: await missions.list(req.userId) })

export const create = async (req, res) => res.status(201).json(await missions.create(req.userId, req.body))

export const get = async (req, res) => res.json(await missions.get(req.userId, req.params.id))

export const update = async (req, res) => res.json(await missions.update(req.userId, req.params.id, req.body))

export async function remove(req, res) {
  await missions.remove(req.userId, req.params.id)
  res.status(204).end()
}
