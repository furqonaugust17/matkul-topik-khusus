# Phase 5 — RabbitMQ, Redis, QR Ticket & Check-in (Hari ke-8 s/d 9)

## Task 5: Notification Email Module

**Tujuan:** Implementasi pengiriman email notifikasi via RabbitMQ consumer untuk konfirmasi order, pengiriman QR tiket, verifikasi email, dan reset password.

---

### Sub-task

#### 5.1 Email Template System

- [x] Buat template email menggunakan HTML:
  - **Order Confirmation**:
    - Subject: "Konfirmasi Pesanan #{orderId}"
    - Body: detail order, item tiket, total harga, instruksi pembayaran
  - **Payment Success & Ticket**:
    - Subject: "Tiket Anda untuk {eventTitle}"
    - Body: detail event, daftar tiket, QR code (sebagai inline image atau link)
  - **Email Verification** (sudah dibuat di Phase 2, refine):
    - Subject: "Verifikasi Email EventHub"
    - Body: link verifikasi
  - **Reset Password** (sudah dibuat di Phase 2, refine):
    - Subject: "Reset Password EventHub"
    - Body: link reset password, info expiry
- [x] Simpan template di folder `src/modules/email/templates/`
- [x] Gunakan template engine sederhana (string interpolation atau handlebars)

#### 5.2 RabbitMQ Consumer — Send Email

- [x] Buat `SendEmailConsumer`:
  1. Listen queue `email.send`
  2. Payload:
     ```json
     {
       "type": "ORDER_CONFIRMATION" | "TICKET_ISSUED" | "EMAIL_VERIFICATION" | "RESET_PASSWORD",
       "to": "user@email.com",
       "data": { ... }
     }
     ```
  3. Idempotency check via messageId
  4. Pilih template berdasarkan `type`
  5. Render template dengan `data`
  6. Kirim email via nodemailer
  7. Buat/update record Notification di database:
     - status: SENT (jika berhasil) atau FAILED (jika gagal)
     - sentAt: now
  8. Jika gagal kirim → retry (via base consumer retry logic)
- [x] Register consumer di module

#### 5.3 Notification Record

- [x] Buat `NotificationModule`
- [x] Simpan setiap email yang dikirim ke tabel Notification:
  - `type`, `userId`, `subject`, `content` (ringkasan), `status`, `sentAt`
- [x] Buat endpoint `GET /api/v1/notifications/my-notifications`:
  - Guard: `@Auth(CUSTOMER, ORGANIZER)`
  - Response: paginated list of notifications
- [x] Dokumentasi Swagger

#### 5.4 Refactor Email Calls dari Phase 2

- [x] Refactor pengiriman email di Auth module agar menggunakan RabbitMQ:
  - Register → publish `email.send` dengan type `EMAIL_VERIFICATION`
  - Forgot Password → publish `email.send` dengan type `RESET_PASSWORD`
  - (Jadi email dikirim secara async, bukan sinkron di handler)
- [x] Pastikan fallback jika RabbitMQ down (opsional: kirim langsung)

---

### Kriteria Selesai (Definition of Done)

- [x] Email order confirmation terkirim setelah checkout
- [x] Email tiket + QR terkirim setelah payment sukses
- [x] Email verification terkirim saat registrasi (async via RabbitMQ)
- [x] Email reset password terkirim saat forgot password (async)
- [x] Consumer idempotent — tidak kirim email dobel
- [x] Notification record tersimpan di database
- [x] Template email rapi dan informatif
