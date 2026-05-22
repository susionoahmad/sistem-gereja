import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/Login.vue'),
    meta: { guestOnly: true }
  },
  {
    path: '/',
    component: () => import('../layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('../pages/Dashboard.vue')
      },
      {
        path: 'jemaat',
        name: 'Jemaat',
        component: () => import('../pages/Jemaat.vue'),
        meta: { roles: ['super_admin', 'admin'] }
      },
      {
        path: 'pengurus',
        name: 'Pengurus',
        component: () => import('../pages/Pengurus.vue'),
        meta: { roles: ['super_admin', 'admin'] }
      },
      {
        path: 'jadwal',
        name: 'Jadwal',
        component: () => import('../pages/Jadwal.vue'),
        meta: { roles: ['super_admin', 'admin', 'pelayan', 'jemaat'] }
      },
      {
        path: 'pengumuman',
        name: 'Pengumuman',
        component: () => import('../pages/Pengumuman.vue'),
        meta: { roles: ['super_admin', 'admin', 'jemaat'] }
      },
      {
        path: 'keuangan',
        name: 'Keuangan',
        component: () => import('../pages/Keuangan.vue'),
        meta: { roles: ['super_admin', 'bendahara'] }
      },
      {
        path: 'laporan',
        name: 'Laporan',
        component: () => import('../pages/Laporan.vue'),
        meta: { roles: ['super_admin', 'admin', 'bendahara'] }
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('../pages/Users.vue'),
        meta: { roles: ['super_admin'] }
      }
    ]
  },
  {
    path: '/unauthorized',
    name: 'Unauthorized',
    component: () => import('../pages/Unauthorized.vue')
  },
  {
    path: '/pending',
    name: 'PendingApproval',
    component: () => import('../pages/Pending.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Wait for auth initialization if needed
  if (authStore.loading) {
    await authStore.initialize()
  }

  const { isAuthenticated, role } = authStore

  if (to.meta.requiresAuth && !isAuthenticated) {
    next({ name: 'Login' })
  } else if (to.meta.guestOnly && isAuthenticated) {
    next({ name: 'Dashboard' })
  } else if (isAuthenticated && role === 'blocked' && to.name !== 'Unauthorized') {
    next({ name: 'Unauthorized' })
  } else if (isAuthenticated && role === 'guest' && to.name !== 'PendingApproval' && to.name !== 'Unauthorized' && to.name !== 'Login') {
    next({ name: 'PendingApproval' })
  } else if (to.meta.roles && !to.meta.roles.includes(role)) {
    next({ name: 'Unauthorized' })
  } else {
    next()
  }
})

// Auto-recover from chunk loading errors (common when leaving tab open for a long time)
router.onError((error, to) => {
  if (
    error.message.includes('Failed to fetch dynamically imported module') || 
    error.message.includes('Importing a module script failed')
  ) {
    console.warn('Chunk load error, forcing a hard reload...')
    window.location.href = to.fullPath
  }
})

export default router
