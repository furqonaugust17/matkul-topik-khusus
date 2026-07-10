# Phase 2 — Authentication & User Module (Hari ke-2 s/d 3)

## Task 4: RBAC (Role Based Access Control) & User Management

**Tujuan:** Implementasi guard dan decorator untuk RBAC serta CRUD user management.

---

### Sub-task

#### 4.1 RBAC Guard & Decorator

- [ ] Buat enum `Role` (jika belum dari Prisma):
  - `SUPER_ADMIN`, `ADMIN`, `ORGANIZER`, `CUSTOMER`
- [ ] Buat decorator `@Roles(...roles: Role[])`:
  - Menggunakan `SetMetadata` untuk menandai role yang diizinkan
- [ ] Buat `RolesGuard` (implements `CanActivate`):
  1. Baca metadata `roles` dari handler/controller
  2. Ambil user dari request (via `JwtAuthGuard`)
  3. Cek apakah `user.role` ada di dalam daftar roles yang diizinkan
  4. Return `true` jika cocok, throw `ForbiddenException` jika tidak
- [ ] Buat combined decorator `@Auth(...roles: Role[])` yang menggabungkan:
  - `@UseGuards(JwtAuthGuard, RolesGuard)`
  - `@Roles(...roles)`
  - `@ApiBearerAuth()` (Swagger)
- [ ] Pastikan `SUPER_ADMIN` memiliki akses ke semua resource secara eksplisit (harus tetap disebut di decorator, bukan implisit)

#### 4.2 User Controller & Service Setup

- [ ] Buat `UserModule`
- [ ] Buat `UserController` dengan prefix `/api/v1/users`
- [ ] Buat `UserService`

#### 4.3 Get Current User Profile

- [ ] Buat endpoint `GET /api/v1/users/me`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER, CUSTOMER)` (semua role)
- [ ] Response: `{ id, email, name, role, isEmailVerified, createdAt }`
- [ ] **Jangan** menampilkan `passwordHash`
- [ ] Dokumentasi Swagger

#### 4.4 Update Current User Profile

- [ ] Buat `UpdateProfileDto`:
  - `name` (IsOptional, MinLength 2)
- [ ] Buat endpoint `PATCH /api/v1/users/me`
- [ ] Guard: semua role yang sudah login
- [ ] Handler: update hanya field yang disediakan
- [ ] Dokumentasi Swagger

#### 4.5 List All Users (Admin)

- [ ] Buat endpoint `GET /api/v1/users`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [ ] Query params: `page`, `limit`, `role` (filter opsional), `search` (by name/email)
- [ ] Response: paginated list of users (tanpa passwordHash)
- [ ] Dokumentasi Swagger

#### 4.6 Get User by ID (Admin)

- [ ] Buat endpoint `GET /api/v1/users/:id`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [ ] Validasi UUID parameter
- [ ] Response: user detail tanpa passwordHash
- [ ] Handle user not found → 404
- [ ] Dokumentasi Swagger

#### 4.7 Update User Role (Super Admin)

- [ ] Buat `UpdateRoleDto`:
  - `role` (IsEnum(Role))
- [ ] Buat endpoint `PATCH /api/v1/users/:id/role`
- [ ] Guard: `@Auth(SUPER_ADMIN)` — hanya Super Admin
- [ ] Validasi:
  - Tidak bisa mengubah role diri sendiri
  - Tidak bisa mengubah Super Admin lain (opsional, tergantung business rule)
- [ ] Dokumentasi Swagger

#### 4.8 Delete User (Super Admin)

- [ ] Buat endpoint `DELETE /api/v1/users/:id`
- [ ] Guard: `@Auth(SUPER_ADMIN)`
- [ ] Soft delete (set flag `isDeleted` atau nonaktifkan akun)
- [ ] Validasi: tidak bisa menghapus diri sendiri
- [ ] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [ ] Decorator `@Auth()` berfungsi dan memvalidasi role dengan benar
- [ ] User tanpa role yang sesuai mendapat error 403 Forbidden
- [ ] User tanpa token mendapat error 401 Unauthorized
- [ ] CRUD user management berfungsi sesuai hak akses
- [ ] Field `passwordHash` tidak pernah muncul di response
- [ ] Super Admin bisa mengubah role user lain
- [ ] Semua endpoint terdokumentasi di Swagger dengan role yang diperlukan
