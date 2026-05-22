<script setup>
import { onMounted, onActivated, ref } from 'vue'
import { supabase } from '../services/supabase'
import { 
  Users, 
  Wallet, 
  TrendingUp, 
  Calendar as CalendarIcon,
  ChevronRight,
  Plus,
  Megaphone
} from 'lucide-vue-next'
import { format } from 'date-fns'

const stats = ref([
  { name: 'Total Jemaat', value: '0', icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { name: 'Kas Masuk (Bulan Ini)', value: 'Rp 0', icon: Wallet, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  { name: 'Kas Keluar (Bulan Ini)', value: 'Rp 0', icon: TrendingUp, color: 'text-rose-400', bg: 'bg-rose-400/10' },
  { name: 'Ibadah Terdekat', value: '-', icon: CalendarIcon, color: 'text-amber-400', bg: 'bg-amber-400/10' },
])

const recentActivities = ref([])
const upcomingSchedules = ref([])
const loading = ref(true)

const fetchDashboardData = async () => {
  loading.value = true
  try {
    // 1. Total Jemaat
    const { count: jemaatCount } = await supabase.from('jemaat').select('*', { count: 'exact', head: true })
    stats.value[0].value = jemaatCount?.toString() || '0'

    // 2. Finance
    const now = new Date()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    
    const { data: income } = await supabase
      .from('transaksi_keuangan')
      .select('jumlah')
      .eq('tipe', 'masuk')
      .gte('tanggal', firstDay)
    
    const { data: expense } = await supabase
      .from('transaksi_keuangan')
      .select('jumlah')
      .eq('tipe', 'keluar')
      .gte('tanggal', firstDay)

    const totalIncome = income?.reduce((sum, item) => sum + Number(item.jumlah), 0) || 0
    const totalExpense = expense?.reduce((sum, item) => sum + Number(item.jumlah), 0) || 0

    stats.value[1].value = `Rp ${totalIncome.toLocaleString('id-ID')}`
    stats.value[2].value = `Rp ${totalExpense.toLocaleString('id-ID')}`

    // 3. Upcoming Schedule
    const { data: schedules } = await supabase
      .from('jadwal_ibadah')
      .select('*')
      .gte('tanggal', now.toISOString())
      .order('tanggal', { ascending: true })
      .limit(5)

    upcomingSchedules.value = schedules || []
    if (schedules?.length > 0) {
      stats.value[3].value = format(new Date(schedules[0].tanggal), 'dd MMM')
    }

    // 4. Recent Announcements
    const { data: announcements } = await supabase
      .from('pengumuman')
      .select('*, profiles(nama)')
      .order('created_at', { ascending: false })
      .limit(3)
    
    recentActivities.value = announcements || []

  } catch (err) {
    console.error('Error fetching dashboard data:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchDashboardData()
})

onActivated(() => {
  fetchDashboardData()
})
</script>

<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h1>
        <p class="text-surface-400 mt-1">Ringkasan informasi terkini gereja Anda.</p>
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div v-for="stat in stats" :key="stat.name" class="card group">
        <div class="flex items-center justify-between">
          <div :class="[stat.bg, 'p-3 rounded-2xl transition-transform group-hover:scale-110 duration-300']">
            <component :is="stat.icon" :class="['w-6 h-6', stat.color]" />
          </div>
          <span class="text-[10px] font-bold uppercase tracking-widest text-surface-500">Live</span>
        </div>
        <div class="mt-4">
          <p class="text-surface-400 text-sm font-medium">{{ stat.name }}</p>
          <p class="text-2xl font-bold text-white mt-1">{{ loading ? '...' : stat.value }}</p>
        </div>
      </div>
    </div>

    <!-- Bottom Section -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Upcoming Schedules -->
      <div class="lg:col-span-2 space-y-6">
        <div class="card h-full">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-bold flex items-center gap-2">
              <CalendarIcon class="w-5 h-5 text-primary-400" />
              Jadwal Ibadah Terdekat
            </h3>
            <router-link to="/jadwal" class="text-primary-400 text-sm font-semibold hover:underline">See all</router-link>
          </div>

          <div class="space-y-4">
            <div v-if="loading" class="space-y-4">
              <div v-for="i in 3" :key="i" class="h-20 bg-surface-800/50 rounded-xl animate-pulse"></div>
            </div>
            <div v-else-if="upcomingSchedules.length === 0" class="py-12 text-center text-surface-500">
              Belum ada jadwal ibadah mendatang.
            </div>
            <div 
              v-for="schedule in upcomingSchedules" 
              :key="schedule.id"
              class="flex items-center gap-4 p-4 bg-surface-800/30 rounded-2xl border border-surface-800 hover:border-surface-700 transition-colors group"
            >
              <div class="flex flex-col items-center justify-center w-14 h-14 bg-surface-800 rounded-xl">
                <span class="text-xs font-bold uppercase text-surface-400">{{ format(new Date(schedule.tanggal), 'MMM') }}</span>
                <span class="text-xl font-bold text-white leading-tight">{{ format(new Date(schedule.tanggal), 'dd') }}</span>
              </div>
              <div class="flex-1">
                <h4 class="font-bold text-white">{{ schedule.jenis_ibadah }}</h4>
                <p class="text-sm text-surface-400">{{ schedule.tema || 'Tidak ada tema' }} • {{ format(new Date(schedule.tanggal), 'HH:mm') }} WIB</p>
              </div>
              <ChevronRight class="w-5 h-5 text-surface-600 group-hover:text-primary-400 transition-colors" />
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Announcements -->
      <div class="space-y-6">
        <div class="card h-full">
           <h3 class="text-xl font-bold flex items-center gap-2 mb-6">
            <Megaphone class="w-5 h-5 text-primary-400" />
            Pengumuman Terbaru
          </h3>

          <div class="space-y-6">
            <div v-if="loading" class="space-y-4">
              <div v-for="i in 3" :key="i" class="h-24 bg-surface-800/50 rounded-xl animate-pulse"></div>
            </div>
            <div v-else-if="recentActivities.length === 0" class="py-12 text-center text-surface-500">
              Belum ada pengumuman.
            </div>
            <div 
              v-for="item in recentActivities" 
              :key="item.id"
              class="relative pl-6 border-l-2 border-primary-500/30"
            >
              <div class="absolute -left-[5px] top-0 w-2 h-2 bg-primary-500 rounded-full"></div>
              <h4 class="text-sm font-bold text-white line-clamp-1">{{ item.judul }}</h4>
              <p class="text-xs text-surface-500 mt-1">{{ format(new Date(item.created_at), 'dd MMM yyyy') }} • By {{ item.profiles?.nama }}</p>
              <p class="text-xs text-surface-400 mt-2 line-clamp-2" v-html="item.konten"></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
