<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../services/supabase'
import { 
  Plus, 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Users, 
  Edit3,
  Trash2,
  X
} from 'lucide-vue-next'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { Calendar } from 'v-calendar'
import 'v-calendar/dist/style.css'
import { useAuthStore } from '../stores/auth'

const schedules = ref([])
const loading = ref(true)
const isModalOpen = ref(false)
const attributes = ref([])
const authStore = useAuthStore()

const form = ref({
  tanggal: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
  jenis_ibadah: '',
  tema: ''
})

const fetchSchedules = async () => {
  loading.value = true
  const { data, error } = await supabase
    .from('jadwal_ibadah')
    .select('*, jadwal_pelayanan(*, pengurus(*, jemaat(*)))')
    .order('tanggal', { ascending: true })
  
  if (!error) {
    schedules.value = data
    attributes.value = data.map(s => ({
      key: s.id,
      dot: 'blue',
      dates: new Date(s.tanggal),
      popover: {
        label: s.jenis_ibadah,
        visibility: 'hover'
      }
    }))
  }
  loading.value = false
}

const handleSubmit = async () => {
  loading.value = true
  const { error } = await supabase.from('jadwal_ibadah').insert([form.value])
  if (!error) {
    await fetchSchedules()
    isModalOpen.value = false
  } else {
    alert(error.message)
  }
  loading.value = false
}

const deleteSchedule = async (id) => {
  if (confirm('Hapus jadwal ini?')) {
    const { error } = await supabase.from('jadwal_ibadah').delete().eq('id', id)
    if (!error) fetchSchedules()
  }
}

onMounted(fetchSchedules)
</script>

<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-white tracking-tight">Jadwal Ibadah</h1>
        <p class="text-surface-400 mt-1">Kelola jadwal ibadah dan pelayanan petugas.</p>
      </div>
      <button v-if="authStore.isAdmin" @click="isModalOpen = true" class="btn-primary flex items-center gap-2">
        <Plus class="w-5 h-5" />
        <span>Jadwal Baru</span>
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <!-- Calendar View -->
      <div class="lg:col-span-4">
        <div class="card p-4 h-fit">
          <Calendar 
            is-dark 
            expanded 
            :attributes="attributes"
            class="!bg-transparent !border-none custom-calendar"
          />
        </div>
      </div>

      <!-- Schedule List -->
      <div class="lg:col-span-8 space-y-6">
        <div v-if="loading" class="space-y-4">
          <div v-for="i in 3" :key="i" class="h-32 bg-surface-800 animate-pulse rounded-2xl"></div>
        </div>
        <div v-else-if="schedules.length === 0" class="card py-20 text-center text-surface-500">
          Belum ada jadwal yang direncanakan.
        </div>
        <div 
          v-for="schedule in schedules" 
          :key="schedule.id"
          class="card hover:border-primary-500/30 transition-all group"
        >
          <div class="flex flex-col md:flex-row md:items-center gap-6">
            <div class="flex flex-col items-center justify-center w-20 h-20 bg-surface-800 rounded-2xl border border-surface-700 shadow-xl">
               <span class="text-xs font-bold uppercase text-primary-400">{{ format(new Date(schedule.tanggal), 'MMM') }}</span>
               <span class="text-3xl font-bold text-white leading-tight">{{ format(new Date(schedule.tanggal), 'dd') }}</span>
            </div>
            
            <div class="flex-1 space-y-2">
              <div class="flex items-center gap-2">
                <span class="badge badge-primary">{{ schedule.jenis_ibadah }}</span>
                <span class="text-sm text-surface-500 flex items-center gap-1">
                  <Clock class="w-4 h-4" /> {{ format(new Date(schedule.tanggal), 'HH:mm') }} WIB
                </span>
              </div>
              <h3 class="text-xl font-bold text-white">{{ schedule.tema || 'Tema belum ditentukan' }}</h3>
              
              <!-- Pelayan Tags -->
              <div class="flex flex-wrap gap-2 pt-2">
                <div 
                  v-for="p in schedule.jadwal_pelayanan" 
                  :key="p.id"
                  class="flex items-center gap-1.5 px-2.5 py-1 bg-surface-900 border border-surface-800 rounded-full text-[10px] font-bold text-surface-300"
                >
                  <span class="text-primary-400">{{ p.role }}:</span>
                  <span>{{ p.pengurus?.jemaat?.nama }}</span>
                </div>
                <button v-if="authStore.isAdmin" class="p-1 text-surface-500 hover:text-primary-400 transition-colors">
                   <Plus class="w-4 h-4" />
                </button>
              </div>
            </div>

            <div v-if="authStore.isAdmin" class="flex items-center gap-2">
              <button class="p-2 text-surface-400 hover:text-white bg-surface-800/50 rounded-lg">
                <Edit3 class="w-5 h-5" />
              </button>
              <button @click="deleteSchedule(schedule.id)" class="p-2 text-rose-400 hover:text-rose-300 bg-rose-500/10 rounded-lg">
                <Trash2 class="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="isModalOpen" class="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div @click="isModalOpen = false" class="absolute inset-0 bg-surface-950/80 backdrop-blur-sm"></div>
      
      <div class="glass-panel w-full max-w-md relative z-10 p-8 animate-slide-up">
        <div class="flex items-center justify-between mb-8">
          <h3 class="text-2xl font-bold text-white">Buat Jadwal Baru</h3>
          <button @click="isModalOpen = false" class="p-2 text-surface-400 hover:text-white">
            <X class="w-6 h-6" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Waktu Ibadah</label>
            <input v-model="form.tanggal" type="datetime-local" required class="input-field" />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Jenis Ibadah</label>
            <select v-model="form.jenis_ibadah" required class="input-field">
              <option value="" disabled>Pilih Jenis</option>
              <option value="Minggu Pagi">Minggu Pagi</option>
              <option value="Minggu Sore">Minggu Sore</option>
              <option value="Youth">Youth</option>
              <option value="Doa Malam">Doa Malam</option>
              <option value="Ibadah Rayon">Ibadah Rayon</option>
            </select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Tema Khotbah</label>
            <input v-model="form.tema" type="text" class="input-field" placeholder="Masukkan tema..." />
          </div>

          <div class="pt-4 flex gap-4">
            <button type="button" @click="isModalOpen = false" class="btn-secondary flex-1">Batal</button>
            <button type="submit" :disabled="loading" class="btn-primary flex-1">
              {{ loading ? 'Menyimpan...' : 'Simpan Jadwal' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style>
.custom-calendar.vc-container {
  --vc-bg: transparent;
  --vc-border-color: transparent;
  --vc-header-title-color: #fff;
  --vc-weekday-color: #71717a;
  --vc-accent-600: #8b5cf6;
}
.vc-pane-container {
  @apply font-sans;
}
.vc-header {
  @apply mb-4;
}
.vc-title {
  @apply text-lg font-bold !text-white !bg-transparent;
}
.vc-arrow {
  @apply bg-surface-800 hover:bg-surface-700 rounded-lg text-white;
}
</style>
