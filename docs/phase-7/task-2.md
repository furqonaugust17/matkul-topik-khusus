# Phase 7 — Testing, Bug Fixing & Documentation (Hari ke-11 s/d 14)

## Task 2: Integration Testing

**Tujuan:** Menulis integration test untuk endpoint utama yang menguji interaksi lengkap dari controller → handler → database.

---

### Sub-task

#### 2.1 Setup Integration Test Environment

- [x] Buat file konfigurasi test terpisah (`test/jest-e2e.json`)
- [x] Setup test database PostgreSQL (gunakan Docker container terpisah atau database `_test`)
- [x] Buat `test/setup.ts`:
  - Koneksi ke test database
  - Jalankan migrasi
  - Seed data dasar
  - Bersihkan data setelah setiap test suite
- [x] Buat `TestApp` helper yang membuat NestJS testing module
- [x] Install `supertest` untuk HTTP testing

#### 2.2 Integration Test — Auth Endpoints

- [x] `POST /api/v1/auth/register`:
  - [x] 201: Registrasi berhasil
  - [x] 409: Email duplikat
  - [x] 400: Validasi gagal (email invalid, password terlalu pendek)
- [x] `POST /api/v1/auth/login`:
  - [x] 200: Login berhasil, return tokens
  - [x] 401: Kredensial salah
  - [x] 403: Email belum verified
- [x] `POST /api/v1/auth/refresh`:
  - [x] 200: Token baru di-generate
  - [x] 401: Refresh token invalid
- [x] `POST /api/v1/auth/verify-email`:
  - [x] 200: Verifikasi berhasil
  - [x] 400: Token invalid/expired

#### 2.3 Integration Test — Event Endpoints

- [x] `POST /api/v1/events`:
  - [x] 201: Event berhasil dibuat (sebagai Organizer)
  - [x] 403: Customer tidak bisa buat event
  - [x] 400: Validasi gagal
- [x] `GET /api/v1/events`:
  - [x] 200: Return paginated list (hanya PUBLISHED)
  - [x] Pagination meta correct
  - [x] Filter by category berfungsi
  - [x] Search by title berfungsi
- [x] `PATCH /api/v1/events/:id/publish`:
  - [x] 200: Publish berhasil
  - [x] 400: Event tanpa ticket type tidak bisa dipublish
  - [x] 403: Bukan owner event

#### 2.4 Integration Test — Checkout Flow (KRITIKAL)

- [x] Full checkout flow:
  1. [x] Register → Verify Email → Login
  2. [x] Browse events → Get event detail
  3. [x] `POST /api/v1/orders/checkout` → 201, order PENDING, stock berkurang
  4. [x] `POST /api/v1/payments/:orderId/simulate` (SUCCESS) → order PAID
  5. [x] Verify stock reduced permanently
  6. [x] Verify tickets generated
- [x] Cancel flow:
  1. [x] Checkout → `PATCH /api/v1/orders/:id/cancel` → stock restored
  2. [x] Verify stock restored correctly
- [x] Expired flow:
  1. [x] Checkout → wait/mock expiry → verify order EXPIRED, stock restored

#### 2.5 Integration Test — Payment Idempotency

- [x] Kirim `POST /payments/:orderId/simulate` 2x dengan payload yang sama:
  - [x] Request pertama: 200, payment processed
  - [x] Request kedua: 200, return cached result tanpa proses ulang
  - [x] Verify di database: hanya 1 payment, bukan 2

#### 2.6 Integration Test — Check-in

- [x] `POST /api/v1/check-in`:
  - [x] 200: Check-in berhasil, return VALID
  - [x] 200: Check-in kedua, return ALREADY_USED
  - [x] 200: Token invalid, return INVALID
  - [x] 403: Organizer check-in event bukan miliknya

#### 2.7 Integration Test — RBAC

- [x] Test setiap endpoint dengan role yang tidak diizinkan → 403 Forbidden:
  - [x] Customer → Admin endpoints → 403
  - [x] Organizer → User management → 403
  - [x] Non-auth → Protected endpoints → 401
  - [x] Organizer → Event orang lain → 403

---

### Kriteria Selesai (Definition of Done)

- [x] Semua integration test hijau
- [x] Test menggunakan database nyata (test DB)
- [x] Checkout flow end-to-end berfungsi
- [x] Idempotency terverifikasi
- [x] RBAC terverifikasi di semua endpoint
- [x] Test bisa dijalankan dengan `npm run test:e2e`
