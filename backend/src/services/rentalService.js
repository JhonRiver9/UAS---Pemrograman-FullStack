const db = require('../config/db')
const AppError = require('../utils/AppError')

async function addHistory(connection, rentalId, status, description, changedBy) {
  await connection.query(
    `INSERT INTO rental_histories (rental_id, status, description, changed_by)
     VALUES (?, ?, ?, ?)`,
    [rentalId, status, description, changedBy],
  )
}

exports.createRental = async ({ userId, itemId, totalDays, purpose }) => {
  if (!Number.isInteger(totalDays) || totalDays < 1 || totalDays > 30) {
    throw new AppError('Durasi peminjaman harus antara 1 sampai 30 hari.', 422)
  }

  const connection = await db.getConnection()
  try {
    await connection.beginTransaction()

    const [items] = await connection.query(
      `SELECT id, owner_id, name, stock, price_per_day
       FROM items WHERE id = ? AND is_active = 1 FOR UPDATE`,
      [itemId],
    )

    if (!items.length) throw new AppError('Barang tidak ditemukan.', 404)
    const item = items[0]
    if (item.stock < 1) throw new AppError('Stok barang sudah tidak tersedia.', 409)

    const totalPrice = Number(item.price_per_day) * totalDays
    const [result] = await connection.query(
      `INSERT INTO rentals
       (user_id, item_id, total_days, total_price, purpose, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), 'pending')`,
      [userId, itemId, totalDays, totalPrice, purpose || null, totalDays],
    )

    await connection.query('UPDATE items SET stock = stock - 1 WHERE id = ?', [itemId])
    await addHistory(
      connection,
      result.insertId,
      'pending',
      'Penyewa mengajukan peminjaman dan stok berhasil direservasi.',
      userId,
    )

    await connection.commit()
    return {
      id: result.insertId,
      total_price: totalPrice,
      status: 'pending',
    }
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

exports.changeStatus = async ({ rentalId, actorId, actorRole, nextStatus }) => {
  const validOwnerTransitions = {
    approve: { from: 'pending', to: 'approved', description: 'Pemilik menyetujui peminjaman.' },
    reject: { from: 'pending', to: 'rejected', description: 'Pemilik menolak peminjaman.', restoreStock: true },
    return: { from: 'approved', to: 'returned', description: 'Pemilik mengonfirmasi barang telah dikembalikan.', restoreStock: true },
  }

  const validTenantTransitions = {
    cancel: { from: 'pending', to: 'cancelled', description: 'Penyewa membatalkan pengajuan.', restoreStock: true },
  }

  const transition = actorRole === 'pemilik'
    ? validOwnerTransitions[nextStatus]
    : validTenantTransitions[nextStatus]

  if (!transition) throw new AppError('Perubahan status tidak diizinkan.', 403)

  const connection = await db.getConnection()
  try {
    await connection.beginTransaction()

    const [rows] = await connection.query(
      `SELECT r.id, r.user_id, r.item_id, r.status, i.owner_id
       FROM rentals r JOIN items i ON i.id = r.item_id
       WHERE r.id = ? FOR UPDATE`,
      [rentalId],
    )

    if (!rows.length) throw new AppError('Transaksi tidak ditemukan.', 404)
    const rental = rows[0]

    if (actorRole === 'pemilik' && rental.owner_id !== actorId) {
      throw new AppError('Transaksi ini bukan milik barang Anda.', 403)
    }
    if (actorRole === 'penyewa' && rental.user_id !== actorId) {
      throw new AppError('Transaksi ini bukan milik Anda.', 403)
    }
    if (rental.status !== transition.from) {
      throw new AppError(`Transaksi berstatus ${rental.status} sehingga tidak dapat diproses.`, 409)
    }

    await connection.query('UPDATE rentals SET status = ? WHERE id = ?', [transition.to, rentalId])
    if (transition.restoreStock) {
      await connection.query('UPDATE items SET stock = stock + 1 WHERE id = ?', [rental.item_id])
    }
    await addHistory(connection, rentalId, transition.to, transition.description, actorId)

    await connection.commit()
    return transition.to
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
