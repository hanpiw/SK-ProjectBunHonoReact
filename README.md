# SK-ProjectBunHonoReact

Aplikasi full-stack untuk mengelola data pengguna: REST API dengan **Bun + Hono + Prisma** di backend dan dashboard admin dengan **React + TypeScript + Vite** di frontend.

Proyek ini cocok sebagai starter atau bahan belajar alur autentikasi JWT, validasi request, dan operasi CRUD dari database MySQL sampai UI.

## Fitur

- Registrasi dan login pengguna dengan password yang di-hash memakai `bcryptjs` (kompatibel Node.js dan Bun). Hash Argon2id lama tetap didukung saat backend dijalankan dengan Bun.
- Autentikasi JWT dengan masa berlaku token 1 jam.
- CRUD pengguna yang dilindungi token: lihat daftar, detail, tambah, ubah, dan hapus.
- Validasi body request memakai Zod dengan pesan error berbahasa Indonesia.
- Pengecekan duplikat `email` dan `username` saat registrasi atau tambah/ubah pengguna.
- Frontend React dengan React Router, TanStack Query, Axios, dan Bootstrap.
- Proteksi halaman admin: pengguna yang belum login diarahkan ke halaman login.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | Bun, Hono, Prisma, MySQL, Zod, JWT (`hono/jwt`) |
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, Axios, js-cookie |
| UI | Bootstrap 5 (CDN) dan font Quicksand |
| Database | MySQL atau MariaDB |

## Struktur Proyek

```text
.
├── src/                          # Backend utama (Hono)
│   ├── controllers/              # Logika register, login, dan CRUD user
│   ├── middlewares/              # Validasi body dan verifikasi JWT
│   ├── routes/                   # Definisi endpoint /api
│   ├── schemas/                  # Skema validasi Zod
│   ├── types/                    # Tipe request hasil inferensi Zod
│   ├── utils/                    # Formatter error validasi
│   └── index.ts                  # Entry point Hono, CORS, base path /api
├── prisma/
│   ├── schema.prisma             # Model User dan konfigurasi database
│   ├── migrations/               # Migrasi tabel users
│   └── client/index.ts           # Instance Prisma Client
├── frontend-react-bun-ts/        # Frontend React + TypeScript + Vite
│   └── src/
│       ├── components/           # Sidebar admin
│       ├── context/              # AuthContext berbasis cookie token
│       ├── hooks/                # Hook auth dan CRUD user
│       ├── routes/               # Routing halaman dan proteksi admin
│       ├── services/             # Instance Axios
│       └── views/                # Halaman home, auth, dashboard, users
├── backend-api/                  # Starter Hono terpisah (contoh "Hello Hono!")
├── prisma.config.ts
├── package.json                  # Dependensi backend utama
└── .env                          # Konfigurasi lokal, tidak ikut di-commit
```

> Folder `backend-api/` adalah proyek latihan Hono terpisah dan tidak dipakai oleh frontend utama. Backend yang berjalan untuk aplikasi ini ada di `src/` di root proyek.

## Prasyarat

- [Bun](https://bun.sh/) versi terbaru
- MySQL atau MariaDB yang sedang berjalan
- Git

## Menjalankan Proyek

### 1. Clone dan install dependensi backend

```sh
git clone https://github.com/hanpiw/SK-ProjectBunHonoReact.git
cd SK-ProjectBunHonoReact
bun install
```

### 2. Siapkan database dan file `.env`

Buat database, misalnya:

```sql
CREATE DATABASE sk_project;
```

Lalu buat file `.env` di root proyek:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/sk_project"
JWT_SECRET="ganti-dengan-secret-acak-yang-panjang"
```

Ganti `USER`, `PASSWORD`, dan nama database sesuai lingkungan lokal. `JWT_SECRET` wajib diisi dengan nilai rahasia yang kuat.

### 3. Generate Prisma Client dan jalankan migrasi

```sh
bunx prisma generate
bunx prisma migrate dev
```

Perintah generate perlu dijalankan setelah clone karena folder hasil generate (`prisma/generated`) tidak disimpan di repository.

### 4. Jalankan backend

```sh
bun run --hot src/index.ts
```

Backend berjalan di `http://localhost:3000` dan seluruh route API memakai prefix `/api`.

### 5. Jalankan frontend

Buka terminal lain, lalu:

```sh
cd frontend-react-bun-ts
bun install
bun run dev
```

Buka `http://localhost:5173`. Frontend membaca alamat backend dari `VITE_API_BASE_URL` dan memakai fallback `http://localhost:3000` jika variabel itu belum diisi. Pengaturan Axios ada di `frontend-react-bun-ts/src/services/api.tsx`.

## Endpoint API

Semua endpoint mengembalikan JSON dengan format umum:

```json
{
  "success": true,
  "message": "Pesan respons",
  "data": {}
}
```

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `POST` | `/api/register` | Publik | Registrasi pengguna baru |
| `POST` | `/api/login` | Publik | Login dan mendapatkan token JWT |
| `GET` | `/api/users` | Bearer token | Ambil semua pengguna, urut dari ID terbaru |
| `POST` | `/api/users` | Bearer token | Tambah pengguna baru |
| `GET` | `/api/users/:id` | Bearer token | Ambil detail pengguna berdasarkan ID |
| `PUT` | `/api/users/:id` | Bearer token | Ubah data pengguna berdasarkan ID |
| `DELETE` | `/api/users/:id` | Bearer token | Hapus pengguna berdasarkan ID |

Endpoint yang membutuhkan autentikasi memakai header:

```http
Authorization: Bearer <TOKEN>
```

### Contoh Request

**Registrasi**

```sh
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Budi","username":"budi","email":"budi@example.com","password":"rahasia123"}'
```

**Login**

```sh
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"budi","password":"rahasia123"}'
```

Respons login yang berhasil berisi `data.token` dan `data.user`.

**Ambil daftar pengguna**

```sh
curl http://localhost:3000/api/users \
  -H "Authorization: Bearer <TOKEN>"
```

### Aturan Validasi

- `name`: wajib untuk registrasi/tambah pengguna, 1-100 karakter.
- `username`: 3-32 karakter, hanya huruf, angka, dan underscore; unik.
- `email`: format email valid; unik.
- `password`: 6-128 karakter. Saat update, kosongkan atau hilangkan field ini jika tidak ingin mengganti password.
- Body wajib dikirim dengan `Content-Type: application/json`.
- Error validasi dikembalikan dengan status `422` dan detail per field di properti `errors`.
- Duplikat email/username mengembalikan status `409`.

## Halaman Frontend

| Route | Akses | Fungsi |
|---|---|---|
| `/` | Publik | Halaman beranda dengan tombol register dan login |
| `/register` | Publik | Form registrasi pengguna |
| `/login` | Publik | Form login |
| `/admin/dashboard` | Perlu login | Dashboard admin dengan sapaan nama pengguna |
| `/admin/users` | Perlu login | Tabel pengguna dengan aksi edit dan hapus |
| `/admin/users/create` | Perlu login | Form tambah pengguna |
| `/admin/users/edit/:id` | Perlu login | Form ubah pengguna |

Setelah login berhasil, token dan data pengguna disimpan di cookie lewat `js-cookie`, lalu pengguna diarahkan ke dashboard. Logout akan menghapus cookie dan mengembalikan pengguna ke halaman login.

## Perintah Pengembangan

Dari root proyek (backend):

| Perintah | Kegunaan |
|---|---|
| `bun install` | Install dependensi backend |
| `bun run dev` | Jalankan backend dengan hot reload |
| `bun run start` | Jalankan backend tanpa hot reload |
| `bunx prisma generate` | Generate Prisma Client |
| `bunx prisma migrate dev` | Jalankan migrasi database |
| `bunx prisma studio` | Buka Prisma Studio untuk melihat data |

Dari `frontend-react-bun-ts/`:

| Perintah | Kegunaan |
|---|---|
| `bun run dev` | Jalankan server pengembangan Vite |
| `bun run build` | Type-check dan build frontend untuk produksi |
| `bun run lint` | Jalankan ESLint |
| `bun run preview` | Pratinjau hasil build |

## Deploy ke Vercel

Frontend dan backend disiapkan untuk menjadi dua project Vercel dari repository yang sama.

### Frontend

1. Import repository ini di Vercel.
2. Atur **Root Directory** ke `frontend-react-bun-ts` dan pilih preset **Vite**.
3. Gunakan build command `bun run build` dengan output directory `dist`.
4. Tambahkan environment variable `VITE_API_BASE_URL` berisi URL publik backend, misalnya `https://nama-backend.vercel.app`. Jika belum diisi, frontend memanggil `http://localhost:3000`.
5. `frontend-react-bun-ts/vercel.json` sudah menangani rewrite SPA agar rute seperti `/admin/users` tetap bisa di-refresh.

### Backend

1. Buat project Vercel kedua dari repository yang sama dengan **Root Directory** di root repo dan preset **Hono**. Runtime default Vercel adalah Node.js.
2. Isi environment variable `DATABASE_URL` dengan MySQL yang bisa diakses publik dari Vercel dan `JWT_SECRET` dengan nilai rahasia yang kuat.
3. Jalankan migrasi ke database cloud, misalnya `bunx prisma migrate deploy`, sebelum aplikasi dipakai.
4. Script `postinstall` menjalankan `prisma generate`. File `vercel.json` di root menyertakan Prisma Client hasil generate di dalam function, dan `prisma/schema.prisma` sudah memuat target engine `rhel-openssl-3.0.x` untuk Vercel.
5. Setelah backend punya URL publik, isi `VITE_API_BASE_URL` di project frontend lalu redeploy frontend.

## Catatan Penting

- File `.env`, `node_modules`, hasil build, dan Prisma Client hasil generate sudah diabaikan oleh Git.
- Jangan pernah membagikan `JWT_SECRET` atau kredensial database. Di kode backend, nilai cadangan `'default'` hanya untuk pengembangan; selalu set `JWT_SECRET` di lingkungan nyata.
- Pengguna yang dibuat sebelum perubahan password memakai hash Argon2id dari `Bun.password`. Hash tersebut tetap bisa diverifikasi saat backend dijalankan dengan Bun, tetapi tidak bisa diverifikasi di runtime Node.js. Atur ulang password pengguna lama sebelum memindahkannya ke backend Node.js.
- CORS saat ini terbuka untuk semua origin (`cors()` tanpa konfigurasi) dan token frontend disimpan di cookie yang bisa dibaca JavaScript. Untuk produksi, batasi origin CORS, gunakan cookie `HttpOnly`/`Secure`, dan tambahkan perlindungan lain seperti rate limiting.
- Alamat backend diatur lewat `VITE_API_BASE_URL` (lihat `frontend-react-bun-ts/src/services/api.tsx`).
