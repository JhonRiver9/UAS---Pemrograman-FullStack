<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import itemService from '@/services/itemService'
import rentalService from '@/services/rentalService'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import AlertMessage from '@/components/AlertMessage.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { formatCurrency } from '@/utils/formatters'
import { getErrorMessage } from '@/utils/errorHandler'
const auth = useAuthStore(); const items = ref([]); const rentals = ref([]); const loading = ref(true); const error = ref('')
const pending = computed(() => rentals.value.filter((x) => x.status === 'pending').length)
const active = computed(() => rentals.value.filter((x) => x.status === 'approved').length)
async function load() { try { const [a,b] = await Promise.all([itemService.list({ available: 1 }), rentalService.mine()]); items.value=a.data.data; rentals.value=b.data.data } catch(e){error.value=getErrorMessage(e)} finally{loading.value=false} }
onMounted(load)
</script>
<template><LoadingSpinner v-if="loading"/><template v-else>
  <AlertMessage :message="error"/><section class="hero-panel p-4 p-lg-5 mb-4"><div class="position-relative" style="z-index:1"><p class="mb-2 opacity-75">Dashboard Penyewa</p><h1 class="display-6 fw-bold">Halo, {{ auth.user?.name }}!</h1><p class="mb-4 col-lg-7">Temukan barang yang kamu butuhkan dan pantau seluruh proses peminjaman dalam satu aplikasi.</p><RouterLink :to="{name:'tenant-items'}" class="btn btn-light"><i class="bi bi-search me-2"></i>Cari Barang</RouterLink></div></section>
  <div class="row g-3 mb-4"><div class="col-6 col-lg-3"><div class="card stat-card h-100"><div class="card-body"><div class="small-label">Barang tersedia</div><div class="display-6 fw-bold mt-2">{{ items.length }}</div></div></div></div><div class="col-6 col-lg-3"><div class="card stat-card h-100"><div class="card-body"><div class="small-label">Menunggu</div><div class="display-6 fw-bold mt-2">{{ pending }}</div></div></div></div><div class="col-6 col-lg-3"><div class="card stat-card h-100"><div class="card-body"><div class="small-label">Sedang dipinjam</div><div class="display-6 fw-bold mt-2">{{ active }}</div></div></div></div><div class="col-6 col-lg-3"><div class="card stat-card h-100"><div class="card-body"><div class="small-label">Total transaksi</div><div class="display-6 fw-bold mt-2">{{ rentals.length }}</div></div></div></div></div>
  <div class="card content-card"><div class="card-body p-4"><div class="d-flex justify-content-between align-items-center mb-3"><h2 class="h5 mb-0">Transaksi terbaru</h2><RouterLink :to="{name:'tenant-rentals'}" class="small">Lihat semua</RouterLink></div><div v-if="!rentals.length" class="empty-state py-4">Belum ada transaksi.</div><div v-for="r in rentals.slice(0,5)" :key="r.id" class="d-flex justify-content-between align-items-center border-top py-3"><div><div class="fw-semibold">{{ r.item_name }}</div><div class="text-secondary small">{{ formatCurrency(r.total_price) }}</div></div><StatusBadge :status="r.status"/></div></div></div>
</template></template>
