# Sistem Informasi Manajemen Gereja

Sistem manajemen informasi gereja yang dibangun dengan Vue 3, Vite, dan Supabase.

## Fitur Utama
- Dashboard Statistik
- Manajemen Jemaat
- Jadwal Kebaktian
- Pengumuman & Berita
- Laporan Keuangan
- Manajemen Pengurus

## Teknologi yang Digunakan
- **Frontend**: Vue.js 3 (Composition API)
- **State Management**: Pinia
- **Styling**: Tailwind CSS
- **Database & Auth**: Supabase
- **Deployment**: Vercel

## Cara Menjalankan Secara Lokal

1. Clone repository
2. Install dependensi:
   ```bash
   npm install
   ```
3. Copy `.env.example` ke `.env` (buat jika belum ada) dan isi dengan kredensial Supabase Anda:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```

## Deployment ke Vercel

Pastikan untuk menambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di Environment Variables di dashboard Vercel sebelum melakukan deploy.
