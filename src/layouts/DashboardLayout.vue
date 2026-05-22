<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { 
  LayoutDashboard, 
  Users, 
  UserCog, 
  Calendar, 
  Megaphone, 
  Wallet, 
  BarChart3, 
  LogOut, 
  Menu, 
  X,
  User,
  ShieldCheck,
  Sun,
  Moon
} from 'lucide-vue-next'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

// Redirect if auth state changes to null globally
watch(() => authStore.isAuthenticated, (val) => {
  if (!val) router.push('/login')
}, { immediate: true })

const isSidebarOpen = ref(window.innerWidth >= 1024)

// Theme Management
const isDarkTheme = ref(true)

onMounted(() => {
  // Check local storage or system preference
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme === 'light') {
    isDarkTheme.value = false
    document.documentElement.classList.add('light')
  } else {
    isDarkTheme.value = true
    document.documentElement.classList.remove('light')
  }
})

const toggleTheme = () => {
  isDarkTheme.value = !isDarkTheme.value
  if (isDarkTheme.value) {
    document.documentElement.classList.remove('light')
    localStorage.setItem('theme', 'dark')
  } else {
    document.documentElement.classList.add('light')
    localStorage.setItem('theme', 'light')
  }
}

router.afterEach(() => {
  if (window.innerWidth < 1024) {
    isSidebarOpen.value = false
  }
})

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, roles: ['super_admin', 'admin', 'bendahara', 'pelayan', 'jemaat'] },
  { name: 'Jemaat', href: '/jemaat', icon: Users, roles: ['super_admin', 'admin'] },
  { name: 'Pengurus', href: '/pengurus', icon: UserCog, roles: ['super_admin', 'admin'] },
  { name: 'Jadwal', href: '/jadwal', icon: Calendar, roles: ['super_admin', 'admin', 'pelayan', 'jemaat'] },
  { name: 'Pengumuman', href: '/pengumuman', icon: Megaphone, roles: ['super_admin', 'admin', 'jemaat'] },
  { name: 'Keuangan', href: '/keuangan', icon: Wallet, roles: ['super_admin', 'bendahara'] },
  { name: 'Laporan', href: '/laporan', icon: BarChart3, roles: ['super_admin', 'admin', 'bendahara'] },
  { name: 'Users', href: '/users', icon: ShieldCheck, roles: ['super_admin'] },
]

const filteredNav = computed(() => navigation.filter(item => item.roles.includes(authStore.role)))

const handleLogout = async () => {
  try {
    await authStore.logout()
    // Force redirect to login
    router.push('/login').catch(() => {
      window.location.href = '/login'
    })
  } catch (e) {
    window.location.href = '/login'
  }
}

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}
</script>

<template>
  <div class="min-h-screen flex bg-surface-950 text-surface-200">
    <!-- Mobile Sidebar Overlay -->
    <div 
      v-if="isSidebarOpen" 
      @click="toggleSidebar"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
    ></div>

    <!-- Sidebar -->
    <aside 
      :class="[
        'fixed inset-y-4 left-4 z-50 w-64 bg-surface-900/80 backdrop-blur-xl border border-surface-800/50 rounded-3xl transition-all duration-300 shadow-2xl lg:translate-x-0 print:hidden',
        isSidebarOpen ? 'translate-x-0' : '-translate-x-[calc(100%+2rem)]'
      ]"
    >
      <div class="flex flex-col h-full">
        <!-- Logo -->
        <div class="p-6 flex items-center gap-3">
          <div class="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-900/40">
            <Calendar class="text-white w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold tracking-tight text-white">SI GEREJA</h1>
            <p class="text-[10px] text-primary-400 font-bold uppercase tracking-widest">Management System</p>
          </div>
        </div>

        <!-- Nav Links -->
        <nav class="flex-1 px-4 space-y-1 py-4">
          <router-link 
            v-for="item in filteredNav" 
            :key="item.name" 
            :to="item.href"
            class="sidebar-link"
            :class="{ 'active': route.path === item.href }"
          >
            <component :is="item.icon" class="w-5 h-5" />
            <span class="font-medium">{{ item.name }}</span>
          </router-link>
        </nav>

        <!-- User Profile (Bottom) -->
        <div class="p-4 border-t border-surface-800">
          <div class="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50">
            <div class="w-10 h-10 rounded-full bg-primary-600/20 border border-primary-500/30 flex items-center justify-center">
              <User class="text-primary-400 w-6 h-6" />
            </div>
            <div class="flex-1 min-w-0">
              <p v-if="authStore.debugError" class="text-[9px] text-rose-400 mb-1 leading-tight break-words">{{ authStore.debugError }}</p>
              <p class="text-sm font-semibold text-white truncate">{{ authStore.profile?.nama || 'Tanpa Nama' }}</p>
              <p class="text-[10px] text-surface-400 truncate">{{ authStore.user?.email }}</p>
              <p class="text-xs text-primary-400 truncate uppercase font-bold tracking-tighter">{{ authStore.role }}</p>
            </div>
          </div>
          <button 
            @click="handleLogout"
            class="w-full mt-4 flex items-center gap-3 px-4 py-2.5 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-colors font-medium"
          >
            <LogOut class="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0 lg:ml-72 print:ml-0">
      <!-- Navbar -->
      <header class="fixed top-4 left-4 right-4 lg:left-72 h-16 bg-surface-900/60 backdrop-blur-xl border border-surface-800/50 flex items-center justify-between px-6 z-40 rounded-2xl shadow-xl print:hidden">
        <div class="flex items-center gap-4">
          <button @click="toggleSidebar" class="lg:hidden p-2 text-surface-400 hover:text-white">
            <Menu v-if="!isSidebarOpen" class="w-6 h-6" />
            <X v-else class="w-6 h-6" />
          </button>
          <h2 class="text-lg font-semibold text-white hidden sm:block">
            {{ navigation.find(n => n.href === route.path)?.name || 'Dashboard' }}
          </h2>
        </div>

        <div class="flex items-center gap-4">
          <button @click="toggleTheme" class="p-2 text-surface-400 hover:text-white transition-colors relative" title="Toggle Theme">
            <Sun v-if="!isDarkTheme" class="w-5 h-5 text-amber-500" />
            <Moon v-else class="w-5 h-5" />
          </button>
          <div class="h-8 w-[1px] bg-surface-800 mx-2"></div>
          <div class="flex items-center gap-3">
             <div class="text-right hidden sm:block">
               <p class="text-xs text-surface-400 font-medium">Welcome back,</p>
               <p class="text-sm font-bold text-white">{{ authStore.profile?.nama?.split(' ')[0] }}</p>
             </div>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 overflow-y-auto p-6 lg:p-8 pt-24 lg:pt-24 print:p-0 print:overflow-visible">
        <router-view v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <keep-alive>
              <component :is="Component" />
            </keep-alive>
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.page-enter-active,
.page-leave-active {
  transition: all 0.3s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
