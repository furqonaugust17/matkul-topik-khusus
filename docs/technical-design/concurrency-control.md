# Desain Concurrency Control

## Latar Belakang
Sistem EventHub menangani transaksi pemesanan tiket dengan volume yang tinggi (*high concurrency*), terutama saat periode *flash sale* sebuah event. Memastikan bahwa stok tiket tidak menjadi minus (terhindar dari masalah *overselling* atau *race condition*) sangat krusial.

## Strategi yang Dipilih: Optimistic Locking
Kami memilih menggunakan **Optimistic Locking** pada level database daripada *Pessimistic Locking* (seperti `SELECT ... FOR UPDATE`) atau *Atomic Counter* di Redis.

**Alasan Pemilihan:**
1. **Kinerja / Throughput**: Transaksi tiket biasanya sangat bergantung pada *reads* (banyak user melihat sisa tiket). Optimistic locking tidak melakukan *lock* fisik pada row database, sehingga *read* dan throughput tetap tinggi.
2. **Kesederhanaan**: Menggunakan Redis memunculkan kompleksitas sinkronisasi *state* antara cache Redis dan database PostgreSQL (apa yang terjadi jika salah satu *down* di tengah transaksi?). Dengan optimistic locking, PostgreSQL menangani konsistensi data 100%.

## Implementasi Teknis

### Skema Database
Pada model `TicketType`, kami menambahkan atribut `version` (bertipe Integer dengan default 0) atau secara native memanfaatkan field `@updatedAt` milik Prisma jika relevan.

### Alur Query saat Checkout
Saat user melakukan checkout, ORM (Prisma) atau Query SQL mentah akan menjalankan operasi update bersyarat:

```sql
UPDATE "TicketType"
SET 
    "stockAvailable" = "stockAvailable" - :qty,
    "version" = "version" + 1
WHERE 
    "id" = :ticketTypeId
    AND "version" = :currentVersion
    AND "stockAvailable" >= :qty
```

### Penanganan Konflik (*Conflict Handling*)
Jika *query* di atas menghasilkan `affected rows = 0` (yang berarti versi tiket telah diubah oleh transaksi lain dalam sepersekian milidetik yang sama), maka sistem mengetahui telah terjadi konflik.

1. **Retry Mechanism**: Sistem (melalui service layer NestJS) akan melakukan *retry* maksimal **3 kali**.
2. **Gagal (Fail)**: Jika setelah 3 kali retry transaksi masih gagal akibat bentrokan versi, sistem akan mengembalikan HTTP Error (e.g. `409 Conflict`) yang menginstruksikan client untuk mencoba ulang atau memberitahukan bahwa tiket sudah habis (*sold out*).
