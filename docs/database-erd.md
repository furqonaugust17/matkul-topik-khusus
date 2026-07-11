# Database Entity Relationship Diagram (ERD)

Dokumen ini menjelaskan struktur database dari EventHub Ticketing System. Kami menggunakan PostgreSQL sebagai sistem manajemen database relasional dan Prisma sebagai ORM.

## ERD Diagram

```mermaid
erDiagram
    User ||--o{ Event : "organizes"
    User ||--o{ Order : "places"
    User ||--o{ Notification : "receives"
    
    Category ||--o{ Event : "categorizes"
    Venue ||--o{ Event : "hosts"
    
    Event ||--o{ TicketType : "has"
    
    Order ||--o{ OrderItem : "contains"
    Order ||--o| Payment : "has"
    
    TicketType ||--o{ OrderItem : "is sold as"
    
    OrderItem ||--o{ Ticket : "generates"

    User {
        uuid id PK
        string email UK
        string passwordHash
        string name
        enum role "SUPER_ADMIN, ADMIN, ORGANIZER, CUSTOMER"
        boolean isEmailVerified
    }
    
    Category {
        uuid id PK
        string name UK
        string description
    }
    
    Venue {
        uuid id PK
        string name
        string address
        int capacity
    }
    
    Event {
        uuid id PK
        uuid organizerId FK
        uuid categoryId FK
        uuid venueId FK
        string title
        string description
        datetime startDate
        datetime endDate
        enum status "DRAFT, PUBLISHED, CANCELLED"
    }
    
    TicketType {
        uuid id PK
        uuid eventId FK
        string name
        decimal price
        int stockTotal
        int stockAvailable
        int version
    }
    
    Order {
        uuid id PK
        uuid userId FK
        enum status "PENDING, PAID, EXPIRED, CANCELLED"
        decimal totalAmount
        datetime expiresAt
    }
    
    OrderItem {
        uuid id PK
        uuid orderId FK
        uuid ticketTypeId FK
        int qty
        decimal price
    }
    
    Payment {
        uuid id PK
        uuid orderId FK UK
        enum status "PENDING, SUCCESS, FAILED"
        string method
        string idempotencyKey UK
        datetime paidAt
    }
    
    Ticket {
        uuid id PK
        uuid orderItemId FK
        string qrToken UK
        enum status "ISSUED, USED"
        datetime usedAt
    }
    
    Notification {
        uuid id PK
        uuid userId FK
        enum type
        string subject
        string content
        enum status
    }
```

## Deskripsi Tabel Utama

1. **User**: Menyimpan data pengguna aplikasi (Customer, Organizer, Admin, Super Admin). Terhubung langsung dengan autentikasi (email/password) dan otorisasi.
2. **Event**: Tabel pusat yang menyimpan informasi acara. Direlasikan dengan Organizer (User), Category, dan Venue.
3. **TicketType**: Menyimpan varian tiket (misalnya VIP, Reguler) untuk suatu acara. Tabel ini memiliki kolom `version` untuk menangani *optimistic locking* saat terjadi pembelian konkruen.
4. **Order**: Menyimpan *header* transaksi pembelian tiket oleh Customer. Memiliki batas waktu kedaluwarsa (`expiresAt`) jika tidak segera dibayar.
5. **OrderItem**: Tabel pivot antara Order dan TicketType. Mencatat jumlah (`qty`) dan harga tiket yang dipesan.
6. **Payment**: Menyimpan catatan pembayaran. Relasi 1-to-1 dengan Order. Memiliki `idempotencyKey` untuk mencegah duplikasi pemrosesan pembayaran dari *webhook* pihak ketiga.
7. **Ticket**: Data tiket individual yang *generated* setelah pembayaran lunas. Masing-masing tiket memiliki `qrToken` unik untuk keperluan *check-in* di *gate*.
8. **Notification**: Menyimpan riwayat pesan (email/push) yang dikirimkan ke pengguna.
