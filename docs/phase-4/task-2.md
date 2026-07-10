# Phase 4 — Order Module, CQRS & Order Expiry (Hari ke-6 s/d 7)

## Task 2: Cancel Order & Order History

**Tujuan:** Implementasi pembatalan order oleh user dan fitur riwayat order.

---

### Sub-task

#### 2.1 Cancel Order

- [x] Buat `CancelOrderCommand` dan handler:
  1. Cari order berdasarkan ID
  2. Validasi `order.userId === currentUser.id` (hanya pemilik order)
  3. Validasi status order harus `PENDING` (tidak bisa cancel order yang sudah PAID)
  4. **Mulai database transaction:**
     a. Update order status → `CANCELLED`
     b. Untuk setiap OrderItem: kembalikan stock ke TicketType (`incrementStock`)
     c. Update payment status → `FAILED` (atau `CANCELLED`)
  5. **Commit transaction**
  6. (Opsional) Publish `OrderCancelled` event ke RabbitMQ
  7. Return order detail yang sudah diupdate
- [x] Buat endpoint `PATCH /api/v1/orders/:id/cancel`
- [x] Guard: `@Auth(CUSTOMER)`
- [x] Dokumentasi Swagger

#### 2.2 Get Order Detail

- [x] Buat `GetOrderQuery` dan handler:
  1. Cari order berdasarkan ID
  2. Validasi kepemilikan:
     - Customer: hanya bisa lihat order miliknya
     - Admin/Super Admin: bisa lihat semua order
     - Organizer: bisa lihat order untuk event miliknya
  3. Include relasi: orderItems (include ticketType), payment, tickets
- [x] Buat endpoint `GET /api/v1/orders/:id`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER, CUSTOMER)`
- [x] Handle not found → 404
- [x] Dokumentasi Swagger

#### 2.3 Get Order History (Customer)

- [x] Buat `GetOrderHistoryQuery` dan handler:
  1. Filter by `userId = currentUser.id`
  2. Query params: `page`, `limit`, `status` (filter opsional)
  3. Sort: `createdAt DESC` (terbaru dulu)
  4. Include relasi: orderItems (include ticketType → include event), payment
- [x] Buat endpoint `GET /api/v1/orders/my-orders`
- [x] Guard: `@Auth(CUSTOMER)`
- [x] Response: paginated list
- [x] Dokumentasi Swagger

#### 2.4 Get Orders for Event (Organizer)

- [x] Buat endpoint `GET /api/v1/events/:eventId/orders`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Ownership check: organizer hanya bisa lihat order untuk event miliknya
- [x] Query params: `page`, `limit`, `status`
- [x] Include relasi: user (name, email), orderItems, payment
- [x] Response: paginated list
- [x] Dokumentasi Swagger

#### 2.5 List All Orders (Admin)

- [x] Buat endpoint `GET /api/v1/orders`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [x] Query params: `page`, `limit`, `status`, `userId`, `eventId`, `dateFrom`, `dateTo`
- [x] Response: paginated list
- [x] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [x] Cancel order berhasil mengembalikan stock ke TicketType
- [x] Hanya order PENDING yang bisa di-cancel
- [x] Stock dikembalikan secara atomik (dalam transaction)
- [x] Customer hanya bisa melihat/membatalkan order miliknya
- [x] Organizer bisa melihat order untuk event miliknya
- [x] Semua endpoint terdokumentasi di Swagger
