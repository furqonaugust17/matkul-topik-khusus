# Workflow: Implement RabbitMQ

Dokumen ini menjelaskan alur standar integrasi RabbitMQ untuk proyek Distributed Task Processing.

## 1. Definisi Exchange & Routing
- Buat satu exchange utama, misalnya `tasks_exchange`.
- Exchange ini dapat berjenis `direct` atau `topic`.
- Definisikan 3 routing key berbeda untuk tipe tugas:
  - `task.email`
  - `task.whatsapp`
  - `task.report`
- Routing key ini digunakan untuk mengarahkan pesan ke queue worker yang sesuai.

## 2. Publisher
- Buat fungsi terpusat di modul Publisher untuk menerbitkan pesan.
- Fungsi ini menerima:
  - `taskType` atau `routingKey`
  - `payload` tugas dalam format JSON
- Berdasarkan tipe tugas, publisher meneruskan payload ke routing key yang sesuai.

Contoh alur:
1. API menerima request tugas dari pengguna.
2. Request divalidasi dan dikonversi ke payload JSON.
3. Publisher memanggil fungsi terpusat dengan parameter `routingKey` dan payload.
4. Fungsi ini mem-publish pesan ke `tasks_exchange`.

## 3. Consumer
- Buat worker daemon di modul Consumer yang mendengarkan queue RabbitMQ.
- Pada startup, consumer melakukan bind queue ke `tasks_exchange` dengan routing key yang relevan.
- Worker membaca pesan dari queue secara terus-menerus.
- Gunakan `switch-case` atau router untuk memilih handler berdasarkan routing key atau field `type` di payload.

Handler terpisah:
- `HandleEmailTask` untuk `task.email`
- `HandleWhatsAppTask` untuk `task.whatsapp`
- `HandleReportTask` untuk `task.report`

Contoh alur consumer:
1. Worker menerima pesan dari queue.
2. Worker memeriksa routing key pesan.
3. Worker menyalurkan pesan ke handler yang sesuai.
4. Handler memproses tugas dan mengembalikan status.

## Tujuan
- Memastikan publisher tidak melakukan logika bisnis pemrosesan tugas.
- Memastikan consumer dapat membedakan dan memproses tipe tugas berbeda secara modular.
- Menggunakan RabbitMQ sebagai lapisan penghubung yang jelas antara web server dan workers.
