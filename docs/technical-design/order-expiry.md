# Desain Order Expiry

## Latar Belakang
Saat pengguna menekan tombol *checkout*, stok tiket akan dipotong (mengurangi `stockAvailable`). Jika pengguna tidak menyelesaikan pembayaran, tiket tersebut akan tertahan dan tidak bisa dibeli oleh pengguna lain. Oleh karena itu, kita membutuhkan mekanisme *auto-expire* jika pembayaran tidak diselesaikan dalam batas waktu tertentu (15 menit).

## Strategi yang Dipilih: RabbitMQ Delayed Message
Untuk menangani pembebasan order yang kedaluwarsa, arsitektur kita akan menggunakan **RabbitMQ dengan mekanisme Dead Letter Exchange (DLX)** atau plugin *delayed message*.

**Alasan Pemilihan vs Cron Job:**
1. **Real-time**: Cron job biasa berjalan setiap interval tertentu (misal: 1 menit sekali). Hal ini berarti order bisa saja kadaluwarsa di menit 15:00, namun baru dibersihkan di menit 15:59. RabbitMQ menyelesaikan masalah ini secara deterministik.
2. **Database Load**: Cron job membebani database dengan kueri tabel `Order` yang masif (melakukan *full scan* atau *index scan* pada order PENDING secara berulang-ulang). RabbitMQ bertindak secara *event-driven*.

## Alur Mekanisme Expiry

1. **Publish Event**: Saat sebuah `Order` berhasil dibuat dengan status `PENDING`, sistem (melalui Event Publisher) mengirimkan pesan ke antrean (Queue) `order-expiry-queue` dengan **TTL (Time to Live) 15 Menit** (900.000 ms).
2. **Message Expire di Queue**: Selama 15 menit, pesan tersebut mengendap di RabbitMQ. Tidak ada worker yang mengonsumsi antrean ini.
3. **Dead Letter Routing**: Saat TTL pesan habis, RabbitMQ secara otomatis memindahkan pesan tersebut ke DLX (Dead Letter Exchange) yang akan mengarah ke `order-expiry-processor-queue`.
4. **Worker Mengonsumsi Pesan**: NestJS *worker* akan mengonsumsi pesan dari `order-expiry-processor-queue`.

### Proses oleh Worker
Worker menerima payload berupa `orderId`.
1. **Cek Status Order**: Worker mengecek status `Order` di PostgreSQL.
2. **Abaikan Jika Lunas**: Jika `Order` sudah berstatus `PAID` atau `COMPLETED`, worker tidak melakukan apa-apa (pesan *acknowledge* dan dibuang).
3. **Kadaluwarsakan Jika PENDING**: Jika `Order` masih `PENDING`:
   - Worker mengubah status `Order` menjadi `EXPIRED`.
   - Worker mengembalikan jumlah kuantitas tiket ke field `stockAvailable` di `TicketType`.
   - Worker (opsional) mem-publish *domain event* `OrderExpiredEvent` agar modul notifikasi bisa mengirim email ke pelanggan.
