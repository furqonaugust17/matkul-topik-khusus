# Phase 1 — Foundation & Design (Hari ke-1)

## Task 2: Prisma Schema & Database Setup

**Tujuan:** Merancang dan mengimplementasikan skema database menggunakan Prisma ORM berdasarkan ERD di PRD Section 10.

---

### Sub-task

#### 2.1 Install & Konfigurasi Prisma

- [x] Install Prisma di backend:
  - `prisma` (dev dependency)
  - `@prisma/client` (runtime dependency)
- [x] Jalankan `npx prisma init` untuk generate folder `prisma/`
- [x] Konfigurasi `DATABASE_URL` di `.env` untuk koneksi ke PostgreSQL Docker
- [x] Buat Prisma module di NestJS (`PrismaModule` + `PrismaService`)
- [x] Register `PrismaModule` sebagai global module

#### 2.2 Definisi Model — User

- [x] Buat model `User` dengan field:
  - `id` (UUID, primary key, auto-generate)
  - `email` (String, unique)
  - `passwordHash` (String)
  - `name` (String)
  - `role` (Enum: `SUPER_ADMIN`, `ADMIN`, `ORGANIZER`, `CUSTOMER`)
  - `isEmailVerified` (Boolean, default false)
  - `emailVerificationToken` (String, nullable)
  - `resetPasswordToken` (String, nullable)
  - `resetPasswordExpiry` (DateTime, nullable)
  - `createdAt` (DateTime, auto)
  - `updatedAt` (DateTime, auto)
- [x] Tambahkan relasi: `orders Order[]`, `events Event[]` (sebagai organizer)

#### 2.3 Definisi Model — Category

- [x] Buat model `Category` dengan field:
  - `id` (UUID, primary key)
  - `name` (String, unique)
  - `description` (String, nullable)
  - `createdAt`, `updatedAt`
- [x] Tambahkan relasi: `events Event[]`

#### 2.4 Definisi Model — Venue

- [x] Buat model `Venue` dengan field:
  - `id` (UUID, primary key)
  - `name` (String)
  - `address` (String)
  - `capacity` (Int)
  - `createdAt`, `updatedAt`
- [x] Tambahkan relasi: `events Event[]`

#### 2.5 Definisi Model — Event

- [x] Buat model `Event` dengan field:
  - `id` (UUID, primary key)
  - `organizerId` (UUID, foreign key ke User)
  - `categoryId` (UUID, foreign key ke Category)
  - `venueId` (UUID, foreign key ke Venue)
  - `title` (String)
  - `description` (String)
  - `startDate` (DateTime)
  - `endDate` (DateTime)
  - `status` (Enum: `DRAFT`, `PUBLISHED`, `CANCELLED`)
  - `imageUrl` (String, nullable)
  - `isDeleted` (Boolean, default false) — untuk soft delete
  - `createdAt`, `updatedAt`
- [x] Tambahkan relasi: ke User (organizer), Category, Venue, `ticketTypes TicketType[]`
- [x] Tambahkan index pada `status`, `startDate`, `organizerId`

#### 2.6 Definisi Model — TicketType

- [x] Buat model `TicketType` dengan field:
  - `id` (UUID, primary key)
  - `eventId` (UUID, foreign key ke Event)
  - `name` (String)
  - `description` (String, nullable)
  - `price` (Decimal)
  - `stockTotal` (Int)
  - `stockAvailable` (Int)
  - `version` (Int, default 0) — **untuk optimistic locking**
  - `createdAt`, `updatedAt`
- [x] Tambahkan relasi: ke Event, `orderItems OrderItem[]`

#### 2.7 Definisi Model — Order

- [x] Buat model `Order` dengan field:
  - `id` (UUID, primary key)
  - `userId` (UUID, foreign key ke User)
  - `status` (Enum: `PENDING`, `PAID`, `EXPIRED`, `CANCELLED`)
  - `totalAmount` (Decimal)
  - `expiresAt` (DateTime) — **untuk order expiry**
  - `createdAt`, `updatedAt`
- [x] Tambahkan relasi: ke User, `orderItems OrderItem[]`, `payment Payment?`

#### 2.8 Definisi Model — OrderItem

- [x] Buat model `OrderItem` dengan field:
  - `id` (UUID, primary key)
  - `orderId` (UUID, foreign key ke Order)
  - `ticketTypeId` (UUID, foreign key ke TicketType)
  - `qty` (Int)
  - `price` (Decimal) — harga snapshot saat checkout
  - `createdAt`
- [x] Tambahkan relasi: ke Order, TicketType, `tickets Ticket[]`

#### 2.9 Definisi Model — Payment

- [x] Buat model `Payment` dengan field:
  - `id` (UUID, primary key)
  - `orderId` (UUID, unique, foreign key ke Order) — relasi 1:1
  - `status` (Enum: `PENDING`, `SUCCESS`, `FAILED`)
  - `method` (String, nullable)
  - `idempotencyKey` (String, unique) — **untuk idempotent payment**
  - `paidAt` (DateTime, nullable)
  - `createdAt`, `updatedAt`
- [x] Tambahkan relasi: ke Order (1:1)

#### 2.10 Definisi Model — Ticket

- [x] Buat model `Ticket` dengan field:
  - `id` (UUID, primary key)
  - `orderItemId` (UUID, foreign key ke OrderItem)
  - `qrToken` (String, unique) — **signed token**
  - `status` (Enum: `ISSUED`, `USED`)
  - `usedAt` (DateTime, nullable)
  - `createdAt`
- [x] Tambahkan relasi: ke OrderItem

#### 2.11 Definisi Model — Notification

- [x] Buat model `Notification` dengan field:
  - `id` (UUID, primary key)
  - `userId` (UUID, foreign key ke User)
  - `type` (Enum: `ORDER_CONFIRMATION`, `EMAIL_VERIFICATION`, `RESET_PASSWORD`, `TICKET_ISSUED`)
  - `subject` (String)
  - `content` (String)
  - `status` (Enum: `PENDING`, `SENT`, `FAILED`)
  - `sentAt` (DateTime, nullable)
  - `createdAt`
- [x] Tambahkan relasi: ke User

#### 2.12 Definisi Enum

- [x] Buat semua Enum di Prisma schema:
  - `Role` (SUPER_ADMIN, ADMIN, ORGANIZER, CUSTOMER)
  - `EventStatus` (DRAFT, PUBLISHED, CANCELLED)
  - `OrderStatus` (PENDING, PAID, EXPIRED, CANCELLED)
  - `PaymentStatus` (PENDING, SUCCESS, FAILED)
  - `TicketStatus` (ISSUED, USED)
  - `NotificationType` (ORDER_CONFIRMATION, EMAIL_VERIFICATION, RESET_PASSWORD, TICKET_ISSUED)
  - `NotificationStatus` (PENDING, SENT, FAILED)

#### 2.13 Migrasi & Seed

- [x] Jalankan `npx prisma migrate dev --name init` untuk membuat migrasi awal
- [x] Buat file `prisma/seed.ts` dengan data seed:
  - 1 user SUPER_ADMIN
  - 1 user ADMIN
  - 2 user ORGANIZER
  - 3 user CUSTOMER
  - 3-5 Category
  - 2-3 Venue
- [x] Konfigurasi seed script di `package.json`
- [x] Jalankan seed dan verifikasi data masuk ke database

---

### Kriteria Selesai (Definition of Done)

- [x] Semua model terdefinisi di `prisma/schema.prisma`
- [x] Migrasi berhasil dijalankan tanpa error
- [x] `npx prisma studio` menampilkan semua tabel dengan relasi yang benar
- [x] Seed data berhasil dijalankan
- [x] Field `version` ada di TicketType (untuk optimistic locking)
- [x] Field `expiresAt` ada di Order (untuk order expiry)
- [x] Field `idempotencyKey` ada di Payment (untuk idempotent payment)
- [x] Field `qrToken` ada di Ticket (untuk signed QR)
