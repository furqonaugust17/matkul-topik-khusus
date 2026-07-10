# Phase 7 — Testing, Bug Fixing & Documentation (Hari ke-11 s/d 14)

## Task 3: Concurrency & Load Testing

**Tujuan:** Memastikan zero-oversell guarantee dengan menguji checkout secara concurrent dan mengukur performa API.

---

### Sub-task

#### 3.1 Setup Concurrency Test

- [ ] Buat script test concurrency (bisa menggunakan:
  - Custom script Node.js dengan `Promise.all`
  - `k6` (load testing tool)
  - `artillery`
  - Atau simple bash script dengan `curl` paralel
- [ ] Siapkan test data:
  - 1 event PUBLISHED
  - 1 ticket type dengan stock terbatas (misal: 10 tiket)
  - 50+ user accounts yang sudah verified

#### 3.2 Concurrency Test — Zero Oversell (WAJIB)

- [ ] **Test Case 1: 50 request paralel, stock = 10**
  - Kirim 50 checkout request bersamaan untuk tiket yang sama
  - Expected: **tepat 10 order PENDING**, 40 gagal dengan error "stok habis"
  - Verify: `stockAvailable` di database = 0 (bukan negatif)
  - Verify: total qty di semua order PENDING = 10 (bukan lebih)

- [ ] **Test Case 2: 100 request paralel, stock = 1**
  - Kirim 100 checkout request bersamaan untuk 1 tiket sisa
  - Expected: **tepat 1 order PENDING**, 99 gagal
  - Ini adalah stress test paling ketat

- [ ] **Test Case 3: Mixed operations (checkout + cancel)**
  - Stock = 5
  - 10 user checkout bersamaan
  - 5 berhasil, segera cancel 2
  - Kirim 10 checkout lagi bersamaan
  - Expected: total stock terjual = 5 (konsisten)

- [ ] **Test Case 4: Checkout + Expiry race condition**
  - Checkout → biarkan expire → checkout lagi
  - Verify stock kembali dan bisa digunakan oleh user lain

#### 3.3 Dokumentasi Hasil Concurrency Test

- [ ] Catat untuk setiap test case:
  - Jumlah request
  - Jumlah sukses / gagal
  - Final stock di database
  - Apakah terjadi oversell (HARUS 0)
  - Response time min/max/average
- [ ] Simpan hasil di `docs/test-results/concurrency-test.md`

#### 3.4 Load Test — API Performance

- [ ] Test endpoint utama dengan load:
  | Endpoint | Target | Load |
  |---|---|---|
  | `GET /api/v1/events` | < 500ms p95 | 100 concurrent users |
  | `GET /api/v1/events/:id` | < 300ms p95 | 100 concurrent users |
  | `POST /api/v1/auth/login` | < 300ms p95 | 50 concurrent users |
  | `POST /api/v1/orders/checkout` | < 300ms p95 | 50 concurrent users |

- [ ] Catat metrics:
  - Response time (p50, p95, p99)
  - Throughput (req/sec)
  - Error rate
  - Apakah memenuhi target NFR (< 300ms p95)

#### 3.5 Fix Issues

- [ ] Jika ditemukan oversell: **PRIORITAS TERTINGGI** — fix sebelum lanjut
- [ ] Jika response time > target: identifikasi bottleneck (query, cache miss, dll.)
- [ ] Optimasi jika diperlukan:
  - Tambah database index
  - Optimasi Prisma query (select only needed fields)
  - Verify Redis cache berfungsi

---

### Kriteria Selesai (Definition of Done)

- [ ] **0 oversell** pada semua concurrency test case
- [ ] Hasil concurrency test terdokumentasi
- [ ] API response time memenuhi target NFR (< 300ms p95)
- [ ] Load test terdokumentasi dengan metrics
- [ ] Semua issue yang ditemukan sudah di-fix
