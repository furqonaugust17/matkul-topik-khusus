# Phase 1 — Foundation & Design (Hari ke-1)

## Task 3: Common Module, API Standards & Global Infrastructure

**Tujuan:** Membangun komponen shared/global yang akan digunakan oleh seluruh modul: error handling, response format, pagination, logging, dan rate limiting.

---

### Sub-task

#### 3.1 Global Exception Filter

- [ ] Buat `AllExceptionsFilter` sebagai global exception filter
- [ ] Format error response standar:
  ```json
  {
    "statusCode": 400,
    "message": "Validation failed",
    "error": "Bad Request",
    "timestamp": "2026-07-10T10:00:00Z",
    "path": "/api/v1/events"
  }
  ```
- [ ] Handle `HttpException`, `PrismaClientKnownRequestError`, dan generic error
- [ ] Register sebagai global filter di `main.ts`

#### 3.2 Global Response Interceptor

- [ ] Buat `TransformInterceptor` untuk membungkus response sukses:
  ```json
  {
    "statusCode": 200,
    "message": "Success",
    "data": { ... }
  }
  ```
- [ ] Register sebagai global interceptor

#### 3.3 Pagination DTO & Helper

- [ ] Buat `PaginationQueryDto`:
  - `page` (number, default 1, min 1)
  - `limit` (number, default 10, min 1, max 100)
- [ ] Buat `PaginatedResponseDto<T>` / helper function:
  ```json
  {
    "data": [...],
    "meta": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "totalPages": 10
    }
  }
  ```
- [ ] Buat utility function `paginate()` yang menerima Prisma query count & findMany

#### 3.4 Correlation ID / Request Tracing

- [ ] Buat middleware `CorrelationIdMiddleware`:
  - Cek header `X-Correlation-ID`, jika tidak ada generate UUID baru
  - Simpan di request object
  - Set di response header
- [ ] Register middleware secara global

#### 3.5 Structured Logging

- [ ] Install `nestjs-pino` atau konfigurasi custom logger
- [ ] Konfigurasi logger untuk output JSON format
- [ ] Setiap log entry menyertakan:
  - `timestamp`
  - `level`
  - `correlationId`
  - `message`
  - `context` (nama module/service)
- [ ] Replace default NestJS logger di `main.ts`

#### 3.6 Rate Limiting

- [ ] Install `@nestjs/throttler`
- [ ] Konfigurasi global rate limit default (misal 100 request/menit)
- [ ] Buat custom decorator `@RateLimit()` untuk override per-endpoint
- [ ] Konfigurasi throttler untuk menggunakan Redis sebagai store (agar konsisten di multi-instance)

#### 3.7 Base DTO & Shared Decorators

- [ ] Buat `BaseDto` dengan field umum (`id`, `createdAt`, `updatedAt`)
- [ ] Buat custom decorator `@ApiPaginatedResponse(model)` untuk Swagger
- [ ] Buat custom decorator `@CurrentUser()` untuk mengambil user dari request
- [ ] Buat `UUIDParamDto` untuk validasi UUID di parameter URL

---

### Kriteria Selesai (Definition of Done)

- [ ] Error response format konsisten di semua endpoint
- [ ] Response sukses ter-wrap dalam format standar
- [ ] Pagination berfungsi dan terdokumentasi di Swagger
- [ ] Correlation ID muncul di setiap log dan response header
- [ ] Logger menghasilkan output JSON terstruktur
- [ ] Rate limiting aktif dan bisa dikonfigurasi per-endpoint
