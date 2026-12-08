# Deploy Belajar Spreadsheet ke Vercel

## Perubahan arsitektur
Versi XAMPP sebelumnya menggunakan PHP Native + MySQL. Vercel tidak menjalankan PHP Native secara langsung sebagai runtime bawaan. Paket ini karena itu menyediakan frontend statis (`index.html`) dan API serverless Node.js (`/api/*.js`) serta database PostgreSQL melalui **Neon**. Materi, game Data Scavenger Hunt, aset, desain responsif, kuis, login, refleksi, pertanyaan siswa, dan dashboard guru tetap berada dalam satu aplikasi.

## 1. Siapkan Neon (database PostgreSQL)
1. Buka project Vercel Anda → menu **Storage** (atau **Integrations**) → pilih **Neon** → **Create database** / **Connect**. Ikuti proses OAuth (akun Neon dibuat otomatis lewat Vercel, free tier).
2. Setelah terhubung, Vercel otomatis menambahkan environment variable database (biasanya `DATABASE_URL`) ke project Anda.
3. Skema database **dibuat otomatis** oleh aplikasi saat pertama kali diakses (4 tabel + dua akun demo guru & siswa, semua perintah idempoten — aman dijalankan berulang). File `database/schema-postgres.sql` tetap tersedia sebagai referensi atau untuk menjalankan SQL manual di Neon Console bila diperlukan.

## 2. Upload ke GitHub
1. Ekstrak ZIP ini.
2. Buat repository GitHub baru dan upload seluruh isi folder `belajar-spreadsheet` (folder ini adalah root project).
3. Pastikan `index.html`, `package.json`, `vercel.json`, `api/`, `css/`, `js/`, `assets/` berada di root repository.

## 3. Deploy Vercel
1. Buka https://vercel.com → Add New → Project.
2. Import repository GitHub.
3. Framework Preset: Other. Root Directory: `./`.
4. Build Command dan Output Directory dapat dikosongkan; Vercel menyajikan `index.html` sebagai static site dan folder `api` sebagai serverless functions.
5. Tambahkan Environment Variables:
   - `DATABASE_URL` = biasanya sudah terisi otomatis oleh integrasi Neon. Jika tidak, salin connection string dari Neon Console → Dashboard → Connection Details.
   - `JWT_SECRET` = string acak panjang (minimal 32 karakter), misalnya hasil dari https://random.org/passwords.
6. Deploy.

Atau dari terminal setelah login dan project di-link:

```bash
npm install
npx vercel@latest login
npx vercel link --yes
npx vercel env add JWT_SECRET --value '<string-acak-panjang-minimal-32-karakter>' --environment production,preview --sensitive --yes
npx vercel --prod
```

## 4. Membuat akun guru
- Akun demo guru dibuat otomatis saat akses pertama (`guru.demo@spreadsheet.test`).
- Untuk akun lain: daftar melalui aplikasi, lalu buka Neon SQL Editor dan jalankan:
  `update public.users set role='teacher' where email='email-guru@sekolah.sch.id';`
- Logout lalu login kembali menggunakan akun tersebut.
- Jangan pernah menambahkan pilihan role guru pada form pendaftaran publik.

## 5. Catatan penting
- Database XAMPP/MySQL lama tidak otomatis ikut ke Vercel. Neon adalah database terpisah. Jika data lama perlu dipertahankan, ekspor dan migrasikan data secara terencana; jangan menganggap SQL MySQL lama kompatibel langsung dengan PostgreSQL.
- Password di-hash menggunakan bcrypt. Cookie sesi HttpOnly, Secure, SameSite=Lax dan token CSRF digunakan untuk endpoint perubahan data.
- API server membaca `DATABASE_URL` (juga menerima `POSTGRES_URL` / `POSTGRES_PRISMA_URL`) dan `JWT_SECRET` dari environment Vercel. Key ini hanya berada di environment server Vercel.
- Setelah mengubah environment variables, lakukan redeploy.
- Domain Vercel akan memakai HTTPS secara otomatis.
- Neon free tier mematikan compute saat idle; query pertama setelah beberapa menit diam dapat memakan waktu beberapa detik.
