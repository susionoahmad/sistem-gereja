import { defineStore } from 'pinia'
import { supabase } from '../services/supabase'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    profile: null,
    loading: true,
    debugError: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
    role: (state) => state.profile?.role || 'jemaat',
    isAdmin: (state) => ['super_admin', 'admin'].includes(state.profile?.role),
    isSuperAdmin: (state) => state.profile?.role === 'super_admin',
    isBendahara: (state) => state.profile?.role === 'bendahara' || state.profile?.role === 'super_admin',
    isPelayan: (state) => ['super_admin', 'admin', 'pelayan'].includes(state.profile?.role),
  },

  actions: {
    async initialize() {
      this.loading = true
      const { data: { session } } = await supabase.auth.getSession()
      this.user = session?.user || null
      
      if (this.user) {
        await this.fetchProfile()
      }
      
      this.loading = false

      supabase.auth.onAuthStateChange(async (event, session) => {
        this.user = session?.user || null
        if (this.user) {
          await this.fetchProfile()
          // 4. Clear sensitive tokens from URL for security
          if (window.location.hash || window.location.search.includes('access_token')) {
            window.history.replaceState({}, document.title, window.location.pathname)
          }
        } else {
          this.profile = null
        }
        this.loading = false
      })
    },

    async fetchProfile() {
      if (!this.user) return
      
      console.log('Fetching profile for user:', this.user.id)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', this.user.id)
        .single()

      if (error) {
        console.error('Error fetching profile:', error)
        if (error.code === 'PGRST116') {
          console.log('Profile not found, creating one automatically...')
          const newProfile = {
            id: this.user.id,
            nama: this.user.user_metadata?.full_name || this.user.user_metadata?.name || 'New Member',
            email: this.user.email,
            role: 'guest'
          }
          const { data: createdData, error: createError } = await supabase
            .from('profiles')
            .insert([newProfile])
            .select()
            .single()
            
          if (!createError) {
            this.profile = createdData
            this.debugError = null
          } else {
            console.error('Failed to auto-create profile:', createError)
            this.debugError = 'Create Error: ' + createError.message
          }
        } else {
          this.debugError = 'Fetch Error: ' + error.message
        }
      } else {
        console.log('Profile data fetched:', data)
        this.profile = data
        this.debugError = null
      }
    },

    async loginWithGoogle() {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      })
      if (error) throw error
    },

    async logout() {
      try {
        // 1. Clear everything locally first
        this.user = null
        this.profile = null
        
        // 2. Tell Supabase to sign out (don't wait for it if it hangs)
        supabase.auth.signOut()
        
        // 3. Clear local storage
        localStorage.clear() 
        
        // 4. HARD REDIRECT to login to clear all memory
        window.location.href = '/login'
      } catch (err) {
        window.location.href = '/login'
      }
    }
  }
})
