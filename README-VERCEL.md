# Deploy Belajar Spreadsheet ke Vercel

## Perubahan arsitektur
Versi XAMPP sebelumnya menggunakan PHP Native + MySQL. Vercel tidak menjalankan PHP Native secara langsung sebagai runtime bawaan. Paket ini karena itu menyediakan frontend statis (`index.html`) dan API serverless Node.js (`/api/*.js`) serta database PostgreSQL melalui Supabase. Materi, game Data Scavenger Hunt, aset, desain responsif, kuis, login, refleksi, pertanyaan siswa, dan dashboard guru tetap berada dalam satu aplikasi.

## 1. Siapkan Supabase
1. Buat project di https://supabase.com.
2. Buka SQL Editor.
3. Salin dan jalankan seluruh isi `supabase/schema.sql`.
4. Dari Project Settings → API, salin Project URL dan `service_role` key. Service role key hanya untuk environment variable server Vercel; jangan pernah dimasukkan ke file frontend atau repository publik.

## 2. Upload ke GitHub
1. Ekstrak ZIP ini.
2. Buat repository GitHub baru dan upload seluruh isi folder `belajar-spreadsheet` (folder ini adalah root project).
3. Pastikan `index.html`, `package.json`, `vercel.json`, `api/`, `css/`, `js/`, `assets/` berada di root repository.

## 3. Deploy Vercel
1. Masuk ke https://vercel.com → Add New → Project.
2. Import repository GitHub.
3. Framework Preset: Other. Root Directory: `./`.
4. Build Command dan Output Directory dapat dikosongkan; Vercel menyajikan `index.html` sebagai static site dan folder `api` sebagai serverless functions.
5. Tambahkan Environment Variables:
   - `SUPABASE_URL` = Project URL Supabase.
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key Supabase.
   - `JWT_SECRET` = string acak panjang (minimal 32 karakter).
6. Deploy.

## 4. Membuat akun guru
- Daftar melalui aplikasi menggunakan akun guru yang ditentukan sekolah.
- Buka Supabase → SQL Editor, jalankan:
  `update public.users set role='teacher' where email='email-guru@sekolah.sch.id';`
- Logout lalu login kembali menggunakan akun tersebut.
- Jangan pernah menambahkan pilihan role guru pada form pendaftaran publik.

## 5. Catatan penting
- Database XAMPP/MySQL lama tidak otomatis ikut ke Vercel. Supabase adalah database terpisah. Jika data lama perlu dipertahankan, ekspor dan migrasikan data secara terencana; jangan menganggap SQL MySQL lama kompatibel langsung dengan PostgreSQL.
- Password di-hash menggunakan bcrypt. Cookie sesi HttpOnly, Secure, SameSite=Lax dan token CSRF digunakan untuk endpoint perubahan data.
- API server menggunakan Supabase service role key. Key ini hanya berada di environment server Vercel.
- Setelah mengubah environment variables, lakukan redeploy.
- Domain Vercel akan memakai HTTPS secara otomatis.
