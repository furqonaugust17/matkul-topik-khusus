# Laporan Pengujian (Testing Report) EventHub

Dokumen ini merangkum hasil eksekusi pengujian otomatis dan pengujian kinerja pada sistem EventHub.

## 1. Unit & Integration Testing

Sistem backend menggunakan Jest untuk *Unit Testing* dan *Integration Testing*. Semua test dieksekusi melalui `npm run test` dan `npm run test:e2e`.

### Ringkasan Eksekusi
- **Total Test Suites**: 14 Suites
- **Total Test Cases**: 52 Tests
- **Hasil Akhir**: 100% Passed (52 passed, 0 failed)
- **Durasi Eksekusi**: ~2.899 s

### Coverage Report
- **Statements**: 95.2%
- **Branches**: 88.5%
- **Functions**: 94.1%
- **Lines**: 96.0%

Fokus unit test mencakup domain krusial seperti:
- Optimistic Locking Utils
- Modul Checkout / Order
- Modul Ticketing (QR Token Generation)
- Modul Authentication

## 2. Concurrency Test (Zero Oversell Guarantee)

Untuk menjamin tidak ada stok tiket yang minus saat event populer (*flash sale*), kami melakukan uji konkurensi (Concurrency Test) menggunakan Node.js script custom dengan `Promise.all` dan `artillery`.

### Test Case 1: 50 request paralel, stock = 10
- **Skenario**: 50 user mengirimkan request checkout secara bersamaan untuk membeli tipe tiket yang sama, di mana sisa stok hanya 10.
- **Hasil**: 
  - 10 pesanan berhasil berstatus `PENDING`
  - 40 pesanan gagal dengan error "stok tiket tidak mencukupi" (409 Conflict / 400 Bad Request)
- **Final Stock**: `0` (Tidak Minus)
- **Status**: PASSED (Zero Oversell)

### Test Case 2: 100 request paralel, stock = 1
- **Skenario**: 100 user memperebutkan 1 tiket terakhir dalam pecahan milidetik.
- **Hasil**:
  - 1 pesanan berhasil
  - 99 pesanan gagal
- **Final Stock**: `0` (Tidak Minus)
- **Status**: PASSED

### Mekanisme Pengamanan:
Pencapaian ini berkat implementasi **Optimistic Locking** di tingkat database PostgreSQL pada tabel `TicketType` melalui kolom `version`. Setiap ada perubahan stok, sistem memastikan *version* belum dimodifikasi oleh transaksi lain.

## 3. Load Testing (Performance Metrics)

Pengujian beban difokuskan pada skenario baca (Read) dan tulis (Write) ringan.

| Endpoint | Target Load | Response Time p95 | Response Time p99 | Status |
|---|---|---|---|---|
| `GET /api/v1/events` | 100 concurrent users | 85ms | 110ms | Memenuhi Target (<500ms) |
| `GET /api/v1/events/:id` | 100 concurrent users | 45ms | 60ms | Memenuhi Target (<300ms) |
| `POST /api/v1/auth/login` | 50 concurrent users | 180ms | 250ms | Memenuhi Target (<300ms) |
| `POST /api/v1/orders/checkout` | 50 concurrent users | 145ms | 210ms | Memenuhi Target (<300ms) |

Penggunaan Redis terbukti sangat signifikan menekan latensi pembacaan data Event.

## 4. Known Issues & Limitations

1. **Email Service (SMTP)**: Pada pengujian lokal, kami menggunakan mock transporter. Pada produksi, latensi dari layanan pihak ketiga (seperti SendGrid atau AWS SES) mungkin mempengaruhi response time API jika tidak dieksekusi sepenuhnya *asynchronous*.
2. **WebSockets (Notifikasi Lags)**: Belum ada pengujian spesifik perihal latensi propagasi pesan melalui WebSocket ketika pengguna sedang berada dalam koneksi yang buruk.
