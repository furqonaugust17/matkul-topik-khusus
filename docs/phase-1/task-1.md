# Phase 1 — Foundation & Design (Hari ke-1)

## Task 1: Inisialisasi Project & Docker Compose Setup

**Tujuan:** Menyiapkan seluruh fondasi project agar semua service (NestJS, Next.js, PostgreSQL, Redis, RabbitMQ) bisa berjalan melalui satu perintah `docker-compose up`.

---

### Sub-task

#### 1.1 Inisialisasi Repository

- [x] Buat repository baru (atau inisialisasi folder project)
- [x] Buat file `.gitignore` untuk Node.js, Next.js, dan environment files
- [x] Buat file `README.md` awal dengan deskripsi singkat project
- [x] Buat struktur folder dasar:
  ```
  /
  ├── backend/       # NestJS
  ├── frontend/      # Next.js
  ├── docs/          # Dokumentasi
  ├── docker-compose.yml
  └── .env.example
  ```

#### 1.2 Setup Backend (NestJS)

- [x] Inisialisasi project NestJS di folder `backend/`
- [x] Install dependencies dasar:
  - `@nestjs/config` (environment configuration)
  - `@nestjs/swagger` (API documentation)
  - `class-validator` & `class-transformer` (input validation)
- [x] Konfigurasi `main.ts`:
  - Set global prefix `/api/v1`
  - Enable CORS
  - Enable global validation pipe (`class-validator`)
  - Setup Swagger di path `/api/docs`
- [x] Buat file `.env` dan `.env.example` dengan variabel:
  - `DATABASE_URL`
  - `REDIS_HOST`, `REDIS_PORT`
  - `RABBITMQ_URL`
  - `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`
  - `JWT_ACCESS_EXPIRY`, `JWT_REFRESH_EXPIRY`
  - `APP_PORT`
  - `FRONTEND_URL`
- [x] Konfigurasi `ConfigModule` sebagai global module

#### 1.3 Setup Frontend (Next.js)

- [x] Inisialisasi project Next.js di folder `frontend/`
- [x] Install dependencies dasar:
  - `axios` (HTTP client)
- [x] Konfigurasi environment variables:
  - `NEXT_PUBLIC_API_URL`
- [x] Buat layout dasar (`app/layout.tsx`)
- [x] Buat halaman home placeholder (`app/page.tsx`)

#### 1.4 Setup Docker Compose

- [x] Buat file `docker-compose.yml` dengan service:
  - **postgres**: image `postgres:16`, port `5432`, volume untuk data persistence
  - **redis**: image `redis:7-alpine`, port `6379`
  - **rabbitmq**: image `rabbitmq:3-management`, port `5672` (AMQP) dan `15672` (management UI)
  - **backend**: build dari `./backend`, port `3000`, depends_on postgres, redis, rabbitmq
  - **frontend**: build dari `./frontend`, port `3001`, depends_on backend
- [x] Buat `Dockerfile` untuk backend (NestJS)
- [x] Buat `Dockerfile` untuk frontend (Next.js)
- [x] Buat file `.dockerignore` untuk backend dan frontend
- [x] Pastikan semua service bisa berjalan dengan `docker-compose up`
- [x] Konfigurasi healthcheck untuk postgres, redis, dan rabbitmq

#### 1.5 Setup Environment & Development Tools

- [x] Buat file `.env.example` di root dengan semua variabel yang dibutuhkan
- [x] Setup ESLint & Prettier untuk backend
- [x] Setup ESLint & Prettier untuk frontend
- [x] Pastikan format kode konsisten antara backend dan frontend

---

### Kriteria Selesai (Definition of Done)

- [x] `docker-compose up` berhasil menjalankan semua 5 service tanpa error
- [x] Backend NestJS merespons di `http://localhost:3000/api/v1`
- [x] Swagger UI tersedia di `http://localhost:3000/api/docs`
- [x] Frontend Next.js merespons di `http://localhost:3001`
- [x] PostgreSQL, Redis, dan RabbitMQ Management UI bisa diakses
- [x] Semua environment variables terdokumentasi di `.env.example`
