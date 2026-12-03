# Belajar Spreadsheet Itu Seru! — Full Project

## Menjalankan
1. Ekstrak ZIP.
2. Buka folder di Visual Studio Code.
3. Jalankan dengan Live Server atau server statis lokal.
4. Untuk menguji fitur PWA/offline, akses melalui localhost/HTTPS, buka sekali sampai aset tersimpan, lalu uji mode offline.

## Fitur yang tersedia
- Website responsif HTML, CSS, JavaScript tanpa framework.
- Navigasi Beranda, Tujuan, Materi, Latihan & Kuis, Hasil, Bantuan.
- Materi tiga bab sesuai tujuan pembelajaran proposal.
- Kuis 5 soal per bab (15 soal) dengan umpan balik langsung.
- Skor otomatis, ambang ketuntasan 70, pembahasan, dan pengulangan kuis.
- Penyimpanan skor dan pertanyaan pada localStorage browser.
- Ekspor rekap skor ke CSV.
- Formulir Tanya Guru (penyimpanan lokal pada browser).
- Paket latihan Excel dan ringkasan materi PDF.
- Service worker dan manifest untuk cache aset saat offline.

## Batasan penting
Ini adalah full project sisi klien. Skor dan pertanyaan tersimpan di browser/perangkat yang digunakan, bukan otomatis terkirim ke database atau dashboard guru. Agar guru dapat melihat rekap dari banyak siswa, dibutuhkan backend/API dan database (misalnya Supabase/Firebase atau server sekolah), beserta kebijakan privasi dan autentikasi. Jangan menggunakan data pribadi siswa asli sebelum sistem penyimpanan dan izin sekolah disiapkan.

## Catatan materi
Konten disusun mengikuti tiga TP, daftar fungsi, alur kuis lima soal per bab, remedial di bawah 70, paket luring, dan Tanya Guru dalam proposal. Video pembelajaran maksimal tiga menit dan aset tangkapan layar berlisensi sendiri belum disertakan; tambahkan setelah merekam/membuat aset asli.


## Integrasi Supabase (akun, nilai terpusat, dashboard guru)
1. Buat project Supabase.
2. Buka SQL Editor dan jalankan seluruh isi `supabase/schema.sql`.
3. Salin Project URL dan anon/publishable key ke `js/supabase-config.js`.
4. Pada Authentication > Providers, aktifkan Email. Untuk kelas tertutup, pertimbangkan mematikan pendaftaran publik setelah akun siswa dibuat.
5. Buat akun guru melalui Authentication > Users. Ambil UUID guru, lalu jalankan:
   `update public.profiles set role='teacher' where id='UUID_GURU';`
6. Siswa mendaftar melalui menu Akun. Trigger database otomatis membuat profil dengan role student.
7. Deploy folder ini ke hosting HTTPS. Jangan pernah memasukkan service_role key ke kode frontend.

Dashboard guru: login dengan akun teacher lalu buka menu Akun > Dashboard Guru.
Skor kuis dan pertanyaan siswa dikirim ke Supabase jika konfigurasi tersedia. Mode lokal tetap tersedia jika Supabase belum diatur.

## Video dan subtitle
- Caption WebVTT Bab 1–3 sudah disediakan di `assets/captions/`.
- Rekam tiga video MP4 berdurasi maksimal 2:30 sesuai `docs/NASKAH_VIDEO_DAN_PANDUAN_PRODUKSI.md`.
- Simpan sebagai `assets/videos/bab1.mp4`, `bab2.mp4`, dan `bab3.mp4`.
- Setelah menambahkan MP4, deploy ulang. Video tidak disediakan otomatis karena proposal menghendaki rekaman layar buatan pengembang.

## Keamanan dan batasan
- Supabase anon key boleh digunakan di frontend hanya bersama Row Level Security yang benar. Service role key adalah rahasia dan tidak boleh ditaruh di browser.
- Role guru ditetapkan manual oleh pemilik project melalui SQL; siswa tidak dapat memilih role guru saat mendaftar.
- Dashboard guru menampilkan rekap kuis dan pertanyaan. Database juga menyimpan refleksi; dashboard dapat diperluas untuk menampilkan rekap refleksi.
- Belum ada manajemen akun siswa massal atau pengaturan ulang password khusus sekolah.
