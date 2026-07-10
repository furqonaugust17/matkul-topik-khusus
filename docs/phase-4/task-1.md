# Phase 4 — Order Module, CQRS & Order Expiry (Hari ke-6 s/d 7)

## Task 1: Checkout (Create Order dengan Stock Reservation)

**Tujuan:** Implementasi proses checkout yang membuat order PENDING, mereservasi stock tiket menggunakan optimistic locking, dan set order expiry.

---

### Sub-task

#### 1.1 Module Setup

- [ ] Buat `OrderModule`
- [ ] Buat `OrderController` dengan prefix `/api/v1/orders`
- [ ] Buat `OrderService`

#### 1.2 Checkout DTO

- [ ] Buat `CreateOrderDto` (CheckoutDto):
  ```typescript
  {
    items: [
      {
        ticketTypeId: string; // UUID
        qty: number;          // Min 1, Max 10 (batas per order)
      }
    ]
  }
  ```
- [ ] Buat `OrderItemDto` dengan validasi:
  - `ticketTypeId` (IsUUID, IsNotEmpty)
  - `qty` (IsInt, Min 1, Max 10)
- [ ] Validasi: `items` array minimal 1 item, maksimal 5 jenis tiket per order

#### 1.3 Checkout Command Handler

- [ ] Buat `CreateOrderCommand` dan handler — ini adalah **bagian paling kritikal** di seluruh project:

  **Alur checkout:**
  1. Validasi user sudah `isEmailVerified` → jika belum, throw error
  2. Validasi semua `ticketTypeId` ada dan milik event yang sama (tidak bisa campur tiket dari event berbeda)
  3. Validasi event status `PUBLISHED` dan belum lewat `startDate`
  4. **Mulai database transaction:**
     ```
     a. Untuk setiap item dalam order:
        - Ambil TicketType beserta `version` saat ini
        - Cek `stockAvailable >= qty`
        - Update stock dengan optimistic locking:
          UPDATE TicketType
          SET stockAvailable = stockAvailable - qty,
              version = version + 1
          WHERE id = :id AND version = :version AND stockAvailable >= :qty
        - Jika affected rows = 0 → rollback transaction, throw "Stok tidak mencukupi" atau retry
     b. Hitung totalAmount (sum of item.qty × ticketType.price)
     c. Buat record Order:
        - userId: current user
        - status: PENDING
        - totalAmount: calculated
        - expiresAt: now + 15 menit
     d. Buat record OrderItem untuk setiap item
     e. Buat record Payment:
        - orderId: order.id
        - status: PENDING
        - idempotencyKey: generate UUID
     ```
  5. **Commit transaction**
  6. (Opsional) Publish `OrderCreated` event ke RabbitMQ
  7. Return order detail

- [ ] Implementasi retry logic untuk optimistic lock failure (max 3 retry)

#### 1.4 Checkout Endpoint

- [ ] Buat endpoint `POST /api/v1/orders/checkout`
- [ ] Guard: `@Auth(CUSTOMER)`
- [ ] Rate limiting: max 5 checkout per menit per user
- [ ] Response: order detail termasuk `expiresAt`
- [ ] Dokumentasi Swagger:
  - 201: Order berhasil dibuat
  - 400: Validasi gagal / stok habis
  - 401: Belum login
  - 403: Email belum verified / bukan customer
  - 409: Conflict (optimistic lock)

#### 1.5 Validasi Business Rules

- [ ] Cek user tidak memiliki order PENDING lain untuk event yang sama (opsional, cegah abuse)
- [ ] Cek total qty per ticket type tidak melebihi batas (misal max 10 tiket per jenis per user per event)
- [ ] Pastikan harga yang digunakan adalah harga saat checkout (snapshot), bukan reference

---

### Kriteria Selesai (Definition of Done)

- [ ] Checkout berhasil membuat order PENDING dan mereservasi stock
- [ ] Stock berkurang secara atomik (tidak ada oversell)
- [ ] Optimistic locking berfungsi saat concurrent checkout
- [ ] Order memiliki `expiresAt` yang di-set saat checkout
- [ ] Payment record otomatis dibuat bersama order
- [ ] User tanpa email verified tidak bisa checkout
- [ ] Endpoint terdokumentasi di Swagger
