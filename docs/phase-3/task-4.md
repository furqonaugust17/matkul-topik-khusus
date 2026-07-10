# Phase 3 — Event, Category, Venue, Ticket Module (Hari ke-4 s/d 5)

## Task 4: Ticket Type Module (CRUD & Stock Management)

**Tujuan:** Implementasi CRUD untuk jenis tiket event, termasuk manajemen stock dengan optimistic locking.

---

### Sub-task

#### 4.1 Module Setup

- [ ] Buat `TicketModule`
- [ ] Buat `TicketController` dengan prefix `/api/v1/events/:eventId/ticket-types`
- [ ] Buat `TicketService`

#### 4.2 Create Ticket Type

- [ ] Buat `CreateTicketTypeDto`:
  - `name` (IsNotEmpty, MaxLength 100) — misal: "VIP", "Regular", "Early Bird"
  - `description` (IsOptional, MaxLength 500)
  - `price` (IsNumber, Min 0) — bisa 0 untuk tiket gratis
  - `stockTotal` (IsInt, Min 1)
- [ ] Buat `CreateTicketTypeCommand` dan handler:
  1. Validasi event exists dan milik organizer yang login (ownership check)
  2. Validasi event status harus `DRAFT` (tidak bisa tambah tiket ke event yang sudah published)
  3. Set `stockAvailable = stockTotal`
  4. Set `version = 0`
  5. Simpan ke database
  6. Return ticket type yang dibuat
- [ ] Buat endpoint `POST /api/v1/events/:eventId/ticket-types`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Dokumentasi Swagger

#### 4.3 Get Ticket Types by Event

- [ ] Buat endpoint `GET /api/v1/events/:eventId/ticket-types`
- [ ] Public
- [ ] Return semua ticket type untuk event tertentu:
  - `id`, `name`, `description`, `price`, `stockTotal`, `stockAvailable`
  - **Jangan** tampilkan field `version` ke public
- [ ] Dokumentasi Swagger

#### 4.4 Update Ticket Type

- [ ] Buat `UpdateTicketTypeDto`:
  - `name` (IsOptional)
  - `description` (IsOptional)
  - `price` (IsOptional, Min 0)
  - `stockTotal` (IsOptional, Min 1)
- [ ] Buat `UpdateTicketTypeCommand` dan handler:
  1. Validasi event ownership
  2. Validasi: jika event sudah `PUBLISHED`:
     - Tidak bisa mengurangi `stockTotal` di bawah jumlah yang sudah terjual
     - Boleh menambah stock (update `stockTotal` dan `stockAvailable` sesuai selisih)
  3. Jika `stockTotal` diubah, update juga `stockAvailable`:
     ```
     newStockAvailable = stockAvailable + (newStockTotal - oldStockTotal)
     ```
  4. Update field lainnya
- [ ] Buat endpoint `PATCH /api/v1/events/:eventId/ticket-types/:ticketTypeId`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Dokumentasi Swagger

#### 4.5 Delete Ticket Type

- [ ] Buat endpoint `DELETE /api/v1/events/:eventId/ticket-types/:ticketTypeId`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Validasi:
  - Event harus masih `DRAFT`
  - Tidak bisa hapus ticket type yang sudah memiliki order
- [ ] Handle not found → 404
- [ ] Dokumentasi Swagger

#### 4.6 Optimistic Locking Utility

- [ ] Buat utility function `decrementStockWithOptimisticLock`:
  ```typescript
  async decrementStock(
    ticketTypeId: string,
    qty: number,
    currentVersion: number
  ): Promise<TicketType | null> {
    const result = await prisma.ticketType.updateMany({
      where: {
        id: ticketTypeId,
        version: currentVersion,
        stockAvailable: { gte: qty }
      },
      data: {
        stockAvailable: { decrement: qty },
        version: { increment: 1 }
      }
    });
    
    if (result.count === 0) return null; // conflict or insufficient stock
    return prisma.ticketType.findUnique({ where: { id: ticketTypeId } });
  }
  ```
- [ ] Buat utility function `incrementStock` untuk mengembalikan stock (saat order cancel/expire):
  ```typescript
  async incrementStock(ticketTypeId: string, qty: number): Promise<void> {
    await prisma.ticketType.update({
      where: { id: ticketTypeId },
      data: {
        stockAvailable: { increment: qty },
        version: { increment: 1 }
      }
    });
  }
  ```
- [ ] Buat retry wrapper untuk optimistic lock conflict (max 3 retry)

---

### Kriteria Selesai (Definition of Done)

- [ ] CRUD ticket type berfungsi lengkap
- [ ] Ownership check berfungsi (organizer hanya kelola tiket event miliknya)
- [ ] Stock management konsisten (stockAvailable selalu ≥ 0)
- [ ] Optimistic locking utility siap digunakan oleh Order module
- [ ] Tidak bisa menghapus ticket type yang sudah ada ordernya
- [ ] Stock tidak bisa dikurangi di bawah jumlah yang sudah terjual
- [ ] Semua endpoint terdokumentasi di Swagger
