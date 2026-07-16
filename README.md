# EventHub Ticketing System 🎟️

> 🌐 **Live Demo:** [tickets.furqonaugust.web.id](https://tickets.furqonaugust.web.id)
>
> 📡 **API (Swagger UI):** [api-tickets.furqonaugust.web.id/api/docs](https://api-tickets.furqonaugust.web.id/api/docs)

EventHub adalah sistem manajemen tiket acara modern dan berskala tinggi (highly-scalable) yang dirancang untuk menjamin transaksi bebas *oversell* pada saat *flash sale*. Proyek ini dibangun sebagai tugas akhir/UAS dengan memisahkan fungsi Command (Mutasi) dan Query (Pembacaan) untuk menjamin skalabilitas, konsistensi data, dan pengelolaan *codebase* yang elegan.

## 🌟 Key Features

- **Zero-Oversell Guarantee:** Memanfaatkan *Optimistic Locking* dan *Exponential Backoff Retry* untuk menahan ribuan request paralel tanpa ada satu pun tiket berlebih yang terjual.
- **CQRS Architecture:** Pemisahan Command (Write) dan Query (Read) untuk kebebasan optimalisasi database dan caching (Redis).
- **Asynchronous Event-Driven:** Integrasi RabbitMQ untuk menangani publikasi tiket dan notifikasi email tanpa memblokir respon API.
- **Auto-Expiry Orders:** Cron Job otomatis untuk mengembalikan (*restoring*) stok tiket apabila pembayaran *order* melewati batas waktu (15 menit).
- **Robust Security & RBAC:** Role-Based Access Control (Super Admin, Admin, Organizer, Customer), Redis Rate-Limiting global, dan proteksi dari serangan manipulasi *payload*.
- **Role-based Dashboard:** UI tersendiri bagi Organizer untuk mengelola *Event* dan membaca *Sales Report*, serta Admin untuk memonitor aplikasi secara keseluruhan.

## 🛠️ Tech Stack

- **Backend:** NestJS, TypeScript, CQRS Module
- **Frontend:** Next.js (React), TailwindCSS, Axios
- **Database:** PostgreSQL (Relational) + Prisma ORM
- **Cache & Throttling:** Redis
- **Message Broker:** RabbitMQ
- **Testing:** Jest (Unit, E2E, dan Load Testing)

## 📊 Performance & Load Testing Results

Sistem ini telah melalui *Load Testing* yang agresif (menggunakan *Supertest* paralel) dan membuahkan hasil:
1. **Zero Oversell Validation:** `100% Passed` (100 transaksi paralel berebut 1 tiket secara eksklusif hanya menghasilkan **tepat 1 transaksi sukses**, dan 99 ditolak dengan mulus).
2. **API Performance:** Target p95 di bawah `300ms` tercapai untuk alur checkout *critical*.

Selengkapnya mengenai metodologi *testing*, silakan lihat laporan [Concurrency Test Results](docs/test-results/concurrency-test.md).

## 📂 Architecture & Documentation

- [Dokumentasi Arsitektur Lengkap](docs/architecture.md)
- [Ringkasan Endpoint API](docs/api-summary.md)
- Riwayat Progress Task Phase 1 - 7 tersedia di dalam folder `/docs/`.

---

## 🚀 Quick Start

Ikuti langkah-langkah di bawah ini untuk menjalankan *EventHub* dari awal di sistem lokal:

### 1. Prasyarat (Prerequisites)
Pastikan sistem Anda telah terpasang:
- Docker dan Docker Compose
- Node.js (v20+)
- npm (v10+)

### 2. Setup Layanan Backend
```bash
# Clone repositori
git clone <repo>
cd uas

# Siapkan Environment Variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Jalankan backing services (PostgreSQL, Redis, RabbitMQ)
docker-compose up -d postgres redis rabbitmq

# Setup Database & Seed Data
cd backend
npm install
npx prisma migrate dev
npx prisma db seed

# Jalankan Backend server
npm run start:dev
```

### 3. Setup Layanan Frontend
```bash
# (Di terminal baru/lain)
cd frontend
npm install
npm run dev
```

### 4. Setup Layanan Production (menggunakan Cloudflare Tunnel)
Jika ingin men-deploy di server production, gunakan docker-compose untuk seluruh services:
```bash
# Sesuaikan .env untuk production (misal NEXT_PUBLIC_API_URL, dll)
docker-compose build
docker-compose up -d

# Lakukan migrasi database dan seed di container backend
docker exec -it eventhub_backend npx prisma migrate deploy
docker exec -it eventhub_backend npx prisma db seed
```

---

## 📚 API Documentation

Dokumentasi interaktif (Swagger UI) tersedia dan otomatis di-*generate*. Anda dapat mengaksesnya di:
- **Production:** [api-tickets.furqonaugust.web.id/api/docs](https://api-tickets.furqonaugust.web.id/api/docs)
- **Lokal (Swagger UI):** `http://localhost:3000/api/docs`
- **Lokal (JSON Spec):** `http://localhost:3000/api/docs-json`

---

## 🔑 Default Accounts (Demo)

Sistem akan otomatis menyediakan akun *default* saat proses `npx prisma db seed` dijalankan:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `superadmin@eventhub.com` | `password123` |
| **Admin** | `admin@eventhub.com` | `password123` |
| **Organizer** | `org1@eventhub.com` | `password123` |
| **Customer** | `cust1@eventhub.com` | `password123` |

> *Terdapat juga Organizer tambahan (org2, org3) dan Customer tambahan (cust2 s.d cust10) dengan password yang sama.*

---

## 🧪 Testing

Aplikasi backend menyertakan *unit test*, *e2e test*, serta uji coba skalabilitas (*concurrency load test*).

```bash
cd backend

# Menjalankan unit test standar
npm run test

# Menjalankan seluruh integration test (e2e)
npm run test:e2e

# Menjalankan uji ketahanan (concurrency & deadlock prevention)
npm run test:concurrency
```
