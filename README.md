# Premium Digital Store — starter project

Starter MVP untuk marketplace lisensi software dan produk digital yang memiliki hak distribusi. Brand masih placeholder dan bisa diganti setelah nama final dipilih.

## Teknologi
- Frontend: HTML, CSS, JavaScript
- Backend: FastAPI
- Database: SQLAlchemy 2 + SQLite untuk uji coba pertama, dapat dialihkan ke MySQL
- Migrasi: Alembic (dependensi/config awal tersedia)
- Testing: Pytest

## Menjalankan di macOS

1. Pastikan Python 3.11+ tersedia:
   ```bash
   python3 --version
   ```
2. Masuk ke folder backend:
   ```bash
   cd premium-digital-store/backend
   python3 -m venv .venv
   source .venv/bin/activate
   python -m pip install --upgrade pip
   pip install -r requirements.txt
   cp .env.example .env
   ```
3. Jalankan aplikasi:
   ```bash
   uvicorn app.main:app --reload
   ```
4. Buka browser:
   - Website: http://127.0.0.1:8000
   - Health check: http://127.0.0.1:8000/api/health
   - Daftar produk JSON: http://127.0.0.1:8000/api/products
   - Dokumentasi API: http://127.0.0.1:8000/docs

Database SQLite dan empat produk contoh dibuat otomatis saat aplikasi pertama dijalankan. Data katalog ini hanya data dummy untuk development, bukan penawaran produk sungguhan.

## Menjalankan test
Dari folder `backend`, dengan virtual environment aktif:
```bash
pytest -q
```

## Beralih ke MySQL
1. Buat database dan user MySQL khusus aplikasi. Jangan memakai akun root untuk aplikasi produksi.
2. Ubah `DATABASE_URL` di `backend/.env`, contoh:
   ```env
   DATABASE_URL=mysql+pymysql://store_user:KATA_SANDI@127.0.0.1:3306/premium_store?charset=utf8mb4
   ```
3. Restart aplikasi.

Untuk tahap awal, aplikasi memanggil `Base.metadata.create_all()` agar demo langsung berjalan. Sebelum produksi, kita akan menggantinya dengan alur migrasi Alembic yang terkontrol, termasuk membuat `migrations/env.py` dan revision awal.

## Status implementasi awal
- [x] Halaman landing page dark theme responsif
- [x] Katalog produk diambil dari API FastAPI
- [x] Pencarian dan filter kategori di browser
- [x] Endpoint health check dan Swagger UI
- [x] Model Product menggunakan SQLAlchemy
- [x] Database SQLite untuk uji coba cepat; URL MySQL dapat dikonfigurasi
- [ ] Registrasi/login dan role admin
- [ ] Keranjang dan pembuatan order
- [ ] Payment gateway sungguhan dan verifikasi webhook
- [ ] Email transaksional
- [ ] Admin CRUD produk
- [ ] Migrasi Alembic untuk production
- [ ] Security hardening dan deployment

**Penting:** checkout, pembayaran otomatis, dan pengiriman email belum aktif pada starter ini. Jangan menerima pembayaran sungguhan sampai integrasi payment gateway, validasi webhook, proteksi rahasia, dan alur fulfillment diuji.
