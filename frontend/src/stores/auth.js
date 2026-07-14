import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import authService from '@/services/authService'

function storedUser() {
  try { return JSON.parse(localStorage.getItem('eco_share_user')) } catch { return null }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('eco_share_token'))
  const user = ref(storedUser())
  const isAuthenticated = computed(() => Boolean(token.value))
  const role = computed(() => user.value?.role || '')

  async function login(credentials) {
    const { data } = await authService.login(credentials)
    token.value = data.token
    user.value = data.user
    localStorage.setItem('eco_share_token', data.token)
    localStorage.setItem('eco_share_user', JSON.stringify(data.user))
    return data.user
  }

  async function refreshUser() {
    if (!token.value) return null
    const { data } = await authService.me()
    user.value = data.data
    localStorage.setItem('eco_share_user', JSON.stringify(data.data))
    return user.value
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('eco_share_token')
    localStorage.removeItem('eco_share_user')
  }

  return { token, user, role, isAuthenticated, login, refreshUser, logout }
})
