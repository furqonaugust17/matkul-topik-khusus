# Phase 5 — RabbitMQ, Redis, QR Ticket & Check-in (Hari ke-8 s/d 9)

## Task 4: Ticket Check-in / Validation

**Tujuan:** Implementasi endpoint untuk staff/organizer scan QR tiket di lokasi event dan validasi status tiket (VALID / ALREADY_USED / INVALID).

---

### Sub-task

#### 4.1 Module Setup

- [x] Buat `CheckInModule` (atau tambahkan ke `TicketModule`)
- [x] Buat `CheckInController` dengan prefix `/api/v1/check-in`
- [x] Buat `CheckInService`

#### 4.2 Check-in Endpoint

- [x] Buat `CheckInDto`:
  - `qrToken` (IsNotEmpty, IsString)
- [x] Buat `CheckInTicketCommand` dan handler:
  1. **Verify QR token** menggunakan `QrTokenService.verifyTicketToken()`:
     - Jika token tidak valid (signature salah/expired) → return `{ status: 'INVALID', message: 'QR code tidak valid' }`
  2. **Cari tiket** berdasarkan `ticketId` dari decoded token:
     - Jika tiket tidak ditemukan di database → return `{ status: 'INVALID' }`
  3. **Cek status tiket**:
     - Jika `status === 'USED'` → return `{ status: 'ALREADY_USED', message: 'Tiket sudah digunakan', usedAt: ticket.usedAt }`
     - Jika `status === 'ISSUED'` → lanjut ke step 4
  4. **Cek event** (opsional tapi recommended):
     - Pastikan event terkait masih `PUBLISHED`
     - Pastikan tanggal event sesuai (hari ini atau sesuai toleransi)
  5. **Update tiket**:
     - Set `status = 'USED'`
     - Set `usedAt = now()`
  6. **Publish event** `TicketCheckedIn` ke RabbitMQ
  7. **Return response**:
     ```json
     {
       "status": "VALID",
       "message": "Check-in berhasil",
       "ticket": {
         "id": "uuid",
         "ticketType": "VIP",
         "eventTitle": "Concert ABC",
         "attendeeName": "John Doe",
         "attendeeEmail": "john@example.com"
       }
     }
     ```
- [x] Buat endpoint `POST /api/v1/check-in`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)` — staff/organizer
- [x] Dokumentasi Swagger

#### 4.3 Ownership Check pada Check-in

- [x] Organizer hanya bisa check-in tiket untuk event miliknya:
  1. Decode QR token → dapatkan `eventId`
  2. Cek `event.organizerId === currentUser.id` (kecuali Admin/Super Admin)
  3. Jika bukan event miliknya → throw `ForbiddenException`

#### 4.4 Bulk Check-in Status

- [x] Buat endpoint `GET /api/v1/events/:eventId/check-in/stats`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)` + ownership check
- [x] Response:
  ```json
  {
    "eventId": "uuid",
    "eventTitle": "Concert ABC",
    "totalTickets": 500,
    "checkedIn": 234,
    "remaining": 266,
    "checkedInPercentage": 46.8,
    "byTicketType": [
      { "name": "VIP", "total": 100, "checkedIn": 45 },
      { "name": "Regular", "total": 400, "checkedIn": 189 }
    ]
  }
  ```
- [x] Dokumentasi Swagger

#### 4.5 Validate Ticket (tanpa Check-in)

- [x] Buat endpoint `POST /api/v1/check-in/validate` (read-only, tidak mengubah status):
  - Sama seperti check-in tapi **tidak** mengubah status tiket ke USED
  - Berguna untuk verifikasi tanpa consume tiket
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Response sama dengan check-in tapi tanpa side effect
- [x] Dokumentasi Swagger

#### 4.6 Prevent Race Condition pada Check-in

- [x] Pastikan dua scan bersamaan untuk tiket yang sama tidak menghasilkan double check-in:
  - Gunakan `UPDATE ... WHERE status = 'ISSUED'` yang atomik
  - Jika affected rows = 0 → berarti sudah di-check-in oleh scan lain
  - Return `ALREADY_USED`

---

### Kriteria Selesai (Definition of Done)

- [x] Check-in berhasil mengubah status tiket dari ISSUED → USED
- [x] QR token yang tidak valid return status INVALID
- [x] Tiket yang sudah digunakan return status ALREADY_USED
- [x] Organizer hanya bisa check-in tiket event miliknya
- [x] Statistik check-in tersedia per event
- [x] Race condition pada check-in concurrent ditangani
- [x] Semua endpoint terdokumentasi di Swagger
