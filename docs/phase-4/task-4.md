# Phase 4 — Order Module, CQRS & Order Expiry (Hari ke-6 s/d 7)

## Task 4: Payment Simulation (Dummy Payment)

**Tujuan:** Implementasi simulasi pembayaran (bukan payment gateway nyata) yang mengubah status order dari PENDING ke PAID atau FAILED, dengan idempotency.

---

### Sub-task

#### 4.1 Module Setup

- [x] Buat `PaymentModule`
- [x] Buat `PaymentController` dengan prefix `/api/v1/payments`
- [x] Buat `PaymentService`

#### 4.2 Simulate Payment Endpoint

- [x] Buat `SimulatePaymentDto`:
  - `status` (IsEnum: 'SUCCESS' | 'FAILED') — simulasi hasil pembayaran
  - `method` (IsOptional, IsString) — misal: "BANK_TRANSFER", "E_WALLET"
- [x] Buat `SimulatePaymentCommand` dan handler:
  1. Cari payment berdasarkan `orderId`
  2. Validasi order ada dan status `PENDING`
  3. Validasi order belum expired (`expiresAt > now`)
  4. **Idempotency check**: cek apakah payment sudah diproses (status bukan PENDING) → jika sudah, return result sebelumnya tanpa proses ulang
  5. **Jika status = SUCCESS:**
     a. Update payment status → `SUCCESS`, set `paidAt = now`
     b. Update order status → `PAID`
     c. Publish `PaymentCompleted` event ke RabbitMQ:
        - Trigger generate QR ticket
        - Trigger send email konfirmasi
        - Trigger update dashboard cache
  6. **Jika status = FAILED:**
     a. Update payment status → `FAILED`
     b. Update order status → `CANCELLED`
     c. Kembalikan stock tiket (dalam transaction)
     d. Publish `OrderCancelled` event ke RabbitMQ
  7. Return payment detail
- [x] Buat endpoint `POST /api/v1/payments/:orderId/simulate`
- [x] Guard: `@Auth(CUSTOMER)` — hanya pemilik order yang bisa simulate
- [x] Validasi ownership: `order.userId === currentUser.id`
- [x] Dokumentasi Swagger

#### 4.3 Idempotency Implementation

- [x] Gunakan field `idempotencyKey` di Payment:
  - Key sudah di-generate saat order dibuat
  - Cek di awal: jika payment dengan key ini sudah status SUCCESS/FAILED → return cached result
- [x] Alternatif: cek status payment langsung — jika bukan PENDING, return error "Payment already processed"
- [x] Pastikan proses payment di-wrap dalam database transaction

#### 4.4 Payment Webhook Simulator (Opsional)

- [x] Buat endpoint tambahan `POST /api/v1/payments/webhook/simulate`:
  - Menerima payload:
    ```json
    {
      "orderId": "uuid",
      "idempotencyKey": "uuid",
      "status": "SUCCESS" | "FAILED"
    }
    ```
  - **Tidak perlu auth** (simulasi callback dari payment gateway)
  - Idempotent: request duplikat dengan `idempotencyKey` yang sama tidak diproses ulang
  - Ini berguna untuk testing skenario dimana payment confirmation datang dari luar (callback)
- [x] Dokumentasi Swagger

#### 4.5 Get Payment Status

- [x] Buat endpoint `GET /api/v1/payments/:orderId`
- [x] Guard: `@Auth(CUSTOMER, ORGANIZER, ADMIN, SUPER_ADMIN)` dengan ownership check
- [x] Response: `{ id, orderId, status, method, paidAt, idempotencyKey }`
- [x] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [x] Payment simulation SUCCESS mengubah order ke PAID
- [x] Payment simulation FAILED mengubah order ke CANCELLED dan mengembalikan stock
- [x] Idempotency berfungsi — request duplikat tidak memproses ulang
- [x] Event `PaymentCompleted` di-publish ke RabbitMQ setelah payment sukses
- [x] Stock dikembalikan secara atomik saat payment gagal
- [x] Semua endpoint terdokumentasi di Swagger
