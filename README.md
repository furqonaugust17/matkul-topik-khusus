# Distributed Task Processing

## Author
- Nama: Furqon August Seventeenth
- NIM: 2311082018
- Kampus: Politeknik Negeri Padang
- Program Studi / Kelas: Teknologi Rekayasa Perangkat Lunak / TRPL 3D
- Email: furqonaugustseventeenth@gmail.com

## Deskripsi Proyek & Latar Belakang
Sistem ini dibangun menggunakan Golang dan RabbitMQ. Proyek ini merupakan evolusi dari `High-Performance Task API` yang sebelumnya menggunakan Redis, dengan tujuan utama untuk mendelegasikan pemrosesan tugas berat secara asinkron melalui message queue.

## Arsitektur Sistem
Arsitektur sistem dipisah menjadi dua modul independen:

- `/publisher-api` bertindak sebagai Web Server yang menerima permintaan tugas dari pengguna.
- `/consumer-worker` bertindak sebagai Worker yang memproses pesan latar belakang.

Kedua modul saling berkomunikasi melalui RabbitMQ, sehingga Publisher hanya menerbitkan tugas ke queue dan Consumer bertanggung jawab untuk mengeksekusinya.

## Fitur Utama (Tugas Consumer)
Consumer Worker dapat memproses tiga jenis tugas utama:

1. Notifikasi Email
2. Notifikasi WhatsApp
3. Generate Laporan

Consumer menangani setiap jenis tugas secara terpisah dan modular, sehingga setiap handler bisa dikembangkan dan diuji secara individual.

## Cara Menjalankan (Getting Started)
Ikuti langkah-langkah berikut untuk menjalankan proyek ini:

1. Pastikan Docker dan Docker Compose sudah terpasang.
2. Clone Repository
```bash
git clone -b message-queue https://github.com/furqonaugust17/matkul-topik-khusus.git
```
2. Buka terminal di root proyek:

```bash
cd matkul-topik-khusus
```

3. Jalankan RabbitMQ, Publisher, dan Consumer secara bersama-sama:

```bash
docker compose up -d
```

4. Verifikasi service sudah berjalan:

```bash
docker compose ps
```

5. Uji endpoint Publisher API:

- `POST http://localhost:8080/tasks`

Contoh payload Email:

```json
{
  "type": "email",
  "payload": {
    "to": "user@example.com",
    "subject": "Test Email",
    "body": "Ini adalah pesan email percobaan."
  }
}
```

6. Periksa log Consumer untuk melihat hasil pemrosesan tugas:

```bash
docker compose logs --tail=50 consumer
```

7. Saat selesai, hentikan semua layanan:

```bash
docker compose down
```

## Struktur Folder
- `/publisher-api` — modul Publisher yang bertugas menerima request dan menerbitkan pesan ke RabbitMQ.
- `/consumer-worker` — modul Consumer yang mendengarkan queue dan memproses tugas.
- `/docs` — dokumentasi produk dan arsitektur.
- `/requests` — koleksi request untuk pengujian menggunakan VS Code REST Client.

## Catatan
- Publisher dan Consumer harus selalu berjalan secara bersamaan agar antrean tugas dapat diproses.
- RabbitMQ digunakan sebagai lapisan penghubung untuk memastikan pesan tugas disimpan dan diproses secara asinkron.
