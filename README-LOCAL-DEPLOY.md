# Belajar Spreadsheet Itu Seru! — Run Lokal di Luar htdocs & Deploy Vercel

Paket ini dijalankan dengan Node.js + Vercel CLI. Tidak membutuhkan XAMPP, Apache, atau folder `htdocs`.

## A. Persiapan sekali saja

1. Install **Node.js 26.x** dari https://nodejs.org/ (sesuai konfigurasi Vercel pada log build Anda).
2. Buka terminal/PowerShell di folder project yang berisi `package.json`.
3. Periksa versi:

   ```bash
   node -v
   npm -v
   ```

   Pastikan Node menampilkan versi `v26...`.

4. Install dependency:

   ```bash
   npm install
   ```

5. Install/akses Vercel CLI:

   ```bash
   npx vercel@latest --version
   ```

## B. Siapkan database Neon (PostgreSQL)

API login, pendaftaran, data belajar dan dashboard guru membutuhkan database PostgreSQL.

1. Sambungkan Neon dari dashboard Vercel: project → **Storage/Integrations** → **Neon** → Create database.
2. Skema database (tabel + akun demo) dibuat otomatis saat akses pertama; jalankan `database/schema-postgres.sql` manual hanya bila diperlukan.
3. Salin connection string `DATABASE_URL` dari Vercel → Settings → Environment Variables (atau Neon → Connection Details).
4. Salin `.env.local.example` menjadi `.env.local`.
5. Isi `.env.local`:

   ```env
   DATABASE_URL=postgresql://user:password@ep-xxx.aws.neon.tech/neondb?sslmode=require
   JWT_SECRET=SECRET_ACAK_PANJANG_MINIMAL_32_KARAKTER
   ```

   Jangan commit atau membagikan `.env.local`. Jangan pernah memasukkan connection string ke `js/app.js`.

## C. Jalankan project di luar htdocs

1. Ekstrak folder project ke lokasi bebas, misalnya `D:\Project\Belajar-Spreadsheet` atau `C:\Users\Nama\Projects\Belajar-Spreadsheet`.
2. Buka terminal pada folder tersebut.
3. Jalankan:

   ```bash
   npm run dev
   ```

4. Saat pertama kali, Vercel CLI dapat meminta login dan menghubungkan folder ke akun Vercel. Ikuti instruksi terminal. Untuk pengujian lokal, pilih scope akun Anda dan buat project link bila diminta.
5. Buka alamat yang muncul di terminal, biasanya `http://localhost:3000`.

Jalankan `npm run dev` setiap kali ingin membuka aplikasi secara lokal. Hentikan dengan `Ctrl+C`.

## D. Deploy ke website Vercel

### 1. Bersihkan repository GitHub lama

Penting: error sebelumnya menyebut konflik `api/auth.js` dengan `api/auth.php`. Di repository GitHub, hapus semua file PHP lama yang memiliki nama dasar sama dengan fungsi JavaScript, terutama:

- `api/auth.php`
- `api/learning.php`
- `api/teacher.php`

Hapus juga fungsi PHP lama lain di dalam folder `api/` jika ada. Pastikan folder `api/` hanya berisi `auth.js`, `learning.js`, `teacher.js`, dan folder `lib/`.

`.vercelignore` di paket ini juga mengabaikan file PHP, tetapi tetap hapus file lama dari GitHub agar repository bersih.

### 2. Push project ini ke GitHub

Upload seluruh isi folder project (bukan folder pembungkusnya) ke root repository. Root harus berisi `index.html`, `package.json`, `vercel.json`, `api/`, `css/`, `js/`, `assets/`, dan `database/`.

Jangan upload `.env.local` atau `node_modules/`.

### 3. Hubungkan Vercel

1. Buka https://vercel.com dan import repository GitHub.
2. Framework Preset: **Other**.
3. Root Directory: `./`.
4. Build Command: kosongkan (tidak ada proses bundling frontend).
5. Output Directory: kosongkan.
6. Tambahkan Environment Variables berikut untuk Production, Preview, dan Development:
   - `DATABASE_URL` (otomatis terisi oleh integrasi Neon, atau salin manual dari Neon)
   - `JWT_SECRET`
7. Deploy.

Atau dari terminal setelah login dan project di-link:

```bash
npm run deploy:preview
npm run deploy
```

`deploy:preview` membuat deployment preview; `deploy` mengirim ke production.

## E. Setelah deploy

- Tes URL website, daftar akun siswa, login, logout, game, dan dashboard guru.
- Untuk menjadikan akun sebagai guru, ubah role akun yang telah dibuat melalui Neon SQL Editor, misalnya:

  ```sql
  update public.users set role='teacher' where email='guru@sekolah.sch.id';
  ```

  Logout lalu login kembali.
- Jika mengubah Environment Variables di Vercel, lakukan redeploy.

## Catatan

- Data MySQL/XAMPP lama tidak otomatis pindah ke Neon PostgreSQL.
- Menjalankan website lokal memerlukan `DATABASE_URL` Neon yang valid karena endpoint autentikasi dan penyimpanan data mengakses database tersebut.
- Cookie sesi lokal tidak memakai flag `Secure` pada HTTP localhost; deployment production tetap memakai `Secure`.
- Vercel menjalankan API sebagai Serverless Functions. Ini bukan server PHP/Apache dan tidak menggunakan `htdocs`.
