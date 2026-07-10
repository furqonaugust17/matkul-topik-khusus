# Phase 7 — Testing, Bug Fixing & Documentation (Hari ke-11 s/d 14)

## Task 1: Unit Testing

**Tujuan:** Menulis unit test untuk command/query handler dan business logic kritikal, terutama stock reservation logic.

---

### Sub-task

#### 1.1 Setup Testing Environment

- [ ] Pastikan Jest sudah terkonfigurasi di NestJS project
- [ ] Buat file `jest.config.ts` jika belum ada
- [ ] Buat test database (atau gunakan SQLite in-memory untuk unit test)
- [ ] Buat test utilities:
  - Mock `PrismaService`
  - Mock `RedisService`
  - Mock `RabbitMQProducerService`
  - Factory functions untuk generate test data

#### 1.2 Unit Test — Auth Module

- [ ] Test `RegisterCommandHandler`:
  - [ ] Sukses registrasi dengan data valid
  - [ ] Gagal jika email sudah terdaftar (ConflictException)
  - [ ] Password di-hash dengan benar (bukan plaintext)
  - [ ] Email verification token di-generate
- [ ] Test `LoginCommandHandler`:
  - [ ] Sukses login dengan kredensial yang benar
  - [ ] Gagal jika email tidak ditemukan
  - [ ] Gagal jika password salah
  - [ ] Gagal jika email belum verified
  - [ ] Access token dan refresh token di-generate
- [ ] Test `RefreshTokenCommandHandler`:
  - [ ] Sukses refresh dengan token valid
  - [ ] Gagal jika token expired/invalid
  - [ ] Token lama di-invalidate (rotation)
- [ ] Test `ResetPasswordCommandHandler`:
  - [ ] Sukses reset dengan token valid
  - [ ] Gagal jika token expired
  - [ ] Gagal jika token tidak ditemukan
  - [ ] Password baru di-hash

#### 1.3 Unit Test — Event Module

- [ ] Test `CreateEventHandler`:
  - [ ] Sukses buat event dengan data valid
  - [ ] Gagal jika category tidak ditemukan
  - [ ] Gagal jika venue tidak ditemukan
  - [ ] OrganizerId di-set dari user yang login
- [ ] Test `PublishEventHandler`:
  - [ ] Sukses publish dari status DRAFT
  - [ ] Gagal jika status bukan DRAFT
  - [ ] Gagal jika tidak ada ticket type
  - [ ] Gagal jika bukan owner (Organizer)
- [ ] Test `DeleteEventHandler`:
  - [ ] Sukses soft delete
  - [ ] Gagal jika ada order aktif

#### 1.4 Unit Test — Stock Reservation Logic (KRITIKAL)

- [ ] Test `decrementStockWithOptimisticLock`:
  - [ ] Sukses kurangi stock jika cukup dan version cocok
  - [ ] Gagal (return null) jika stock tidak cukup
  - [ ] Gagal (return null) jika version tidak cocok (conflict)
  - [ ] Stock tidak pernah jadi negatif
- [ ] Test `incrementStock`:
  - [ ] Sukses kembalikan stock
  - [ ] Version bertambah setelah stock dikembalikan

#### 1.5 Unit Test — Order Module

- [ ] Test `CreateOrderHandler` (checkout):
  - [ ] Sukses buat order dan reservasi stock
  - [ ] Gagal jika user belum verify email
  - [ ] Gagal jika ticket type dari event berbeda
  - [ ] Gagal jika event belum PUBLISHED
  - [ ] Gagal jika stock tidak cukup
  - [ ] `expiresAt` di-set 15 menit dari sekarang
  - [ ] Payment record otomatis dibuat
- [ ] Test `CancelOrderHandler`:
  - [ ] Sukses cancel dan kembalikan stock
  - [ ] Gagal jika order bukan milik user
  - [ ] Gagal jika status bukan PENDING

#### 1.6 Unit Test — Payment Module

- [ ] Test `SimulatePaymentHandler`:
  - [ ] Sukses bayar → order status jadi PAID
  - [ ] Gagal bayar → order status jadi CANCELLED, stock dikembalikan
  - [ ] Idempotent: request duplikat tidak memproses ulang
  - [ ] Gagal jika order sudah expired

#### 1.7 Unit Test — Check-in Module

- [ ] Test `CheckInTicketHandler`:
  - [ ] Sukses check-in tiket ISSUED → USED
  - [ ] Return ALREADY_USED jika tiket sudah USED
  - [ ] Return INVALID jika token tidak valid
  - [ ] Ownership check: organizer hanya bisa check-in event miliknya

#### 1.8 Unit Test — QR Token

- [ ] Test `QrTokenService`:
  - [ ] `signTicketToken` menghasilkan token yang bisa di-verify
  - [ ] `verifyTicketToken` return payload yang benar
  - [ ] Token dengan secret yang salah → return null
  - [ ] Token expired → return null

---

### Kriteria Selesai (Definition of Done)

- [ ] Semua unit test hijau (passing)
- [ ] Coverage minimal 80% pada business logic kritikal
- [ ] Stock reservation logic 100% tercakup unit test
- [ ] Test bisa dijalankan dengan `npm test`
- [ ] Test tidak bergantung pada service external (database, redis, rabbitmq di-mock)
