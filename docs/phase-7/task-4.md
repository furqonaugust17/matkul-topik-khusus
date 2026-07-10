# Phase 7 — Testing, Bug Fixing & Documentation (Hari ke-11 s/d 14)

## Task 4: Bug Fixing & Polish

**Tujuan:** Perbaiki semua bug yang ditemukan selama testing, review keamanan, dan polish UI/UX.

---

### Sub-task

#### 4.1 Bug Triage

- [ ] Kumpulkan semua bug dari:
  - Unit test failures
  - Integration test failures
  - Concurrency test findings
  - Manual testing
- [ ] Prioritaskan bug berdasarkan severity:
  - **Critical**: Oversell, data corruption, auth bypass → fix segera
  - **High**: Flow rusak (checkout/payment gagal), data inconsistency → fix wajib
  - **Medium**: UI issues, minor edge cases → fix jika waktu cukup
  - **Low**: Cosmetic, nice-to-have → backlog

#### 4.2 Security Review

- [ ] Cek semua endpoint memiliki guard yang sesuai
- [ ] Cek tidak ada endpoint yang bocor data sensitif:
  - `passwordHash` tidak muncul di response manapun
  - `emailVerificationToken` / `resetPasswordToken` tidak muncul di response
  - `idempotencyKey` hanya visible untuk admin (opsional)
- [ ] Cek input validation di semua DTO:
  - SQL injection protection (Prisma sudah handle, tapi pastikan)
  - XSS protection pada input string
  - Max length pada semua string field
- [ ] Cek rate limiting aktif pada:
  - Login / Register
  - Checkout
  - Forgot Password
  - Resend Verification
- [ ] Review JWT implementation:
  - Token expiry sesuai
  - Secret keys berbeda untuk access, refresh, dan QR
  - Refresh token rotation berfungsi

#### 4.3 Data Consistency Check

- [ ] Verify `stockAvailable` selalu ≥ 0 dan ≤ `stockTotal`
- [ ] Verify `stockTotal - stockAvailable = sum(sold qty)` untuk setiap TicketType
- [ ] Verify order dengan status PAID memiliki Payment status SUCCESS
- [ ] Verify setiap Order PAID memiliki Ticket records
- [ ] Verify tidak ada orphan records (OrderItem tanpa Order, dll.)

#### 4.4 Frontend Polish

- [ ] Review responsive design di semua halaman (mobile, tablet, desktop)
- [ ] Tambahkan loading states di semua halaman (skeleton / spinner)
- [ ] Tambahkan error states (network error, 404, 500)
- [ ] Tambahkan empty states (belum ada event, belum ada order, dll.)
- [ ] Pastikan toast notification untuk semua aksi (sukses/gagal)
- [ ] Review navigasi dan user flow — tidak ada dead-end
- [ ] Verify countdown timer akurat dan auto-redirect saat expired

#### 4.5 Edge Cases Handling

- [ ] Apa yang terjadi jika user checkout tapi token expired sebelum request selesai?
- [ ] Apa yang terjadi jika RabbitMQ down saat payment sukses?
- [ ] Apa yang terjadi jika Redis down?
- [ ] Apa yang terjadi jika user delete account yang masih punya order PENDING?
- [ ] Apa yang terjadi jika organizer update event yang sudah ada order PAID?

---

### Kriteria Selesai (Definition of Done)

- [ ] Semua critical dan high priority bugs fixed
- [ ] Security review completed, no critical findings
- [ ] Data consistency verified
- [ ] Frontend polished dan responsive
- [ ] Edge cases ditangani atau didokumentasikan sebagai known limitations
