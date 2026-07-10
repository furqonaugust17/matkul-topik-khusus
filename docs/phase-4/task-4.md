# Phase 4 — Order Module, CQRS & Order Expiry (Hari ke-6 s/d 7)

## Task 4: Payment Simulation (Dummy Payment)

**Tujuan:** Implementasi simulasi pembayaran (bukan payment gateway nyata) yang mengubah status order dari PENDING ke PAID atau FAILED, dengan idempotency.

---

### Sub-task

#### 4.1 Module Setup

- [ ] Buat `PaymentModule`
- [ ] Buat `PaymentController` dengan prefix `/api/v1/payments`
- [ ] Buat `PaymentService`

#### 4.2 Simulate Payment Endpoint

- [ ] Buat `SimulatePaymentDto`:
  - `status` (IsEnum: 'SUCCESS' | 'FAILED') — simulasi hasil pembayaran
  - `method` (IsOptional, IsString) — misal: "BANK_TRANSFER", "E_WALLET"
- [ ] Buat `SimulatePaymentCommand` dan handler:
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
- [ ] Buat endpoint `POST /api/v1/payments/:orderId/simulate`
- [ ] Guard: `@Auth(CUSTOMER)` — hanya pemilik order yang bisa simulate
- [ ] Validasi ownership: `order.userId === currentUser.id`
- [ ] Dokumentasi Swagger

#### 4.3 Idempotency Implementation

- [ ] Gunakan field `idempotencyKey` di Payment:
  - Key sudah di-generate saat order dibuat
  - Cek di awal: jika payment dengan key ini sudah status SUCCESS/FAILED → return cached result
- [ ] Alternatif: cek status payment langsung — jika bukan PENDING, return error "Payment already processed"
- [ ] Pastikan proses payment di-wrap dalam database transaction

#### 4.4 Payment Webhook Simulator (Opsional)

- [ ] Buat endpoint tambahan `POST /api/v1/payments/webhook/simulate`:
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
- [ ] Dokumentasi Swagger

#### 4.5 Get Payment Status

- [ ] Buat endpoint `GET /api/v1/payments/:orderId`
- [ ] Guard: `@Auth(CUSTOMER, ORGANIZER, ADMIN, SUPER_ADMIN)` dengan ownership check
- [ ] Response: `{ id, orderId, status, method, paidAt, idempotencyKey }`
- [ ] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [ ] Payment simulation SUCCESS mengubah order ke PAID
- [ ] Payment simulation FAILED mengubah order ke CANCELLED dan mengembalikan stock
- [ ] Idempotency berfungsi — request duplikat tidak memproses ulang
- [ ] Event `PaymentCompleted` di-publish ke RabbitMQ setelah payment sukses
- [ ] Stock dikembalikan secara atomik saat payment gagal
- [ ] Semua endpoint terdokumentasi di Swagger
