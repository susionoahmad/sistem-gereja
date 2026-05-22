-- ENUMS
CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'bendahara', 'pelayan', 'jemaat', 'guest', 'blocked');
CREATE TYPE kategori_jemaat AS ENUM ('remaja', 'dewasa', 'lansia');
CREATE TYPE tipe_transaksi AS ENUM ('masuk', 'keluar');
CREATE TYPE tipe_pengumuman AS ENUM ('pengumuman', 'mom');

-- TABLES

-- Profiles table (linked to auth.users)
CREATE TABLE profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    nama TEXT NOT NULL,
    email TEXT NOT NULL,
    role user_role DEFAULT 'jemaat' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Jemaat table
CREATE TABLE jemaat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama TEXT NOT NULL,
    alamat TEXT,
    no_hp TEXT,
    tanggal_lahir DATE,
    kategori kategori_jemaat NOT NULL DEFAULT 'dewasa',
    status TEXT DEFAULT 'aktif' CHECK (status IN ('aktif', 'tidak')),
    tanggal_baptis DATE,
    tanggal_sidi DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pengurus table
CREATE TABLE pengurus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    jemaat_id UUID REFERENCES jemaat(id) ON DELETE CASCADE NOT NULL,
    jabatan TEXT NOT NULL,
    periode_mulai DATE NOT NULL,
    periode_selesai DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Jadwal Ibadah
CREATE TABLE jadwal_ibadah (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tanggal TIMESTAMPTZ NOT NULL,
    jenis_ibadah TEXT NOT NULL, -- e.g., 'Minggu Pagi', 'Youth', 'Doa Malam'
    tema TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Jadwal Pelayanan
CREATE TABLE jadwal_pelayanan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    jadwal_id UUID REFERENCES jadwal_ibadah(id) ON DELETE CASCADE NOT NULL,
    pengurus_id UUID REFERENCES pengurus(id) ON DELETE CASCADE NOT NULL,
    role TEXT NOT NULL, -- WL, Singer, Usher, Multimedia
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pengumuman & MOM
CREATE TABLE pengumuman (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    judul TEXT NOT NULL,
    konten TEXT NOT NULL, -- HTML/JSON for rich text
    tipe tipe_pengumuman DEFAULT 'pengumuman' NOT NULL,
    file_url TEXT,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Keuangan
CREATE TABLE transaksi_keuangan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tipe tipe_transaksi NOT NULL,
    kategori TEXT NOT NULL,
    jumlah NUMERIC(15, 2) NOT NULL CHECK (jumlah > 0),
    deskripsi TEXT,
    tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ENABLE RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE jemaat ENABLE ROW LEVEL SECURITY;
ALTER TABLE pengurus ENABLE ROW LEVEL SECURITY;
ALTER TABLE jadwal_ibadah ENABLE ROW LEVEL SECURITY;
ALTER TABLE jadwal_pelayanan ENABLE ROW LEVEL SECURITY;
ALTER TABLE pengumuman ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaksi_keuangan ENABLE ROW LEVEL SECURITY;

-- POLICIES

-- Profiles
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Super admin can do everything on profiles" ON profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
);

-- Jemaat
CREATE POLICY "All authenticated users can view jemaat" ON jemaat FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage jemaat" ON jemaat FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
);

-- Pengurus
CREATE POLICY "All authenticated users can view pengurus" ON pengurus FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage pengurus" ON pengurus FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
);

-- Jadwal Ibadah
CREATE POLICY "Anyone can view jadwal" ON jadwal_ibadah FOR SELECT USING (true);
CREATE POLICY "Admins and Pelayan can manage jadwal" ON jadwal_ibadah FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'pelayan'))
);

-- Jadwal Pelayanan
CREATE POLICY "Anyone can view jadwal_pelayanan" ON jadwal_pelayanan FOR SELECT USING (true);
CREATE POLICY "Admins and Pelayan can manage jadwal_pelayanan" ON jadwal_pelayanan FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'pelayan'))
);

-- Pengumuman
CREATE POLICY "Anyone can view pengumuman" ON pengumuman FOR SELECT USING (true);
CREATE POLICY "Admins can manage pengumuman" ON pengumuman FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
);

-- Keuangan
CREATE POLICY "Bendahara and Super Admin can view/manage keuangan" ON transaksi_keuangan FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'bendahara'))
);
CREATE POLICY "Admins can view keuangan" ON transaksi_keuangan FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- FUNCTION & TRIGGER FOR NEW USER
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, nama, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'New Member'),
    new.email,
    'guest'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- REALTIME
ALTER PUBLICATION supabase_realtime ADD TABLE jadwal_ibadah, jadwal_pelayanan, pengumuman;
