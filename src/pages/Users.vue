<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../services/supabase'
import { useAuthStore } from '../stores/auth'
import { 
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  UserCog,
  Check
} from 'lucide-vue-next'
import { format } from 'date-fns'

const authStore = useAuthStore()
const users = ref([])
const loading = ref(true)
const searchQuery = ref('')
const updatingId = ref(null)

const roles = [
  { value: 'super_admin', label: 'Super Admin', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
  { value: 'admin', label: 'Admin', color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
  { value: 'bendahara', label: 'Bendahara', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
  { value: 'pelayan', label: 'Pelayan', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  { value: 'jemaat', label: 'Jemaat', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
  { value: 'guest', label: 'Menunggu Persetujuan', color: 'text-surface-400 bg-surface-500/10 border-surface-500/30' },
  { value: 'blocked', label: 'Dilarang / Suspend', color: 'text-red-500 bg-red-500/10 border-red-500/30' }
]

const fetchUsers = async () => {
  loading.value = true
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (!error) users.value = data
  loading.value = false
}

const filteredUsers = computed(() => {
  return users.value.filter(u => 
    u.nama.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const updateRole = async (userId, newRole) => {
  // Prevent changing own role if it's the only super_admin (safety check, though simplified here)
  if (userId === authStore.user.id && newRole !== 'super_admin') {
    if (!confirm('Anda yakin ingin menghapus hak akses Super Admin dari akun Anda sendiri? Anda mungkin akan kehilangan akses ke halaman ini.')) {
      return
    }
  }

  updatingId.value = userId
  const { error } = await supabase
    .from('profiles')
    .update({ role: newRole })
    .eq('id', userId)

  if (!error) {
    // Update local state
    const index = users.value.findIndex(u => u.id === userId)
    if (index !== -1) users.value[index].role = newRole
    
    // If user changed their own role, refresh auth store
    if (userId === authStore.user.id) {
      await authStore.fetchProfile()
    }
  } else {
    alert('Gagal mengubah role: ' + error.message)
  }
  updatingId.value = null
}

const getRoleBadge = (roleValue) => {
  return roles.find(r => r.value === roleValue) || roles[4]
}

onMounted(fetchUsers)
</script>

<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-white tracking-tight">Manajemen Akses User</h1>
        <p class="text-surface-400 mt-1">Atur hak akses (role) pengguna sistem informasi gereja.</p>
      </div>
      <div class="flex items-center gap-2 px-4 py-2 bg-surface-900 border border-surface-800 rounded-xl">
        <ShieldCheck class="w-5 h-5 text-emerald-400" />
        <span class="text-sm font-bold text-white">Super Admin Access</span>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="relative max-w-md">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-500" />
      <input 
        v-model="searchQuery"
        type="text" 
        placeholder="Cari nama atau email..." 
        class="input-field pl-10"
      />
    </div>

    <!-- Table -->
    <div class="card p-0 overflow-hidden border-surface-800">
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="bg-surface-900/50 border-b border-surface-800">
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Pengguna</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Tanggal Bergabung</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Role Saat Ini</th>
              <th class="px-6 py-4 text-xs font-bold uppercase tracking-widest text-surface-400">Ubah Role</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-800/50">
            <tr v-if="loading && users.length === 0" v-for="i in 5" :key="i">
              <td colspan="4" class="px-6 py-4">
                <div class="h-6 bg-surface-800 animate-pulse rounded"></div>
              </td>
            </tr>
            <tr v-else-if="filteredUsers.length === 0">
              <td colspan="4" class="px-6 py-12 text-center text-surface-500">
                Data pengguna tidak ditemukan.
              </td>
            </tr>
            <tr 
              v-for="user in filteredUsers" 
              :key="user.id"
              class="hover:bg-surface-800/30 transition-colors group"
            >
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-surface-800 border border-surface-700 flex items-center justify-center">
                    <UserCog class="w-5 h-5 text-surface-400" />
                  </div>
                  <div>
                    <div class="font-bold text-white">{{ user.nama }} <span v-if="user.id === authStore.user.id" class="text-xs text-primary-400 ml-1">(Anda)</span></div>
                    <div class="text-xs text-surface-500">{{ user.email }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-surface-400">
                {{ format(new Date(user.created_at), 'dd MMM yyyy') }}
              </td>
              <td class="px-6 py-4">
                <span :class="['px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border', getRoleBadge(user.role).color]">
                  {{ getRoleBadge(user.role).label }}
                </span>
              </td>
              <td class="px-6 py-4">
                <div class="relative flex items-center gap-2">
                  <select 
                    :value="user.role" 
                    @change="(e) => updateRole(user.id, e.target.value)"
                    :disabled="updatingId === user.id"
                    class="input-field !py-1.5 !text-sm max-w-[160px] cursor-pointer disabled:opacity-50"
                  >
                    <option v-for="r in roles" :key="r.value" :value="r.value">{{ r.label }}</option>
                  </select>
                  <div v-if="updatingId === user.id" class="w-4 h-4 border-2 border-surface-600 border-t-primary-500 rounded-full animate-spin"></div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>
