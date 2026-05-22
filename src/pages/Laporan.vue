<script setup>
import { ref, onMounted, computed, onActivated } from 'vue'
import { supabase } from '../services/supabase'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { 
  Download, 
  Calendar as CalendarIcon, 
  Users, 
  Activity, 
  ShieldCheck,
  Wallet,
  TrendingUp,
  TrendingDown
} from 'lucide-vue-next'

const transactions = ref([])
const jemaatList = ref([])
const loading = ref(true)
const activeTab = ref('keuangan')
const selectedMonth = ref(format(new Date(), 'yyyy-MM'))

const fetchData = async () => {
  loading.value = true
  try {
    const start = startOfMonth(new Date(selectedMonth.value))
    const end = endOfMonth(new Date(selectedMonth.value))
    
    const { data: transData } = await supabase
      .from('transaksi_keuangan')
      .select('*')
      .gte('tanggal', format(start, 'yyyy-MM-dd'))
      .lte('tanggal', format(end, 'yyyy-MM-dd'))
      .order('tanggal', { ascending: false })
    
    transactions.value = transData || []

    const { data: jemData } = await supabase.from('jemaat').select('*')
    jemaatList.value = jemData || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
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

const jemaatStats = computed(() => {
  const total = jemaatList.value.length
  const baptis = jemaatList.value.filter(j => j.status_baptis).length
  const sidi = jemaatList.value.filter(j => j.status_sidi).length
  return {
    total,
    baptis,
    sidi,
    baptisPercent: total > 0 ? Math.round((baptis / total) * 100) : 0
  }
})

const downloadPDF = () => { window.print() }

onMounted(fetchData)
onActivated(fetchData)
</script>

<template>
  <div class="min-h-screen bg-surface-950 p-4 lg:p-8 animate-fade-in print:p-0 print:bg-white">
    
    <!-- DASHBOARD VIEW (SCREEN ONLY) -->
    <div class="print:hidden max-w-7xl mx-auto space-y-8">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 class="text-3xl font-bold text-surface-50 tracking-tight">Laporan Gereja</h1>
          <p class="text-surface-400">Ringkasan data keuangan dan jemaat.</p>
        </div>
        
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center gap-2 px-3 py-2 bg-surface-900 border border-surface-800 rounded-xl shadow-sm">
            <CalendarIcon class="w-4 h-4 text-primary-500" />
            <input type="month" v-model="selectedMonth" @change="fetchData" class="bg-transparent border-none text-sm font-bold text-surface-100 focus:ring-0 cursor-pointer" />
          </div>
          <div class="flex p-1 bg-surface-900 border border-surface-800 rounded-xl shadow-sm">
            <button @click="activeTab = 'keuangan'" :class="['px-4 py-2 rounded-lg text-sm font-bold transition-all', activeTab === 'keuangan' ? 'bg-primary-600 text-white shadow-lg' : 'text-surface-400']">Keuangan</button>
            <button @click="activeTab = 'jemaat'" :class="['px-4 py-2 rounded-lg text-sm font-bold transition-all', activeTab === 'jemaat' ? 'bg-primary-600 text-white shadow-lg' : 'text-surface-400']">Jemaat</button>
          </div>
          <button @click="downloadPDF" class="btn-primary flex items-center gap-2"><Download class="w-5 h-5" /><span>Cetak Laporan</span></button>
        </div>
      </div>

      <div v-if="activeTab === 'keuangan'" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="card border-emerald-500/20 bg-surface-900/50">
          <p class="text-xs font-bold text-emerald-500 uppercase mb-1">Total Pemasukan</p>
          <p class="text-2xl font-bold text-emerald-400">Rp {{ totals.masuk.toLocaleString('id-ID') }}</p>
        </div>
        <div class="card border-rose-500/20 bg-surface-900/50">
          <p class="text-xs font-bold text-rose-500 uppercase mb-1">Total Pengeluaran</p>
          <p class="text-2xl font-bold text-rose-400">Rp {{ totals.keluar.toLocaleString('id-ID') }}</p>
        </div>
        <div class="card border-primary-500/20 bg-surface-900/50">
          <p class="text-xs font-bold text-primary-500 uppercase mb-1">Saldo Kas</p>
          <p class="text-2xl font-bold text-primary-400">Rp {{ totals.saldo.toLocaleString('id-ID') }}</p>
        </div>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="card text-center bg-surface-900/50">
          <Users class="w-10 h-10 text-primary-500 mx-auto mb-3" />
          <p class="text-3xl font-bold text-surface-50">{{ jemaatStats.total }}</p>
          <p class="text-sm font-bold text-surface-400 uppercase">Total Jemaat</p>
        </div>
        <div class="card text-center bg-surface-900/50">
          <Activity class="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <p class="text-3xl font-bold text-emerald-500">{{ jemaatStats.baptisPercent }}%</p>
          <p class="text-sm font-bold text-surface-400 uppercase">Sudah Baptis</p>
        </div>
        <div class="card text-center bg-surface-900/50">
          <ShieldCheck class="w-10 h-10 text-purple-500 mx-auto mb-3" />
          <p class="text-3xl font-bold text-purple-500">{{ jemaatStats.sidi }}</p>
          <p class="text-sm font-bold text-surface-400 uppercase">Sudah Sidi</p>
        </div>
      </div>

      <div class="card bg-surface-900/30 overflow-hidden">
        <h3 class="text-lg font-bold text-surface-50 mb-4 px-2">Data Transaksi Periode Ini</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-surface-400 border-b border-surface-800 text-left">
                <th class="p-4">Tanggal</th>
                <th class="p-4">Kategori</th>
                <th class="p-4">Uraian</th>
                <th class="p-4 text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-800">
              <tr v-for="t in transactions" :key="t.id" class="text-surface-200">
                <td class="p-4">{{ format(new Date(t.tanggal), 'dd MMM yyyy') }}</td>
                <td class="p-4 font-medium">{{ t.kategori }}</td>
                <td class="p-4 italic opacity-70">{{ t.deskripsi || '-' }}</td>
                <td class="p-4 text-right font-bold" :class="t.tipe === 'masuk' ? 'text-emerald-400' : 'text-rose-400'">
                  {{ t.tipe === 'masuk' ? '+' : '-' }} Rp {{ Number(t.jumlah).toLocaleString('id-ID') }}
                </td>
              </tr>
              <tr v-if="transactions.length === 0">
                <td colspan="4" class="p-12 text-center text-surface-500 italic">Tidak ada data untuk periode ini.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- FORMAL PRINT VIEW -->
    <div class="hidden print:block bg-white text-black min-h-screen p-0">
      <div class="max-w-[800px] mx-auto bg-white">
        <div class="border-b-4 border-black pb-6 mb-10 text-center">
          <h1 class="text-2xl font-bold uppercase text-black">LAPORAN {{ activeTab.toUpperCase() }} GEREJA</h1>
          <p class="text-sm font-bold mt-2 text-black">Periode: {{ format(new Date(selectedMonth), 'MMMM yyyy') }}</p>
        </div>

        <div v-if="activeTab === 'keuangan'" class="space-y-8">
          <div class="grid grid-cols-3 border-2 border-black divide-x-2 divide-black text-center font-bold bg-gray-50">
            <div class="p-4 text-black">TOTAL MASUK<br><span class="text-lg">Rp {{ totals.masuk.toLocaleString('id-ID') }}</span></div>
            <div class="p-4 text-black">TOTAL KELUAR<br><span class="text-lg">Rp {{ totals.keluar.toLocaleString('id-ID') }}</span></div>
            <div class="p-4 text-black">SALDO AKHIR<br><span class="text-lg">Rp {{ totals.saldo.toLocaleString('id-ID') }}</span></div>
          </div>
          <table class="w-full border-2 border-black text-xs text-black">
            <thead>
              <tr class="bg-gray-100 border-b-2 border-black">
                <th class="p-2 border-r border-black text-left">TANGGAL</th>
                <th class="p-2 border-r border-black text-left">KATEGORI</th>
                <th class="p-2 border-r border-black text-left">URAIAN</th>
                <th class="p-2 text-right">JUMLAH</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in transactions" :key="t.id" class="border-b border-gray-300">
                <td class="p-2 border-r border-black">{{ format(new Date(t.tanggal), 'dd/MM/yyyy') }}</td>
                <td class="p-2 border-r border-black">{{ t.kategori }}</td>
                <td class="p-2 border-r border-black">{{ t.deskripsi || '-' }}</td>
                <td class="p-2 text-right font-bold" :style="{ color: t.tipe === 'masuk' ? '#047857' : '#be123c' }">
                  {{ t.tipe === 'masuk' ? '+' : '-' }} {{ Number(t.jumlah).toLocaleString('id-ID') }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="space-y-8">
          <div class="grid grid-cols-3 border-2 border-black divide-x-2 divide-black text-center font-bold">
            <div class="p-4 text-black">TOTAL JIWA<br><span class="text-3xl">{{ jemaatStats.total }}</span></div>
            <div class="p-4 text-black">BAPTIS<br><span class="text-3xl">{{ jemaatStats.baptis }}</span></div>
            <div class="p-4 text-black">SIDI<br><span class="text-3xl">{{ jemaatStats.sidi }}</span></div>
          </div>
          <table class="w-full border-2 border-black text-xs text-black">
            <thead>
              <tr class="bg-gray-100 border-b-2 border-black">
                <th class="p-4 text-left">NAMA JEMAAT</th>
                <th class="p-4 text-center">JK</th>
                <th class="p-4 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="j in jemaatList" :key="j.id" class="border-b border-gray-300">
                <td class="p-2 text-black">{{ j.nama }}</td>
                <td class="p-2 text-center text-black">{{ j.jenis_kelamin }}</td>
                <td class="p-2 text-right text-black">{{ j.status_baptis ? 'Baptis' : '' }} {{ j.status_sidi ? '/ Sidi' : '' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-20 grid grid-cols-3 gap-8 text-center text-[10px] font-bold">
          <div class="space-y-16"><p class="text-black">Ketua Majelis</p><p class="text-black border-t border-black pt-1 w-3/4 mx-auto">( ......................... )</p></div>
          <div class="space-y-16"><p class="text-black">Sekretaris</p><p class="text-black border-t border-black pt-1 w-3/4 mx-auto">( ......................... )</p></div>
          <div class="space-y-16"><p class="text-black">Bendahara</p><p class="text-black border-t border-black pt-1 w-3/4 mx-auto">( ......................... )</p></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@media print {
  @page { 
    size: A4;
    margin: 0; /* Menghilangkan header/footer browser */
  }
  body { background: white !important; margin: 0 !important; }
  .min-h-screen { 
    background: white !important; 
    padding: 20mm !important; /* Margin manual di dalam kertas */
  }
  * { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; }
}
</style>
