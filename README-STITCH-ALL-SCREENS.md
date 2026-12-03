# Belajar Spreadsheet Itu Seru! — Integrasi Semua Layar Stitch

Paket ini menerapkan desain dari seluruh layar Stitch yang dikirim:
- Beranda desktop dan mobile
- Tujuan & Petunjuk
- Materi desktop dan tampilan responsif mobile
- Latihan & Kuis desktop dan mobile
- Hasil & Umpan Balik
- Bantuan / FAQ

## Teknologi dan fitur yang dipertahankan
- PHP Native + MySQL (XAMPP)
- Login dan pendaftaran mandiri khusus siswa
- Akun guru menggunakan role `teacher`
- Kuis 5 soal per bab, penilaian dihitung dan disimpan oleh server
- Riwayat hasil belajar siswa
- Dashboard guru: daftar siswa, rekap kuis, pertanyaan, dan refleksi
- Form Tanya Guru dan refleksi belajar
- Paket latihan Excel dan ringkasan PDF

## Pemasangan
1. Backup folder `C:\xampp\htdocs\belajar-spreadsheet`.
2. Ekstrak folder `belajar-spreadsheet` dari ZIP ini ke `C:\xampp\htdocs\`.
3. Pertahankan database lama; tidak perlu import ulang jika tabel sudah tersedia.
4. Pastikan Apache dan MySQL berjalan.
5. Buka `http://localhost/belajar-spreadsheet/`.
6. Lakukan hard refresh dengan `Ctrl + Shift + R`.
7. Jika browser masih menampilkan cache lama, buka DevTools > Application > Service Workers, pilih Unregister, lalu Application > Storage > Clear site data dan muat ulang.

## Akun demo
Jika akun demo belum ada, jalankan `http://localhost/belajar-spreadsheet/setup-demo.php` dari localhost. Setelah selesai, hapus file `setup-demo.php`.

- Siswa: `siswa.demo@spreadsheet.test` / `SiswaDemo123!`
- Guru: `guru.demo@spreadsheet.test` / `GuruDemo123!`

Catatan: pengujian sintaks PHP dan JavaScript telah dilakukan. Koneksi MySQL dan pengujian alur di browser XAMPP perlu dilakukan pada komputer pengguna.
