# Dokumentasi Arsitektur EventHub

Dokumen ini menguraikan arsitektur sistem dari **EventHub Ticketing System**, termasuk pemrosesan *Command* dan *Query* (CQRS), manajemen antrean *RabbitMQ*, penggunaan *Redis*, serta mekanisme konkurensi.

## Diagram Arsitektur Keseluruhan

```mermaid
graph TD
    Client(Frontend / Next.js) -->|HTTP Request| API[API Gateway / Controller]
    
    subgraph NestJS Backend
        API -->|Read Data| QueryBus[Query Bus]
        API -->|Mutate Data| CommandBus[Command Bus]
        
        QueryBus --> QueryHandler(Query Handlers)
        CommandBus --> CommandHandler(Command Handlers)
        
        QueryHandler -->|Select| Cache[(Redis Cache)]
        Cache -.->|Cache Miss| DB[(PostgreSQL)]
        QueryHandler -->|Select| DB
        
        CommandHandler -->|Insert / Update| DB
        
        CommandHandler -.->|Publish Event| EventBus[Event Bus / RabbitMQ]
    end

    subgraph Background Process
        EventBus --> Consumers(Event Consumers / Workers)
        Consumers -->|Kirim Email, Generate QR| Actions[External Actions]
    end
```

## Flow CQRS (Command Query Responsibility Segregation)

Pendekatan **CQRS Ringan** digunakan untuk memisahkan logika pembacaan data (Query) dengan manipulasi data (Command).

- **Command:** Selalu ditangani oleh `CommandBus` dan memanggil `CommandHandler` spesifik yang berhubungan. Command bertanggung jawab atas validasi logika bisnis yang kompleks, penulisan ke database, dan *publishing events*.
- **Query:** Selalu ditangani oleh `QueryBus` dan `QueryHandler`. Fungsi query dirancang secepat mungkin, tanpa melakukan modifikasi data (No Side-Effect), dan sering kali memanfaatkan caching.

## Flow RabbitMQ (Event Driven & Order Expiry)

RabbitMQ bertindak sebagai broker pesan (*Message Broker*) yang mendukung komunikasi *asynchronous*.

### Alur Kerja Umum Event:
1. **Event Publisher:** Saat sebuah *Command* berhasil, sistem mem-publish domain event (misalnya `EventCreatedEvent`).
2. **Exchange & Queue:** Pesan masuk ke *RabbitMQ Exchange* dan di-routing ke antrean (queue) yang sesuai.
3. **Consumer:** *Worker* di latar belakang mengambil pesan dan mengeksekusi tugas berat seperti pengiriman notifikasi, atau pembuatan kode QR tiket.

### Alur Kerja Order Expiry:
Untuk mengelola pesanan (*order*) yang belum dibayar agar tidak menahan stok secara permanen, RabbitMQ digunakan dengan fitur **Dead Letter Exchange (DLX)**:
1. Saat pesanan dibuat berstatus `PENDING`, sebuah pesan dikirim ke `order-expiry-queue` dengan **TTL 15 Menit**.
2. Pesan akan mengendap di queue selama 15 menit tanpa ada consumer yang mengambilnya.
3. Saat kedaluwarsa (TTL habis), RabbitMQ melempar pesan tersebut ke DLX yang terhubung ke `order-expiry-processor-queue`.
4. Worker membaca pesan dari antrean prosesor, memeriksa apakah status pesanan masih `PENDING`. Jika iya, pesanan dibatalkan (di-set menjadi `EXPIRED`) dan stok tiket dikembalikan.

## Flow Redis Caching

Redis digunakan di EventHub untuk mempercepat operasi membaca dan mengurangi beban di database utama.

- **Cache Key Strategy:** Penamaan kunci mengikuti format berhirarki, contohnya `events:active`, `event:{id}:details`.
- **Invalidation:** Saat terdapat *Command* yang mengubah state sebuah *Entity* (misal pembaruan event), sistem secara aktif (*cache eviction*) menghapus kunci yang berkaitan menggunakan pola prefix atau exact match.

## Flow Concurrency Control (Optimistic Locking)

Pemesanan tiket untuk acara berkapasitas besar dapat memicu masalah *race condition* atau *overselling*.

1. **Versioning:** Tabel `TicketType` memiliki kolom `version`.
2. **Update Berbasis Versi:** Saat mencoba memesan, sistem memeriksa dan memperbarui data hanya jika `version` di database masih sama dengan `version` saat kueri dimulai.
3. **Konflik:** Jika versi berubah di latar belakang karena transaksi lain, PostgreSQL akan menolak perubahan.
4. **Retry:** NestJS akan mencoba ulang transaksi (maksimal 3 kali). Jika tetap gagal, pengguna akan mendapatkan respons konflik.

## Flow Order Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING : User Checkout
    PENDING --> PAID : Pembayaran Berhasil
    PENDING --> EXPIRED : Waktu Habis (15 Menit)
    PENDING --> CANCELLED : Dibatalkan Manual
    
    PAID --> [*]
    EXPIRED --> [*]
    CANCELLED --> [*]
```
