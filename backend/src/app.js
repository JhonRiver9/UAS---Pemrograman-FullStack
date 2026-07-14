const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/authRoutes')
const itemRoutes = require('./routes/itemRoutes')
const rentalRoutes = require('./routes/rentalRoutes')
const { notFound, errorHandler } = require('./middleware/errorMiddleware')

const app = express()
const origins = String(process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())

app.use(cors({ origin: origins, credentials: true }))
app.use(express.json({ limit: '1mb' }))

app.get('/', (req, res) => {
  res.json({ success: true, message: 'API Eco-Share berjalan', version: '2.0.0' })
})
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API sehat', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/items', itemRoutes)
app.use('/api/rentals', rentalRoutes)
app.use(notFound)
app.use(errorHandler)

module.exports = app
