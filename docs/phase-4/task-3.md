# Phase 4 — Order Module, CQRS & Order Expiry (Hari ke-6 s/d 7)

## Task 3: Order Expiry Job (Auto-expire & Stock Release)

**Tujuan:** Implementasi mekanisme otomatis yang mengexpire order PENDING yang sudah melewati batas waktu dan mengembalikan stock tiket.

---

### Sub-task

#### 3.1 Pilih Strategi Implementasi

- [ ] Pilih salah satu:
  - **Opsi A: NestJS Cron Job** (rekomendasi untuk project ini)
    - Menggunakan `@nestjs/schedule`
    - Job berjalan setiap 1 menit
    - Scan semua order `PENDING` yang `expiresAt < now()`
  - **Opsi B: RabbitMQ Delayed Message**
    - Publish message dengan TTL 15 menit saat order dibuat
    - Consumer memproses order saat message diterima
- [ ] Dokumentasikan alasan pemilihan

#### 3.2 Install & Setup NestJS Schedule (jika Opsi A)

- [ ] Install `@nestjs/schedule`
- [ ] Import `ScheduleModule.forRoot()` di `AppModule`
- [ ] Buat `OrderExpiryService` (atau `OrderExpiryJob`)

#### 3.3 Implementasi Cron Job

- [ ] Buat method dengan decorator `@Cron('*/1 * * * *')` (setiap 1 menit):
  ```typescript
  @Cron('*/1 * * * *')
  async handleExpiredOrders() {
    // 1. Cari semua order dengan status PENDING dan expiresAt < now
    // 2. Untuk setiap order yang expired:
    //    a. Mulai transaction
    //    b. Update status → EXPIRED
    //    c. Update payment status → FAILED
    //    d. Untuk setiap OrderItem: kembalikan stock (incrementStock)
    //    e. Commit transaction
    // 3. Log jumlah order yang di-expire
  }
  ```
- [ ] Proses dalam batch (misal 100 order per iterasi) untuk menghindari lock database terlalu lama
- [ ] Setiap order diproses dalam transaction terpisah (jika satu gagal, yang lain tetap berjalan)

#### 3.4 Idempotency Guard

- [ ] Pastikan job idempotent — jika job berjalan bersamaan (misal di multi-instance), tidak ada double processing:
  - Opsi: gunakan `UPDATE ... WHERE status = 'PENDING'` yang atomik
  - Atau gunakan Redis lock untuk mencegah job berjalan paralel
- [ ] Tambahkan logging untuk tracking:
  - "Found X expired orders"
  - "Expired order {orderId}, returned stock for ticket type {id}"

#### 3.5 Tampilkan Countdown di API

- [ ] Di response order detail, tambahkan field computed `remainingSeconds`:
  ```typescript
  remainingSeconds = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000))
  ```
- [ ] Atau return `expiresAt` dan biarkan frontend yang menghitung countdown

#### 3.6 Handle Edge Cases

- [ ] Order yang sudah PAID tidak boleh di-expire (double check)
- [ ] Order yang sudah CANCELLED tidak boleh di-expire ulang
- [ ] Jika stock return gagal (TicketType sudah dihapus), log error tapi jangan block
- [ ] Pastikan `expiresAt` selalu di-set saat checkout (tidak boleh null untuk order PENDING)

---

### Kriteria Selesai (Definition of Done)

- [ ] Cron job berjalan setiap menit dan mengexpire order yang melewati batas waktu
- [ ] Stock dikembalikan secara atomik saat order expired
- [ ] Job idempotent — aman dijalankan berulang kali
- [ ] Logging mencatat setiap order yang di-expire
- [ ] Order PAID/CANCELLED tidak terpengaruh oleh expiry job
- [ ] Endpoint order detail menampilkan waktu sisa pembayaran
