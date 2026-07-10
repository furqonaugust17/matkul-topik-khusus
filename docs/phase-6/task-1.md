# Phase 6 — Dashboard & Frontend Integration (Hari ke-10)

## Task 1: Dashboard API (Statistics & Sales Report)

**Tujuan:** Implementasi API dashboard untuk menampilkan statistik event, tiket terjual, revenue, dan sales report.

---

### Sub-task

#### 1.1 Module Setup

- [x] Buat `DashboardModule`
- [x] Buat `DashboardController` dengan prefix `/api/v1/dashboard`
- [x] Buat `DashboardService`

#### 1.2 Dashboard Summary (Admin)

- [x] Buat `GetDashboardSummaryQuery` dan handler:
  - Total events (by status)
  - Total tiket terjual (sum qty dari OrderItem dengan order PAID)
  - Total revenue (sum totalAmount dari order PAID)
  - Total users (by role)
  - Total orders (by status)
  - Event aktif (PUBLISHED dan belum lewat startDate)
- [x] Buat endpoint `GET /api/v1/dashboard/summary`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN)`
- [x] Caching: gunakan Redis key `dashboard:summary` dengan TTL 60 detik
- [x] Response:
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
- [x] Dokumentasi Swagger

#### 1.3 Dashboard Summary (Organizer)

- [x] Buat endpoint `GET /api/v1/dashboard/organizer/summary`
- [x] Guard: `@Auth(ORGANIZER)`
- [x] Filter: hanya data dari event milik organizer yang login
- [x] Response:
  ```json
  {
    "totalEvents": 5,
    "activeEvents": 2,
    "totalTicketsSold": 300,
    "totalRevenue": 15000000,
    "totalOrders": 50
  }
  ```
- [x] Dokumentasi Swagger

#### 1.4 Sales Report per Event

- [x] Buat endpoint `GET /api/v1/dashboard/sales/events/:eventId`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)` + ownership check
- [x] Response:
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
- [x] Dokumentasi Swagger

#### 1.5 Sales Report per Periode

- [x] Buat endpoint `GET /api/v1/dashboard/sales`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Query params:
  - `dateFrom` (IsDateString) — wajib
  - `dateTo` (IsDateString) — wajib
  - `eventId` (IsUUID, opsional) — filter by specific event
  - `groupBy` (Enum: 'day' | 'week' | 'month')
- [x] Response: array of sales data grouped by period:
  ```json
  {
    "period": "2026-07-01",
    "ticketsSold": 50,
    "revenue": 10000000,
    "orderCount": 20
  }
  ```
- [x] Dokumentasi Swagger

#### 1.6 Export Report (CSV)

- [x] Buat endpoint `GET /api/v1/dashboard/sales/export`
- [x] Guard: `@Auth(SUPER_ADMIN, ADMIN, ORGANIZER)`
- [x] Query params: sama dengan sales report per periode
- [x] Response: file CSV download
  - Content-Type: `text/csv`
  - Content-Disposition: `attachment; filename="sales-report-{date}.csv"`
- [x] Kolom CSV:
  - Date, Event Name, Ticket Type, Qty Sold, Price, Revenue, Order Count
- [x] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [x] Dashboard summary tersedia untuk Admin dan Organizer
- [x] Sales report per event menampilkan breakdown per ticket type
- [x] Sales report per periode bisa difilter dan digroup
- [x] Export CSV berfungsi dan menghasilkan file yang valid
- [x] Organizer hanya melihat data event miliknya
- [x] Caching diterapkan pada query yang berat
- [x] Semua endpoint terdokumentasi di Swagger
