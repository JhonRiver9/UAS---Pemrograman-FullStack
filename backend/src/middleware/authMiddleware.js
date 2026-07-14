const jwt = require('jsonwebtoken')
const AppError = require('../utils/AppError')

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Silakan login untuk mengakses halaman ini.', 401))
  }

  const token = authHeader.slice(7)

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    return next()
  } catch {
    return next(new AppError('Sesi login tidak valid atau sudah berakhir.', 401))
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Anda tidak memiliki hak akses untuk proses ini.', 403))
    }
    return next()
  }
}

module.exports = {
  verifyToken,
  authorize,
  onlyPemilik: authorize('pemilik'),
  onlyPenyewa: authorize('penyewa'),
}
