# Phase 3 — Event, Category, Venue, Ticket Module (Hari ke-4 s/d 5)

## Task 2: Venue Module (CRUD)

**Tujuan:** Implementasi CRUD untuk venue/lokasi event.

---

### Sub-task

#### 2.1 Module Setup

- [x] Buat `VenueModule`
- [x] Buat `VenueController` dengan prefix `/api/v1/venues`
- [x] Buat `VenueService`

#### 2.2 Create Venue

- [x] Buat `CreateVenueDto`:
  - `name` (IsNotEmpty, IsString, MaxLength 200)
  - `address` (IsNotEmpty, IsString, MaxLength 500)
  - `capacity` (IsInt, Min 1)
- [x] Buat `CreateVenueCommand` dan handler:
  1. Simpan ke database
  2. Return venue yang dibuat
- [x] Buat endpoint `POST /api/v1/venues`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Dokumentasi Swagger

#### 2.3 Get All Venues

- [x] Buat endpoint `GET /api/v1/venues`
- [x] Public
- [x] Query params: `page`, `limit`, `search` (by name/address)
- [x] Response: paginated list
- [x] Dokumentasi Swagger

#### 2.4 Get Venue by ID

- [x] Buat endpoint `GET /api/v1/venues/:id`
- [x] Public
- [x] Handle not found → 404
- [x] Dokumentasi Swagger

#### 2.5 Update Venue

- [x] Buat `UpdateVenueDto`:
  - `name` (IsOptional)
  - `address` (IsOptional)
  - `capacity` (IsOptional, IsInt, Min 1)
- [x] Buat endpoint `PATCH /api/v1/venues/:id`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Handle not found → 404
- [x] Dokumentasi Swagger

#### 2.6 Delete Venue

- [x] Buat endpoint `DELETE /api/v1/venues/:id`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [x] Validasi: tidak bisa dihapus jika masih ada event yang menggunakan venue ini
- [x] Handle not found → 404
- [x] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [x] CRUD venue berfungsi lengkap
- [x] Organizer bisa membuat dan update venue
- [x] Hanya Admin/Super Admin yang bisa menghapus venue
- [x] Tidak bisa menghapus venue yang masih digunakan oleh event
- [x] Semua endpoint terdokumentasi di Swagger
