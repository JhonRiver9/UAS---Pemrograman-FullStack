export function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value || 0))
}
export function formatDate(value) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(`${value}T00:00:00`))
}
export function statusLabel(status) {
  return ({ pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak', returned: 'Dikembalikan', cancelled: 'Dibatalkan' })[status] || status
}
