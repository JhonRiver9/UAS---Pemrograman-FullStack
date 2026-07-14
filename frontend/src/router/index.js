import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import MainLayout from '@/layouts/MainLayout.vue'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import ForbiddenView from '@/views/ForbiddenView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
    { path: '/register', name: 'register', component: RegisterView, meta: { guestOnly: true } },
    {
      path: '/penyewa', component: MainLayout, meta: { requiresAuth: true, roles: ['penyewa'] },
      children: [
        { path: '', name: 'tenant-dashboard', component: () => import('@/views/tenant/TenantDashboardView.vue') },
        { path: 'barang', name: 'tenant-items', component: () => import('@/views/tenant/ItemListView.vue') },
        { path: 'pinjam/:id', name: 'borrow-item', component: () => import('@/views/tenant/BorrowView.vue') },
        { path: 'transaksi', name: 'tenant-rentals', component: () => import('@/views/tenant/MyRentalsView.vue') },
      ],
    },
    {
      path: '/pemilik', component: MainLayout, meta: { requiresAuth: true, roles: ['pemilik'] },
      children: [
        { path: '', name: 'owner-dashboard', component: () => import('@/views/owner/OwnerDashboardView.vue') },
        { path: 'barang', name: 'owner-items', component: () => import('@/views/owner/OwnerItemsView.vue') },
        { path: 'barang/tambah', name: 'owner-item-create', component: () => import('@/views/owner/OwnerItemFormView.vue') },
        { path: 'barang/:id/edit', name: 'owner-item-edit', component: () => import('@/views/owner/OwnerItemFormView.vue') },
        { path: 'transaksi', name: 'owner-rentals', component: () => import('@/views/owner/OwnerRentalsView.vue') },
      ],
    },
    { path: '/forbidden', name: 'forbidden', component: ForbiddenView },
    { path: '/:pathMatch(.*)*', component: NotFoundView },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  const roles = to.matched.flatMap((record) => record.meta.roles || [])

  if (requiresAuth && !auth.isAuthenticated) return { name: 'login', query: { redirect: to.fullPath } }
  if (roles.length && !roles.includes(auth.role)) return { name: 'forbidden' }
  if (to.meta.guestOnly && auth.isAuthenticated) return auth.role === 'pemilik' ? { name: 'owner-dashboard' } : { name: 'tenant-dashboard' }
  return true
})

export default router
