const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../config/db')
const AppError = require('../utils/AppError')

const allowedRoles = ['pemilik', 'penyewa']

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

exports.register = async (req, res) => {
  const name = String(req.body.name || '').trim()
  const email = String(req.body.email || '').trim().toLowerCase()
  const password = String(req.body.password || '')
  const role = String(req.body.role || '').toLowerCase()
  const errors = {}

  if (name.length < 3) errors.name = ['Nama minimal 3 karakter.']
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = ['Format email tidak valid.']
  if (password.length < 6) errors.password = ['Password minimal 6 karakter.']
  if (!allowedRoles.includes(role)) errors.role = ['Role harus pemilik atau penyewa.']

  if (Object.keys(errors).length) {
    throw new AppError('Data registrasi belum valid.', 422, errors)
  }

  const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email])
  if (existing.length) throw new AppError('Email sudah digunakan.', 409)

  const hashedPassword = await bcrypt.hash(password, 10)
  const [result] = await db.query(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, hashedPassword, role],
  )

  res.status(201).json({
    success: true,
    message: 'Registrasi berhasil. Silakan login.',
    data: { id: result.insertId, name, email, role },
  })
}

exports.login = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase()
  const password = String(req.body.password || '')

  if (!email || !password) {
    throw new AppError('Email dan password wajib diisi.', 422)
  }

  const [users] = await db.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email])
  if (!users.length) throw new AppError('Email atau password tidak sesuai.', 401)

  const user = users[0]
  const isMatch = await bcrypt.compare(password, user.password)
  if (!isMatch) throw new AppError('Email atau password tidak sesuai.', 401)

  const token = jwt.sign(
    { id: user.id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
  )

  res.json({
    success: true,
    message: 'Login berhasil.',
    token,
    user: publicUser(user),
  })
}

exports.me = async (req, res) => {
  const [users] = await db.query(
    'SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1',
    [req.user.id],
  )

  if (!users.length) throw new AppError('Pengguna tidak ditemukan.', 404)

  res.json({ success: true, data: users[0] })
}
