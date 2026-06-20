# Implementasi OpenTelemetry - NodeJS Express Backend

Proyek ini adalah contoh implementasi lengkap **OpenTelemetry (OTel)** pada aplikasi backend Node.js (Express), mencakup 3 pilar observability:
1. **Tracing (Distributed Tracing)** -> Jaeger
2. **Metrics** -> Prometheus & Grafana
3. **Logs** -> Loki & Grafana

Seluruh stack infrastruktur dijalankan menggunakan **satu file Docker Compose**.

## Arsitektur Observability
- **Aplikasi Node.js** menghasilkan *telemetry data* menggunakan OpenTelemetry SDK dan meneruskannya (via OTLP/gRPC) ke **OTel Collector**.
- **OTel Collector** bertindak sebagai agen penerima data sentral, kemudian mem-parsing dan mengekspornya ke:
  - **Jaeger** untuk Traces.
  - **Prometheus** untuk Metrics.
  - **Loki** untuk Logs.
- **Grafana** digunakan sebagai dashboard utama untuk memvisualisasikan Metrics dan Logs.

## Cara Menjalankan

1. Pastikan Anda telah menginstal `docker` dan `docker compose`.
2. Jalankan seluruh stack dengan perintah:
   ```bash
   docker compose up -d --build
   ```
3. Stack yang akan berjalan:
   - **App (Node.js)**: `http://localhost:3000`
   - **Jaeger UI**: `http://localhost:16686`
   - **Prometheus UI**: `http://localhost:9090`
   - **Grafana UI**: `http://localhost:3001`
   - **Loki**: `http://localhost:3100`
   - **OTel Collector**: `http://localhost:4317` (gRPC), `http://localhost:4318` (HTTP)

## Panduan Penggunaan UI & Visualisasi

### 1. Grafana (Dashboard Metrics & Logs)
- **URL:** [http://localhost:3001](http://localhost:3001)
- **Username:** `admin`
- **Password:** `admin` (Anda bisa skip atau ubah password saat login pertama).
- **Cara Penggunaan:**
  - **Metrics Dashboard:** 
    1. Buka menu **Dashboards**.
    2. Jika belum ada dashboard, Anda bisa buat dengan Data Source **Prometheus** (sudah diprovisioning secara otomatis).
    3. Anda dapat menjalankan query seperti `http_server_request_duration_seconds_count` atau `http_server_request_duration_seconds_sum` untuk melihat RED metrics (Request Rate, Error Rate, Latency).
  - **Logs (Loki) Explorer:**
    1. Di panel sebelah kiri, pilih **Explore** (ikon kompas).
    2. Pada dropdown Data Source di bagian atas, pilih **Loki**.
    3. Gunakan filter label, klik pada tombol `Label filters` lalu pilih: `service_name` = `nodejs-express-app`.
    4. Klik **Run query** (atau tekan `Shift + Enter`). Log aplikasi Anda beserta Trace ID dan Span ID akan muncul di sana!

### 2. Jaeger UI (Tracing)
- **URL:** [http://localhost:16686](http://localhost:16686)
- **Cara Penggunaan:**
  1. Pada menu sebelah kiri (Search), pada dropdown **Service**, pilih `nodejs-express-app` (nama servis aplikasi Anda).
  2. Klik tombol **Find Traces** di bagian bawah.
  3. Anda akan melihat daftar request masuk beserta total waktu eksekusi (latency).
  4. Klik pada salah satu hasil trace untuk melihat struktur hirarki span. Anda bisa melihat **Manual Span** `process-data` beserta delay dan event/logs kustom yang disisipkan.

### 3. Prometheus UI (Raw Metrics)
- **URL:** [http://localhost:9090](http://localhost:9090)
- **Cara Penggunaan:**
  1. Tampilan awal ini sangat berguna untuk debugging raw metrics sebelum dimasukkan ke Grafana.
  2. Di kolom pencarian (Expression), coba ketik metric berikut:
     - `http_server_request_duration_seconds_count` (Untuk melihat jumlah total request yang diterima).
     - `http_server_request_duration_seconds_bucket` (Untuk melihat distribusi waktu respons).
  3. Klik tombol **Execute**. Pilih tab **Graph** untuk visualisasi garis waktu sederhana.

## Uji Coba Traffic & Load Test
Untuk mensimulasikan trafik dan melihat perubahan metrik, Anda dapat menggunakan [k6](https://k6.io/):
```bash
cat k6-script.js | docker run --rm -i --network implementasi-opentelemety_default grafana/k6 run -
```
Perintah ini akan menjalankan simulasi 5 Virtual Users yang menembak endpoint `/` (200 OK) dan `/error` (500 Error) selama 30 detik untuk memberikan data real pada metrik latensi dan log error.
