import 'dotenv/config'
import mongoose from 'mongoose'
import app from './src/app.js'

const PORT = process.env.PORT || 5000

await mongoose.connect(process.env.MONGODB_URI)
console.log('MongoDB connecté')

app.listen(PORT, () => console.log(`API sur http://localhost:${PORT} (docs : /api/docs)`))
