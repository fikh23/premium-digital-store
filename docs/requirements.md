# Spesifikasi Kebutuhan — Premium Digital Store (Draft 0.1)

## 1. Tujuan
Membangun marketplace web untuk menjual lisensi software dan produk digital yang distribusinya diizinkan, dengan pembayaran otomatis melalui payment gateway dan pengiriman instruksi/file melalui email setelah pembayaran terverifikasi.

## 2. Aktor
- Pengunjung: melihat, mencari, dan memfilter katalog.
- Pelanggan: membuat akun, checkout, membayar, melihat pesanan, menerima email.
- Admin: mengelola katalog, harga, ketersediaan, pesanan, dan layanan pelanggan.
- Payment gateway: memproses pembayaran dan mengirim webhook status transaksi.
- Email provider: mengirim konfirmasi pesanan dan instruksi produk.

## 3. Kebutuhan fungsional
- FR-01: Sistem menampilkan daftar produk aktif beserta kategori, deskripsi, harga, dan informasi lisensi.
- FR-02: Pengunjung dapat mencari produk dan memfilter berdasarkan kategori.
- FR-03: Pelanggan dapat mendaftar, login, dan mengelola profil.
- FR-04: Pelanggan dapat memasukkan produk ke keranjang dan membuat pesanan.
- FR-05: Sistem menghitung total harga di sisi server; harga dari browser tidak dipercaya.
- FR-06: Sistem membuat transaksi pembayaran melalui payment gateway.
- FR-07: Status paid hanya boleh ditetapkan setelah webhook terverifikasi dan diproses secara idempoten.
- FR-08: Sistem mengirim email konfirmasi dan instruksi/file yang sesuai setelah pembayaran terverifikasi.
- FR-09: Pelanggan dapat melihat riwayat dan status pesanan.
- FR-10: Admin dapat membuat, membaca, memperbarui, dan menonaktifkan produk.
- FR-11: Admin dapat melihat pesanan dan menangani permintaan dukungan.
- FR-12: Sistem mencatat kejadian penting untuk audit dan penanganan masalah.

## 4. Kebutuhan nonfungsional
- NFR-01: Password disimpan dengan hash yang sesuai, tidak pernah disimpan sebagai teks biasa.
- NFR-02: Semua endpoint admin memerlukan autentikasi dan otorisasi.
- NFR-03: Semua koneksi produksi menggunakan HTTPS.
- NFR-04: Rahasia dan kredensial disimpan di environment/secret manager, bukan repository.
- NFR-05: Validasi input, pembatasan ukuran payload, dan penanganan error diterapkan.
- NFR-06: Webhook pembayaran diverifikasi, idempoten, dan tidak mengandalkan redirect browser.
- NFR-07: Email hanya mengirim akses/instruksi yang sah; hindari mengirim password pihak ketiga.
- NFR-08: Database memiliki backup dan prosedur pemulihan.
- NFR-09: Antarmuka responsif pada perangkat desktop dan mobile.

## 5. Aturan bisnis
- Hanya produk yang sah dan diizinkan untuk dijual/distribusikan yang dapat diterbitkan.
- Harga final dihitung ulang dari database saat checkout.
- Pesanan tidak dipenuhi sebelum status pembayaran diverifikasi.
- Kunci lisensi/tautan unduhan sensitif tidak ditampilkan secara publik.
- Pengiriman ulang email harus aman dan tercatat.

## 6. Batasan versi awal
Versi 0.1 berisi landing page dan katalog baca-saja. Login, checkout, payment gateway, email, admin, dan deployment akan dibuat pada tahap berikutnya.

## 7. Kriteria penerimaan awal
- Halaman utama dapat dibuka di browser.
- Katalog mengambil data dari endpoint FastAPI.
- Pencarian dan filter kategori berfungsi.
- Endpoint health mengembalikan status ok.
- Test endpoint health lulus.
