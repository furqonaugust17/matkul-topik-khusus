# Phase 6 — Dashboard & Frontend Integration (Hari ke-10)

## Task 4: Frontend — Organizer & Admin Dashboard

**Tujuan:** Implementasi halaman dashboard untuk Organizer (kelola event) dan Admin (monitoring & management).

---

### Sub-task

#### 4.1 Organizer — My Events Page

 - [x] Buat halaman `/organizer/events`:
  - Fetch dari `GET /api/v1/events/my-events`
  - Tabel/list event:
    - Judul, status (badge), tanggal, tiket terjual/total
    - Aksi: Edit, Publish, Cancel, Lihat Sales
  - Tombol "Buat Event Baru"
  - Filter by status
  - Pagination

#### 4.2 Organizer — Create/Edit Event Form

 - [x] Buat halaman `/organizer/events/create` dan `/organizer/events/[id]/edit`:
  - Form:
    - Title, Description (textarea/rich text)
    - Category (dropdown, fetch dari API)
    - Venue (dropdown, fetch dari API)
    - Start Date, End Date (datetime picker)
    - Image URL (input text atau upload — URL saja untuk MVP)
  - Submit: `POST /api/v1/events` atau `PATCH /api/v1/events/:id`
  - Redirect ke list event setelah sukses

#### 4.3 Organizer — Manage Ticket Types

 - [x] Buat section ticket types di halaman edit event:
  - List ticket types existing
  - Form tambah ticket type: name, description, price, stock
  - Edit inline atau modal
  - Delete ticket type (hanya jika event masih DRAFT)
  - Endpoints: CRUD di `/api/v1/events/:eventId/ticket-types`

#### 4.4 Organizer — Sales Report Page

 - [x] Buat halaman `/organizer/events/[id]/sales`:
  - Fetch dari `GET /api/v1/dashboard/sales/events/:eventId`
  - Tampilkan:
    - Summary cards: total revenue, total tiket terjual, total order
    - Breakdown per ticket type (tabel)
    - Grafik penjualan per hari (simple chart, gunakan Chart.js / Recharts)
  - Tombol export CSV

#### 4.5 Organizer — Check-in Scanner Page

 - [x] Buat halaman `/organizer/events/[id]/check-in`:
  - Input manual: text field untuk paste QR token
  - (Opsional bonus) Camera scanner menggunakan library `html5-qrcode` atau `react-qr-scanner`
  - Submit ke `POST /api/v1/check-in`
  - Tampilkan result:
    - VALID: info tiket, konfirmasi hijau ✓
    - ALREADY_USED: warning kuning ⚠️, info kapan digunakan
    - INVALID: error merah ✗
  - Statistik check-in: total masuk / total tiket (fetch dari `GET /events/:id/check-in/stats`)

#### 4.6 Admin — Dashboard Overview

 - [x] Buat halaman `/admin/dashboard`:
  - Fetch dari `GET /api/v1/dashboard/summary`
  - Cards:
    - Total Events, Active Events
    - Total Users
    - Total Revenue
    - Total Tickets Sold
    - Total Orders (by status — pie/donut chart)
  - Recent orders list (5-10 terbaru)
  - Recent events list

#### 4.7 Admin — User Management Page

 - [x] Buat halaman `/admin/users`:
  - Fetch dari `GET /api/v1/users`
  - Tabel users:
    - Name, Email, Role (badge), Email Verified, Created At
    - Aksi: View, Change Role (dropdown), Delete
  - Search by name/email
  - Filter by role
  - Pagination

#### 4.8 Admin — Event Management Page

 - [x] Buat halaman `/admin/events`:
  - Fetch dari `GET /api/v1/events` (admin bisa lihat semua status)
  - Tabel events:
    - Title, Organizer, Status, Category, Date, Tickets Sold
    - Aksi: View, Edit, Cancel
  - Filter: status, category, date range
  - Pagination

#### 4.9 Admin — Order Management Page

 - [x] Buat halaman `/admin/orders`:
  - Fetch dari `GET /api/v1/orders`
  - Tabel orders:
    - Order ID, User, Event, Status, Total, Date
    - Aksi: View Detail
  - Filter: status, date range, event
  - Pagination

---

### Kriteria Selesai (Definition of Done)

 - [x] Organizer bisa mengelola event dan ticket types dari UI
 - [x] Organizer bisa melihat sales report dan melakukan check-in
 - [x] Admin bisa melihat dashboard overview dengan statistik
 - [x] Admin bisa mengelola users, events, dan orders
 - [x] Semua halaman responsive dan role-guarded
 - [x] Grafik/chart menampilkan data visual yang informatif
