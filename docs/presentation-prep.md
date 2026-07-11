# Panduan Persiapan Presentasi & Demo Flow EventHub

Dokumen ini adalah skenario pengujian menyeluruh (End-to-End) yang berfungsi sebagai panduan alur saat mempresentasikan sistem EventHub kepada para pemangku kepentingan.

## A. Skenario Demo Flow (E2E)

Pastikan *database* telah di-reset dan data awal (*seed data*) dalam keadaan bersih sebelum demo dimulai (`npm run seed`). Semua layanan harus berjalan dengan baik (Frontend, Backend, Redis, RabbitMQ, PostgreSQL).

### Langkah 1: Registrasi & Autentikasi (Customer)
1. Buka Frontend (`http://localhost:3001`).
2. Klik tombol **Register**, isi data menggunakan email customer baru (misal `johndoe@example.com`).
3. *(Opsional - simulasi)*: Tunjukkan bahwa sebuah email verifikasi dikirimkan dan user mengubah status `isEmailVerified` menjadi `true`.
4. Login menggunakan akun Customer (atau langsung gunakan akun hasil *seed*: `customer@eventhub.com` / `password`).

### Langkah 2: Event Discovery & Checkout
1. Arahkan Customer ke halaman utama (**Browse Events**). Tunjukkan *landing page* yang dinamis (data ini ditarik via `QueryBus` dengan caching Redis).
2. Pilih salah satu *Event* (misal: "Konser Musik Akbar 2026").
3. Pilih tipe tiket dan masukkan jumlah (misal 2 tiket Reguler).
4. Klik **Checkout**. Ini memicu proses mutasi (`CreateOrderCommand`). Tunjukkan status pesanan kini menjadi **PENDING**. Stok tiket terkunci (Optimistic Locking mencegah oversell).

### Langkah 3: Pembayaran & Penerbitan Tiket
1. Arahkan Customer ke halaman rincian transaksi/pembayaran.
2. Simulasikan proses pembayaran menggunakan *Mock Payment Gateway* dengan mengklik **Bayar Sekarang**.
3. Status berubah menjadi **PAID**.
4. RabbitMQ memproses pembuatan *event* pembayaran lunas, yang secara asinkron men-generate Tiket (berisi *QR Code/Token*).
5. Customer mengecek menu **My Tickets**, memperlihatkan tiket dengan Token QR.

### Langkah 4: Ticket Check-In (Admin Gate)
1. Logout akun Customer.
2. (Dalam Skenario API Postman/Swagger): Tunjukkan endpoint check-in. Scanner QR di Gate membaca QR Token milik tiket tadi.
3. Kirim request ke `POST /api/v1/tickets/check-in`.
4. Respons menunjukkan check-in berhasil dan status tiket berubah dari `ISSUED` menjadi `USED`.
5. Tunjukkan jika QR yang sama di-scan lagi, API akan menolaknya dengan error "Ticket already used".

### Langkah 5: Manajemen Event (Organizer)
1. Login sebagai Organizer menggunakan akun `organizer@eventhub.com` / `password`.
2. Masuk ke **Organizer Dashboard**.
3. Tunjukkan cara membuat Acara baru dengan klik **Create Event**.
4. Isi judul, kategori, lokasi, kapasitas dan tanggal.
5. Setelah acara dibuat (Status `DRAFT`), tambahkan Tipe Tiket.
6. Publikasikan (*Publish*) event sehingga statusnya berubah menjadi `PUBLISHED` dan muncul di halaman publik.

### Langkah 6: Monitoring (Super Admin)
1. Logout Organizer, Login sebagai Super Admin (`admin@eventhub.com` / `password`).
2. Masuk ke **Admin Dashboard**.
3. Tunjukkan layar pengelolaan **User Management** (melihat daftar user, mengganti role, blokir pengguna).
4. Tunjukkan Dashboard Analytics (ringkasan statistik menggunakan CQRS queries).

## B. Struktur Slide Presentasi

Jika diperlukan slide *(Pitch Deck/Tech Talk)*, struktur yang disarankan:

1. **Problem Statement**:
   - Sulitnya mengamankan stok saat *flash-sale* (overselling).
   - Kode *monolithic* yang campur aduk (sulit di-*scale* dan dimaintain).
   - Tiket hangus karena order menggantung yang tak kunjung dibayar.
2. **Solution Overview**:
   - EventHub: Platform penjualan tiket multi-tenant.
3. **Architecture Highlights**:
   - **CQRS**: Pemisahan jalur Read & Write.
   - **RabbitMQ**: Message broker untuk skalabilitas latar belakang & order expiry.
   - **Redis**: Caching event untuk mengurangi beban di database saat lonjakan traffic.
   - **Optimistic Locking**: Jaminan Anti-Oversell di PostgreSQL.
4. **Demo Langsung (Live Demo)**: 
   - (Gunakan alur di Bagian A di atas).
5. **Testing & Quality Assurance**:
   - Tunjukkan metrik (100% tests passing, zero-oversell pada concurrent testing).
   - NFR response times < 300ms.
6. **Key Takeaways & Tantangan Teknis**:
   - Kapan menggunakan RabbitMQ vs Cronjob untuk Expiry.
   - Penyeimbangan konsistensi data vs kecepatan eksekusi.
