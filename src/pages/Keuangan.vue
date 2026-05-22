<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../services/supabase'
import { useAuthStore } from '../stores/auth'
import { 
  Plus, 
  Search, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Filter,
  X,
  Wallet,
  Calendar as CalendarIcon,
  Download
} from 'lucide-vue-next'
import { format } from 'date-fns'

const authStore = useAuthStore()
const transactions = ref([])
const loading = ref(true)
const searchQuery = ref('')
const isModalOpen = ref(false)

const form = ref({
  tipe: 'masuk',
  kategori: '',
  jumlah: 0,
  deskripsi: '',
  tanggal: format(new Date(), 'yyyy-MM-dd'),
  created_by: authStore.user?.id
})

const categories = {
  masuk: ['Persembahan Mingguan', 'Persembahan Syukur', 'Persembahan Persepuluhan', 'Donasi', 'Lain-lain'],
  keluar: ['Operasional', 'Gaji/Honor', 'Pemeliharaan Gedung', 'Diakonia', 'Kegiatan', 'Lain-lain']
}

const fetchTransactions = async () => {
  loading.value = true
  const { data, error } = await supabase
    .from('transaksi_keuangan')
    .select('*, profiles(nama)')
    .order('tanggal', { ascending: false })
  
  if (!error) transactions.value = data
  loading.value = false
}

const totals = computed(() => {
  const masuk = transactions.value
    .filter(t => t.tipe === 'masuk')
    .reduce((sum, t) => sum + Number(t.jumlah), 0)
  const keluar = transactions.value
    .filter(t => t.tipe === 'keluar')
    .reduce((sum, t) => sum + Number(t.jumlah), 0)
  return { masuk, keluar, saldo: masuk - keluar }
})

const filteredTransactions = computed(() => {
  return transactions.value.filter(t => 
    t.deskripsi?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    t.kategori.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const submitError = ref('')

const handleSubmit = async () => {
  loading.value = true
  submitError.value = ''
  
  try {
    const payload = {
      tipe: form.value.tipe,
      kategori: form.value.kategori,
      jumlah: Number(form.value.jumlah),
      deskripsi: form.value.deskripsi,
      tanggal: form.value.tanggal,
      created_by: authStore.user.id
    }
    
    console.log('Submitting keuangan payload:', payload)
    
    const { error } = await supabase.from('transaksi_keuangan').insert([payload])

    if (!error) {
      await fetchTransactions()
      isModalOpen.value = false
      form.value = {
        tipe: 'masuk',
        kategori: '',
        jumlah: 0,
        deskripsi: '',
        tanggal: format(new Date(), 'yyyy-MM-dd')
      }
    } else {
      console.error('Supabase error:', error)
      submitError.value = error.message || 'Terjadi kesalahan saat menyimpan data.'
    }
  } catch (err) {
    console.error('Unexpected error:', err)
    submitError.value = err.message || 'Terjadi kesalahan tidak terduga.'
  } finally {
    loading.value = false
  }
}

const exportCSV = () => {
  const headers = ['Tanggal', 'Tipe', 'Kategori', 'Jumlah', 'Deskripsi']
  const rows = transactions.value.map(t => [
    t.tanggal,
    t.tipe,
    t.kategori,
    t.jumlah,
    t.deskripsi
  ])
  
  let csvContent = "data:text/csv;charset=utf-8," 
    + headers.join(",") + "\n"
    + rows.map(e => e.join(",")).join("\n")

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement("a")
  link.setAttribute("href", encodedUri)
  link.setAttribute("download", `laporan_keuangan_${format(new Date(), 'yyyy-MM-dd')}.csv`)
  document.body.appendChild(link)
  link.click()
}

onMounted(fetchTransactions)
</script>

<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-white tracking-tight">Keuangan Gereja</h1>
        <p class="text-surface-400 mt-1">Pantau pemasukan dan pengeluaran kas gereja.</p>
      </div>
      <div class="flex gap-3">
        <button @click="exportCSV" class="btn-secondary flex items-center gap-2">
          <Download class="w-5 h-5" />
          <span>Export CSV</span>
        </button>
        <button @click="isModalOpen = true" class="btn-primary flex items-center gap-2">
          <Plus class="w-5 h-5" />
          <span>Transaksi Baru</span>
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="card bg-gradient-to-br from-primary-600/20 to-transparent border-primary-500/20">
        <div class="flex items-center gap-4">
          <div class="p-3 bg-primary-500/20 rounded-xl">
            <Wallet class="w-6 h-6 text-primary-400" />
          </div>
          <div>
            <p class="text-sm font-medium text-surface-400">Total Saldo Kas</p>
            <p class="text-2xl font-bold text-white">Rp {{ totals.saldo.toLocaleString('id-ID') }}</p>
          </div>
        </div>
      </div>
      <div class="card border-emerald-500/20">
        <div class="flex items-center gap-4">
          <div class="p-3 bg-emerald-500/20 rounded-xl">
            <ArrowUpCircle class="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <p class="text-sm font-medium text-surface-400">Total Pemasukan</p>
            <p class="text-2xl font-bold text-emerald-400">Rp {{ totals.masuk.toLocaleString('id-ID') }}</p>
          </div>
        </div>
      </div>
      <div class="card border-rose-500/20">
        <div class="flex items-center gap-4">
          <div class="p-3 bg-rose-500/20 rounded-xl">
            <ArrowDownCircle class="w-6 h-6 text-rose-400" />
          </div>
          <div>
            <p class="text-sm font-medium text-surface-400">Total Pengeluaran</p>
            <p class="text-2xl font-bold text-rose-400">Rp {{ totals.keluar.toLocaleString('id-ID') }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="flex flex-col md:flex-row gap-4">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-500" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Cari transaksi..." 
          class="input-field pl-10"
        />
      </div>
      <button class="btn-secondary flex items-center gap-2 justify-center">
        <Filter class="w-5 h-5" />
        <span>Filter Tanggal</span>
      </button>
    </div>

    <!-- Table -->
    <div class="card p-0 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="bg-surface-900/50 border-b border-surface-800">
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Tanggal</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Kategori</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Deskripsi</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400 text-right">Jumlah</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-800/50">
            <tr v-if="loading && transactions.length === 0" v-for="i in 5" :key="i">
              <td colspan="4" class="px-6 py-4">
                <div class="h-6 bg-surface-800 animate-pulse rounded"></div>
              </td>
            </tr>
            <tr v-else-if="filteredTransactions.length === 0">
              <td colspan="4" class="px-6 py-12 text-center text-surface-500">
                Data transaksi tidak ditemukan.
              </td>
            </tr>
            <tr 
              v-for="item in filteredTransactions" 
              :key="item.id"
              class="hover:bg-surface-800/30 transition-colors"
            >
              <td class="px-6 py-4 text-sm text-surface-400">
                {{ format(new Date(item.tanggal), 'dd MMM yyyy') }}
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <component 
                    :is="item.tipe === 'masuk' ? ArrowUpCircle : ArrowDownCircle" 
                    :class="['w-4 h-4', item.tipe === 'masuk' ? 'text-emerald-400' : 'text-rose-400']"
                  />
                  <span class="font-bold text-white">{{ item.kategori }}</span>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-surface-400">
                {{ item.deskripsi || '-' }}
              </td>
              <td class="px-6 py-4 text-right">
                <span :class="['font-bold', item.tipe === 'masuk' ? 'text-emerald-400' : 'text-rose-400']">
                  {{ item.tipe === 'masuk' ? '+' : '-' }} Rp {{ Number(item.jumlah).toLocaleString('id-ID') }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="isModalOpen" class="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div @click="isModalOpen = false" class="absolute inset-0 bg-surface-950/80 backdrop-blur-sm"></div>
      
      <div class="glass-panel w-full max-w-lg relative z-10 p-8 animate-slide-up shadow-2xl border-surface-700/50">
        <div class="flex items-center justify-between mb-8">
          <h3 class="text-2xl font-bold text-white">Catat Transaksi Baru</h3>
          <button @click="isModalOpen = false" class="p-2 text-surface-400 hover:text-white transition-colors">
            <X class="w-6 h-6" />
          </button>
        </div>

        <div v-if="submitError" class="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-medium">
          {{ submitError }}
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div class="flex p-1 bg-surface-900 rounded-xl border border-surface-800">
            <button 
              type="button"
              @click="form.tipe = 'masuk'"
              :class="['flex-1 py-2 rounded-lg font-bold transition-all', form.tipe === 'masuk' ? 'bg-emerald-600 text-white shadow-lg' : 'text-surface-400 hover:text-white']"
            >
              Pemasukan
            </button>
            <button 
              type="button"
              @click="form.tipe = 'keluar'"
              :class="['flex-1 py-2 rounded-lg font-bold transition-all', form.tipe === 'keluar' ? 'bg-rose-600 text-white shadow-lg' : 'text-surface-400 hover:text-white']"
            >
              Pengeluaran
            </button>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Tanggal</label>
              <input v-model="form.tanggal" type="date" required class="input-field" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Kategori</label>
              <select v-model="form.kategori" required class="input-field">
                <option value="" disabled>Pilih Kategori</option>
                <option v-for="cat in categories[form.tipe]" :key="cat" :value="cat">{{ cat }}</option>
              </select>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Jumlah (Rp)</label>
            <input v-model="form.jumlah" type="number" min="1" required class="input-field text-xl font-bold" placeholder="0" />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Deskripsi</label>
            <textarea v-model="form.deskripsi" rows="3" class="input-field" placeholder="Keterangan transaksi..."></textarea>
          </div>

          <div class="pt-4 flex gap-4">
            <button type="button" @click="isModalOpen = false" class="btn-secondary flex-1">Batal</button>
            <button 
              type="submit" 
              :disabled="loading" 
              :class="['flex-1 btn-primary', form.tipe === 'masuk' ? '!bg-emerald-600 hover:!bg-emerald-500' : '!bg-rose-600 hover:!bg-rose-500']"
            >
              {{ loading ? 'Menyimpan...' : 'Simpan Transaksi' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
