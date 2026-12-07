# NetTrack
### Sistem Informasi Pengelolaan Instalasi WiFi

NetTrack adalah aplikasi berbasis web yang dirancang untuk membantu pengelolaan operasional layanan internet dan instalasi WiFi. Aplikasi ini menyediakan sistem manajemen terintegrasi untuk mengelola pelanggan, teknisi, instalasi, pemeliharaan jaringan, inventaris perangkat, transaksi, hingga laporan operasional.

NetTrack memiliki antarmuka dashboard modern dengan sistem autentikasi dan pembagian hak akses berdasarkan peran pengguna (Role-Based Access Control).

---

## ✨ Fitur Utama

### 1. Dashboard
- Menampilkan ringkasan data operasional.
- Statistik pelanggan, teknisi, instalasi, dan maintenance.
- Informasi aktivitas dan kondisi sistem.
- Tampilan informasi dalam bentuk kartu statistik.

### 2. Manajemen Pelanggan
- Menambahkan data pelanggan.
- Mengubah informasi pelanggan.
- Menghapus data pelanggan.
- Melihat daftar pelanggan yang terdaftar.

### 3. Manajemen Teknisi
- Mengelola data teknisi.
- Memantau informasi teknisi.
- Mengelola status ketersediaan teknisi.

### 4. Manajemen Instalasi
- Mengelola permintaan instalasi WiFi.
- Mencatat informasi pelanggan dan teknisi.
- Memantau status pengerjaan instalasi.
- Mengelola jadwal instalasi.

### 5. Maintenance
- Mencatat aktivitas pemeliharaan jaringan.
- Mengelola laporan gangguan pelanggan.
- Memantau status penanganan gangguan.
- Mencatat teknisi yang bertanggung jawab.

### 6. SLA (Service Level Agreement)
- Memantau target waktu pelayanan.
- Membantu pengawasan penyelesaian pekerjaan.
- Mengelola informasi terkait standar pelayanan.

### 7. Manajemen Paket Internet
- Mengelola daftar paket internet.
- Menyimpan informasi paket layanan.
- Mengelola informasi harga dan kecepatan internet.

### 8. Manajemen Prospek
- Mencatat calon pelanggan.
- Memantau proses komunikasi dengan calon pelanggan.
- Mengelola status prospek pelanggan.

### 9. Manajemen Inventaris
- Mengelola data perangkat dan barang.
- Memantau jumlah persediaan.
- Mengetahui kondisi stok barang.

### 10. Barang Masuk dan Keluar
- Mencatat barang masuk.
- Mencatat barang keluar.
- Mengelola jumlah barang yang digunakan.
- Menyimpan riwayat pergerakan barang.

### 11. Riwayat Stok
- Menampilkan riwayat perubahan stok.
- Mencatat jenis transaksi barang.
- Menampilkan jumlah dan tanggal perubahan stok.

### 12. Manajemen Tagihan dan Pembayaran
- Mengelola data tagihan pelanggan.
- Mencatat transaksi pembayaran.
- Memantau status pembayaran.
- Mengelola informasi invoice.

### 13. Laporan
- Menampilkan ringkasan data operasional.
- Menyediakan informasi instalasi dan maintenance.
- Menampilkan jumlah pelanggan.
- Menghitung total pendapatan dari pembayaran terverifikasi.

### 14. Manajemen Pengguna
- Mengelola akun pengguna aplikasi.
- Menambahkan pengguna baru.
- Mengubah informasi pengguna.
- Menghapus akun pengguna.

### 15. Pengaturan Sistem
- Menyediakan halaman pengaturan aplikasi.
- Mendukung pengelolaan konfigurasi sistem.

---

## 👥 Role dan Hak Akses

NetTrack menggunakan sistem pembagian hak akses berdasarkan tiga jenis pengguna.

| Role | Deskripsi |
|---|---|
| Master Admin | Memiliki akses penuh terhadap seluruh fitur aplikasi. |
| Admin CS | Berfokus pada pengelolaan pelanggan, prospek, paket, instalasi, dan administrasi layanan. |
| Teknisi | Berfokus pada instalasi, maintenance, SLA, inventaris, dan laporan operasional. |

Setiap role memiliki menu yang disesuaikan dengan tanggung jawabnya.

---

## 🛠️ Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| HTML5 | Membangun struktur halaman web. |
| CSS3 | Mengatur tampilan, layout, animasi, dan responsivitas. |
| JavaScript | Mengelola logika aplikasi dan interaksi pengguna. |
| LocalStorage | Menyimpan data aplikasi secara lokal di browser. |
| Google Fonts (Inter) | Menggunakan tipografi pada antarmuka aplikasi. |
| SVG | Menampilkan ikon dan elemen visual. |

---

## 🎨 Desain Antarmuka

NetTrack menggunakan konsep dashboard modern dengan perpaduan warna biru, putih, dan navy.

Beberapa elemen desain yang diterapkan:
- Modern dashboard layout.
- Sidebar navigation.
- Responsive interface.
- Card-based statistics.
- Modal form.
- Toast notification.
- Hover effects dan smooth transitions.
- Status badges.
- Animated login interface.

---

## 📁 Struktur File

```text
NetTrack/
│
├── index.html      # Struktur halaman dan komponen aplikasi
├── style.css       # Styling dan desain antarmuka
├── script.js       # Logika aplikasi dan pengelolaan data
│
└── README.md       # Dokumentasi proyek
```

---

## 🚀 Cara Menjalankan

NetTrack merupakan aplikasi berbasis HTML, CSS, dan JavaScript sehingga dapat dijalankan langsung melalui browser.

**Langkah-langkah:**

1. Download atau clone repository ini.
2. Ekstrak folder proyek jika berbentuk ZIP.
3. Pastikan file `index.html`, `style.css`, dan `script.js` berada dalam satu folder.
4. Buka file `index.html` menggunakan browser.
5. Login menggunakan salah satu akun demo yang tersedia.

Tidak diperlukan instalasi database atau backend server untuk menjalankan versi ini.

---

## 🔐 Akun Demo

Gunakan akun berikut untuk mencoba aplikasi:

| Role | Username | Password |
|---|---|---|
| Master Admin | `master` | `master123` |
| Admin CS | `cs` | `cs123` |
| Teknisi | `teknisi` | `teknisi123` |

**Catatan:** Akun tersebut merupakan kredensial demo yang tersimpan dalam kode JavaScript. Sistem autentikasi ini ditujukan untuk simulasi dan pembelajaran, bukan untuk keamanan produksi.

---

## 💾 Penyimpanan Data

Aplikasi menggunakan browser LocalStorage sebagai media penyimpanan data.

Karakteristik penyimpanan:
- Data tersimpan pada browser yang digunakan.
- Data tetap tersedia setelah halaman dimuat ulang.
- Data tidak otomatis tersinkronisasi antarperangkat.
- Menghapus data browser dapat menyebabkan data aplikasi hilang.

NetTrack juga menyediakan data awal untuk keperluan demonstrasi aplikasi.

---

## ⚠️ Batasan Sistem

NetTrack saat ini merupakan aplikasi frontend berbasis HTML, CSS, dan JavaScript.

Beberapa batasan versi ini:
- Belum menggunakan database server seperti MySQL atau MariaDB.
- Belum memiliki backend API.
- Autentikasi masih berbasis JavaScript di sisi browser.
- Penyimpanan data menggunakan LocalStorage.
- Belum mendukung sinkronisasi data secara online antar pengguna.

Untuk implementasi produksi, diperlukan backend, database terpusat, autentikasi server-side, dan pengamanan data yang lebih baik.

---

## 🎯 Tujuan Pengembangan

NetTrack dikembangkan sebagai proyek sistem informasi untuk mensimulasikan pengelolaan operasional perusahaan penyedia layanan internet (ISP), mulai dari administrasi pelanggan hingga pekerjaan teknisi lapangan.

Proyek ini juga menjadi sarana penerapan konsep pengembangan web, pengelolaan data, JavaScript, desain antarmuka, serta sistem informasi berbasis dashboard.

---

## 👨‍💻 Developer

**Eurico Daru Lumintang**

IT Enthusiast | Network Technician | Informatics Student

Project: **NetTrack – Sistem Informasi Pengelolaan Instalasi WiFi**

---

*Built for learning, experimentation, and web development practice.*
