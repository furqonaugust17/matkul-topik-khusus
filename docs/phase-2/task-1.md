# Phase 2 — Authentication & User Module (Hari ke-2 s/d 3)

## Task 1: Register & Email Verification

**Tujuan:** Implementasi fitur registrasi user dengan email verification wajib sebelum bisa melakukan checkout.

---

### Sub-task

#### 1.1 Setup Auth Module

- [ ] Buat module `AuthModule` di NestJS
- [ ] Buat `AuthController` dengan prefix `/api/v1/auth`
- [ ] Buat `AuthService`
- [ ] Install dependencies:
  - `bcrypt` (atau `argon2`) untuk password hashing
  - `@nestjs/jwt` untuk JWT handling
  - `nodemailer` untuk pengiriman email (gunakan Mailtrap/Ethereal untuk development)

#### 1.2 Register Endpoint

- [ ] Buat `RegisterDto` dengan validasi:
  - `email` (IsEmail, IsNotEmpty)
  - `password` (MinLength 8, matches regex untuk kombinasi huruf+angka)
  - `name` (IsNotEmpty, MinLength 2)
- [ ] Buat `RegisterCommand` dan `RegisterCommandHandler`:
  1. Cek apakah email sudah terdaftar → throw `ConflictException`
  2. Hash password menggunakan bcrypt (salt rounds 10)
  3. Generate `emailVerificationToken` (random string / UUID)
  4. Simpan user ke database dengan `isEmailVerified: false`
  5. Kirim email verifikasi (bisa via RabbitMQ nanti, untuk awal langsung saja)
  6. Return response sukses (tanpa menampilkan token di response)
- [ ] Buat endpoint `POST /api/v1/auth/register`
- [ ] Dokumentasi Swagger:
  - Request body schema
  - Response 201 (sukses)
  - Response 409 (email sudah terdaftar)
  - Response 400 (validasi gagal)

#### 1.3 Email Verification Endpoint

- [ ] Buat `VerifyEmailDto`:
  - `token` (IsNotEmpty, IsString)
- [ ] Buat `VerifyEmailCommand` dan `VerifyEmailCommandHandler`:
  1. Cari user berdasarkan `emailVerificationToken`
  2. Jika tidak ditemukan → throw `BadRequestException` ("Token tidak valid")
  3. Update user: `isEmailVerified = true`, `emailVerificationToken = null`
  4. Return response sukses
- [ ] Buat endpoint `POST /api/v1/auth/verify-email`
- [ ] Dokumentasi Swagger

#### 1.4 Resend Email Verification

- [ ] Buat `ResendVerificationDto`:
  - `email` (IsEmail)
- [ ] Buat handler:
  1. Cari user berdasarkan email
  2. Jika sudah verified → throw `BadRequestException`
  3. Generate token baru
  4. Update `emailVerificationToken` di database
  5. Kirim email ulang
- [ ] Buat endpoint `POST /api/v1/auth/resend-verification`
- [ ] Tambahkan rate limiting khusus (misal max 3x per 15 menit)

#### 1.5 Email Service (Dasar)

- [ ] Buat `EmailModule` dan `EmailService`
- [ ] Konfigurasi transporter nodemailer (Mailtrap untuk development)
- [ ] Buat method `sendVerificationEmail(email, token)`:
  - Subject: "Verifikasi Email EventHub"
  - Body: link ke frontend `{FRONTEND_URL}/verify-email?token={token}`
- [ ] Tambahkan environment variables:
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
  - `SMTP_FROM` (sender email)

---

### Kriteria Selesai (Definition of Done)

- [ ] User bisa registrasi dan menerima email verifikasi
- [ ] Email verification berhasil mengubah status `isEmailVerified`
- [ ] User dengan email yang sudah terdaftar mendapat error 409
- [ ] Validasi input berfungsi dan mengembalikan pesan error yang jelas
- [ ] Rate limiting aktif pada resend verification
- [ ] Semua endpoint terdokumentasi di Swagger
