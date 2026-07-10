# Phase 5 — RabbitMQ, Redis, QR Ticket & Check-in (Hari ke-8 s/d 9)

## Task 2: Redis Caching Strategy & Implementation

**Tujuan:** Implementasi Redis cache untuk dashboard, event list, event detail, dan rate limiting sesuai strategi invalidation di PRD Section 13.

---

### Sub-task

#### 2.1 Redis Module Setup

- [ ] Install `ioredis` (atau `@nestjs/cache-manager` dengan `cache-manager-redis-yet`)
- [ ] Buat `RedisModule` dan `RedisService` (jika belum ada dari Phase 2):
  ```typescript
  @Injectable()
  export class RedisService {
    constructor(private readonly redis: Redis) {}
    
    async get<T>(key: string): Promise<T | null>;
    async set(key: string, value: any, ttl?: number): Promise<void>;
    async del(key: string): Promise<void>;
    async delByPattern(pattern: string): Promise<void>;
  }
  ```
- [ ] Register sebagai global module

#### 2.2 Cache Decorator / Interceptor

- [ ] Buat `@CacheKey(key)` decorator
- [ ] Buat `@CacheTTL(seconds)` decorator
- [ ] Buat `CacheInterceptor` custom yang:
  1. Cek apakah data ada di cache
  2. Jika ada → return cached data
  3. Jika tidak → execute handler, simpan hasil ke cache, return
- [ ] Atau implementasi caching langsung di service layer (lebih explisit)

#### 2.3 Implementasi Cache per Entity

- [ ] **Event Detail Cache** (`event:detail:{id}`):
  - Cache saat `GET /api/v1/events/:id`
  - TTL: 5 menit
  - **Invalidate**: saat event di-update, publish, cancel, atau delete
  - Implementasi invalidation di `UpdateEventHandler`, `PublishEventHandler`, dll.

- [ ] **Event List Cache** (`event:list:{queryHash}`):
  - Cache saat `GET /api/v1/events` (hash dari query params sebagai key)
  - TTL: 30 detik (data berubah sering)
  - Invalidate: saat ada event baru di-publish atau event existing di-update

- [ ] **Popular Events Cache** (`event:popular`):
  - Cache daftar event dengan tiket terjual terbanyak
  - TTL: 60 detik
  - Invalidate: on `PaymentCompleted`

- [ ] **User Profile Cache** (`user:profile:{id}`):
  - Cache saat `GET /api/v1/users/me`
  - TTL: 5 menit
  - Invalidate: saat profile di-update

#### 2.4 Dashboard Cache

- [ ] **Dashboard Summary** (`dashboard:summary`):
  - Cache statistik: total events, total tiket terjual, total revenue
  - TTL: 60 detik
  - Invalidate: via RabbitMQ consumer `dashboard.update` yang menulis ulang cache

- [ ] **Dashboard Sales** (`dashboard:sales:{period}`):
  - Cache sales data per periode
  - TTL: 60 detik

#### 2.5 Cache Invalidation via RabbitMQ Consumer

- [ ] Buat consumer `DashboardUpdateConsumer`:
  1. Listen queue `dashboard.update`
  2. Recalculate dashboard statistics dari database
  3. Tulis ulang cache `dashboard:summary` dan `dashboard:sales`
  4. Log: "Dashboard cache updated"
- [ ] Trigger: setelah `PaymentCompleted`, `OrderCancelled`, `OrderExpired`

#### 2.6 Rate Limiting dengan Redis Store

- [ ] Konfigurasi `@nestjs/throttler` untuk menggunakan Redis sebagai storage:
  ```typescript
  ThrottlerModule.forRoot({
    storage: new ThrottlerStorageRedisService(redisClient),
  })
  ```
- [ ] Cache key: `ratelimit:{ip}:{endpoint}`
- [ ] Konfigurasi rate limit per endpoint:
  | Endpoint Group | Limit |
  |---|---|
  | Auth (login, register) | 5 req / 15 menit |
  | Checkout | 5 req / menit |
  | General API | 100 req / menit |

---

### Kriteria Selesai (Definition of Done)

- [ ] Redis cache berfungsi untuk event detail, event list, popular events
- [ ] Dashboard cache diupdate via RabbitMQ consumer
- [ ] Cache invalidation berfungsi saat data berubah
- [ ] TTL sesuai dengan spesifikasi di PRD
- [ ] Rate limiting menggunakan Redis sebagai store
- [ ] Tidak ada stale cache yang bertahan lebih lama dari TTL
