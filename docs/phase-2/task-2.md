# Phase 2 — Authentication & User Module (Hari ke-2 s/d 3)

## Task 2: Login, JWT & Refresh Token

**Tujuan:** Implementasi login dengan JWT (access + refresh token) dan refresh token rotation.

---

### Sub-task

#### 2.1 JWT Strategy Setup

- [x] Install `@nestjs/passport` dan `passport-jwt`
- [x] Buat `JwtStrategy` (Access Token strategy):
  - Extract token dari Authorization header (Bearer)
  - Validasi dan decode payload: `{ sub: userId, email, role }`
  - Attach user ke request object
- [x] Buat `JwtRefreshStrategy` (Refresh Token strategy):
  - Extract token dari body atau cookie
  - Validasi menggunakan `JWT_REFRESH_SECRET` yang berbeda dari access token
- [x] Buat `JwtAuthGuard` (untuk access token)
- [x] Buat `JwtRefreshGuard` (untuk refresh token)

#### 2.2 Login Endpoint

- [x] Buat `LoginDto` dengan validasi:
  - `email` (IsEmail, IsNotEmpty)
  - `password` (IsNotEmpty)
- [x] Buat `LoginCommand` dan `LoginCommandHandler`:
  1. Cari user berdasarkan email
  2. Jika tidak ditemukan → throw `UnauthorizedException`
  3. Compare password hash menggunakan bcrypt
  4. Jika tidak cocok → throw `UnauthorizedException`
  5. Cek `isEmailVerified` → jika false, throw error "Email belum diverifikasi"
  6. Generate access token (expiry: 15 menit)
  7. Generate refresh token (expiry: 7 hari)
  8. Simpan refresh token hash ke database atau Redis
  9. Return `{ accessToken, refreshToken, user: { id, email, name, role } }`
- [x] Buat endpoint `POST /api/v1/auth/login`
- [x] Tambahkan rate limiting (misal max 5 attempt per 15 menit per IP)
- [x] Dokumentasi Swagger

#### 2.3 Refresh Token Endpoint

- [x] Buat `RefreshTokenDto`:
  - `refreshToken` (IsNotEmpty, IsString)
- [x] Buat `RefreshTokenCommand` dan handler:
  1. Validasi refresh token (signature + expiry)
  2. Cek apakah token masih valid (belum di-blacklist/rotasi)
  3. **Invalidate** refresh token lama (rotation)
  4. Generate access token baru
  5. Generate refresh token baru
  6. Simpan refresh token baru
  7. Return `{ accessToken, refreshToken }`
- [x] Buat endpoint `POST /api/v1/auth/refresh`
- [x] Dokumentasi Swagger

#### 2.4 Refresh Token Storage (Redis)

- [x] Install `@nestjs/cache-manager` dan `cache-manager-redis-yet` (atau `ioredis`)
- [x] Buat `RedisModule` dan `RedisService` (jika belum ada)
- [x] Implementasi storage untuk refresh token:
  - Key: `refresh_token:{userId}:{tokenId}`
  - Value: hash dari refresh token
  - TTL: sesuai expiry refresh token
- [x] Method `storeRefreshToken(userId, tokenId, tokenHash, ttl)`
- [x] Method `validateRefreshToken(userId, tokenId, tokenHash)` → boolean
- [x] Method `invalidateRefreshToken(userId, tokenId)`
- [x] Method `invalidateAllRefreshTokens(userId)` — untuk logout all devices

#### 2.5 Token Payload & Helper

- [x] Buat `TokenService` dengan method:
  - `generateAccessToken(user)` → string
  - `generateRefreshToken(user)` → string
  - `verifyAccessToken(token)` → payload
  - `verifyRefreshToken(token)` → payload
- [x] Definisikan token payload interface:
  ```typescript
  interface JwtPayload {
    sub: string;     // userId
    email: string;
    role: Role;
    type: 'access' | 'refresh';
    jti?: string;    // token ID untuk refresh token tracking
  }
  ```

---

### Kriteria Selesai (Definition of Done)

- [x] Login mengembalikan access token dan refresh token
- [x] Access token bisa digunakan untuk mengakses endpoint protected
- [x] Refresh token rotation berfungsi (token lama tidak bisa dipakai lagi)
- [x] User dengan email belum verified tidak bisa login
- [x] Rate limiting pada login aktif
- [x] Refresh token tersimpan di Redis
- [x] Semua endpoint terdokumentasi di Swagger
