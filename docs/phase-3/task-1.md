# Phase 3 — Event, Category, Venue, Ticket Module (Hari ke-4 s/d 5)

## Task 1: Category Module (CRUD)

**Tujuan:** Implementasi CRUD untuk kategori event.

---

### Sub-task

#### 1.1 Module Setup

- [x] Buat `CategoryModule`
- [x] Buat `CategoryController` dengan prefix `/api/v1/categories`
- [x] Buat `CategoryService`

#### 1.2 Create Category

- [x] Buat `CreateCategoryDto`:
  - `name` (IsNotEmpty, IsString, MaxLength 100)
  - `description` (IsOptional, IsString, MaxLength 500)
- [x] Buat `CreateCategoryCommand` dan handler:
  1. Cek apakah nama kategori sudah ada → throw `ConflictException`
  2. Simpan ke database
  3. Return category yang dibuat
- [x] Buat endpoint `POST /api/v1/categories`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [x] Dokumentasi Swagger

#### 1.3 Get All Categories

- [x] Buat endpoint `GET /api/v1/categories`
- [x] Public (tidak perlu auth) — agar bisa digunakan di halaman browse event
- [x] Query params: `page`, `limit`, `search` (by name)
- [x] Response: paginated list
- [x] Dokumentasi Swagger

#### 1.4 Get Category by ID

- [x] Buat endpoint `GET /api/v1/categories/:id`
- [x] Public
- [x] Validasi UUID parameter
- [x] Handle not found → 404
- [x] Dokumentasi Swagger

#### 1.5 Update Category

- [x] Buat `UpdateCategoryDto`:
  - `name` (IsOptional, IsString)
  - `description` (IsOptional, IsString)
- [x] Buat endpoint `PATCH /api/v1/categories/:id`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [x] Cek duplikasi nama jika nama diubah
- [x] Handle not found → 404
- [x] Dokumentasi Swagger

#### 1.6 Delete Category

- [x] Buat endpoint `DELETE /api/v1/categories/:id`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [x] Validasi: tidak bisa dihapus jika masih ada event yang menggunakan kategori ini
- [x] Handle not found → 404
- [x] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [x] CRUD category berfungsi lengkap
- [x] Hanya Admin dan Super Admin yang bisa create/update/delete
- [x] List dan detail category bisa diakses publik
- [x] Tidak bisa menghapus category yang masih digunakan
- [x] Semua endpoint terdokumentasi di Swagger
