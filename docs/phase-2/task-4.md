# Phase 2 — Authentication & User Module (Hari ke-2 s/d 3)

## Task 4: RBAC (Role Based Access Control) & User Management

**Tujuan:** Implementasi guard dan decorator untuk RBAC serta CRUD user management.

---

### Sub-task

#### 4.1 RBAC Guard & Decorator

- [x] Buat enum `Role` (jika belum dari Prisma):
  - `SUPER_ADMIN`, `ADMIN`, `ORGANIZER`, `CUSTOMER`
- [x] Buat decorator `@Roles(...roles: Role[])`:
  - Menggunakan `SetMetadata` untuk menandai role yang diizinkan
- [x] Buat `RolesGuard` (implements `CanActivate`):
  1. Baca metadata `roles` dari handler/controller
  2. Ambil user dari request (via `JwtAuthGuard`)
  3. Cek apakah `user.role` ada di dalam daftar roles yang diizinkan
  4. Return `true` jika cocok, throw `ForbiddenException` jika tidak
- [x] Buat combined decorator `@Auth(...roles: Role[])` yang menggabungkan:
  - `@UseGuards(JwtAuthGuard, RolesGuard)`
  - `@Roles(...roles)`
  - `@ApiBearerAuth()` (Swagger)
- [x] Pastikan `SUPER_ADMIN` memiliki akses ke semua resource secara eksplisit (harus tetap disebut di decorator, bukan implisit)

#### 4.2 User Controller & Service Setup

- [x] Buat `UserModule`
- [x] Buat `UserController` dengan prefix `/api/v1/users`
- [x] Buat `UserService`

#### 4.3 Get Current User Profile

- [x] Buat endpoint `GET /api/v1/users/me`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER, CUSTOMER)` (semua role)
- [x] Response: `{ id, email, name, role, isEmailVerified, createdAt }`
- [x] **Jangan** menampilkan `passwordHash`
- [x] Dokumentasi Swagger

#### 4.4 Update Current User Profile

- [x] Buat `UpdateProfileDto`:
  - `name` (IsOptional, MinLength 2)
- [x] Buat endpoint `PATCH /api/v1/users/me`
- [x] Guard: semua role yang sudah login
- [x] Handler: update hanya field yang disediakan
- [x] Dokumentasi Swagger

#### 4.5 List All Users (Admin)

- [x] Buat endpoint `GET /api/v1/users`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [x] Query params: `page`, `limit`, `role` (filter opsional), `search` (by name/email)
- [x] Response: paginated list of users (tanpa passwordHash)
- [x] Dokumentasi Swagger

#### 4.6 Get User by ID (Admin)

- [x] Buat endpoint `GET /api/v1/users/:id`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [x] Validasi UUID parameter
- [x] Response: user detail tanpa passwordHash
- [x] Handle user not found → 404
- [x] Dokumentasi Swagger

#### 4.7 Update User Role (Super Admin)

- [x] Buat `UpdateRoleDto`:
  - `role` (IsEnum(Role))
- [x] Buat endpoint `PATCH /api/v1/users/:id/role`
- [x] Guard: `@Auth(SUPER_ADMIN)` — hanya Super Admin
- [x] Validasi:
  - Tidak bisa mengubah role diri sendiri
  - Tidak bisa mengubah Super Admin lain (opsional, tergantung business rule)
- [x] Dokumentasi Swagger

#### 4.8 Delete User (Super Admin)

- [x] Buat endpoint `DELETE /api/v1/users/:id`
- [x] Guard: `@Auth(SUPER_ADMIN)`
- [x] Soft delete (set flag `isDeleted` atau nonaktifkan akun)
- [x] Validasi: tidak bisa menghapus diri sendiri
- [x] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [x] Decorator `@Auth()` berfungsi dan memvalidasi role dengan benar
- [x] User tanpa role yang sesuai mendapat error 403 Forbidden
- [x] User tanpa token mendapat error 401 Unauthorized
- [x] CRUD user management berfungsi sesuai hak akses
- [x] Field `passwordHash` tidak pernah muncul di response
- [x] Super Admin bisa mengubah role user lain
- [x] Semua endpoint terdokumentasi di Swagger dengan role yang diperlukan
