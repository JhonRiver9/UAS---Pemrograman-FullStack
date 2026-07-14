const db = require('../config/db')
const rentalService = require('../services/rentalService')
const AppError = require('../utils/AppError')

const rentalSelect = `
  SELECT r.id, r.user_id, r.item_id, r.total_days, r.total_price, r.purpose,
         r.start_date, r.end_date, r.status, r.created_at,
         i.name AS item_name, i.image_url, i.owner_id,
         owner.name AS owner_name, tenant.name AS tenant_name, tenant.email AS tenant_email
  FROM rentals r
  JOIN items i ON i.id = r.item_id
  JOIN users owner ON owner.id = i.owner_id
  JOIN users tenant ON tenant.id = r.user_id
`

exports.createRental = async (req, res) => {
  const itemId = Number(req.body.item_id)
  const totalDays = Number(req.body.total_days)
  const purpose = String(req.body.purpose || '').trim()

  if (!Number.isInteger(itemId) || itemId < 1) throw new AppError('Barang tidak valid.', 422)

  const data = await rentalService.createRental({
    userId: req.user.id,
    itemId,
    totalDays,
    purpose,
  })

  res.status(201).json({
    success: true,
    message: 'Peminjaman berhasil diajukan dan menunggu persetujuan pemilik.',
    data,
  })
}

exports.getMyRentals = async (req, res) => {
  const [rows] = await db.query(
    `${rentalSelect} WHERE r.user_id = ? ORDER BY r.created_at DESC`,
    [req.user.id],
  )
  res.json({ success: true, data: rows })
}

exports.getOwnerRentals = async (req, res) => {
  const [rows] = await db.query(
    `${rentalSelect} WHERE i.owner_id = ? ORDER BY r.created_at DESC`,
    [req.user.id],
  )
  res.json({ success: true, data: rows })
}

exports.approve = async (req, res) => changeStatus(req, res, 'approve')
exports.reject = async (req, res) => changeStatus(req, res, 'reject')
exports.confirmReturn = async (req, res) => changeStatus(req, res, 'return')
exports.cancel = async (req, res) => changeStatus(req, res, 'cancel')

async function changeStatus(req, res, action) {
  const status = await rentalService.changeStatus({
    rentalId: Number(req.params.id),
    actorId: req.user.id,
    actorRole: req.user.role,
    nextStatus: action,
  })
  res.json({ success: true, message: `Status transaksi berhasil diubah menjadi ${status}.`, data: { status } })
}

exports.getHistory = async (req, res) => {
  const rentalId = Number(req.params.id)
  const [access] = await db.query(
    `SELECT r.id FROM rentals r JOIN items i ON i.id = r.item_id
     WHERE r.id = ? AND (r.user_id = ? OR i.owner_id = ?)`,
    [rentalId, req.user.id, req.user.id],
  )
  if (!access.length) throw new AppError('Riwayat transaksi tidak ditemukan.', 404)

  const [history] = await db.query(
    `SELECT h.id, h.status, h.description, h.created_at, u.name AS changed_by_name
     FROM rental_histories h LEFT JOIN users u ON u.id = h.changed_by
     WHERE h.rental_id = ? ORDER BY h.created_at ASC`,
    [rentalId],
  )
  res.json({ success: true, data: history })
}
