# Phase 1 — Foundation & Design (Hari ke-1)

## Task 2: Prisma Schema & Database Setup

**Tujuan:** Merancang dan mengimplementasikan skema database menggunakan Prisma ORM berdasarkan ERD di PRD Section 10.

---

### Sub-task

#### 2.1 Install & Konfigurasi Prisma

- [ ] Install Prisma di backend:
  - `prisma` (dev dependency)
  - `@prisma/client` (runtime dependency)
- [ ] Jalankan `npx prisma init` untuk generate folder `prisma/`
- [ ] Konfigurasi `DATABASE_URL` di `.env` untuk koneksi ke PostgreSQL Docker
- [ ] Buat Prisma module di NestJS (`PrismaModule` + `PrismaService`)
- [ ] Register `PrismaModule` sebagai global module

#### 2.2 Definisi Model — User

- [ ] Buat model `User` dengan field:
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
- [ ] Tambahkan relasi: `orders Order[]`, `events Event[]` (sebagai organizer)

#### 2.3 Definisi Model — Category

- [ ] Buat model `Category` dengan field:
  - `id` (UUID, primary key)
  - `name` (String, unique)
  - `description` (String, nullable)
  - `createdAt`, `updatedAt`
- [ ] Tambahkan relasi: `events Event[]`

#### 2.4 Definisi Model — Venue

- [ ] Buat model `Venue` dengan field:
  - `id` (UUID, primary key)
  - `name` (String)
  - `address` (String)
  - `capacity` (Int)
  - `createdAt`, `updatedAt`
- [ ] Tambahkan relasi: `events Event[]`

#### 2.5 Definisi Model — Event

- [ ] Buat model `Event` dengan field:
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
- [ ] Tambahkan relasi: ke User (organizer), Category, Venue, `ticketTypes TicketType[]`
- [ ] Tambahkan index pada `status`, `startDate`, `organizerId`

#### 2.6 Definisi Model — TicketType

- [ ] Buat model `TicketType` dengan field:
  - `id` (UUID, primary key)
  - `eventId` (UUID, foreign key ke Event)
  - `name` (String)
  - `description` (String, nullable)
  - `price` (Decimal)
  - `stockTotal` (Int)
  - `stockAvailable` (Int)
  - `version` (Int, default 0) — **untuk optimistic locking**
  - `createdAt`, `updatedAt`
- [ ] Tambahkan relasi: ke Event, `orderItems OrderItem[]`

#### 2.7 Definisi Model — Order

- [ ] Buat model `Order` dengan field:
  - `id` (UUID, primary key)
  - `userId` (UUID, foreign key ke User)
  - `status` (Enum: `PENDING`, `PAID`, `EXPIRED`, `CANCELLED`)
  - `totalAmount` (Decimal)
  - `expiresAt` (DateTime) — **untuk order expiry**
  - `createdAt`, `updatedAt`
- [ ] Tambahkan relasi: ke User, `orderItems OrderItem[]`, `payment Payment?`

#### 2.8 Definisi Model — OrderItem

- [ ] Buat model `OrderItem` dengan field:
  - `id` (UUID, primary key)
  - `orderId` (UUID, foreign key ke Order)
  - `ticketTypeId` (UUID, foreign key ke TicketType)
  - `qty` (Int)
  - `price` (Decimal) — harga snapshot saat checkout
  - `createdAt`
- [ ] Tambahkan relasi: ke Order, TicketType, `tickets Ticket[]`

#### 2.9 Definisi Model — Payment

- [ ] Buat model `Payment` dengan field:
  - `id` (UUID, primary key)
  - `orderId` (UUID, unique, foreign key ke Order) — relasi 1:1
  - `status` (Enum: `PENDING`, `SUCCESS`, `FAILED`)
  - `method` (String, nullable)
  - `idempotencyKey` (String, unique) — **untuk idempotent payment**
  - `paidAt` (DateTime, nullable)
  - `createdAt`, `updatedAt`
- [ ] Tambahkan relasi: ke Order (1:1)

#### 2.10 Definisi Model — Ticket

- [ ] Buat model `Ticket` dengan field:
  - `id` (UUID, primary key)
  - `orderItemId` (UUID, foreign key ke OrderItem)
  - `qrToken` (String, unique) — **signed token**
  - `status` (Enum: `ISSUED`, `USED`)
  - `usedAt` (DateTime, nullable)
  - `createdAt`
- [ ] Tambahkan relasi: ke OrderItem

#### 2.11 Definisi Model — Notification

- [ ] Buat model `Notification` dengan field:
  - `id` (UUID, primary key)
  - `userId` (UUID, foreign key ke User)
  - `type` (Enum: `ORDER_CONFIRMATION`, `EMAIL_VERIFICATION`, `RESET_PASSWORD`, `TICKET_ISSUED`)
  - `subject` (String)
  - `content` (String)
  - `status` (Enum: `PENDING`, `SENT`, `FAILED`)
  - `sentAt` (DateTime, nullable)
  - `createdAt`
- [ ] Tambahkan relasi: ke User

#### 2.12 Definisi Enum

- [ ] Buat semua Enum di Prisma schema:
  - `Role` (SUPER_ADMIN, ADMIN, ORGANIZER, CUSTOMER)
  - `EventStatus` (DRAFT, PUBLISHED, CANCELLED)
  - `OrderStatus` (PENDING, PAID, EXPIRED, CANCELLED)
  - `PaymentStatus` (PENDING, SUCCESS, FAILED)
  - `TicketStatus` (ISSUED, USED)
  - `NotificationType` (ORDER_CONFIRMATION, EMAIL_VERIFICATION, RESET_PASSWORD, TICKET_ISSUED)
  - `NotificationStatus` (PENDING, SENT, FAILED)

#### 2.13 Migrasi & Seed

- [ ] Jalankan `npx prisma migrate dev --name init` untuk membuat migrasi awal
- [ ] Buat file `prisma/seed.ts` dengan data seed:
  - 1 user SUPER_ADMIN
  - 1 user ADMIN
  - 2 user ORGANIZER
  - 3 user CUSTOMER
  - 3-5 Category
  - 2-3 Venue
- [ ] Konfigurasi seed script di `package.json`
- [ ] Jalankan seed dan verifikasi data masuk ke database

---

### Kriteria Selesai (Definition of Done)

- [ ] Semua model terdefinisi di `prisma/schema.prisma`
- [ ] Migrasi berhasil dijalankan tanpa error
- [ ] `npx prisma studio` menampilkan semua tabel dengan relasi yang benar
- [ ] Seed data berhasil dijalankan
- [ ] Field `version` ada di TicketType (untuk optimistic locking)
- [ ] Field `expiresAt` ada di Order (untuk order expiry)
- [ ] Field `idempotencyKey` ada di Payment (untuk idempotent payment)
- [ ] Field `qrToken` ada di Ticket (untuk signed QR)
