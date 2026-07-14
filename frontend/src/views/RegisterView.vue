<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import authService from '@/services/authService'
import { getErrorMessage } from '@/utils/errorHandler'
import AlertMessage from '@/components/AlertMessage.vue'
const router = useRouter(); const loading = ref(false); const error = ref('')
const form = reactive({ name: '', email: '', password: '', role: 'penyewa' })
async function submit() {
  loading.value = true; error.value = ''
  try { await authService.register(form); router.push({ name: 'login', query: { registered: 1 } }) }
  catch (e) { error.value = getErrorMessage(e) } finally { loading.value = false }
}
</script>
<template><div class="login-shell d-flex align-items-center py-5"><div class="container"><div class="row justify-content-center"><div class="col-12 col-md-8 col-lg-5"><div class="card login-card"><div class="card-body p-4 p-lg-5">
  <h1 class="h3 fw-bold">Buat akun Eco-Share</h1><p class="text-secondary">Pilih peran sesuai kebutuhanmu.</p><AlertMessage :message="error" />
  <form @submit.prevent="submit">
    <div class="mb-3"><label class="form-label">Nama lengkap</label><input v-model.trim="form.name" class="form-control" required minlength="3"></div>
    <div class="mb-3"><label class="form-label">Email</label><input v-model.trim="form.email" class="form-control" type="email" required></div>
    <div class="mb-3"><label class="form-label">Password</label><input v-model="form.password" class="form-control" type="password" minlength="6" required></div>
    <div class="mb-4"><label class="form-label">Daftar sebagai</label><select v-model="form.role" class="form-select"><option value="penyewa">Penyewa barang</option><option value="pemilik">Pemilik barang</option></select></div>
    <button class="btn btn-success w-100" :disabled="loading">{{ loading ? 'Menyimpan...' : 'Daftar' }}</button>
  </form><p class="text-center small mt-4 mb-0">Sudah punya akun? <RouterLink :to="{ name: 'login' }">Masuk</RouterLink></p>
</div></div></div></div></div></div></template>
