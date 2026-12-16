# Premium Digital Store

**Platform penjualan produk digital berbasis web** yang dikembangkan untuk memudahkan pelanggan melihat katalog, membeli produk digital, dan mengelola pesanan. Sistem juga menyediakan fitur administrasi untuk mengelola produk dan pesanan.

## Teknologi yang Digunakan

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, FastAPI
- **Database:** SQLite untuk pengembangan awal dan dapat dikonfigurasi menggunakan MySQL
- **ORM:** SQLAlchemy
- **Database Migration:** Alembic
- **Testing:** Pytest

## Fitur Aplikasi

### Pelanggan
- Menampilkan katalog produk digital.
- Melihat informasi dan detail produk.
- Mencari produk dan melakukan filter berdasarkan kategori.
- Registrasi dan autentikasi pelanggan.
- Membuat dan melihat pesanan.

### Administrator
- Mengelola data produk.
- Mengelola pesanan pelanggan.
- Mengunggah gambar produk.
- Mengakses halaman administrasi.

### Backend dan Database
- REST API menggunakan FastAPI.
- Pengelolaan data menggunakan SQLAlchemy.
- Migrasi struktur database menggunakan Alembic.
- Endpoint pemeriksaan kesehatan aplikasi.
- Dokumentasi API melalui Swagger UI.

## Struktur Proyek

```text
premium-digital-store/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── main.py
│   ├── migrations/
│   │   └── versions/
│   ├── tests/
│   ├── uploads/
│   ├── .env.example
│   ├── alembic.ini
│   └── requirements.txt
├── docs/
├── frontend/
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── account.html
│   └── admin.html
├── .gitignore
└── README.md
```

## Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan perangkat sudah memiliki:

- Python 3.11 atau versi lebih baru.
- pip.
- Git.
- Browser modern.
- SQLite atau MySQL sesuai konfigurasi database.

## Cara Menjalankan Aplikasi di macOS

### 1. Clone repository

```bash
git clone https://github.com/fikh23/premium-digital-store.git
```

Masuk ke folder proyek:

```bash
cd premium-digital-store
```

### 2. Masuk ke folder backend

```bash
cd backend
```

### 3. Buat virtual environment

```bash
python3 -m venv .venv
```

Aktifkan virtual environment:

```bash
source .venv/bin/activate
```

### 4. Install dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 5. Konfigurasi environment

Salin file konfigurasi:

```bash
cp .env.example .env
```

Sesuaikan konfigurasi database dan variabel environment lain berdasarkan kebutuhan aplikasi.

**Penting:** Jangan mengunggah file `.env` yang berisi informasi rahasia ke repository publik.

### 6. Jalankan backend

```bash
uvicorn app.main:app --reload --port 8001
```

### 7. Akses aplikasi

- Backend API: http://127.0.0.1:8001
- Dokumentasi API: http://127.0.0.1:8001/docs
- Health Check: http://127.0.0.1:8001/api/health
- Daftar Produk: http://127.0.0.1:8001/api/products

Frontend tersedia di folder `frontend`. Jalankan melalui server web yang sesuai dengan konfigurasi frontend dan backend.

## Database dan Migrasi

Aplikasi menggunakan SQLAlchemy untuk pengelolaan database dan Alembic untuk migrasi struktur tabel.

File migrasi yang tersedia:

1. `0001_create_products.py` — pembuatan tabel produk.
2. `0002_create_orders.py` — pembuatan tabel pesanan.
3. `0003_add_product_image.py` — penambahan gambar produk.
4. `0004_create_customers.py` — pembuatan tabel pelanggan.
5. `0005_link_orders_to_customers.py` — relasi pesanan dengan pelanggan.

Untuk menjalankan migrasi, gunakan:

```bash
alembic upgrade head
```

Pastikan konfigurasi database sudah benar sebelum menjalankan migrasi.

## Menjalankan Pengujian

Dari folder `backend` dengan virtual environment aktif:

```bash
pytest -q
```

Perintah tersebut menjalankan pengujian yang tersedia di folder `backend/tests`.

## Status Pengembangan

| Fitur | Status |
|---|---|
| Landing page dark theme | Tersedia |
| Katalog produk | Tersedia |
| Pencarian dan filter produk | Tersedia |
| Backend API FastAPI | Tersedia |
| Database SQLAlchemy | Tersedia |
| Registrasi dan autentikasi pelanggan | Implementasi tersedia |
| Pengelolaan pesanan | Implementasi tersedia |
| Halaman admin | Tersedia |
| Pengelolaan produk oleh admin | Implementasi tersedia |
| Pengelolaan pesanan oleh admin | Implementasi tersedia |
| Upload gambar produk | Implementasi tersedia |
| Migrasi database Alembic | Tersedia |
| Integrasi payment gateway | Belum dikonfirmasi aktif |
| Verifikasi pembayaran otomatis | Belum dikonfirmasi aktif |
| Pengiriman produk melalui email otomatis | Belum dikonfirmasi aktif |
| Deployment production | Belum dilakukan |

## Catatan Pengembangan

Premium Digital Store masih dalam tahap pengembangan. Keberadaan modul atau endpoint di dalam kode belum tentu berarti seluruh alur bisnis sudah siap digunakan dalam lingkungan produksi.

Sebelum aplikasi digunakan untuk transaksi sungguhan, diperlukan pengujian menyeluruh terhadap autentikasi, otorisasi admin, pengelolaan pesanan, keamanan data, integrasi pembayaran, verifikasi webhook, serta pengiriman produk digital.

## Repository

GitHub: https://github.com/fikh23/premium-digital-store

---

**Premium Digital Store**  
Platform Penjualan Produk Digital Berbasis Web.
