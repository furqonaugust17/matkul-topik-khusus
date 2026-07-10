# Product Requirements Document (PRD)

## Project Information

| Item | Value |
|---|---|
| Project Name | EventHub Ticketing System |
| Version | 2.0 (Revisi) |
| Document Type | Product Requirements Document |
| Platform | Web |
| Architecture | Modular Monolith |
| Development Method | Agentic AI Assisted Software Development |
| Backend | NestJS |
| Frontend | Next.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Cache | Redis |
| Message Broker | RabbitMQ |
| Authentication | JWT (Access + Refresh Token) |
| Containerization | Docker Compose |

### Revision History

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | - | Draft awal |
| 2.0 | 2026-07-10 | Menambahkan penanganan concurrency stock, order expiry, keamanan QR, definisi RBAC, standar API, observability, testing strategy, ERD ringkas, dan revisi milestone yang lebih realistis |

> **Catatan reviewer:** Perubahan pada v2.0 ditandai dengan blok `> ⚠️ REVISI` di bagian yang relevan supaya mudah dibandingkan dengan v1.0.

---

# 1. Product Vision

EventHub merupakan platform ticketing event berbasis web yang memungkinkan penyelenggara membuat event, mengelola tiket, serta memungkinkan pengguna melakukan pemesanan tiket secara online.

Project ini dikembangkan menggunakan pendekatan **Agentic AI Software Development**, di mana proses analisis kebutuhan, desain sistem, implementasi, pengujian, dan dokumentasi dilakukan dengan bantuan beberapa AI Agent yang memiliki peran berbeda.

> ⚠️ REVISI — **Batasan pola CQRS**: Untuk project ini, CQRS diimplementasikan dalam bentuk **CQRS ringan** (pemisahan command handler dan query handler dalam satu database yang sama), **bukan** full Event Sourcing dengan event store terpisah. Ini perlu ditegaskan di awal karena "CQRS" sering disalahartikan sebagai event sourcing penuh, yang scope-nya jauh lebih besar dan tidak realistis untuk timeline project ini.

# 2. Background

Saat ini banyak penyelenggara event masih menggunakan sistem manual ataupun platform yang terlalu kompleks. EventHub bertujuan menyediakan sistem ticketing yang mudah digunakan, scalable, realtime, serta menjadi studi implementasi RabbitMQ, Redis, dan CQRS.

# 3. Objectives

## Business Objectives
- Mempermudah penjualan tiket.
- Mempermudah pengelolaan event.
- Menyediakan dashboard penjualan.
- Mendukung pertumbuhan transaksi.

## Technical Objectives
- Implementasi CQRS (command/query separation).
- Implementasi RabbitMQ untuk proses asynchronous.
- Implementasi Redis Cache.
- REST API dengan dokumentasi OpenAPI/Swagger.
- JWT Authentication.
- Docker Compose untuk local development & deployment.

> ⚠️ REVISI — Ditambahkan: **Zero-oversell guarantee** sebagai objective teknis eksplisit, karena ini adalah risiko bisnis terbesar pada sistem ticketing (menjual tiket melebihi stok yang tersedia).

# 4. Target Users & Roles (RBAC)

> ⚠️ REVISI — v1.0 menyebut "Role Based Access Control" di NFR tapi tidak pernah mendefinisikan role secara eksplisit. Berikut definisi role dan permission tingkat tinggi:

| Role | Deskripsi | Hak Akses Utama |
|---|---|---|
| `SUPER_ADMIN` | Pengelola sistem penuh | User management, role management, akses semua data, konfigurasi sistem |
| `ADMIN` | Operasional harian | Monitoring event, moderasi konten, reports, tidak bisa ubah role/konfigurasi sistem |
| `ORGANIZER` | Penyelenggara event | CRUD event miliknya sendiri, kelola ticket type, lihat sales report event miliknya |
| `CUSTOMER` | Pengguna umum | Register, login, browse event, beli tiket, lihat riwayat pembelian, lihat/scan tiket sendiri |

**Aturan akses:**
- Organizer **hanya** boleh mengelola event yang dibuat oleh dirinya sendiri (ownership check di setiap command).
- Admin tidak otomatis punya akses Super Admin — harus dipisah eksplisit di guard/decorator.
- Setiap endpoint wajib didokumentasikan role apa saja yang boleh mengakses (lihat Section 11).

# 5. Scope

## In Scope
- Authentication (Register, Login, Refresh Token, Email Verification, Forgot/Reset Password)
- User Management
- Event Management
- Venue Management
- Category Management
- Ticket Management (termasuk stock reservation)
- Order Management (termasuk order expiry)
- Dummy Payment (simulasi, termasuk simulasi webhook)
- QR Ticket (generate + validasi/check-in)
- Dashboard
- Notification Email

> ⚠️ REVISI — Ditambahkan ke In Scope: **Email Verification**, **Forgot/Reset Password**, dan **Ticket Check-in/Validation**. Tanpa email verification, sistem rawan disalahgunakan untuk fake account. Tanpa modul check-in, fitur "QR Ticket" tidak lengkap — QR yang dibuat tidak ada gunanya kalau tidak ada cara memvalidasinya saat masuk event.

## Out of Scope
- Payment Gateway nyata (Midtrans/Xendit dsb.)
- Refund otomatis (refund manual oleh admin masih memungkinkan, dicatat sebagai catatan operasional, bukan fitur sistem)
- Mobile App
- Recommendation AI
- Social Login
- Seat map / reserved seating (kursi bernomor) — tiket bersifat General Admission per kategori

> ⚠️ REVISI — Ditambahkan klarifikasi refund dan penegasan bahwa tiket adalah General Admission (tanpa nomor kursi), supaya tidak ada asumsi tersembunyi soal seat selection saat implementasi.

# 6. Functional Requirements

## 6.1 Authentication
- Register (dengan email verification wajib sebelum bisa checkout)
- Login
- Refresh Token (dengan rotation — refresh token lama di-invalidate setelah dipakai)
- Logout (invalidate refresh token)
- Forgot Password / Reset Password

## 6.2 Event Management
- Create Event (status default: `DRAFT`)
- Update Event
- Delete Event (soft delete — event dengan order aktif tidak boleh dihapus permanen)
- Publish Event (status: `DRAFT` → `PUBLISHED`; event yang sudah publish dan sudah ada order tidak boleh di-unpublish begitu saja)

## 6.3 Ticket Management
- Ticket Type (nama, deskripsi)
- Price
- Stock
- **Stock Reservation** — saat checkout dimulai, stock "ditahan" sementara (bukan langsung dikurangi permanen) sampai pembayaran selesai atau order expired

> ⚠️ REVISI — Ini bagian paling kritis yang hilang di v1.0. Detail teknis di Section 8.4.

## 6.4 Order
- Checkout (create order dengan status `PENDING`, stock direservasi, order punya expiry ±15 menit)
- Cancel Order (oleh user, sebelum pembayaran)
- Auto-expire Order (job/consumer yang melepas reservasi stock jika order tidak dibayar dalam batas waktu)
- Order History

> ⚠️ REVISI — "Auto-expire Order" ditambahkan; tanpa ini, stock bisa habis oleh order yang tidak pernah dibayar (abandoned cart).

## 6.5 Payment (Dummy)
- Simulasi pembayaran: endpoint `POST /payments/:orderId/simulate` yang men-trigger status sukses/gagal
- Payment webhook simulator bersifat **idempotent** — request duplikat tidak boleh memproses order dua kali

## 6.6 QR Ticket
- Generate QR ticket per item tiket (bukan per order) setelah payment sukses
- QR berisi token **signed** (bukan sekadar ID tiket) agar tidak bisa dipalsukan
- **Check-in / Validasi Tiket** — endpoint untuk staff/organizer scan QR di lokasi event, dengan status `VALID` / `ALREADY_USED` / `INVALID`
- Setiap QR hanya bisa digunakan **satu kali** (status tiket berubah jadi `USED` setelah check-in)

> ⚠️ REVISI — Seluruh sub-bagian 6.6 ini baru; v1.0 hanya menyebut "QR Ticket" sebagai fitur tanpa detail apapun.

## 6.7 Dashboard
- Statistik (jumlah event, tiket terjual, revenue)
- Sales Report (per event, per periode, dengan filter tanggal)
- Export report (CSV minimal, PDF opsional)

## 6.8 Notification
- Email konfirmasi order & pengiriman QR tiket
- Email verifikasi akun
- Email reset password

# 7. Non-Functional Requirements

| Kategori | Requirement |
|---|---|
| Performance | API response time < 300ms (p95), search/list endpoint boleh sedikit lebih longgar (<500ms) karena melibatkan filtering |
| Security | JWT Authentication, Password Hashing (bcrypt/argon2), Role Based Access Control, input validation (class-validator), rate limiting pada endpoint auth & checkout, HTTPS only di production |
| Reliability | RabbitMQ consumer wajib idempotent, dead-letter queue untuk pesan gagal setelah N retry |
| Consistency | Tidak boleh terjadi oversell tiket dalam kondisi concurrent request manapun |
| Observability | Structured logging (JSON), request tracing/correlation ID, error tracking |
| Maintainability | Modular Architecture, mengikuti NestJS module boundary per domain |
| Scalability | Stateless API layer (session di Redis, bukan in-memory) agar bisa horizontal scaling |

> ⚠️ REVISI — Baris **Reliability**, **Consistency**, **Observability**, dan **Scalability** seluruhnya baru. NFR v1.0 hanya 5 baris generik tanpa target yang terukur dan tanpa menyentuh isu concurrency/reliability yang justru paling krusial untuk sistem transaksi.

# 8. Architecture Requirements

## 8.1 CQRS
**Command:**
- Register/Login
- Create/Update/Delete/Publish Event
- Create Order (Checkout)
- Cancel Order
- Simulate Payment
- Check-in Ticket

**Query:**
- Get Event / Search Event
- Dashboard Summary
- Order History
- Ticket Validation Status

## 8.2 RabbitMQ
Digunakan untuk proses asynchronous, dipicu setelah payment sukses:
- Generate QR (per ticket item)
- Send Email (konfirmasi, verifikasi, reset password)
- Analytics/Update Dashboard Cache
- Notification

> ⚠️ REVISI — Ditambahkan kebutuhan teknis berikut yang hilang di v1.0:
> - **Retry policy**: maksimal 3x retry dengan exponential backoff sebelum masuk Dead Letter Queue (DLQ).
> - **Idempotency**: setiap consumer wajib mengecek apakah event sudah pernah diproses (misalnya via unique event ID) untuk mencegah duplikasi (contoh: kirim email dobel, generate QR dobel).
> - **Ordering tidak dijamin** oleh RabbitMQ secara default — consumer tidak boleh berasumsi urutan pesan.

## 8.3 Redis
Digunakan untuk:
- Dashboard Cache
- Event Cache
- Popular Events
- Session (refresh token blacklist / active session tracking)
- Rate Limiting

> ⚠️ REVISI — Ditambahkan strategi cache invalidation, karena v1.0 tidak menjelaskan kapan cache di-refresh:
> - `event:detail:{id}` — invalidate saat event di-update/publish.
> - `event:list`, `event:popular` — invalidate atau TTL pendek (misal 60 detik) karena datanya agregat dan sering berubah.
> - `dashboard:*` — TTL pendek (misal 30-60 detik), tidak realtime penuh; realtime update dashboard cukup event-driven via RabbitMQ consumer yang menulis ulang cache saat ada `OrderCreated`/`PaymentCompleted`.

## 8.4 Ticket Stock Concurrency Control

> ⚠️ REVISI — **Bagian ini seluruhnya baru dan paling penting ditambahkan.** Tanpa mekanisme ini, dua user yang checkout bersamaan pada stock tersisa 1 tiket bisa sama-sama berhasil membeli tiket yang sama (oversell).

Strategi yang harus diimplementasikan (pilih salah satu, didokumentasikan di technical design):
1. **Pessimistic locking** — `SELECT ... FOR UPDATE` pada baris `TicketType` saat proses checkout, di dalam database transaction, sebelum stock dikurangi.
2. **Optimistic locking** — kolom `version` pada `TicketType`, update stock dengan kondisi `WHERE version = :expectedVersion`, retry jika gagal.
3. **Atomic counter di Redis** — stock tersedia disimpan di Redis dan dikurangi dengan operasi atomik (`DECR`), dengan PostgreSQL sebagai source of truth yang disinkronkan.

Rekomendasi untuk skala project ini: **Optimistic locking di PostgreSQL** — cukup untuk beban transaksi menengah, tidak menambah dependency baru, dan sudah didukung baik oleh Prisma.

Alur checkout wajib:
```
1. Mulai DB transaction
2. Cek stock tersedia (dengan lock/version check)
3. Jika cukup: kurangi stock, buat Order status PENDING, set expiresAt = now + 15 menit
4. Commit transaction
5. Jika gagal (stock habis / version conflict): return error "tiket habis"
```

Job/consumer terpisah (dijadwalkan atau via RabbitMQ delayed message) memeriksa order `PENDING` yang sudah lewat `expiresAt`, mengubah status jadi `EXPIRED`, dan mengembalikan stock.

# 9. User Flow

## Customer
```
Register → Verify Email → Login → Browse Event → Select Ticket
→ Checkout (stock direservasi, order PENDING, timer 15 menit)
→ Payment (simulasi)
→ [Jika sukses] RabbitMQ → Generate QR → Send Email → Order Complete
→ [Jika timeout/gagal] Order EXPIRED → Stock dikembalikan
```

## Organizer
```
Login → Create Event (DRAFT) → Create Ticket Type → Publish Event → Monitor Sales
```

## Staff/Organizer (Check-in) — ⚠️ REVISI, alur baru
```
Login → Buka Check-in Scanner → Scan QR Tiket
→ [Valid & belum dipakai] Tandai USED, tampilkan info tiket
→ [Sudah dipakai] Tampilkan warning ALREADY_USED
→ [Tidak valid] Tampilkan error INVALID
```

# 10. Database Overview (Ringkasan ERD)

> ⚠️ REVISI — v1.0 hanya mendaftar nama entity tanpa field kunci atau relasi. Ditambahkan ringkasan berikut (bukan skema lengkap — skema detail disusun di technical design terpisah):

| Entity | Field Kunci | Relasi |
|---|---|---|
| User | id, email (unique), passwordHash, role, isEmailVerified | 1—N Order, 1—N Event (sebagai organizer) |
| Event | id, organizerId, categoryId, venueId, title, status (DRAFT/PUBLISHED/CANCELLED), startDate | N—1 User, N—1 Category, N—1 Venue, 1—N TicketType |
| Category | id, name | 1—N Event |
| Venue | id, name, address, capacity | 1—N Event |
| TicketType | id, eventId, name, price, stockTotal, stockAvailable, **version** (optimistic lock) | N—1 Event, 1—N OrderItem |
| Order | id, userId, status (PENDING/PAID/EXPIRED/CANCELLED), totalAmount, **expiresAt** | N—1 User, 1—N OrderItem, 1—1 Payment |
| OrderItem | id, orderId, ticketTypeId, qty, price | N—1 Order, N—1 TicketType, 1—N Ticket |
| Payment | id, orderId, status, method, **idempotencyKey** | 1—1 Order |
| Ticket | id, orderItemId, **qrToken (signed)**, status (ISSUED/USED), usedAt | N—1 OrderItem |
| Notification | id, userId, type, status, sentAt | N—1 User |

Field yang ditebalkan adalah tambahan v2.0 yang wajib ada untuk mendukung concurrency control, order expiry, idempotency payment, dan validasi QR single-use.

# 11. API Modules & Standar API

- Authentication
- User
- Role
- Event
- Category
- Venue
- Ticket
- Order
- Payment
- Dashboard
- Notification
- **Ticket Check-in** *(baru — lihat Section 6.6)*

> ⚠️ REVISI — Ditambahkan standar API berikut karena v1.0 tidak mendefinisikan konvensi apapun, yang akan menyebabkan inkonsistensi antar-modul jika dikembangkan oleh beberapa AI Agent secara paralel:

- **Versioning**: prefix `/api/v1/...`
- **Pagination**: query param `page` & `limit`, response menyertakan `meta: { total, page, limit, totalPages }`
- **Format error**: konsisten, contoh `{ statusCode, message, error, timestamp, path }`
- **Dokumentasi**: OpenAPI/Swagger auto-generated dari NestJS decorators, tersedia di `/api/docs`
- **Role guard**: setiap endpoint didekorasi eksplisit dengan role yang diizinkan (lihat Section 4)

# 12. RabbitMQ Events

- OrderCreated
- OrderExpired *(baru)*
- OrderCancelled
- PaymentCompleted
- GenerateTicket
- GenerateQRCode
- TicketCheckedIn *(baru)*
- SendEmail
- UpdateDashboard

# 13. Redis Cache Keys

| Key | TTL/Invalidation |
|---|---|
| dashboard:summary | TTL 60 detik, atau invalidate on `PaymentCompleted` |
| dashboard:sales | TTL 60 detik |
| event:popular | TTL 60 detik |
| event:list | TTL 30 detik |
| event:detail:{id} | Invalidate on event update/publish |
| user:profile:{id} | Invalidate on profile update |
| ticket:stock:{ticketTypeId} | *(baru, opsional jika pakai strategi Redis counter di Section 8.4)* |
| ratelimit:{ip/userId}:{endpoint} | TTL sesuai window rate limit |

# 14. Testing Strategy

> ⚠️ REVISI — Bagian ini seluruhnya baru; v1.0 sama sekali tidak menyebut testing selain satu baris di milestone.

| Level | Target Cakupan | Fokus |
|---|---|---|
| Unit Test | Command/query handler, business logic (terutama stock reservation logic) | Fungsi murni & logic kritikal |
| Integration Test | Endpoint utama (auth, checkout, payment simulation, check-in) | Interaksi dengan DB (test DB terpisah) |
| Concurrency Test | Checkout | Simulasi N request paralel pada stock terbatas untuk memastikan tidak oversell |
| E2E Test (opsional) | Customer flow lengkap dari register sampai check-in | Sanity check alur utama |

# 15. Success Metrics (Measurable)

> ⚠️ REVISI — Metric v1.0 tidak terukur ("seluruh endpoint berjalan"). Direvisi menjadi target konkret:

## Technical
- 100% endpoint pada Section 11 memiliki dokumentasi Swagger dan minimal 1 integration test.
- Concurrency test checkout dengan ≥50 request paralel pada stock terbatas menghasilkan **0 oversell**.
- API response time p95 < 300ms pada endpoint non-search, diukur melalui load test sederhana.
- RabbitMQ consumer berhasil memproses ≥99% pesan tanpa masuk DLQ pada test run normal.

## Business
- User dapat menyelesaikan alur register → beli tiket → menerima QR via email dalam satu sesi tanpa error.
- Organizer dapat membuat event dan melihat sales report yang datanya sesuai dengan order yang sudah `PAID`.
- Dashboard menampilkan statistik yang konsisten dengan data di database (validasi manual).

# 16. Risks & Mitigasi

> ⚠️ REVISI — Bagian baru.

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Oversell tiket akibat race condition | Tinggi — kerugian finansial & reputasi | Concurrency control wajib (Section 8.4) + concurrency test |
| Timeline 1 minggu terlalu padat untuk scope penuh | Tinggi — fitur setengah jadi, testing terlewat | Lihat Section 17, MVP scope-cut per hari |
| QR tiket dipalsukan/discreenshot & dipakai berkali-kali | Sedang — kerugian organizer | Signed token + status USED single-use (Section 6.6) |
| RabbitMQ consumer gagal tanpa retry menyebabkan email/QR tidak terkirim | Sedang | Retry + DLQ (Section 8.2), monitoring DLQ |
| Order pending menahan stock tanpa batas waktu | Sedang | Order expiry + auto-release job (Section 8.4) |

# 17. Milestone (Revisi)

> ⚠️ REVISI — Milestone v1.0 (1 minggu untuk seluruh scope termasuk CQRS+RabbitMQ+Redis+QR+Dashboard+testing+dokumentasi dalam 7 hari, dengan testing dan dokumentasi digabung di hari terakhir) **tidak realistis**, bahkan dengan bantuan AI Agent. Ada dua opsi:

**Opsi A — Perpanjang timeline ke 2 minggu (disarankan)** agar testing dan hardening concurrency control mendapat waktu layak.

**Opsi B — Tetap 1 minggu, tapi persempit scope MVP**, dengan fitur seperti Dashboard export dan Notification email dipindah ke fase 2.

Berikut revisi milestone untuk **Opsi A (2 minggu)**:

| Hari | Deliverable |
|---|---|
| 1 | PRD, SKPL, Use Case, ERD, Arsitektur, technical design concurrency control |
| 2–3 | Authentication (termasuk email verification, reset password) & User Module |
| 4–5 | Event, Category, Venue, Ticket Module (termasuk stock reservation logic) |
| 6–7 | Order Module, CQRS, order expiry job |
| 8 | RabbitMQ (dengan retry/DLQ) & Redis (dengan invalidation strategy) |
| 9 | QR Ticket generation & Check-in module |
| 10 | Dashboard & Integrasi Frontend |
| 11 | Unit & Integration Testing |
| 12 | Concurrency/load testing khusus checkout |
| 13 | Bug fixing & dokumentasi |
| 14 | Testing akhir & Presentasi |

Jika **Opsi B** dipilih (tetap 1 minggu), rekomendasi pemangkasan MVP:
- Hari 7 (testing+dokumentasi+presentasi) tetap harus punya minimal concurrency test pada checkout — ini tidak boleh dikorbankan.
- Dashboard export (CSV/PDF) dan sebagian Notification (selain email konfirmasi order) bisa masuk fase 2 pasca-demo.

# Catatan

Dokumen ini menjadi sumber utama bagi seluruh AI Agent selama proses pengembangan sehingga setiap artefak (SKPL, ERD, API, implementasi, testing, dan dokumentasi) diturunkan dari kebutuhan yang sama.

> ⚠️ REVISI — Rekomendasi tambahan: karena dokumen ini akan menjadi acuan beberapa AI Agent secara paralel, sebaiknya dibuat juga **API contract (OpenAPI spec) terpisah** dan **Prisma schema awal** sebagai artefak turunan langsung dari Section 10 & 11, supaya tidak terjadi drift antara agent yang mengerjakan backend, frontend, dan testing.
