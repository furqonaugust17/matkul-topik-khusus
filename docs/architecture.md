# Arsitektur Distributed Task Processing

## Gambaran Umum
Proyek ini dibangun menggunakan Golang dan RabbitMQ, mengikuti pola arsitektur:

- Web Servers (Publisher API)
- Message Queue (RabbitMQ)
- Workers (Consumer Worker)

Arsitektur ini memisahkan penerimaan permintaan tugas dari pemrosesan tugas, sehingga API dapat tetap responsif sementara worker memproses beban latar belakang.

## Komponen Utama

### 1. Publisher API
- Ditulis dengan Golang.
- Menyediakan endpoint HTTP untuk menerima request tugas dari pengguna.
- Melakukan validasi payload tugas dan metadata.
- Menerbitkan pesan ke RabbitMQ tanpa memproses tugas secara langsung.
- Referensi implementasi: `https://github.com/kusnadi8605/notification_publisher`.

### 2. RabbitMQ Message Queue
- Media pengiriman antara Publisher API dan Consumer Worker.
- Menggunakan exchange dan routing key untuk mendistribusikan pesan berdasarkan jenis tugas.
- Setiap jenis tugas dapat dipisahkan ke antrian (queue) yang sesuai.

### 3. Consumer Worker
- Ditulis dengan Golang.
- Menjalankan proses background yang mendengarkan antrian RabbitMQ.
- Mengambil pesan dan melakukan eksekusi sesuai tipe tugas.
- Referensi implementasi: `https://github.com/kusnadi8605/notification_consumer`.

## Pola Routing Key di RabbitMQ
Untuk membedakan payload Email, WhatsApp, dan Generate Laporan, gunakan routing key berbeda pada RabbitMQ:

- `task.email`
- `task.whatsapp`
- `task.report`

Exchange utama dapat berupa `task_exchange` dengan type `direct` atau `topic`, lalu setiap queue worker bind ke routing key yang relevan.

## Data Flow
1. Pengguna mengirim request tugas ke Publisher API.
2. Publisher memvalidasi request dan membangun payload tugas.
3. Publisher menerbitkan pesan ke RabbitMQ dengan routing key spesifik.
4. RabbitMQ mengarahkan pesan ke queue yang sesuai.
5. Consumer Worker membaca pesan dari queue.
6. Consumer memproses tugas berdasarkan tipe: Email, WhatsApp, atau Generate Laporan.

## Tipe Tugas dan Routing

| Tipe Tugas | Routing Key | Deskripsi |
| --- | --- | --- |
| Pengiriman Notifikasi Email | `task.email` | Mengirim email notifikasi ke pengguna. |
| Pengiriman Notifikasi WhatsApp | `task.whatsapp` | Mengirim pesan WhatsApp melalui gateway API. |
| Generate Laporan / Tugas Latar Belakang Lainnya | `task.report` | Pemrosesan batch, sinkronisasi log, atau pembuatan laporan. |

## Desain Modular
- Publisher API dan Consumer Worker berada di repositori/folder terpisah.
- Kedua komponen terhubung hanya melalui RabbitMQ.
- Struktur ini memudahkan scaling horizontal pada API server dan worker.

## Kelebihan Arsitektur Ini
- Skalabilitas: Publisher dan worker dapat diduplikasi secara independen.
- Ketersediaan: RabbitMQ menyimpan pesan sementara jika worker offline.
- Ekstensibilitas: Tipe tugas baru dapat ditambahkan dengan routing key dan worker handler baru.
- Isolasi: Kegagalan worker tidak langsung mempengaruhi Publisher API.

## Catatan Implementasi Tambahan
- Gunakan library RabbitMQ Golang resmi seperti `github.com/streadway/amqp` atau versi yang direkomendasikan.
- Rancang pesan agar memuat `type`, `payload`, `timestamp`, dan `metadata` tugas.
- Wrapper consumer harus dapat mengarah ke handler berdasarkan routing key atau field `type` di payload.
- Siapkan retry dan dead-letter queue bila diperlukan untuk kasus gagal proses.
