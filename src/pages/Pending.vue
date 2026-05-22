<script setup>
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import { Clock, LogOut } from 'lucide-vue-next'

const authStore = useAuthStore()
const router = useRouter()

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-surface-950 p-4">
    <div class="max-w-md w-full glass-panel p-8 text-center space-y-6 animate-scale-in">
      <div class="w-20 h-20 bg-amber-500/20 border border-amber-500/50 rounded-full flex items-center justify-center mx-auto mb-6">
        <Clock class="w-10 h-10 text-amber-400" />
      </div>
      
      <h1 class="text-2xl font-bold text-white">Menunggu Persetujuan</h1>
      
      <p class="text-surface-400 leading-relaxed">
        Akun Anda telah berhasil dibuat, namun saat ini sedang menunggu persetujuan dari Super Admin untuk mendapatkan akses penuh sebagai Jemaat.
      </p>
      
      <div class="p-4 bg-surface-900 rounded-xl border border-surface-800 mt-6">
        <p class="text-sm text-surface-500">
          Silakan hubungi admin gereja atau tunggu beberapa saat hingga akun Anda diverifikasi.
        </p>
      </div>

      <button @click="handleLogout" class="w-full btn-secondary flex items-center justify-center gap-2 mt-8">
        <LogOut class="w-5 h-5" />
        <span>Keluar / Sign Out</span>
      </button>
    </div>
  </div>
</template>
