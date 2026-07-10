# Phase 3 — Event, Category, Venue, Ticket Module (Hari ke-4 s/d 5)

## Task 3: Event Module (CRUD, Soft Delete, Publish)

**Tujuan:** Implementasi manajemen event lengkap termasuk lifecycle status (DRAFT → PUBLISHED → CANCELLED) dan soft delete.

---

### Sub-task

#### 3.1 Module Setup

- [x] Buat `EventModule`
- [x] Buat `EventController` dengan prefix `/api/v1/events`
- [x] Buat `EventService`

#### 3.2 Create Event

- [x] Buat `CreateEventDto`:
  - `title` (IsNotEmpty, MaxLength 200)
  - `description` (IsNotEmpty, MaxLength 5000)
  - `categoryId` (IsUUID)
  - `venueId` (IsUUID)
  - `startDate` (IsDateString, harus di masa depan)
  - `endDate` (IsDateString, harus setelah startDate)
  - `imageUrl` (IsOptional, IsUrl)
- [x] Buat `CreateEventCommand` dan handler:
  1. Validasi `categoryId` ada di database → throw `NotFoundException` jika tidak
  2. Validasi `venueId` ada di database → throw `NotFoundException` jika tidak
  3. Set `organizerId` dari user yang login (dari `@CurrentUser()`)
  4. Set `status` default: `DRAFT`
  5. Set `isDeleted`: `false`
  6. Simpan ke database
  7. Return event yang dibuat (include relasi category dan venue)
- [x] Buat endpoint `POST /api/v1/events`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Dokumentasi Swagger

#### 3.3 Update Event

- [x] Buat `UpdateEventDto`:
  - Semua field dari CreateEventDto tapi IsOptional
- [x] Buat `UpdateEventCommand` dan handler:
  1. Cari event berdasarkan ID
  2. **Ownership check**: pastikan `event.organizerId === currentUser.id` (kecuali Admin/Super Admin)
  3. Validasi: event yang sudah `PUBLISHED` dan memiliki order `PAID` → batasi field yang bisa diubah (misal: tidak bisa ubah tanggal)
  4. Update field yang disediakan
  5. **Invalidate cache** `event:detail:{id}` di Redis (jika sudah diimplementasi)
- [x] Buat endpoint `PATCH /api/v1/events/:id`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Dokumentasi Swagger

#### 3.4 Publish Event

- [x] Buat `PublishEventCommand` dan handler:
  1. Cari event berdasarkan ID
  2. Ownership check
  3. Validasi status saat ini harus `DRAFT`
  4. Validasi event harus punya minimal 1 TicketType
  5. Validasi `startDate` masih di masa depan
  6. Update status → `PUBLISHED`
  7. Invalidate cache
- [x] Buat endpoint `PATCH /api/v1/events/:id/publish`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Dokumentasi Swagger

#### 3.5 Unpublish / Cancel Event

- [x] Buat `CancelEventCommand` dan handler:
  1. Cari event berdasarkan ID
  2. Ownership check
  3. Validasi: event yang sudah punya order `PAID` **tidak bisa** di-cancel (atau perlu konfirmasi admin)
  4. Update status → `CANCELLED`
  5. Invalidate cache
- [x] Buat endpoint `PATCH /api/v1/events/:id/cancel`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Dokumentasi Swagger

#### 3.6 Soft Delete Event

- [x] Buat `DeleteEventCommand` dan handler:
  1. Cari event berdasarkan ID
  2. Ownership check
  3. Validasi: event dengan order aktif (status `PENDING` atau `PAID`) **tidak boleh dihapus**
  4. Set `isDeleted = true`
  5. Invalidate cache
- [x] Buat endpoint `DELETE /api/v1/events/:id`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Dokumentasi Swagger

#### 3.7 Get Event List (Public)

- [x] Buat `SearchEventsQuery` dan handler:
  1. Filter: hanya tampilkan event `PUBLISHED` dan `isDeleted = false`
  2. Query params:
     - `page`, `limit`
     - `search` (by title)
     - `categoryId` (filter by category)
     - `startDateFrom`, `startDateTo` (filter by date range)
     - `sortBy` (startDate, createdAt, title)
     - `sortOrder` (asc, desc)
  3. Include relasi: category, venue, organizer (name saja)
  4. Return paginated response
- [x] Buat endpoint `GET /api/v1/events`
- [x] Public (tidak perlu auth)
- [x] Dokumentasi Swagger

#### 3.8 Get Event Detail (Public)

- [x] Buat `GetEventQuery` dan handler:
  1. Cari event berdasarkan ID
  2. Filter: `isDeleted = false`
  3. Include relasi: category, venue, organizer, ticketTypes (dengan stockAvailable)
  4. Handle not found → 404
- [x] Buat endpoint `GET /api/v1/events/:id`
- [x] Public
- [x] Dokumentasi Swagger

#### 3.9 Get My Events (Organizer)

- [x] Buat endpoint `GET /api/v1/events/my-events`
- [x] Guard: `@Auth(ORGANIZER)`
- [x] Filter: event milik organizer yang login, termasuk `DRAFT`
- [x] Query params: `page`, `limit`, `status` (filter opsional)
- [x] Response: paginated list
- [x] Dokumentasi Swagger

#### 3.10 Ownership Guard Helper

- [x] Buat helper/utility function `checkEventOwnership(eventId, userId, userRole)`:
  - Jika role SUPER_ADMIN atau ADMIN → skip check
  - Jika role ORGANIZER → cek `event.organizerId === userId`
  - Throw `ForbiddenException` jika bukan owner
- [x] Gunakan di semua command yang membutuhkan ownership check

---

### Kriteria Selesai (Definition of Done)

- [x] Organizer hanya bisa mengelola event miliknya sendiri
- [x] Admin/Super Admin bisa mengelola semua event
- [x] Lifecycle status event (DRAFT → PUBLISHED → CANCELLED) berfungsi
- [x] Event dengan order aktif tidak bisa dihapus
- [x] Soft delete berfungsi (event tidak muncul di list public)
- [x] Search dan filter event berfungsi
- [x] Semua endpoint terdokumentasi di Swagger
