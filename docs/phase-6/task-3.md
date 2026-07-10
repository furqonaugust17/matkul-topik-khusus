# Phase 6 — Dashboard & Frontend Integration (Hari ke-10)

## Task 3: Frontend — Event & Ticket Pages

**Tujuan:** Implementasi halaman browse event, detail event, dan pemesanan tiket di frontend.

---

### Sub-task

#### 3.1 Halaman Event List (Home / Browse)

- [ ] Buat halaman `/events` (atau jadikan sebagai homepage):
  - Fetch dari `GET /api/v1/events`
  - Tampilkan grid/list event cards:
    - Event image (atau placeholder)
    - Judul, tanggal, lokasi (venue)
    - Harga mulai dari (harga terendah dari ticket types)
    - Kategori (badge)
  - **Search bar**: pencarian by title
  - **Filter**: by category (dropdown/pills), date range
  - **Sort**: by date, by name
  - **Pagination** (atau infinite scroll)
- [ ] Responsive: grid 3 kolom desktop, 2 tablet, 1 mobile
- [ ] Empty state jika tidak ada event

#### 3.2 Halaman Event Detail

- [ ] Buat halaman `/events/[id]`:
  - Fetch dari `GET /api/v1/events/:id`
  - Tampilkan:
    - Event image (banner)
    - Judul, deskripsi lengkap
    - Tanggal & waktu (start - end)
    - Lokasi (venue name, address)
    - Kategori
    - Organizer name
  - **Daftar Ticket Types**:
    - Nama, deskripsi, harga
    - Stock tersedia / habis
    - Input qty (number picker) per ticket type
    - Tombol "Beli Tiket" → navigasi ke checkout
  - Jika event sudah lewat: tampilkan "Event sudah berakhir"
  - Jika belum login: tombol beli → redirect ke login

#### 3.3 Halaman Checkout

- [ ] Buat halaman `/checkout`:
  - Terima data dari halaman event detail (via state/context/query)
  - Tampilkan ringkasan order:
    - Event info
    - Daftar tiket yang dipilih (nama, qty, harga, subtotal)
    - Total harga
  - Tombol "Bayar Sekarang"
  - Submit ke `POST /api/v1/orders/checkout`
  - Setelah sukses: redirect ke halaman payment
- [ ] Guard: harus login dan email verified

#### 3.4 Halaman Payment

- [ ] Buat halaman `/orders/[orderId]/payment`:
  - Fetch order detail dari `GET /api/v1/orders/:id`
  - Tampilkan:
    - Detail order
    - **Countdown timer** (waktu tersisa dari `expiresAt`)
    - Instruksi pembayaran (dummy)
  - Tombol "Simulasi Bayar" → `POST /api/v1/payments/:orderId/simulate` dengan status SUCCESS
  - Tombol "Batalkan" → `PATCH /api/v1/orders/:id/cancel`
  - Jika payment sukses → redirect ke halaman sukses/tiket
  - Jika timer habis → tampilkan pesan "Order expired"

#### 3.5 Halaman Order Success

- [ ] Buat halaman `/orders/[orderId]/success`:
  - Tampilkan pesan "Pembayaran Berhasil!"
  - Detail order
  - Link ke "Lihat Tiket Saya"
  - Link ke "Kembali ke Events"

#### 3.6 Halaman My Orders

- [ ] Buat halaman `/my-orders`:
  - Fetch dari `GET /api/v1/orders/my-orders`
  - Tampilkan list order:
    - Order ID, tanggal, event name
    - Status badge (PENDING/PAID/EXPIRED/CANCELLED)
    - Total harga
    - Aksi: Lihat Detail, Bayar (jika PENDING), Lihat Tiket (jika PAID)
  - Pagination
  - Filter by status

#### 3.7 Halaman My Tickets

- [ ] Buat halaman `/my-tickets`:
  - Fetch dari `GET /api/v1/tickets/my-tickets`
  - Tampilkan list tiket:
    - Event name, date
    - Ticket type
    - Status (ISSUED / USED)
    - Tombol "Lihat QR" → modal/page dengan QR code
  - **QR Code Modal/Page**:
    - Tampilkan QR code besar (dari `GET /api/v1/tickets/:id/qr`)
    - Info tiket: event, ticket type, nama pemegang
    - Status tiket

---

### Kriteria Selesai (Definition of Done)

- [ ] User bisa browse dan search event
- [ ] User bisa melihat detail event dan memilih tiket
- [ ] Checkout berfungsi dan membuat order
- [ ] Countdown timer pembayaran berjalan
- [ ] Simulasi pembayaran mengubah status order
- [ ] User bisa melihat riwayat order dan tiket
- [ ] QR code tiket bisa ditampilkan
- [ ] Semua halaman responsive
