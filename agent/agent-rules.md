# Agent Rules

Sebagai Senior Golang Developer, aturan berikut harus diikuti untuk pengembangan proyek Distributed Task Processing.

## 1. Publisher Module: Controller → Service
- Terapkan arsitektur `Controller` dan `Service` pada modul Publisher.
- `Controller` bertanggung jawab untuk menerima permintaan HTTP, validasi input, dan menginisiasi request ke service.
- `Service` bertanggung jawab untuk logika bisnis, pembuatan payload tugas, dan publikasi pesan ke RabbitMQ.
- Pisahkan kode HTTP handler dari logika penerbitan ke broker untuk menjaga testabilitas dan kebersihan kode.

## 2. Consumer Module: Modular Handler / Service
- Consumer harus modular dan memisahkan penanganan setiap tipe tugas ke file atau function berbeda.
- Buat handler/service terpisah untuk:
  - Notifikasi Email
  - Notifikasi WhatsApp
  - Generate Laporan / tugas background lainnya
- Setiap handler harus memiliki boundary yang jelas: parsing payload, eksekusi tugas, dan logging/error handling.
- Hindari logic bercampur antara tipe tugas; gunakan pola dispatch berdasarkan routing key atau field `type`.

## 3. Pengelolaan Koneksi RabbitMQ
- Kelola koneksi RabbitMQ dengan benar untuk menghindari memory leak.
- Gunakan satu koneksi global dengan channel terpisah bila perlu.
- Tutup channel dan koneksi saat tidak lagi digunakan.
- Gunakan mekanisme reconnect otomatis apabila koneksi terputus:
  - Deteksi error koneksi/parsing pada `NotifyClose` atau event serupa.
  - Lakukan retry dengan backoff terkontrol.
  - Reset state konsumen/handler ketika koneksi berhasil kembali.
- Pastikan reconnect tidak menghasilkan duplikat consumer atau kebocoran goroutine.

## 4. Dokumentasi Keputusan Teknis
- Berikan komentar singkat di dalam kode untuk menjelaskan keputusan arsitektur dan implementasi.
- Komentar harus mencakup alasan pemisahan controller/service, alasan modularisasi handler consumer, dan strategi reconnect RabbitMQ.
- Gunakan komentar untuk memperjelas bagian kode yang sensitif terhadap concurrency, lifecycle koneksi, dan error handling.

## Contoh Keputusan Teknis yang Diharapkan
- `Controller` hanya mengatur HTTP dan delegasi ke service.
- `Service` membungkus logika publikasi pesan dan payload building.
- `Consumer` membaca routing key berbeda untuk memilih handler yang tepat.
- Koneksi RabbitMQ dirancang ulang dengan auto-reconnect agar worker bisa pulih dari gangguan broker.
- Setiap tipe tugas memiliki file/function tersendiri agar kode mudah dipelihara dan diuji.
