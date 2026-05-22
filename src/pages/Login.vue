<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { LogIn } from 'lucide-vue-next'

const authStore = useAuthStore()
const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  try {
    await authStore.loginWithGoogle()
  } catch (err) {
    error.value = err.message || 'Failed to login with Google'
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-surface-950 relative overflow-hidden">
    <!-- Decorative Orbs -->
    <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/20 rounded-full blur-[120px] animate-pulse"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>

    <div class="w-full max-w-md px-6 relative z-10">
      <div class="glass-panel p-8 text-center space-y-8 border-surface-800/80 shadow-2xl">
        <!-- Logo/Icon -->
        <div class="flex flex-col items-center gap-4">
          <div class="w-20 h-20 bg-primary-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-900/50">
            <LogIn class="text-white w-10 h-10" />
          </div>
          <div>
            <h1 class="text-3xl font-bold text-white tracking-tight">Sistem Informasi</h1>
            <p class="text-primary-400 font-bold tracking-[0.2em] uppercase text-sm">Gereja Modern</p>
          </div>
        </div>

        <div class="space-y-4">
          <p class="text-surface-400 text-sm">Silakan masuk menggunakan akun Google Anda untuk mengakses sistem.</p>
          
          <div v-if="error" class="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm">
            {{ error }}
          </div>

          <button 
            @click="handleLogin"
            :disabled="loading"
            class="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white hover:bg-surface-50 text-surface-950 rounded-2xl font-bold transition-all duration-300 active:scale-[0.98] shadow-xl disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <svg v-if="!loading" class="w-6 h-6 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12.48 10.92v3.28h7.84c-.24 1.84-.9 3.22-1.78 4.34-1.12 1.12-2.8 2.38-5.68 2.38-4.74 0-8.52-3.84-8.52-8.52s3.78-8.52 8.52-8.52c2.56 0 4.46 1 5.86 2.3l2.3-2.3C19.16 1.84 16.48.5 12.48.5 6.04.5.8 5.74.8 12.18S6.04 23.86 12.48 23.86c3.48 0 6.12-1.14 8.16-3.28 2.1-2.1 2.76-5.06 2.76-7.44 0-.7-.06-1.36-.18-1.92H12.48z"/>
            </svg>
            <div v-else class="w-6 h-6 border-2 border-surface-400 border-t-surface-950 rounded-full animate-spin"></div>
            <span>{{ loading ? 'Connecting...' : 'Sign in with Google' }}</span>
          </button>
        </div>

        <div class="pt-4 border-t border-surface-800/50">
          <p class="text-[10px] text-surface-500 uppercase tracking-widest font-bold italic">Secure • Cloud Based • Realtime</p>
        </div>
      </div>
    </div>
  </div>
</template>
