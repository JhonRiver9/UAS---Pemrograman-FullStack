const AppError = require('../utils/AppError')

function notFound(req, res, next) {
  next(new AppError(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`, 404))
}

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Terjadi kesalahan pada server.'
  let errors = err.errors || null

  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409
    message = 'Data sudah terdaftar. Gunakan data lain.'
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    statusCode = 422
    message = 'Data referensi tidak valid.'
  }

  if (statusCode >= 500) {
    console.error(err)
    message = 'Terjadi kesalahan pada server. Silakan coba kembali.'
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  })
}

module.exports = { notFound, errorHandler }
