# OpenJob RESTful API V1

RESTful API untuk pengelolaan proses rekrutmen internal perusahaan yang dibangun menggunakan **Node.js**, **Express.js**, dan **PostgreSQL**. API ini menangani registrasi dan autentikasi pengguna berbasis JWT, manajemen data perusahaan, kategori, lowongan kerja (termasuk pencarian berbasis query parameter), lamaran kerja, penyimpanan lowongan (*bookmarks*), serta akses data profil pengguna yang sedang login.

## Tech Stack & Arsitektur

- **Runtime & Framework:** Node.js, Express.js
- **Database & Migration:** PostgreSQL, `node-pg-migrate`, `pg`
- **Autentikasi & Keamanan:** JSON Web Token (`jsonwebtoken` — *access token* & *refresh token*), `bcryptjs`
- **Validasi Data:** `joi`
- **Struktur Proyek:** Terpisah menjadi lapisan `api` (routes & handler), `services` (logika bisnis & query database), `validators` (skema Joi), `middlewares` (autentikasi, validasi, dan *error handling*), `exceptions`, `utils`, serta `migrations`.

## Entity Relationship Diagram (ERD)

Skema database terdiri dari 7 tabel utama (`users`, `authentications`, `companies`, `categories`, `jobs`, `applications`, dan `bookmarks`) dengan relasi antar entitas yang dapat dilihat pada berkas [`ERD-OpenJob-versi-1.png`](./ERD-OpenJob-versi-1.png).

## Environment Variables

Salin berkas `.env.example` menjadi `.env`, lalu sesuaikan nilainya dengan konfigurasi server dan database PostgreSQL kamu:

```env
HOST=localhost
PORT=3000
PGUSER=postgres
PGPASSWORD=your_password
PGDATABASE=openjob_db
PGHOST=localhost
PGPORT=5432
ACCESS_TOKEN_KEY=your_access_token_secret
REFRESH_TOKEN_KEY=your_refresh_token_secret
```

## Cara Menjalankan Aplikasi

1. Pasang seluruh *dependencies*:
   ```bash
   npm install
   ```
2. Pastikan database PostgreSQL sudah aktif dan buat database sesuai nilai `PGDATABASE` (misalnya `openjob_db`).
3. Jalankan migrasi skema tabel menggunakan `node-pg-migrate`:
   ```bash
   npm run migrate up
   ```
4. Jalankan server dalam mode pengembangan:
   ```bash
   npm run start:dev
   ```

## Ringkasan Endpoint API

### Public Endpoints
- `POST /users` — Registrasi akun pengguna baru
- `GET /users/:id` — Mengambil detail pengguna berdasarkan ID
- `GET /companies`, `GET /companies/:id` — Melihat daftar dan detail perusahaan
- `GET /categories`, `GET /categories/:id` — Melihat daftar dan detail kategori
- `GET /jobs` — Melihat daftar lowongan (mendukung query `?title=` dan `?company-name=`)
- `GET /jobs/:id`, `GET /jobs/company/:companyId`, `GET /jobs/category/:categoryId` — Detail lowongan dan filter berdasarkan perusahaan atau kategori
- `POST /authentications` — Login dan mendapatkan *access token* serta *refresh token*
- `PUT /authentications` — Memperbarui *access token* menggunakan *refresh token*

### Protected Endpoints (`Authorization: Bearer <accessToken>`)
- `DELETE /authentications` — Logout / menghapus *refresh token*
- `POST /companies`, `PUT /companies/:id`, `DELETE /companies/:id` — Kelola data perusahaan
- `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` — Kelola data kategori
- `POST /jobs`, `PUT /jobs/:id`, `DELETE /jobs/:id` — Kelola data lowongan
- `POST /applications`, `GET /applications`, `GET /applications/:id`, `GET /applications/user/:userId`, `GET /applications/job/:jobId`, `PUT /applications/:id`, `DELETE /applications/:id` — Kelola lamaran kerja
- `POST /jobs/:jobId/bookmark`, `GET /jobs/:jobId/bookmark/:id`, `DELETE /jobs/:jobId/bookmark`, `GET /bookmarks` — Kelola *bookmark* lowongan
- `GET /profile`, `GET /profile/applications`, `GET /profile/bookmarks` — Melihat profil, riwayat lamaran, dan *bookmark* pengguna yang sedang login