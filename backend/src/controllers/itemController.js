const db = require('../config/db')
const AppError = require('../utils/AppError')

function validateItem(body) {
  const data = {
    name: String(body.name || '').trim(),
    description: String(body.description || '').trim(),
    stock: Number(body.stock),
    price_per_day: Number(body.price_per_day),
    image_url: String(body.image_url || '').trim() || null,
  }
  const errors = {}

  if (data.name.length < 3) errors.name = ['Nama barang minimal 3 karakter.']
  if (!Number.isInteger(data.stock) || data.stock < 0) errors.stock = ['Stok harus bilangan bulat minimal 0.']
  if (!Number.isFinite(data.price_per_day) || data.price_per_day <= 0) {
    errors.price_per_day = ['Harga per hari harus lebih besar dari 0.']
  }

  if (Object.keys(errors).length) throw new AppError('Data barang belum valid.', 422, errors)
  return data
}

exports.getItems = async (req, res) => {
  const search = String(req.query.search || '').trim()
  const availableOnly = String(req.query.available || '') === '1'
  const params = []
  let where = 'WHERE i.is_active = 1'

  if (availableOnly) where += ' AND i.stock > 0'
  if (search) {
    where += ' AND (i.name LIKE ? OR i.description LIKE ?)'
    params.push(`%${search}%`, `%${search}%`)
  }

  const [items] = await db.query(
    `SELECT i.id, i.owner_id, i.name, i.description, i.stock, i.price_per_day,
            i.image_url, i.created_at, u.name AS owner_name
     FROM items i
     JOIN users u ON u.id = i.owner_id
     ${where}
     ORDER BY i.created_at DESC`,
    params,
  )

  res.json({ success: true, data: items })
}

exports.getItemById = async (req, res) => {
  const [items] = await db.query(
    `SELECT i.id, i.owner_id, i.name, i.description, i.stock, i.price_per_day,
            i.image_url, i.created_at, u.name AS owner_name
     FROM items i JOIN users u ON u.id = i.owner_id
     WHERE i.id = ? AND i.is_active = 1 LIMIT 1`,
    [req.params.id],
  )
  if (!items.length) throw new AppError('Barang tidak ditemukan.', 404)
  res.json({ success: true, data: items[0] })
}

exports.getMyItems = async (req, res) => {
  const [items] = await db.query(
    `SELECT id, owner_id, name, description, stock, price_per_day, image_url,
            is_active, created_at, updated_at
     FROM items WHERE owner_id = ? ORDER BY created_at DESC`,
    [req.user.id],
  )
  res.json({ success: true, data: items })
}

exports.createItem = async (req, res) => {
  const data = validateItem(req.body)
  const [result] = await db.query(
    `INSERT INTO items (owner_id, name, description, stock, price_per_day, image_url)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, data.name, data.description, data.stock, data.price_per_day, data.image_url],
  )
  res.status(201).json({
    success: true,
    message: 'Barang berhasil ditambahkan.',
    data: { id: result.insertId, ...data, owner_id: req.user.id },
  })
}

exports.updateItem = async (req, res) => {
  const data = validateItem(req.body)
  const [result] = await db.query(
    `UPDATE items SET name = ?, description = ?, stock = ?, price_per_day = ?, image_url = ?
     WHERE id = ? AND owner_id = ? AND is_active = 1`,
    [data.name, data.description, data.stock, data.price_per_day, data.image_url, req.params.id, req.user.id],
  )
  if (!result.affectedRows) throw new AppError('Barang tidak ditemukan atau bukan milik Anda.', 404)
  res.json({ success: true, message: 'Barang berhasil diperbarui.' })
}

exports.deleteItem = async (req, res) => {
  const [activeRentals] = await db.query(
    `SELECT r.id FROM rentals r JOIN items i ON i.id = r.item_id
     WHERE r.item_id = ? AND i.owner_id = ? AND r.status IN ('pending', 'approved') LIMIT 1`,
    [req.params.id, req.user.id],
  )
  if (activeRentals.length) {
    throw new AppError('Barang masih memiliki transaksi aktif dan belum dapat dihapus.', 409)
  }

  const [result] = await db.query(
    'UPDATE items SET is_active = 0 WHERE id = ? AND owner_id = ? AND is_active = 1',
    [req.params.id, req.user.id],
  )
  if (!result.affectedRows) throw new AppError('Barang tidak ditemukan atau bukan milik Anda.', 404)
  res.json({ success: true, message: 'Barang berhasil dinonaktifkan.' })
}
