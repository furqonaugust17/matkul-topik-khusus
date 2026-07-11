# EventHub Ticketing System

EventHub adalah sistem manajemen tiket acara modern dan skalabel yang memungkinkan *organizer* untuk membuat acara dan *customer* untuk membeli tiket secara aman dan cepat. Proyek ini dibangun dengan memisahkan fungsi Command (Mutasi) dan Query (Pembacaan) untuk performa dan pengelolaan kode yang lebih baik.

## Tech Stack

- **Backend:** NestJS (Node.js)
- **Frontend:** Next.js (React)
- **Database:** PostgreSQL (Relasional)
- **ORM:** Prisma
- **Cache:** Redis (Untuk *caching* kueri data dan pembatasan *rate limiting*)
- **Message Broker:** RabbitMQ (Mekanisme *asynchronous event-driven* dan *order expiry*)

## Architecture

Proyek ini menggunakan arsitektur **CQRS Ringan** (Command Query Responsibility Segregation). 

- **Commands:** Menangani semua perubahan data (Create, Update, Delete)
- **Queries:** Melayani permintaan membaca data tanpa *side-effects*.

Lihat [Dokumentasi Arsitektur](docs/architecture.md) untuk diagram dan penjelasan yang lebih detail.

## Prerequisites

Sebelum menjalankan aplikasi, pastikan sistem Anda telah terpasang:
- Docker dan Docker Compose
- Node.js (v20+)
- npm (v10+)

## Quick Start

Ikuti langkah-langkah di bawah ini untuk menjalankan *EventHub* dari awal di sistem lokal:

```bash
# 1. Clone repositori
git clone <repo>
cd uas

# 2. Siapkan Environment Variables backend dan frontend
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Jalankan backing services (PostgreSQL, Redis, RabbitMQ)
docker-compose up -d postgres redis rabbitmq

# 4. Setup Backend (Install dependencies, jalankan migrasi database, dan seed)
cd backend
npm install
npx prisma migrate dev
npm run seed

# 5. Jalankan Backend server
npm run start:dev

# (Di terminal lain) 6. Jalankan Frontend
cd frontend
npm install
npm run dev
```

## Environment Variables

Lihat file `.env.example` di masing-masing direktori `backend` dan `frontend` untuk daftar lengkap.

## API Documentation

Dokumentasi API tersedia dan dikelola melalui Swagger. Anda dapat mengaksesnya di:
- **Swagger UI:** `http://localhost:3000/api/docs`
- **JSON Spec:** `http://localhost:3000/api/docs-json`

Untuk versi statis, lihat [API Summary](docs/api-summary.md).

## Default Accounts (Demo)

Sistem akan otomatis menyediakan akun *default* saat proses *seeding* dijalankan:

- **Super Admin:** `admin@eventhub.com` / `password`
- **Organizer:** `organizer@eventhub.com` / `password`
- **Customer:** `customer@eventhub.com` / `password`

## Project Structure

```text
uas/
├── backend/            # Aplikasi NestJS (API, CQRS, Jobs)
│   ├── src/
│   │   ├── core/       # Global guards, interceptors, middleware
│   │   ├── modules/    # Modul fitur (Users, Events, Orders, dll)
│   │   └── ...
│   └── ...
├── frontend/           # Aplikasi Next.js (Web UI)
├── docs/               # Dokumentasi Proyek
└── docker-compose.yml  # Pengaturan Service Docker
```

## Testing

Aplikasi backend ini menyertakan *unit test* dan *integration test*.

```bash
cd backend
# Menjalankan unit test
npm run test

# Menjalankan e2e/integration test
npm run test:e2e

# Menjalankan unit test coverage
npm run test:cov
```
