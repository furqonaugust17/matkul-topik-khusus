# Phase 2 — Authentication & User Module (Hari ke-2 s/d 3)

## Task 3: Logout & Password Management

**Tujuan:** Implementasi logout (invalidate refresh token) dan fitur forgot/reset password.

---

### Sub-task

#### 3.1 Logout Endpoint

- [x] Buat `LogoutCommand` dan handler:
  1. Ambil refresh token dari request body
  2. Invalidate refresh token di Redis
  3. Return response sukses
- [x] Buat endpoint `POST /api/v1/auth/logout`
- [x] Endpoint harus dilindungi oleh `JwtAuthGuard` (butuh access token valid)
- [x] Dokumentasi Swagger

#### 3.2 Forgot Password Endpoint

- [x] Buat `ForgotPasswordDto`:
  - `email` (IsEmail, IsNotEmpty)
- [x] Buat `ForgotPasswordCommand` dan handler:
  1. Cari user berdasarkan email
  2. Jika tidak ditemukan → **tetap return sukses** (jangan bocorkan info apakah email terdaftar)
  3. Generate `resetPasswordToken` (random string)
  4. Set `resetPasswordExpiry` (misal 1 jam dari sekarang)
  5. Simpan token dan expiry ke database
  6. Kirim email reset password
- [x] Buat endpoint `POST /api/v1/auth/forgot-password`
- [x] Tambahkan rate limiting (max 3x per 15 menit)
- [x] Dokumentasi Swagger

#### 3.3 Reset Password Endpoint

- [x] Buat `ResetPasswordDto`:
  - `token` (IsNotEmpty, IsString)
  - `newPassword` (MinLength 8, validasi kompleksitas)
  - `confirmPassword` (Match dengan newPassword)
- [x] Buat `ResetPasswordCommand` dan handler:
  1. Cari user berdasarkan `resetPasswordToken`
  2. Cek apakah token belum expired (`resetPasswordExpiry > now`)
  3. Jika expired/tidak ditemukan → throw `BadRequestException`
  4. Hash password baru
  5. Update password hash di database
  6. Set `resetPasswordToken = null`, `resetPasswordExpiry = null`
  7. Invalidate semua refresh token user (force logout semua device)
  8. Return response sukses
- [x] Buat endpoint `POST /api/v1/auth/reset-password`
- [x] Dokumentasi Swagger

#### 3.4 Email Template — Reset Password

- [x] Tambahkan method `sendResetPasswordEmail(email, token)` ke `EmailService`:
  - Subject: "Reset Password EventHub"
  - Body: link ke frontend `{FRONTEND_URL}/reset-password?token={token}`
  - Sertakan info bahwa link berlaku selama 1 jam

#### 3.5 Change Password (Authenticated)

- [x] Buat `ChangePasswordDto`:
  - `currentPassword` (IsNotEmpty)
  - `newPassword` (MinLength 8)
  - `confirmPassword` (Match)
- [x] Buat handler:
  1. Verifikasi current password
  2. Hash new password
  3. Update di database
  4. Opsional: invalidate semua refresh token kecuali yang sedang dipakai
- [x] Buat endpoint `PATCH /api/v1/auth/change-password`
- [x] Guard: `JwtAuthGuard` (harus sudah login)
- [x] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [x] Logout berhasil menginvalidasi refresh token
- [x] Forgot password mengirim email tanpa membocorkan apakah email terdaftar
- [x] Reset password berfungsi dengan token yang valid dan belum expired
- [x] Token reset yang sudah dipakai tidak bisa dipakai ulang
- [x] Change password hanya bisa dilakukan oleh user yang sudah login
- [x] Rate limiting aktif pada forgot password
- [x] Semua endpoint terdokumentasi di Swagger
