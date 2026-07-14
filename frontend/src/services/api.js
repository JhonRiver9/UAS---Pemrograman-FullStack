import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('eco_share_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const serverMessage = error.response?.data?.message
    if (!error.response) error.userMessage = 'Tidak dapat terhubung ke server. Pastikan API Eco-Share sedang berjalan.'
    else if (status === 401) {
      error.userMessage = serverMessage || 'Sesi login sudah berakhir.'
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('eco_share_token')
        localStorage.removeItem('eco_share_user')
        window.location.assign('/login?expired=1')
      }
    }
    else if (status === 403) error.userMessage = serverMessage || 'Anda tidak memiliki hak akses.'
    else if (status === 404) error.userMessage = serverMessage || 'Data tidak ditemukan.'
    else if (status === 409) error.userMessage = serverMessage || 'Terjadi konflik data.'
    else if (status === 422) error.userMessage = serverMessage || 'Periksa kembali data yang dimasukkan.'
    else if (status >= 500) error.userMessage = 'Terjadi kesalahan pada server.'
    else error.userMessage = serverMessage || 'Permintaan gagal diproses.'
    return Promise.reject(error)
  },
)

export default api
