<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../services/supabase'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  MoreVertical,
  X,
  UserPlus,
  Eye
} from 'lucide-vue-next'
import { format } from 'date-fns'

const jemaat = ref([])
const loading = ref(true)
const searchQuery = ref('')
const isModalOpen = ref(false)
const editingItem = ref(null)

const isDetailOpen = ref(false)
const selectedJemaat = ref(null)

const openDetail = (item) => {
  selectedJemaat.value = item
  isDetailOpen.value = true
}

const form = ref({
  nama: '',
  alamat: '',
  no_hp: '',
  tanggal_lahir: '',
  kategori: 'dewasa',
  status: 'aktif',
  tanggal_baptis: '',
  tanggal_sidi: ''
})

const fetchJemaat = async () => {
  loading.value = true
  const { data, error } = await supabase
    .from('jemaat')
    .select('*')
    .order('nama', { ascending: true })
  
  if (!error) jemaat.value = data
  loading.value = false
}

const filteredJemaat = computed(() => {
  return jemaat.value.filter(j => 
    j.nama.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    j.alamat?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    j.no_hp?.includes(searchQuery.value)
  )
})

const openModal = (item = null) => {
  if (item) {
    editingItem.value = item
    form.value = { ...item }
  } else {
    editingItem.value = null
    form.value = {
      nama: '',
      alamat: '',
      no_hp: '',
      tanggal_lahir: '',
      kategori: 'dewasa',
      status: 'aktif',
      tanggal_baptis: '',
      tanggal_sidi: ''
    }
  }
  isModalOpen.value = true
}

const handleSubmit = async () => {
  loading.value = true
  const { error } = editingItem.value 
    ? await supabase.from('jemaat').update(form.value).eq('id', editingItem.value.id)
    : await supabase.from('jemaat').insert([form.value])

  if (!error) {
    await fetchJemaat()
    isModalOpen.value = false
  } else {
    alert(error.message)
  }
  loading.value = false
}

const deleteJemaat = async (id) => {
  if (confirm('Apakah Anda yakin ingin menghapus data ini?')) {
    const { error } = await supabase.from('jemaat').delete().eq('id', id)
    if (!error) fetchJemaat()
  }
}

onMounted(fetchJemaat)
</script>

<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-white tracking-tight">Data Jemaat</h1>
        <p class="text-surface-400 mt-1">Kelola data seluruh anggota jemaat gereja.</p>
      </div>
      <button @click="openModal()" class="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center">
        <UserPlus class="w-5 h-5" />
        <span>Tambah Jemaat</span>
      </button>
    </div>

    <!-- Toolbar -->
    <div class="flex flex-col md:flex-row gap-4">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-500" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Cari nama, alamat, atau no HP..." 
          class="input-field pl-10"
        />
      </div>
      <button class="btn-secondary flex items-center gap-2 justify-center">
        <Filter class="w-5 h-5" />
        <span>Filter</span>
      </button>
    </div>

    <!-- Table -->
    <div class="card p-0 overflow-hidden border-surface-800">
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="bg-surface-900/50 border-b border-surface-800">
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Nama</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Kategori</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">No. HP</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Status</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-800/50">
            <tr v-if="loading && jemaat.length === 0" v-for="i in 5" :key="i">
              <td colspan="5" class="px-6 py-4">
                <div class="h-6 bg-surface-800 animate-pulse rounded"></div>
              </td>
            </tr>
            <tr v-else-if="filteredJemaat.length === 0">
              <td colspan="5" class="px-6 py-12 text-center text-surface-500">
                Data tidak ditemukan.
              </td>
            </tr>
            <tr 
              v-for="item in filteredJemaat" 
              :key="item.id"
              class="hover:bg-surface-800/30 transition-colors group"
            >
              <td class="px-6 py-4">
                <div class="font-bold text-white">{{ item.nama }}</div>
                <div class="text-xs text-surface-500 line-clamp-1">{{ item.alamat || 'Tidak ada alamat' }}</div>
              </td>
              <td class="px-6 py-4 text-sm">
                <span class="badge badge-primary">{{ item.kategori }}</span>
              </td>
              <td class="px-6 py-4 text-sm text-surface-400">
                {{ item.no_hp || '-' }}
              </td>
              <td class="px-6 py-4">
                <span :class="['badge', item.status === 'aktif' ? 'badge-success' : 'badge-error']">
                  {{ item.status }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <button @click="openDetail(item)" class="p-2 text-surface-400 hover:text-primary-400 transition-colors">
                    <Eye class="w-4 h-4" />
                  </button>
                  <button @click="openModal(item)" class="p-2 text-surface-400 hover:text-primary-400 transition-colors">
                    <Edit2 class="w-4 h-4" />
                  </button>
                  <button @click="deleteJemaat(item.id)" class="p-2 text-surface-400 hover:text-rose-400 transition-colors">
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="isModalOpen" class="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
      <div @click="isModalOpen = false" class="absolute inset-0 bg-surface-950/80 backdrop-blur-sm"></div>
      
      <div class="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto relative z-10 p-6 sm:p-8 animate-slide-up shadow-2xl border-surface-700/50">
        <div class="flex items-center justify-between mb-8">
          <h3 class="text-2xl font-bold text-white">{{ editingItem ? 'Edit Jemaat' : 'Tambah Jemaat Baru' }}</h3>
          <button @click="isModalOpen = false" class="p-2 text-surface-400 hover:text-white transition-colors">
            <X class="w-6 h-6" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-2 md:col-span-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Nama Lengkap</label>
            <input v-model="form.nama" type="text" required class="input-field" placeholder="Masukkan nama lengkap" />
          </div>

          <div class="space-y-2 md:col-span-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Alamat</label>
            <textarea v-model="form.alamat" rows="2" class="input-field" placeholder="Masukkan alamat lengkap"></textarea>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">No. HP</label>
            <input v-model="form.no_hp" type="text" class="input-field" placeholder="08xxxx" />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Tanggal Lahir</label>
            <input v-model="form.tanggal_lahir" type="date" class="input-field" />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Kategori</label>
            <select v-model="form.kategori" class="input-field">
              <option value="remaja">Remaja</option>
              <option value="dewasa">Dewasa</option>
              <option value="lansia">Lansia</option>
            </select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Status</label>
            <select v-model="form.status" class="input-field">
              <option value="aktif">Aktif</option>
              <option value="tidak">Tidak Aktif</option>
            </select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Tanggal Baptis</label>
            <input v-model="form.tanggal_baptis" type="date" class="input-field" />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Tanggal Sidi</label>
            <input v-model="form.tanggal_sidi" type="date" class="input-field" />
          </div>

          <div class="md:col-span-2 pt-4 flex gap-4">
            <button type="button" @click="isModalOpen = false" class="btn-secondary flex-1">Batal</button>
            <button type="submit" :disabled="loading" class="btn-primary flex-1">
              {{ loading ? 'Menyimpan...' : 'Simpan Data' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Detail Modal -->
    <div v-if="isDetailOpen" class="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
      <div @click="isDetailOpen = false" class="absolute inset-0 bg-surface-950/80 backdrop-blur-sm"></div>
      
      <div class="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto relative z-10 p-6 sm:p-8 animate-slide-up shadow-2xl border-surface-700/50">
        <div class="flex items-center justify-between mb-8">
          <h3 class="text-2xl font-bold text-white">Detail Jemaat</h3>
          <button @click="isDetailOpen = false" class="p-2 text-surface-400 hover:text-white transition-colors">
            <X class="w-6 h-6" />
          </button>
        </div>

        <div v-if="selectedJemaat" class="space-y-6">
          <div class="flex items-center gap-4 mb-6">
            <div class="w-16 h-16 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center text-2xl font-bold border border-primary-500/30">
              {{ selectedJemaat.nama.charAt(0).toUpperCase() }}
            </div>
            <div>
              <h4 class="text-xl font-bold text-white">{{ selectedJemaat.nama }}</h4>
              <p class="text-surface-400 capitalize">{{ selectedJemaat.kategori }} &bull; <span :class="selectedJemaat.status === 'aktif' ? 'text-emerald-400' : 'text-rose-400'">{{ selectedJemaat.status === 'aktif' ? 'Aktif' : 'Tidak Aktif' }}</span></p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-1">
              <span class="text-xs font-bold text-surface-500 uppercase tracking-widest">Alamat Lengkap</span>
              <p class="text-white">{{ selectedJemaat.alamat || '-' }}</p>
            </div>
            
            <div class="space-y-1">
              <span class="text-xs font-bold text-surface-500 uppercase tracking-widest">Nomor HP</span>
              <p class="text-white">{{ selectedJemaat.no_hp || '-' }}</p>
            </div>

            <div class="space-y-1">
              <span class="text-xs font-bold text-surface-500 uppercase tracking-widest">Tanggal Lahir</span>
              <p class="text-white">{{ selectedJemaat.tanggal_lahir ? format(new Date(selectedJemaat.tanggal_lahir), 'dd MMMM yyyy') : '-' }}</p>
            </div>

            <div class="space-y-1">
              <span class="text-xs font-bold text-surface-500 uppercase tracking-widest">Kategori Jemaat</span>
              <p class="text-white capitalize">{{ selectedJemaat.kategori }}</p>
            </div>

            <div class="space-y-1">
              <span class="text-xs font-bold text-surface-500 uppercase tracking-widest">Tanggal Baptis</span>
              <p class="text-white">{{ selectedJemaat.tanggal_baptis ? format(new Date(selectedJemaat.tanggal_baptis), 'dd MMMM yyyy') : '-' }}</p>
            </div>

            <div class="space-y-1">
              <span class="text-xs font-bold text-surface-500 uppercase tracking-widest">Tanggal Sidi</span>
              <p class="text-white">{{ selectedJemaat.tanggal_sidi ? format(new Date(selectedJemaat.tanggal_sidi), 'dd MMMM yyyy') : '-' }}</p>
            </div>
          </div>

          <div class="pt-6 border-t border-surface-800 flex justify-end">
             <button @click="isDetailOpen = false" class="btn-secondary">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
