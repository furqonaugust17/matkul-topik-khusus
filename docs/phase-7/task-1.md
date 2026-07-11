# Phase 7 — Testing, Bug Fixing & Documentation (Hari ke-11 s/d 14)

## Task 1: Unit Testing

**Tujuan:** Menulis unit test untuk command/query handler dan business logic kritikal, terutama stock reservation logic.

---

### Sub-task

#### 1.1 Setup Testing Environment

- [x] Pastikan Jest sudah terkonfigurasi di NestJS project
- [x] Buat file `jest.config.ts` jika belum ada
- [x] Buat test database (atau gunakan SQLite in-memory untuk unit test)
- [x] Buat test utilities:
  - Mock `PrismaService`
  - Mock `RedisService`
  - Mock `RabbitMQProducerService`
  - Factory functions untuk generate test data

#### 1.2 Unit Test — Auth Module

- [x] Test `RegisterCommandHandler`:
  - [x] Sukses registrasi dengan data valid
  - [x] Gagal jika email sudah terdaftar (ConflictException)
  - [x] Password di-hash dengan benar (bukan plaintext)
  - [x] Email verification token di-generate
- [x] Test `LoginCommandHandler`:
  - [x] Sukses login dengan kredensial yang benar
  - [x] Gagal jika email tidak ditemukan
  - [x] Gagal jika password salah
  - [x] Gagal jika email belum verified
  - [x] Access token dan refresh token di-generate
- [x] Test `RefreshTokenCommandHandler`:
  - [x] Sukses refresh dengan token valid
  - [x] Gagal jika token expired/invalid
  - [x] Token lama di-invalidate (rotation)
- [x] Test `ResetPasswordCommandHandler`:
  - [x] Sukses reset dengan token valid
  - [x] Gagal jika token expired
  - [x] Gagal jika token tidak ditemukan
  - [x] Password baru di-hash

#### 1.3 Unit Test — Event Module

- [x] Test `CreateEventHandler`:
  - [x] Sukses buat event dengan data valid
  - [x] Gagal jika category tidak ditemukan
  - [x] Gagal jika venue tidak ditemukan
  - [x] OrganizerId di-set dari user yang login
- [x] Test `PublishEventHandler`:
  - [x] Sukses publish dari status DRAFT
  - [x] Gagal jika status bukan DRAFT
  - [x] Gagal jika tidak ada ticket type
  - [x] Gagal jika bukan owner (Organizer)
- [x] Test `DeleteEventHandler`:
  - [x] Sukses soft delete
  - [x] Gagal jika ada order aktif

#### 1.4 Unit Test — Stock Reservation Logic (KRITIKAL)

- [x] Test `decrementStockWithOptimisticLock`:
  - [x] Sukses kurangi stock jika cukup dan version cocok
  - [x] Gagal (return null) jika stock tidak cukup
  - [x] Gagal (return null) jika version tidak cocok (conflict)
  - [x] Stock tidak pernah jadi negatif
- [x] Test `incrementStock`:
  - [x] Sukses kembalikan stock
  - [x] Version bertambah setelah stock dikembalikan

#### 1.5 Unit Test — Order Module

- [x] Test `CreateOrderHandler` (checkout):
  - [x] Sukses buat order dan reservasi stock
  - [x] Gagal jika user belum verify email
  - [x] Gagal jika ticket type dari event berbeda
  - [x] Gagal jika event belum PUBLISHED
  - [x] Gagal jika stock tidak cukup
  - [x] `expiresAt` di-set 15 menit dari sekarang
  - [x] Payment record otomatis dibuat
- [x] Test `CancelOrderHandler`:
  - [x] Sukses cancel dan kembalikan stock
  - [x] Gagal jika order bukan milik user
  - [x] Gagal jika status bukan PENDING

#### 1.6 Unit Test — Payment Module

- [x] Test `SimulatePaymentHandler`:
  - [x] Sukses bayar → order status jadi PAID
  - [x] Gagal bayar → order status jadi CANCELLED, stock dikembalikan
  - [x] Idempotent: request duplikat tidak memproses ulang
  - [x] Gagal jika order sudah expired

#### 1.7 Unit Test — Check-in Module

- [x] Test `CheckInTicketHandler`:
  - [x] Sukses check-in tiket ISSUED → USED
  - [x] Return ALREADY_USED jika tiket sudah USED
  - [x] Return INVALID jika token tidak valid
  - [x] Ownership check: organizer hanya bisa check-in event miliknya

#### 1.8 Unit Test — QR Token

- [x] Test `QrTokenService`:
  - [x] `signTicketToken` menghasilkan token yang bisa di-verify
  - [x] `verifyTicketToken` return payload yang benar
  - [x] Token dengan secret yang salah → return null
  - [x] Token expired → return null

---

### Kriteria Selesai (Definition of Done)

- [x] Semua unit test hijau (passing)
- [x] Coverage minimal 80% pada business logic kritikal
- [x] Stock reservation logic 100% tercakup unit test
- [x] Test bisa dijalankan dengan `npm test`
- [x] Test tidak bergantung pada service external (database, redis, rabbitmq di-mock)
