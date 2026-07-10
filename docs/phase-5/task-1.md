# Phase 5 — RabbitMQ, Redis, QR Ticket & Check-in (Hari ke-8 s/d 9)

## Task 1: RabbitMQ Setup, Producer & Consumer

**Tujuan:** Setup RabbitMQ dengan exchange, queue, dead letter queue, retry policy, dan idempotency pada consumer.

---

### Sub-task

#### 1.1 Install & Konfigurasi RabbitMQ Module

- [ ] Install `@golevelup/nestjs-rabbitmq` (atau `amqplib` manual)
- [ ] Buat `RabbitMQModule` dengan konfigurasi:
  - Connection URI dari environment variable
  - Exchange: `eventhub.exchange` (type: `topic`)
  - Dead Letter Exchange: `eventhub.dlx` (type: `direct`)
- [ ] Register module di `AppModule`
- [ ] Environment variables:
  - `RABBITMQ_URL` (misal: `amqp://guest:guest@localhost:5672`)

#### 1.2 Definisi Queue & Routing Key

- [ ] Buat queue dan routing key untuk setiap event:
  | Queue | Routing Key | Fungsi |
  |---|---|---|
  | `order.created` | `order.created` | Notifikasi order baru |
  | `order.expired` | `order.expired` | Log/notifikasi order expired |
  | `order.cancelled` | `order.cancelled` | Log/notifikasi order cancel |
  | `payment.completed` | `payment.completed` | Trigger generate QR & email |
  | `ticket.generate` | `ticket.generate` | Generate QR per tiket |
  | `ticket.checkedin` | `ticket.checkedin` | Log check-in |
  | `email.send` | `email.send` | Kirim email |
  | `dashboard.update` | `dashboard.update` | Update dashboard cache |

- [ ] Buat Dead Letter Queue (DLQ) untuk setiap queue:
  - `order.created.dlq`, `payment.completed.dlq`, dll.
  - Atau satu DLQ universal: `eventhub.dlq`
- [ ] Konfigurasi queue arguments:
  - `x-dead-letter-exchange`: `eventhub.dlx`
  - `x-dead-letter-routing-key`: queue name + `.dlq`

#### 1.3 Producer Service

- [ ] Buat `RabbitMQProducerService` dengan method publish per event:
  ```typescript
  async publishOrderCreated(payload: OrderCreatedPayload): Promise<void>
  async publishPaymentCompleted(payload: PaymentCompletedPayload): Promise<void>
  async publishGenerateTicket(payload: GenerateTicketPayload): Promise<void>
  async publishSendEmail(payload: SendEmailPayload): Promise<void>
  async publishUpdateDashboard(payload: UpdateDashboardPayload): Promise<void>
  ```
- [ ] Setiap message menyertakan:
  - `messageId` (UUID, untuk idempotency tracking)
  - `timestamp`
  - `correlationId`
  - `payload`
- [ ] Handle connection failure gracefully (log error, jangan crash app)

#### 1.4 Consumer Base — Retry & Idempotency

- [ ] Buat base consumer class / decorator pattern:
  ```typescript
  abstract class BaseConsumer {
    abstract handle(payload: any): Promise<void>;
    
    // Retry logic: max 3x dengan exponential backoff
    // Idempotency: cek messageId sudah pernah diproses (via Redis/DB)
    // Jika max retry tercapai → nack ke DLQ
  }
  ```
- [ ] Implementasi idempotency check:
  - Simpan processed `messageId` di Redis dengan TTL (misal 24 jam)
  - Key: `processed_message:{messageId}`
  - Cek sebelum proses: jika ada → skip (log "duplicate message")
  - Simpan setelah sukses proses
- [ ] Implementasi retry policy:
  - Retry 1: delay 1 detik
  - Retry 2: delay 5 detik
  - Retry 3: delay 30 detik
  - Setelah 3x gagal → reject ke DLQ
- [ ] Logging: setiap consume, retry, dan DLQ tercatat

#### 1.5 Wire Domain Events ke RabbitMQ Producer

- [ ] Hubungkan `OrderCreatedEvent` handler → `publishOrderCreated()`
- [ ] Hubungkan `PaymentCompletedEvent` handler → `publishPaymentCompleted()`, `publishGenerateTicket()`, `publishSendEmail()`
- [ ] Hubungkan `OrderCancelledEvent` handler → `publishOrderCancelled()`
- [ ] Hubungkan `OrderExpiredEvent` handler → `publishOrderExpired()`
- [ ] Hubungkan `TicketCheckedInEvent` handler → `publishTicketCheckedIn()`

---

### Kriteria Selesai (Definition of Done)

- [ ] RabbitMQ terhubung dari NestJS tanpa error
- [ ] Exchange, queue, dan DLQ terbuat otomatis saat startup
- [ ] Producer bisa publish message ke setiap queue
- [ ] Consumer base class memiliki retry dan idempotency
- [ ] Duplicate message tidak diproses ulang
- [ ] Message yang gagal 3x masuk ke DLQ
- [ ] RabbitMQ Management UI menampilkan semua queue
