<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../services/supabase'
import { useAuthStore } from '../stores/auth'
import { 
  Plus, 
  Megaphone, 
  FileText, 
  X, 
  Trash2,
  Calendar,
  User as UserIcon,
  Search
} from 'lucide-vue-next'
import { format } from 'date-fns'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'

const authStore = useAuthStore()
const announcements = ref([])
const loading = ref(true)
const isModalOpen = ref(false)
const filterType = ref('all')

const editor = useEditor({
  content: '',
  extensions: [StarterKit],
  editorProps: {
    attributes: {
      class: 'input-field min-h-[200px] prose prose-invert focus:outline-none max-w-none p-4',
    },
  },
})

const form = ref({
  judul: '',
  tipe: 'pengumuman',
  konten: ''
})

const fetchAnnouncements = async () => {
  loading.value = true
  let query = supabase.from('pengumuman').select('*, profiles(nama)').order('created_at', { ascending: false })
  
  if (filterType.value !== 'all') {
    query = query.eq('tipe', filterType.value)
  }

  const { data, error } = await query
  if (!error) announcements.value = data
  loading.value = false
}

const handleSubmit = async () => {
  loading.value = true
  const { error } = await supabase.from('pengumuman').insert([{
    ...form.value,
    konten: editor.value.getHTML(),
    created_by: authStore.user.id
  }])

  if (!error) {
    await fetchAnnouncements()
    isModalOpen.value = false
    form.value = { judul: '', tipe: 'pengumuman', konten: '' }
    editor.value.commands.setContent('')
  } else {
    alert(error.message)
  }
  loading.value = false
}

const deleteAnnouncement = async (id) => {
  if (confirm('Hapus pengumuman ini?')) {
    const { error } = await supabase.from('pengumuman').delete().eq('id', id)
    if (!error) fetchAnnouncements()
  }
}

onMounted(fetchAnnouncements)
</script>

<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-white tracking-tight">Pengumuman & MOM</h1>
        <p class="text-surface-400 mt-1">Kelola berita gereja dan hasil rapat (Minutes of Meeting).</p>
      </div>
      <button v-if="authStore.isAdmin" @click="isModalOpen = true" class="btn-primary flex items-center gap-2">
        <Plus class="w-5 h-5" />
        <span>Buat Baru</span>
      </button>
    </div>

    <!-- Filters -->
    <div class="flex gap-2">
      <button 
        @click="filterType = 'all'; fetchAnnouncements()"
        :class="['px-4 py-2 rounded-xl text-sm font-bold transition-all', filterType === 'all' ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'bg-surface-900 text-surface-400 hover:text-white']"
      >
        Semua
      </button>
      <button 
        @click="filterType = 'pengumuman'; fetchAnnouncements()"
        :class="['px-4 py-2 rounded-xl text-sm font-bold transition-all', filterType === 'pengumuman' ? 'bg-primary-600 text-white shadow-lg' : 'bg-surface-900 text-surface-400 hover:text-white']"
      >
        Pengumuman
      </button>
      <button 
        @click="filterType = 'mom'; fetchAnnouncements()"
        :class="['px-4 py-2 rounded-xl text-sm font-bold transition-all', filterType === 'mom' ? 'bg-primary-600 text-white shadow-lg' : 'bg-surface-900 text-surface-400 hover:text-white']"
      >
        MOM (Rapat)
      </button>
    </div>

    <!-- Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div v-if="loading" v-for="i in 4" :key="i" class="h-64 bg-surface-800 animate-pulse rounded-2xl"></div>
      <div v-else-if="announcements.length === 0" class="col-span-full py-20 text-center text-surface-500">
        Belum ada konten di kategori ini.
      </div>
      <div 
        v-for="item in announcements" 
        :key="item.id"
        class="card group flex flex-col h-full border-surface-800 hover:border-primary-500/30"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center gap-3">
             <div :class="['p-2 rounded-lg', item.tipe === 'pengumuman' ? 'bg-primary-500/10 text-primary-400' : 'bg-amber-500/10 text-amber-400']">
               <component :is="item.tipe === 'pengumuman' ? Megaphone : FileText" class="w-5 h-5" />
             </div>
             <span class="text-[10px] font-bold uppercase tracking-widest text-surface-500">{{ item.tipe }}</span>
          </div>
          <button v-if="authStore.isAdmin" @click="deleteAnnouncement(item.id)" class="p-1 text-surface-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all">
            <Trash2 class="w-4 h-4" />
          </button>
        </div>

        <h3 class="text-xl font-bold text-white mb-2 line-clamp-2">{{ item.judul }}</h3>
        
        <div class="flex-1 prose prose-invert prose-sm line-clamp-4 text-surface-400 mb-6" v-html="item.konten"></div>

        <div class="pt-4 border-t border-surface-800 flex items-center justify-between mt-auto">
          <div class="flex items-center gap-2 text-xs text-surface-500">
            <UserIcon class="w-3.5 h-3.5" />
            <span>{{ item.profiles?.nama }}</span>
          </div>
          <div class="flex items-center gap-2 text-xs text-surface-500">
            <Calendar class="w-3.5 h-3.5" />
            <span>{{ format(new Date(item.created_at), 'dd MMM yyyy') }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="isModalOpen" class="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div @click="isModalOpen = false" class="absolute inset-0 bg-surface-950/80 backdrop-blur-sm"></div>
      
      <div class="glass-panel w-full max-w-4xl max-h-[90vh] overflow-y-auto relative z-10 p-8 animate-slide-up">
        <div class="flex items-center justify-between mb-8">
          <h3 class="text-2xl font-bold text-white">Buat Konten Baru</h3>
          <button @click="isModalOpen = false" class="p-2 text-surface-400 hover:text-white">
            <X class="w-6 h-6" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div class="md:col-span-3 space-y-2">
              <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Judul</label>
              <input v-model="form.judul" type="text" required class="input-field" placeholder="Masukkan judul..." />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Tipe</label>
              <select v-model="form.tipe" class="input-field">
                <option value="pengumuman">Pengumuman</option>
                <option value="mom">MOM (Rapat)</option>
              </select>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-bold text-surface-400 uppercase tracking-widest">Konten / Isi</label>
            <div class="rounded-xl overflow-hidden border border-surface-800 bg-surface-900">
              <!-- Simple Toolbar -->
              <div class="p-2 border-b border-surface-800 flex flex-wrap gap-1 bg-surface-950/50">
                <button 
                  type="button"
                  @click="editor.chain().focus().toggleBold().run()" 
                  :class="['p-1.5 rounded hover:bg-surface-800', editor?.isActive('bold') ? 'bg-primary-600 text-white' : 'text-surface-400']"
                >B</button>
                <button 
                  type="button"
                  @click="editor.chain().focus().toggleItalic().run()" 
                  :class="['p-1.5 rounded hover:bg-surface-800', editor?.isActive('italic') ? 'bg-primary-600 text-white' : 'text-surface-400']"
                >I</button>
                <button 
                  type="button"
                  @click="editor.chain().focus().toggleBulletList().run()" 
                  :class="['p-1.5 rounded hover:bg-surface-800', editor?.isActive('bulletList') ? 'bg-primary-600 text-white' : 'text-surface-400']"
                >List</button>
              </div>
              <editor-content :editor="editor" />
            </div>
          </div>

          <div class="pt-4 flex gap-4">
            <button type="button" @click="isModalOpen = false" class="btn-secondary flex-1">Batal</button>
            <button type="submit" :disabled="loading" class="btn-primary flex-1">
              {{ loading ? 'Publishing...' : 'Publish Sekarang' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style>
.prose {
  @apply max-w-none;
}
.prose p {
  @apply text-surface-300;
}
.prose ul {
  @apply list-disc list-inside space-y-1;
}
.prose strong {
  @apply text-white;
}
</style>
