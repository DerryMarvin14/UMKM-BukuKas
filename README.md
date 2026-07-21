# BukuKas — Aplikasi Pencatatan Keuangan Pribadi UMKM

Aplikasi pencatatan pemasukan & pengeluaran untuk UMKM, dibangun dengan
**Django + Django REST Framework** (backend) dan **HTML/CSS/JS + Axios** (frontend).

## Fitur

- **Autentikasi**: Register, Login, Logout (Token Authentication)
- **Kategori**: CRUD kategori pemasukan & pengeluaran (per user)
- **Transaksi**: CRUD transaksi, filter berdasarkan tipe & kategori
- **Dashboard**: ringkasan saldo, total pemasukan/pengeluaran, grafik per kategori, filter tanggal
- **Django Admin**: kelola semua data lewat panel admin
- **Unit test**: 10 test mencakup auth, isolasi data antar user, validasi, dan perhitungan summary

## Struktur Proyek

```
keuangan_umkm/
├── core/                   # App utama (models, views, serializers, tests)
│   ├── models.py           # Category, Transaction
│   ├── serializers.py
│   ├── views.py            # API views + halaman frontend
│   ├── urls.py
│   ├── admin.py
│   └── tests.py
├── keuangan_umkm/           # Settings project
│   ├── settings.py
│   └── urls.py
├── templates/               # Halaman HTML (base, index, dashboard, dll)
├── static/
│   ├── css/style.css
│   └── js/                  # api.js, auth.js, app.js, dashboard.js, transactions.js, categories.js
├── requirements.txt
└── manage.py
```

## Cara Menjalankan

### 1. Buat virtual environment & install dependency

```bash
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Migrasi database

```bash
python manage.py migrate
```

### 3. (Opsional) Buat akun admin untuk Django Admin

```bash
python manage.py createsuperuser
```

### 4. Jalankan server

```bash
python manage.py runserver
```

Buka **http://127.0.0.1:8000/** di browser. Daftar akun baru lewat tab "Daftar", lalu login.

Django Admin ada di **http://127.0.0.1:8000/admin/** (pakai akun superuser).

### 5. Menjalankan unit test

```bash
python manage.py test core -v 2
```

## API Endpoints

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/auth/register/` | Daftar akun baru |
| POST | `/api/auth/login/` | Login, dapat token |
| POST | `/api/auth/logout/` | Logout |
| GET/POST | `/api/categories/` | List / buat kategori |
| GET/PUT/DELETE | `/api/categories/{id}/` | Detail / ubah / hapus kategori |
| GET/POST | `/api/transactions/` | List (bisa filter `?type=&category=&start=&end=`) / buat transaksi |
| GET/PUT/DELETE | `/api/transactions/{id}/` | Detail / ubah / hapus transaksi |
| GET | `/api/summary/` | Ringkasan saldo & breakdown per kategori |

Semua endpoint (kecuali register & login) butuh header:
`Authorization: Token <token>`

## Rubrik yang Terpenuhi

- **Backend**: MVT (mirip MVC) Django, REST API (DRF), Migration, Authentication (Token-based), Database Management (ORM + Admin), Testing (10 unit test)
- **Frontend**: SPA-feel dengan Fetch/Axios, halaman dinamis tanpa reload penuh, integrasi penuh ke REST API
- **Integrasi**: Frontend memanggil semua endpoint backend secara real-time (CRUD, filter, chart)
