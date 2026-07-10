# Phase 6 — Dashboard & Frontend Integration (Hari ke-10)

## Task 1: Dashboard API (Statistics & Sales Report)

**Tujuan:** Implementasi API dashboard untuk menampilkan statistik event, tiket terjual, revenue, dan sales report.

---

### Sub-task

#### 1.1 Module Setup

- [ ] Buat `DashboardModule`
- [ ] Buat `DashboardController` dengan prefix `/api/v1/dashboard`
- [ ] Buat `DashboardService`

#### 1.2 Dashboard Summary (Admin)

- [ ] Buat `GetDashboardSummaryQuery` dan handler:
  - Total events (by status)
  - Total tiket terjual (sum qty dari OrderItem dengan order PAID)
  - Total revenue (sum totalAmount dari order PAID)
  - Total users (by role)
  - Total orders (by status)
  - Event aktif (PUBLISHED dan belum lewat startDate)
- [ ] Buat endpoint `GET /api/v1/dashboard/summary`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [ ] Caching: gunakan Redis key `dashboard:summary` dengan TTL 60 detik
- [ ] Response:
  ```json
  {
    "totalEvents": 25,
    "activeEvents": 10,
    "totalTicketsSold": 1500,
    "totalRevenue": 75000000,
    "totalUsers": 200,
    "totalOrders": 300,
    "ordersByStatus": {
      "PENDING": 10,
      "PAID": 250,
      "EXPIRED": 30,
      "CANCELLED": 10
    }
  }
  ```
- [ ] Dokumentasi Swagger

#### 1.3 Dashboard Summary (Organizer)

- [ ] Buat endpoint `GET /api/v1/dashboard/organizer/summary`
- [ ] Guard: `@Auth(ORGANIZER)`
- [ ] Filter: hanya data dari event milik organizer yang login
- [ ] Response:
  ```json
  {
    "totalEvents": 5,
    "activeEvents": 2,
    "totalTicketsSold": 300,
    "totalRevenue": 15000000,
    "totalOrders": 50
  }
  ```
- [ ] Dokumentasi Swagger

#### 1.4 Sales Report per Event

- [ ] Buat endpoint `GET /api/v1/dashboard/sales/events/:eventId`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)` + ownership check
- [ ] Response:
  ```json
  {
    "eventId": "uuid",
    "eventTitle": "Concert ABC",
    "ticketTypes": [
      {
        "name": "VIP",
        "price": 500000,
        "stockTotal": 100,
        "stockSold": 75,
        "stockAvailable": 25,
        "revenue": 37500000
      },
      {
        "name": "Regular",
        "price": 200000,
        "stockTotal": 400,
        "stockSold": 300,
        "stockAvailable": 100,
        "revenue": 60000000
      }
    ],
    "totalRevenue": 97500000,
    "totalTicketsSold": 375,
    "orderCount": 120
  }
  ```
- [ ] Dokumentasi Swagger

#### 1.5 Sales Report per Periode

- [ ] Buat endpoint `GET /api/v1/dashboard/sales`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Query params:
  - `dateFrom` (IsDateString) — wajib
  - `dateTo` (IsDateString) — wajib
  - `eventId` (IsUUID, opsional) — filter by specific event
  - `groupBy` (Enum: 'day' | 'week' | 'month')
- [ ] Response: array of sales data grouped by period:
  ```json
  {
    "period": "2026-07-01",
    "ticketsSold": 50,
    "revenue": 10000000,
    "orderCount": 20
  }
  ```
- [ ] Dokumentasi Swagger

#### 1.6 Export Report (CSV)

- [ ] Buat endpoint `GET /api/v1/dashboard/sales/export`
- [ ] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [ ] Query params: sama dengan sales report per periode
- [ ] Response: file CSV download
  - Content-Type: `text/csv`
  - Content-Disposition: `attachment; filename="sales-report-{date}.csv"`
- [ ] Kolom CSV:
  - Date, Event Name, Ticket Type, Qty Sold, Price, Revenue, Order Count
- [ ] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [ ] Dashboard summary tersedia untuk Admin dan Organizer
- [ ] Sales report per event menampilkan breakdown per ticket type
- [ ] Sales report per periode bisa difilter dan digroup
- [ ] Export CSV berfungsi dan menghasilkan file yang valid
- [ ] Organizer hanya melihat data event miliknya
- [ ] Caching diterapkan pada query yang berat
- [ ] Semua endpoint terdokumentasi di Swagger
