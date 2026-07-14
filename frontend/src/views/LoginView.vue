<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/utils/errorHandler'
import AlertMessage from '@/components/AlertMessage.vue'

const auth = useAuthStore(); const router = useRouter(); const route = useRoute()
const form = reactive({ email: '', password: '' }); const loading = ref(false); const error = ref('')
async function submit() {
  error.value = ''; loading.value = true
  try {
    const user = await auth.login(form)
    if (route.query.redirect) router.replace(String(route.query.redirect))
    else router.replace(user.role === 'pemilik' ? { name: 'owner-dashboard' } : { name: 'tenant-dashboard' })
  } catch (e) { error.value = getErrorMessage(e) } finally { loading.value = false }
}
function fillDemo(role) {
  form.email = role === 'pemilik' ? 'pemilik@ecoshare.test' : 'penyewa@ecoshare.test'
  form.password = 'password123'
}
</script>
<template>
  <div class="login-shell d-flex align-items-center py-5">
    <div class="container"><div class="row justify-content-center"><div class="col-12 col-md-8 col-lg-5">
      <div class="text-center mb-4"><span class="navbar-brand-mark fs-4"><i class="bi bi-recycle"></i></span><h1 class="h2 fw-bold mt-3 mb-1">Selamat datang di Eco-Share</h1><p class="text-secondary">Berbagi barang, mengurangi pemborosan.</p></div>
      <div class="card login-card"><div class="card-body p-4 p-lg-5">
        <AlertMessage :message="error" />
        <form @submit.prevent="submit">
          <div class="mb-3"><label class="form-label">Email</label><input v-model.trim="form.email" class="form-control" type="email" required placeholder="nama@email.com"></div>
          <div class="mb-4"><label class="form-label">Password</label><input v-model="form.password" class="form-control" type="password" required placeholder="Minimal 6 karakter"></div>
          <button class="btn btn-success w-100 py-2" :disabled="loading"><span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>{{ loading ? 'Memproses...' : 'Masuk' }}</button>
        </form>
        <div class="text-center my-3 text-secondary small">atau gunakan akun demo</div>
        <div class="d-grid d-sm-flex gap-2"><button class="btn btn-outline-success flex-fill" @click="fillDemo('penyewa')">Demo Penyewa</button><button class="btn btn-outline-dark flex-fill" @click="fillDemo('pemilik')">Demo Pemilik</button></div>
        <p class="text-center small mt-4 mb-0">Belum punya akun? <RouterLink :to="{ name: 'register' }">Daftar</RouterLink></p>
      </div></div>
    </div></div></div>
  </div>
</template>
