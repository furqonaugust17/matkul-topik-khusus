# Phase 5 — RabbitMQ, Redis, QR Ticket & Check-in (Hari ke-8 s/d 9)

## Task 3: QR Ticket Generation

**Tujuan:** Generate QR code per tiket setelah payment sukses. QR berisi signed token (bukan sekadar ID) agar tidak bisa dipalsukan.

---

### Sub-task

#### 3.1 Install Dependencies

- [ ] Install `qrcode` (npm package untuk generate QR code image)
- [ ] Install `jsonwebtoken` (jika belum, untuk sign QR token)
- [ ] Buat `TicketGenerationModule` atau tambahkan ke `TicketModule`

#### 3.2 QR Token Signing

- [ ] Buat `QrTokenService`:
  ```typescript
  @Injectable()
  export class QrTokenService {
    // Sign: buat token yang berisi info tiket
    signTicketToken(ticketId: string, eventId: string, ticketTypeId: string): string {
      return jwt.sign(
        { ticketId, eventId, ticketTypeId, type: 'ticket' },
        process.env.QR_SECRET,
        { expiresIn: '365d' } // token valid selama event masih berlaku
      );
    }
    
    // Verify: decode dan validasi token
    verifyTicketToken(token: string): QrTokenPayload | null {
      try {
        return jwt.verify(token, process.env.QR_SECRET) as QrTokenPayload;
      } catch {
        return null;
      }
    }
  }
  ```
- [ ] Tambahkan environment variable: `QR_SECRET` (berbeda dari JWT_ACCESS_SECRET)
- [ ] Definisikan `QrTokenPayload` interface

#### 3.3 Generate Ticket Records

- [ ] Buat `GenerateTicketHandler` (command handler atau RabbitMQ consumer):
  1. Terima payload `{ orderId }` dari event `PaymentCompleted`
  2. Ambil order beserta orderItems
  3. Untuk setiap OrderItem, buat Ticket records sesuai `qty`:
     ```
     for item in orderItems:
       for i in range(item.qty):
         token = qrTokenService.signTicketToken(ticketId, eventId, ticketTypeId)
         create Ticket {
           orderItemId: item.id,
           qrToken: token,
           status: ISSUED
         }
     ```
  4. Log: "Generated X tickets for order {orderId}"

#### 3.4 Generate QR Code Image

- [ ] Buat method `generateQrCodeImage(qrToken: string): Promise<Buffer>`:
  - Menggunakan library `qrcode` untuk generate PNG/SVG dari token string
  - Opsi konfigurasi: size, error correction level
- [ ] Simpan QR sebagai:
  - **Opsi A**: Base64 di database (field tambahan di Ticket) — sederhana tapi besar
  - **Opsi B**: Generate on-the-fly saat diminta — lebih efisien
  - **Rekomendasi**: Opsi B (generate on-the-fly dari `qrToken`)

#### 3.5 RabbitMQ Consumer — Generate Ticket

- [ ] Buat `GenerateTicketConsumer`:
  1. Listen queue `ticket.generate`
  2. Payload: `{ orderId, messageId }`
  3. Idempotency check: cek apakah tiket untuk order ini sudah di-generate
  4. Jika belum: generate ticket records + QR tokens
  5. Setelah selesai: publish `SendEmail` event (kirim email dengan QR ke customer)
- [ ] Register consumer di module

#### 3.6 API — Get My Tickets

- [ ] Buat endpoint `GET /api/v1/tickets/my-tickets`
- [ ] Guard: `@Auth(CUSTOMER)`
- [ ] Query params: `page`, `limit`, `eventId` (filter opsional)
- [ ] Response: list tiket milik user, include:
  - Ticket info (id, status, qrToken)
  - Event info (title, date, venue)
  - TicketType info (name)
- [ ] Dokumentasi Swagger

#### 3.7 API — Get Ticket QR Code

- [ ] Buat endpoint `GET /api/v1/tickets/:ticketId/qr`
- [ ] Guard: `@Auth(CUSTOMER)` — hanya pemilik tiket
- [ ] Response: QR code image (PNG) — set content-type `image/png`
- [ ] Atau response: `{ qrToken, qrCodeDataUrl }` (base64 data URL)
- [ ] Validasi ownership: tiket harus milik user yang request
- [ ] Dokumentasi Swagger

---

### Kriteria Selesai (Definition of Done)

- [ ] QR token ditandatangani (signed) dan bisa diverifikasi
- [ ] Ticket records di-generate otomatis setelah payment sukses
- [ ] Setiap tiket memiliki QR token unik
- [ ] QR code image bisa di-generate dari token
- [ ] Consumer idempotent — tidak generate tiket dobel
- [ ] Customer bisa melihat daftar tiket dan QR code miliknya
- [ ] Semua endpoint terdokumentasi di Swagger
