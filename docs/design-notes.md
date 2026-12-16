# Catatan Desain Awal

## Brand
Nama final belum ditentukan. UI memakai label kerja “Premium Digital Store” yang harus diganti setelah nama dan domain dipilih.

## Visual
- Tema: dark premium
- Warna dasar: navy/hitam (#080b12)
- Aksen: biru (#8cb4ff) dan ungu (#b7a2ff)
- Tipografi: Manrope untuk judul, DM Sans untuk isi
- Komponen: header sticky, hero, value propositions, kategori, pencarian, product cards, how-it-works, CTA, footer

## Halaman yang direncanakan
1. Beranda dan katalog
2. Detail produk
3. Registrasi/login
4. Keranjang dan checkout
5. Halaman status pembayaran
6. Riwayat pesanan pelanggan
7. Dashboard admin
8. Kebijakan privasi, syarat layanan, kebijakan refund, dan kontak

## Alur transaksi target
Pilih produk → checkout → server membuat order pending → payment gateway membuat pembayaran → gateway mengirim webhook → server memverifikasi signature dan status → order menjadi paid → sistem mengirim email instruksi produk → pelanggan dapat melihat status di dashboard.

Redirect kembali dari halaman pembayaran tidak boleh menjadi satu-satunya bukti pembayaran. Webhook perlu diverifikasi dan diproses secara idempoten.
