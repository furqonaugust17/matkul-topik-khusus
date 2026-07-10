# Phase 3 — Event, Category, Venue, Ticket Module (Hari ke-4 s/d 5)

## Task 3: Event Module (CRUD, Soft Delete, Publish)

**Tujuan:** Implementasi manajemen event lengkap termasuk lifecycle status (DRAFT → PUBLISHED → CANCELLED) dan soft delete.

---

### Sub-task

#### 3.1 Module Setup

- [ ] Buat `EventModule`
- [ ] Buat `EventController` dengan prefix `/api/v1/events`
- [ ] Buat `EventService`

#### 3.2 Create Event

- [ ] Buat `CreateEventDto`:
  - `title` (IsNotEmpty, MaxLength 200)
  - `description` (IsNotEmpty, MaxLength 5000)
  - `categoryId` (IsUUID)
  - `venueId` (IsUUID)
  - `startDate` (IsDateString, harus di masa depan)
  - `endDate` (IsDateString, harus setelah startDate)
  - `imageUrl` (IsOptional, IsUrl)
- [ ] Buat `CreateEventCommand` dan handler:
  1. Validasi `categoryId` ada di database → throw `NotFoundException` jika tidak
  2. Validasi `venueId` ada di database → throw `NotFoundException` jika tidak
  3. Set `organizerId` dari user yang login (dari `@CurrentUser()`)
  4. Set `status` default: `DRAFT`
  5. Set `isDeleted`: `false`
  6. Simpan ke database
  7. Return event yang dibuat (include relasi category dan venue)
- [ ] Buat endpoint `POST /api/v1/events`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Dokumentasi Swagger

#### 3.3 Update Event

- [ ] Buat `UpdateEventDto`:
  - Semua field dari CreateEventDto tapi IsOptional
- [ ] Buat `UpdateEventCommand` dan handler:
  1. Cari event berdasarkan ID
  2. **Ownership check**: pastikan `event.organizerId === currentUser.id` (kecuali Admin/Super Admin)
  3. Validasi: event yang sudah `PUBLISHED` dan memiliki order `PAID` → batasi field yang bisa diubah (misal: tidak bisa ubah tanggal)
  4. Update field yang disediakan
  5. **Invalidate cache** `event:detail:{id}` di Redis (jika sudah diimplementasi)
- [ ] Buat endpoint `PATCH /api/v1/events/:id`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Dokumentasi Swagger

#### 3.4 Publish Event

- [ ] Buat `PublishEventCommand` dan handler:
  1. Cari event berdasarkan ID
  2. Ownership check
  3. Validasi status saat ini harus `DRAFT`
  4. Validasi event harus punya minimal 1 TicketType
  5. Validasi `startDate` masih di masa depan
  6. Update status → `PUBLISHED`
  7. Invalidate cache
- [ ] Buat endpoint `PATCH /api/v1/events/:id/publish`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Dokumentasi Swagger

#### 3.5 Unpublish / Cancel Event

- [ ] Buat `CancelEventCommand` dan handler:
  1. Cari event berdasarkan ID
  2. Ownership check
  3. Validasi: event yang sudah punya order `PAID` **tidak bisa** di-cancel (atau perlu konfirmasi admin)
  4. Update status → `CANCELLED`
  5. Invalidate cache
- [ ] Buat endpoint `PATCH /api/v1/events/:id/cancel`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Dokumentasi Swagger

#### 3.6 Soft Delete Event

- [ ] Buat `DeleteEventCommand` dan handler:
  1. Cari event berdasarkan ID
  2. Ownership check
  3. Validasi: event dengan order aktif (status `PENDING` atau `PAID`) **tidak boleh dihapus**
  4. Set `isDeleted = true`
  5. Invalidate cache
- [ ] Buat endpoint `DELETE /api/v1/events/:id`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Dokumentasi Swagger

#### 3.7 Get Event List (Public)

- [ ] Buat `SearchEventsQuery` dan handler:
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
- [ ] Buat endpoint `GET /api/v1/events`
- [ ] Public (tidak perlu auth)
- [ ] Dokumentasi Swagger

#### 3.8 Get Event Detail (Public)

- [ ] Buat `GetEventQuery` dan handler:
  1. Cari event berdasarkan ID
  2. Filter: `isDeleted = false`
  3. Include relasi: category, venue, organizer, ticketTypes (dengan stockAvailable)
  4. Handle not found → 404
- [ ] Buat endpoint `GET /api/v1/events/:id`
- [ ] Public
- [ ] Dokumentasi Swagger

#### 3.9 Get My Events (Organizer)

- [ ] Buat endpoint `GET /api/v1/events/my-events`
- [ ] Guard: `@Auth(ORGANIZER)`
- [ ] Filter: event milik organizer yang login, termasuk `DRAFT`
- [ ] Query params: `page`, `limit`, `status` (filter opsional)
- [ ] Response: paginated list
- [ ] Dokumentasi Swagger

#### 3.10 Ownership Guard Helper

- [ ] Buat helper/utility function `checkEventOwnership(eventId, userId, userRole)`:
  - Jika role SUPER_ADMIN atau ADMIN → skip check
  - Jika role ORGANIZER → cek `event.organizerId === userId`
  - Throw `ForbiddenException` jika bukan owner
- [ ] Gunakan di semua command yang membutuhkan ownership check

---

### Kriteria Selesai (Definition of Done)

- [ ] Organizer hanya bisa mengelola event miliknya sendiri
- [ ] Admin/Super Admin bisa mengelola semua event
- [ ] Lifecycle status event (DRAFT → PUBLISHED → CANCELLED) berfungsi
- [ ] Event dengan order aktif tidak bisa dihapus
- [ ] Soft delete berfungsi (event tidak muncul di list public)
- [ ] Search dan filter event berfungsi
- [ ] Semua endpoint terdokumentasi di Swagger
