# Belajar Spreadsheet Itu Seru! — XAMPP (PHP Native + MySQL)

## A. Kebutuhan
- XAMPP dengan Apache, PHP 8.1+ (disarankan 8.2+) dan MySQL/MariaDB.
- Browser modern.
- Microsoft Excel atau aplikasi spreadsheet untuk lembar praktik.

## B. Instalasi lokal
1. Ekstrak folder `belajar_spreadsheet` ke `C:\xampp\htdocs\`.
2. Buka XAMPP Control Panel, aktifkan **Apache** dan **MySQL**.
3. Buka `http://localhost/phpmyadmin`.
4. Pilih menu **Import**, pilih `database/belajar_spreadsheet.sql`, lalu klik **Import/Go**.
5. Periksa `config/database.php`. Default XAMPP biasanya user `root` dan password kosong. Ubah bila instalasi lokal Anda berbeda.
6. Buka `http://localhost/belajar_spreadsheet/` (jika nama folder Anda `belajar-spreadsheet`, gunakan nama itu pada URL).
7. Daftar akun siswa melalui menu **Akun**. Akun pendaftar otomatis mendapat role `student`.

## C. Membuat akun guru
Pendaftaran publik tidak menyediakan pilihan guru. Buat akun melalui formulir pendaftaran biasa, kemudian buka phpMyAdmin > database `belajar_spreadsheet` > tabel `users`, atau jalankan SQL berikut di tab SQL:

```sql
UPDATE users SET role='teacher' WHERE email='guru@sekolah.sch.id';
```

Keluar dari akun, lalu masuk kembali agar role baru terbaca pada session. Jangan membagikan akses phpMyAdmin kepada siswa.

## D. Fitur
- Materi tiga bab, video player dan subtitle WebVTT.
- Latihan mandiri dengan file Excel dan ringkasan PDF.
- Kuis lima soal per bab (15 soal) dinilai di sisi server.
- Skor otomatis, pembahasan, dan remedial jika skor < 70.
- Pendaftaran dan login siswa.
- Dashboard guru: daftar siswa, hasil kuis, pertanyaan, dan refleksi.
- Tanya Guru dan jawaban guru.
- Data terpusat pada MySQL.
- Ekspor nilai dapat dilakukan melalui phpMyAdmin atau dikembangkan lebih lanjut.

## E. Menambahkan video
Rekam layar sendiri sesuai `docs/NASKAH_VIDEO_DAN_PANDUAN_PRODUKSI.md`, lalu simpan:
- `assets/videos/bab1.mp4`
- `assets/videos/bab2.mp4`
- `assets/videos/bab3.mp4`

Caption sudah tersedia pada `assets/captions/`. Video MP4 tidak disertakan karena harus berupa rekaman asli proses demonstrasi spreadsheet.

## F. Catatan keamanan
- Password disimpan menggunakan `password_hash()` dan diverifikasi dengan `password_verify()`.
- Query database menggunakan PDO prepared statements.
- Session ID diperbarui setelah login.
- Endpoint mengharuskan CSRF token.
- Hak akses dashboard dan endpoint guru diperiksa di server.
- Pendaftaran publik selalu membuat role `student`; promosi guru hanya melalui database.
- Untuk deployment publik, gunakan HTTPS, password MySQL yang kuat, backup database, batasi pendaftaran sesuai kebijakan sekolah, dan jangan memakai konfigurasi default XAMPP di server produksi.

## G. Batasan implementasi
Aplikasi lokal dapat dipakai pada komputer yang menjalankan XAMPP. Agar beberapa perangkat siswa mengakses satu database, XAMPP harus berjalan pada komputer server yang dapat dijangkau jaringan lokal, firewall dan alamat IP harus diatur, serta server harus tetap menyala. XAMPP ditujukan untuk pengembangan lokal; untuk penggunaan internet publik, gunakan hosting/server PHP-MySQL yang dikelola dengan aman.


## Akun demo untuk uji coba
Setelah database diimpor dan koneksi MySQL benar:
1. Buka `http://localhost/belajar_spreadsheet/setup-demo.php` (sesuaikan URL dengan nama folder Anda).
2. Halaman akan membuat atau memperbarui password dan peran dua akun demo.
3. Login dengan akun berikut:

| Peran | Email | Password |
|---|---|---|
| Guru | `guru.demo@spreadsheet.test` | `GuruDemo123!` |
| Siswa | `siswa.demo@spreadsheet.test` | `SiswaDemo123!` |

Jika sebelumnya akun demo sudah ada tetapi password tidak cocok, jalankan setup-demo.php sekali lagi untuk menyamakan password demo.
**Segera hapus `setup-demo.php` setelah akun demo dibuat.** Script hanya menerima akses dari localhost, tetapi tetap tidak boleh dibiarkan di server produksi.


## Alur akun dan penilaian
- Siswa mendaftar sendiri melalui halaman Akun, atau login dengan akun siswa yang sudah dibuat.
- Setelah login sebagai siswa, siswa membuka Materi, mempelajari bab, lalu mengerjakan kuis lima soal.
- Jawaban dinilai di server dan hasilnya disimpan pada tabel `quiz_attempts` berdasarkan ID siswa yang sedang login.
- Siswa melihat riwayatnya di menu Hasil.
- Guru login menggunakan akun ber-role `teacher`, membuka Dashboard Guru, lalu melihat daftar siswa dan seluruh hasil kuis.
- Endpoint kuis hanya menerima akun ber-role `student`; endpoint dashboard guru hanya menerima akun `teacher`.
