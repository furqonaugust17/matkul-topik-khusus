# Phase 4 — Order Module, CQRS & Order Expiry (Hari ke-6 s/d 7)

## Task 2: Cancel Order & Order History

**Tujuan:** Implementasi pembatalan order oleh user dan fitur riwayat order.

---

### Sub-task

#### 2.1 Cancel Order

- [ ] Buat `CancelOrderCommand` dan handler:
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
- [ ] Buat endpoint `PATCH /api/v1/orders/:id/cancel`
- [ ] Guard: `@Auth(CUSTOMER)`
- [ ] Dokumentasi Swagger

#### 2.2 Get Order Detail

- [ ] Buat `GetOrderQuery` dan handler:
  1. Cari order berdasarkan ID
  2. Validasi kepemilikan:
     - Customer: hanya bisa lihat order miliknya
     - Admin/Super Admin: bisa lihat semua order
     - Organizer: bisa lihat order untuk event miliknya
  3. Include relasi: orderItems (include ticketType), payment, tickets
- [ ] Buat endpoint `GET /api/v1/orders/:id`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER, CUSTOMER)`
- [ ] Handle not found → 404
- [ ] Dokumentasi Swagger

#### 2.3 Get Order History (Customer)

- [ ] Buat `GetOrderHistoryQuery` dan handler:
  1. Filter by `userId = currentUser.id`
  2. Query params: `page`, `limit`, `status` (filter opsional)
  3. Sort: `createdAt DESC` (terbaru dulu)
  4. Include relasi: orderItems (include ticketType → include event), payment
- [ ] Buat endpoint `GET /api/v1/orders/my-orders`
- [ ] Guard: `@Auth(CUSTOMER)`
- [ ] Response: paginated list
- [ ] Dokumentasi Swagger

#### 2.4 Get Orders for Event (Organizer)

- [ ] Buat endpoint `GET /api/v1/events/:eventId/orders`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Ownership check: organizer hanya bisa lihat order untuk event miliknya
- [ ] Query params: `page`, `limit`, `status`
- [ ] Include relasi: user (name, email), orderItems, payment
- [ ] Response: paginated list
- [ ] Dokumentasi Swagger

#### 2.5 List All Orders (Admin)

- [ ] Buat endpoint `GET /api/v1/orders`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [ ] Query params: `page`, `limit`, `status`, `userId`, `eventId`, `dateFrom`, `dateTo`
- [ ] Response: paginated list
- [ ] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [ ] Cancel order berhasil mengembalikan stock ke TicketType
- [ ] Hanya order PENDING yang bisa di-cancel
- [ ] Stock dikembalikan secara atomik (dalam transaction)
- [ ] Customer hanya bisa melihat/membatalkan order miliknya
- [ ] Organizer bisa melihat order untuk event miliknya
- [ ] Semua endpoint terdokumentasi di Swagger
