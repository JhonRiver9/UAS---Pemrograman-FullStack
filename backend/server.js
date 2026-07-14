require('dotenv').config()

const app = require('./src/app')
const db = require('./src/config/db')

const PORT = Number(process.env.PORT || 5000)

async function startServer() {
  try {
    await db.query('SELECT 1')
    app.listen(PORT, () => {
      console.log(`Eco-Share API berjalan di http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Gagal terhubung ke MySQL:', error.message)
    console.error('Periksa backend/.env lalu jalankan npm run db:setup dari folder utama.')
    process.exit(1)
  }
}

startServer()
