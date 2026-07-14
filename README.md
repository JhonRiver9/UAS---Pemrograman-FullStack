# Eco-Share UAS — Full Stack VueJS + Express + MySQL

Project ini merupakan pengembangan lanjutan dari backend UTS Eco-Share. Paket sudah berisi:

- Backend REST API Express dan MySQL.
- JWT authentication.
- Role access `pemilik` dan `penyewa`.
- Frontend Vue 3 yang mobile-responsive.
- CRUD barang pemilik.
- Pengajuan, persetujuan, penolakan, pembatalan, dan pengembalian barang.
- Reservasi stok menggunakan database transaction dan `SELECT ... FOR UPDATE`.
- Riwayat status transaksi.
- Unified error handling.
- Unit test dasar frontend dan backend.
- Environment variables dan contoh Git workflow.

## Persyaratan

- Node.js 20 atau lebih baru.
- MySQL 8 / MariaDB yang mendukung InnoDB.
- npm.

## Cara Menjalankan

### 1. Install dependency utama

```bash
npm install
```

### 2. Install dependency backend dan frontend

```bash
npm run setup
```

File `.env` lokal sudah disertakan dengan konfigurasi umum XAMPP:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=eco_share_uas
```

Ubah `backend/.env` bila password atau port MySQL berbeda.

### 3. Pastikan MySQL aktif, lalu siapkan database

```bash
npm run db:setup
```

Perintah ini membuat database, tabel, dua akun demo, dan empat barang contoh.

### 4. Jalankan backend dan frontend bersamaan

```bash
npm run dev
```

Buka:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

## Akun Demo

| Role | Email | Password |
|---|---|---|
| Pemilik | `pemilik@ecoshare.test` | `password123` |
| Penyewa | `penyewa@ecoshare.test` | `password123` |

## Testing dan Review

```bash
npm test
npm run lint
npm run build
```

## Endpoint Utama

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Barang

- `GET /api/items`
- `GET /api/items/:id`
- `GET /api/items/owner/mine`
- `POST /api/items`
- `PUT /api/items/:id`
- `DELETE /api/items/:id`

### Transaksi

- `POST /api/rentals`
- `GET /api/rentals/my`
- `GET /api/rentals/owner`
- `PATCH /api/rentals/:id/cancel`
- `PATCH /api/rentals/:id/approve`
- `PATCH /api/rentals/:id/reject`
- `PATCH /api/rentals/:id/return`
- `GET /api/rentals/:id/history`

## Contoh Git Workflow

```bash
git init
git add .
git commit -m "chore: initialize Eco-Share UAS project"

git checkout -b feat/authentication
git add .
git commit -m "feat(auth): implement login and role access"

git checkout -b feat/transactions
git add .
git commit -m "feat(rental): implement rental transaction workflow"

git checkout main
git merge feat/authentication
git merge feat/transactions

git add .
git commit -m "fix(api): unify application error handling"
```

> Jangan memasukkan `node_modules` dan file rahasia production ke repository. Untuk pengumpulan, pastikan repository dapat diakses oleh dosen.
