# Phase 7 — Testing, Bug Fixing & Documentation (Hari ke-11 s/d 14)

## Task 2: Integration Testing

**Tujuan:** Menulis integration test untuk endpoint utama yang menguji interaksi lengkap dari controller → handler → database.

---

### Sub-task

#### 2.1 Setup Integration Test Environment

- [ ] Buat file konfigurasi test terpisah (`test/jest-e2e.json`)
- [ ] Setup test database PostgreSQL (gunakan Docker container terpisah atau database `_test`)
- [ ] Buat `test/setup.ts`:
  - Koneksi ke test database
  - Jalankan migrasi
  - Seed data dasar
  - Bersihkan data setelah setiap test suite
- [ ] Buat `TestApp` helper yang membuat NestJS testing module
- [ ] Install `supertest` untuk HTTP testing

#### 2.2 Integration Test — Auth Endpoints

- [ ] `POST /api/v1/auth/register`:
  - [ ] 201: Registrasi berhasil
  - [ ] 409: Email duplikat
  - [ ] 400: Validasi gagal (email invalid, password terlalu pendek)
- [ ] `POST /api/v1/auth/login`:
  - [ ] 200: Login berhasil, return tokens
  - [ ] 401: Kredensial salah
  - [ ] 403: Email belum verified
- [ ] `POST /api/v1/auth/refresh`:
  - [ ] 200: Token baru di-generate
  - [ ] 401: Refresh token invalid
- [ ] `POST /api/v1/auth/verify-email`:
  - [ ] 200: Verifikasi berhasil
  - [ ] 400: Token invalid/expired

#### 2.3 Integration Test — Event Endpoints

- [ ] `POST /api/v1/events`:
  - [ ] 201: Event berhasil dibuat (sebagai Organizer)
  - [ ] 403: Customer tidak bisa buat event
  - [ ] 400: Validasi gagal
- [ ] `GET /api/v1/events`:
  - [ ] 200: Return paginated list (hanya PUBLISHED)
  - [ ] Pagination meta correct
  - [ ] Filter by category berfungsi
  - [ ] Search by title berfungsi
- [ ] `PATCH /api/v1/events/:id/publish`:
  - [ ] 200: Publish berhasil
  - [ ] 400: Event tanpa ticket type tidak bisa dipublish
  - [ ] 403: Bukan owner event

#### 2.4 Integration Test — Checkout Flow (KRITIKAL)

- [ ] Full checkout flow:
  1. [ ] Register → Verify Email → Login
  2. [ ] Browse events → Get event detail
  3. [ ] `POST /api/v1/orders/checkout` → 201, order PENDING, stock berkurang
  4. [ ] `POST /api/v1/payments/:orderId/simulate` (SUCCESS) → order PAID
  5. [ ] Verify stock reduced permanently
  6. [ ] Verify tickets generated
- [ ] Cancel flow:
  1. [ ] Checkout → `PATCH /api/v1/orders/:id/cancel` → stock restored
  2. [ ] Verify stock restored correctly
- [ ] Expired flow:
  1. [ ] Checkout → wait/mock expiry → verify order EXPIRED, stock restored

#### 2.5 Integration Test — Payment Idempotency

- [ ] Kirim `POST /payments/:orderId/simulate` 2x dengan payload yang sama:
  - [ ] Request pertama: 200, payment processed
  - [ ] Request kedua: 200, return cached result tanpa proses ulang
  - [ ] Verify di database: hanya 1 payment, bukan 2

#### 2.6 Integration Test — Check-in

- [ ] `POST /api/v1/check-in`:
  - [ ] 200: Check-in berhasil, return VALID
  - [ ] 200: Check-in kedua, return ALREADY_USED
  - [ ] 200: Token invalid, return INVALID
  - [ ] 403: Organizer check-in event bukan miliknya

#### 2.7 Integration Test — RBAC

- [ ] Test setiap endpoint dengan role yang tidak diizinkan → 403 Forbidden:
  - [ ] Customer → Admin endpoints → 403
  - [ ] Organizer → User management → 403
  - [ ] Non-auth → Protected endpoints → 401
  - [ ] Organizer → Event orang lain → 403

---

### Kriteria Selesai (Definition of Done)

- [ ] Semua integration test hijau
- [ ] Test menggunakan database nyata (test DB)
- [ ] Checkout flow end-to-end berfungsi
- [ ] Idempotency terverifikasi
- [ ] RBAC terverifikasi di semua endpoint
- [ ] Test bisa dijalankan dengan `npm run test:e2e`
