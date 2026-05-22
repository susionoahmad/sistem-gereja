<script setup>
import { ShieldAlert, ArrowLeft } from 'lucide-vue-next'
</script>

<template>
  <div class="h-full flex items-center justify-center p-6">
    <div class="glass-panel max-w-md w-full p-12 text-center space-y-6">
      <div class="w-20 h-20 bg-rose-500/10 rounded-3xl flex items-center justify-center mx-auto border border-rose-500/20">
        <ShieldAlert class="w-10 h-10 text-rose-500" />
      </div>
      
      <div class="space-y-2">
        <h1 class="text-3xl font-bold text-white">Akses Ditolak</h1>
        <p class="text-surface-400">Anda tidak memiliki izin yang cukup untuk mengakses halaman ini.</p>
      </div>

      <router-link 
        to="/" 
        class="btn-primary flex items-center justify-center gap-2 w-full"
      >
        <ArrowLeft class="w-5 h-5" />
        <span>Kembali ke Dashboard</span>
      </router-link>
    </div>
  </div>
</template>
