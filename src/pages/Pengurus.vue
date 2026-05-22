<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../services/supabase'
import { 
  Plus, 
  Search, 
  Trash2, 
  X,
  UserCheck,
  Calendar
} from 'lucide-vue-next'
import { format } from 'date-fns'

const pengurus = ref([])
const jemaat = ref([])
const loading = ref(true)
const isModalOpen = ref(false)

const form = ref({
  jemaat_id: '',
  jabatan: '',
  periode_mulai: format(new Date(), 'yyyy-MM-dd'),
  periode_selesai: ''
})

const fetchPengurus = async () => {
  loading.value = true
  const { data, error } = await supabase
    .from('pengurus')
    .select('*, jemaat(*)')
    .order('jabatan', { ascending: true })
  
  if (!error) pengurus.value = data
  loading.value = false
}

const fetchJemaat = async () => {
  const { data } = await supabase.from('jemaat').select('id, nama').eq('status', 'aktif')
  jemaat.value = data || []
}

const handleSubmit = async () => {
  loading.value = true
  const { error } = await supabase.from('pengurus').insert([form.value])
  if (!error) {
    await fetchPengurus()
    isModalOpen.value = false
    form.value = { jemaat_id: '', jabatan: '', periode_mulai: format(new Date(), 'yyyy-MM-dd'), periode_selesai: '' }
  } else {
    alert(error.message)
  }
  loading.value = false
}

const deletePengurus = async (id) => {
  if (confirm('Hapus jabatan ini?')) {
    const { error } = await supabase.from('pengurus').delete().eq('id', id)
    if (!error) fetchPengurus()
  }
}

onMounted(() => {
  fetchPengurus()
  fetchJemaat()
})
</script>

<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-white tracking-tight">Struktur Pengurus</h1>
        <p class="text-surface-400 mt-1">Kelola daftar jabatan dan masa periode pengurus gereja.</p>
      </div>
      <button @click="isModalOpen = true" class="btn-primary flex items-center gap-2">
        <Plus class="w-5 h-5" />
        <span>Tambah Pengurus</span>
      </button>
    </div>

    <!-- Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-if="loading" v-for="i in 3" :key="i" class="h-48 bg-surface-800 animate-pulse rounded-2xl"></div>
      <div v-else-if="pengurus.length === 0" class="col-span-full py-20 text-center text-surface-500 card">
        Belum ada data pengurus.
      </div>
      <div 
        v-for="item in pengurus" 
        :key="item.id"
        class="card hover:border-primary-500/30 transition-all group relative overflow-hidden"
      >
        <!-- Decoration -->
        <div class="absolute top-0 right-0 w-24 h-24 bg-primary-600/5 rounded-full -mr-8 -mt-8"></div>

        <div class="flex items-center gap-4 mb-6 relative">
          <div class="w-14 h-14 bg-primary-600/10 rounded-2xl flex items-center justify-center border border-primary-500/20">
            <UserCheck class="w-7 h-7 text-primary-400" />
          </div>
          <div>
            <h3 class="text-lg font-bold text-white line-clamp-1">{{ item.jemaat?.nama }}</h3>
            <span class="badge badge-primary">{{ item.jabatan }}</span>
          </div>
        </div>

        <div class="space-y-3">
          <div class="flex items-center gap-2 text-sm text-surface-400">
            <Calendar class="w-4 h-4 text-surface-600" />
            <span>Periode: </span>
            <span class="text-surface-200 font-medium">
              {{ format(new Date(item.periode_mulai), 'yyyy') }} - {{ item.periode_selesai ? format(new Date(item.periode_selesai), 'yyyy') : 'Sekarang' }}
            </span>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-surface-800 flex justify-end">
          <button @click="deletePengurus(item.id)" class="p-2 text-surface-600 hover:text-rose-400 transition-colors">
            <Trash2 class="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="isModalOpen" class="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div @click="isModalOpen = false" class="absolute inset-0 bg-surface-950/80 backdrop-blur-sm"></div>
      
      <div class="glass-panel w-full max-w-md relative z-10 p-8 animate-slide-up">
        <div class="flex items-center justify-between mb-8">
          <h3 class="text-2xl font-bold text-white">Tambah Pengurus</h3>
          <button @click="isModalOpen = false" class="p-2 text-surface-400 hover:text-white">
            <X class="w-6 h-6" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Pilih Jemaat</label>
            <select v-model="form.jemaat_id" required class="input-field">
              <option value="" disabled>Cari Jemaat...</option>
              <option v-for="j in jemaat" :key="j.id" :value="j.id">{{ j.nama }}</option>
            </select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Jabatan</label>
            <input v-model="form.jabatan" type="text" required class="input-field" placeholder="Contoh: Penatua, Diaken, WL" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Mulai</label>
              <input v-model="form.periode_mulai" type="date" required class="input-field" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Selesai</label>
              <input v-model="form.periode_selesai" type="date" class="input-field" />
            </div>
          </div>

          <div class="pt-4 flex gap-4">
            <button type="button" @click="isModalOpen = false" class="btn-secondary flex-1">Batal</button>
            <button type="submit" :disabled="loading" class="btn-primary flex-1">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
