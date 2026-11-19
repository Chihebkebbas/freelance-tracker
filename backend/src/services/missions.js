import { badRequest, notFound } from '../middlewares/errors.js'
import Mission from '../models/Mission.js'

// Toujours filtrer par ownerId : la mission d'un autre compte = 404, comme une mission absente
function byOwner(ownerId, id) {
  if (!/^[a-f\d]{24}$/i.test(id)) throw badRequest('Identifiant invalide.')
  return { _id: id, ownerId }
}

export const list = (ownerId) => Mission.find({ ownerId }).sort({ createdAt: -1 })

export const create = (ownerId, data) => Mission.create({ ...data, ownerId })

export async function get(ownerId, id) {
  const mission = await Mission.findOne(byOwner(ownerId, id))
  if (!mission) throw notFound()
  return mission
}

export async function update(ownerId, id, changes) {
  const mission = await Mission.findOneAndUpdate(byOwner(ownerId, id), changes, { returnDocument: 'after' })
  if (!mission) throw notFound()
  return mission
}

export async function remove(ownerId, id) {
  const { deletedCount } = await Mission.deleteOne(byOwner(ownerId, id))
  if (!deletedCount) throw notFound()
}
