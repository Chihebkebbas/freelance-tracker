import { Router } from 'express'
import * as missions from '../controllers/missions.js'
import { requireAuth } from '../middlewares/auth.js'
import { validate } from '../middlewares/errors.js'
import { createMissionSchema, updateMissionSchema } from '../schemas.js'

const router = Router()

router.use(requireAuth) // toutes les routes missions exigent un JWT

router.get('/', missions.list)
router.post('/', validate(createMissionSchema), missions.create)
router.get('/:id', missions.get)
router.patch('/:id', validate(updateMissionSchema), missions.update)
router.delete('/:id', missions.remove)

export default router
