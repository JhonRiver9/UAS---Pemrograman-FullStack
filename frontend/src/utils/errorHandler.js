export function getErrorMessage(error) {
  return error?.userMessage || error?.response?.data?.message || error?.message || 'Terjadi kesalahan yang tidak diketahui.'
}
export function getValidationErrors(error) {
  return error?.response?.data?.errors || {}
}
