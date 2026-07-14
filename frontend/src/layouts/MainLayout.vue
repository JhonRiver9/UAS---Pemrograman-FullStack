<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const isOwner = computed(() => auth.role === 'pemilik')
const links = computed(() => isOwner.value
  ? [
      { to: { name: 'owner-dashboard' }, label: 'Dashboard', icon: 'bi-grid' },
      { to: { name: 'owner-items' }, label: 'Barang Saya', icon: 'bi-box-seam' },
      { to: { name: 'owner-rentals' }, label: 'Transaksi', icon: 'bi-arrow-left-right' },
    ]
  : [
      { to: { name: 'tenant-dashboard' }, label: 'Dashboard', icon: 'bi-grid' },
      { to: { name: 'tenant-items' }, label: 'Cari Barang', icon: 'bi-search' },
      { to: { name: 'tenant-rentals' }, label: 'Peminjaman Saya', icon: 'bi-receipt' },
    ])
function logout() { auth.logout(); router.replace({ name: 'login' }) }
</script>
<template>
  <div class="app-shell">
    <nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top">
      <div class="container py-1">
        <RouterLink class="navbar-brand d-flex align-items-center gap-2 fw-bold" :to="isOwner ? { name: 'owner-dashboard' } : { name: 'tenant-dashboard' }">
          <span class="navbar-brand-mark"><i class="bi bi-recycle"></i></span> Eco-Share
        </RouterLink>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav"><span class="navbar-toggler-icon"></span></button>
        <div id="mainNav" class="collapse navbar-collapse">
          <ul class="navbar-nav me-auto ms-lg-4 gap-lg-1">
            <li v-for="link in links" :key="link.label" class="nav-item">
              <RouterLink class="nav-link px-3" :to="link.to"><i class="bi me-2" :class="link.icon"></i>{{ link.label }}</RouterLink>
            </li>
          </ul>
          <div class="d-flex align-items-center gap-3 py-2 py-lg-0">
            <div class="text-end d-none d-sm-block"><div class="fw-semibold small">{{ auth.user?.name }}</div><div class="text-secondary small text-capitalize">{{ auth.role }}</div></div>
            <button class="btn btn-outline-secondary btn-sm" @click="logout"><i class="bi bi-box-arrow-right me-1"></i>Keluar</button>
          </div>
        </div>
      </div>
    </nav>
    <main class="container py-4 py-lg-5"><RouterView /></main>
  </div>
</template>
