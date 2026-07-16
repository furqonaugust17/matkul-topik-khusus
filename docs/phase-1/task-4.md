# Phase 1 — Foundation & Design (Hari ke-1)

## Task 4: Technical Design — Concurrency Control & Arsitektur

**Tujuan:** Membuat dokumen desain teknis untuk concurrency control pada stock tiket, arsitektur CQRS ringan, dan strategi order expiry. Dokumen ini menjadi acuan implementasi di phase selanjutnya.

---

### Sub-task

#### 4.1 Dokumen Desain Concurrency Control

- [x] Tuliskan dokumen yang menjelaskan strategi **Optimistic Locking** yang dipilih:
  - Penjelasan mengapa optimistic locking dipilih dibanding pessimistic locking dan Redis atomic counter
  - Bagaimana field `version` di `TicketType` digunakan
  - Alur SQL yang terjadi saat checkout:
    ```sql
    UPDATE "TicketType"
    SET "stockAvailable" = "stockAvailable" - :qty,
        "version" = "version" + 1
    WHERE "id" = :ticketTypeId
      AND "version" = :currentVersion
      AND "stockAvailable" >= :qty
    ```
  - Bagaimana handle conflict (affected rows = 0 → retry atau return error)
- [x] Tentukan maksimal retry untuk optimistic lock conflict (rekomendasi: 3x)
- [x] Dokumentasikan di `docs/technical-design/concurrency-control.md`

#### 4.2 Dokumen Desain Order Expiry

- [x] Tuliskan mekanisme order expiry:
  - Order `PENDING` memiliki `expiresAt = now + 15 menit`
  - Dua opsi implementasi:
    1. **Cron job** (setiap 1 menit scan order expired)
    2. **RabbitMQ delayed message** (publish message dengan TTL 15 menit)
  - Pilih salah satu dan dokumentasikan alasan
- [x] Alur saat order expired:
  1. Ubah status order → `EXPIRED`
  2. Kembalikan `stockAvailable` pada `TicketType` yang terkait
  3. (Opsional) Publish event `OrderExpired` ke RabbitMQ
- [x] Dokumentasikan di `docs/technical-design/order-expiry.md`

#### 4.3 Dokumen Desain CQRS Ringan

- [x] Tuliskan arsitektur CQRS yang digunakan:
  - **Command handlers**: menerima input, validasi, mutasi data, publish event
  - **Query handlers**: baca data, tidak ada side effect
  - Keduanya menggunakan **satu database yang sama** (bukan event sourcing)
- [x] Daftar semua commands (dari PRD Section 8.1):
  - `RegisterCommand`, `LoginCommand`
  - `CreateEventCommand`, `UpdateEventCommand`, `DeleteEventCommand`, `PublishEventCommand`
  - `CreateOrderCommand` (checkout), `CancelOrderCommand`
  - `SimulatePaymentCommand`
  - `CheckInTicketCommand`
- [x] Daftar semua queries:
  - `GetEventQuery`, `SearchEventsQuery`
  - `GetDashboardSummaryQuery`
  - `GetOrderHistoryQuery`
  - `ValidateTicketQuery`
- [x] Tentukan folder structure di NestJS:
  ```
  src/modules/event/
  ├── commands/
  │   ├── create-event.command.ts
  │   └── create-event.handler.ts
  ├── queries/
  │   ├── get-event.query.ts
  │   └── get-event.handler.ts
  ├── event.controller.ts
  ├── event.module.ts
  └── event.service.ts
  ```
- [x] Dokumentasikan di `docs/technical-design/cqrs-architecture.md`

#### 4.4 Diagram Arsitektur

- [x] Buat diagram sederhana (bisa text-based / mermaid) yang menggambarkan:
  - Flow data dari client → controller → command/query handler → database
  - Flow async: command handler → RabbitMQ → consumer → action (QR, email, cache)
  - Posisi Redis cache dalam arsitektur
- [x] Masukkan diagram ke dalam dokumen arsitektur

---

### Kriteria Selesai (Definition of Done)

- [x] Dokumen `concurrency-control.md` selesai dan menjelaskan strategi optimistic locking
- [x] Dokumen `order-expiry.md` selesai dan menjelaskan mekanisme auto-expire
- [x] Dokumen `cqrs-architecture.md` selesai dengan daftar command dan query
- [x] Diagram arsitektur tersedia
- [x] Semua dokumen disimpan di folder `docs/technical-design/`
