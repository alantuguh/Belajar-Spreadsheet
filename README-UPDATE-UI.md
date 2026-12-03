# Pembaruan UI Excel-inspired

- Antarmuka menggunakan bahasa visual spreadsheet: grid sel, formula bar, label fungsi, dan aksen hijau Excel.
- Warna utama tetap biru/navy agar konsisten dengan identitas sebelumnya.
- Saat belum login, menu navigasi menampilkan **Login**.
- Setelah login, menu tersebut berubah menjadi nama akun pengguna.
- Form pendaftaran mandiri hanya membuat akun siswa; guru tetap login dengan akun yang disiapkan administrator.
- Backend PHP Native, MySQL, kuis, nilai, dan data pengguna tetap dipertahankan.

Pasang dengan membackup folder lama, lalu mengganti folder `belajar-spreadsheet` dengan folder dari ZIP ini. Database tidak perlu diimpor ulang. Setelah pemasangan, lakukan hard refresh (Ctrl+Shift+R) dan hapus cache Service Worker lama jika diperlukan.


## Update desain Stitch (4 Desember 2026)
- Beranda diselaraskan dengan desain Stitch yang diberikan: hero dengan maskot Seli, kartu Jelajahi Modul, alur 3 bab, dan unduhan paket luring.
- Semua tautan memakai rute aplikasi yang sudah ada; fitur autentikasi, kuis, API, dan database tidak diganti.
- Navigasi Login otomatis menampilkan nama akun setelah sesi berhasil dimuat.
- Cache Service Worker diberi versi baru agar browser membuang cache UI lama.
