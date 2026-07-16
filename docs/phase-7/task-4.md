# Phase 7 — Testing, Bug Fixing & Documentation (Hari ke-11 s/d 14)

## Task 4: Bug Fixing & Polish

**Tujuan:** Perbaiki semua bug yang ditemukan selama testing, review keamanan, dan polish UI/UX.

---

### Sub-task

#### 4.1 Bug Triage

- [x] Kumpulkan semua bug dari:
  - Unit test failures
  - Integration test failures
  - Concurrency test findings
  - Manual testing
- [x] Prioritaskan bug berdasarkan severity:
  - **Critical**: Oversell, data corruption, auth bypass → fix segera
  - **High**: Flow rusak (checkout/payment gagal), data inconsistency → fix wajib
  - **Medium**: UI issues, minor edge cases → fix jika waktu cukup
  - **Low**: Cosmetic, nice-to-have → backlog

#### 4.2 Security Review

- [x] Cek semua endpoint memiliki guard yang sesuai
- [x] Cek tidak ada endpoint yang bocor data sensitif:
  - `passwordHash` tidak muncul di response manapun
  - `emailVerificationToken` / `resetPasswordToken` tidak muncul di response
  - `idempotencyKey` hanya visible untuk admin (opsional)
- [x] Cek input validation di semua DTO:
  - SQL injection protection (Prisma sudah handle, tapi pastikan)
  - XSS protection pada input string
  - Max length pada semua string field
- [x] Cek rate limiting aktif pada:
  - Login / Register
  - Checkout
  - Forgot Password
  - Resend Verification
- [x] Review JWT implementation:
  - Token expiry sesuai
  - Secret keys berbeda untuk access, refresh, dan QR
  - Refresh token rotation berfungsi

#### 4.3 Data Consistency Check

- [x] Verify `stockAvailable` selalu ≥ 0 dan ≤ `stockTotal`
- [x] Verify `stockTotal - stockAvailable = sum(sold qty)` untuk setiap TicketType
- [x] Verify order dengan status PAID memiliki Payment status SUCCESS
- [x] Verify setiap Order PAID memiliki Ticket records
- [x] Verify tidak ada orphan records (OrderItem tanpa Order, dll.)

#### 4.4 Frontend Polish

- [x] Review responsive design di semua halaman (mobile, tablet, desktop)
- [x] Tambahkan loading states di semua halaman (skeleton / spinner)
- [x] Tambahkan error states (network error, 404, 500)
- [x] Tambahkan empty states (belum ada event, belum ada order, dll.)
- [x] Pastikan toast notification untuk semua aksi (sukses/gagal)
- [x] Review navigasi dan user flow — tidak ada dead-end
- [x] Verify countdown timer akurat dan auto-redirect saat expired

#### 4.5 Edge Cases Handling

- [x] Apa yang terjadi jika user checkout tapi token expired sebelum request selesai?
- [x] Apa yang terjadi jika RabbitMQ down saat payment sukses?
- [x] Apa yang terjadi jika Redis down?
- [x] Apa yang terjadi jika user delete account yang masih punya order PENDING?
- [x] Apa yang terjadi jika organizer update event yang sudah ada order PAID?

---

### Kriteria Selesai (Definition of Done)

- [x] Semua critical dan high priority bugs fixed
- [x] Security review completed, no critical findings
- [x] Data consistency verified
- [x] Frontend polished dan responsive
- [x] Edge cases ditangani atau didokumentasikan sebagai known limitations
