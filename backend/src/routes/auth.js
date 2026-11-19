import { Router } from 'express'
import * as auth from '../controllers/auth.js'
import { validate } from '../middlewares/errors.js'
import { loginSchema, registerSchema } from '../schemas.js'

const router = Router()

router.post('/register', validate(registerSchema), auth.register)
router.post('/login', validate(loginSchema), auth.login)

export default router
