# Alur Kerja Implementasi Redis pada Modul Baru

## Pendahuluan

Dokumen ini menjelaskan alur kerja untuk mengimplementasikan Redis sebagai cache layer pada modul baru dalam proyek High-Performance Task API. Implementasi ini mengikuti prinsip cache-aside pattern dan memastikan konsistensi data antara cache dan database.

## Prasyarat

- Modul baru telah dibuat dengan struktur dasar.
- Koneksi Redis telah dikonfigurasi menggunakan connection pool (sesuai agent-rules.md).
- Library `go-redis/redis` telah di-install.

## Langkah-Langkah Implementasi

### 1. Definisi Kunci Cache

- **Tujuan**: Membuat kunci cache yang unik, konsisten, dan mudah diprediksi untuk setiap jenis data.
- **Langkah**:
  - Tentukan prefix untuk modul (misalnya "task:" untuk modul task).
  - Gabungkan prefix dengan identifier unik data (misalnya ID task atau parameter query).
  - Gunakan format yang konsisten: `prefix:id` atau `prefix:param1:param2`.
- **Contoh**:
  - Untuk task dengan ID 123: `"task:123"`
  - Untuk list tasks dengan filter status: `"task:list:status:active"`

### 2. Pengaturan Waktu Kadaluarsa (TTL)

- **Tujuan**: Mengatur durasi cache untuk mencegah data stale dan mengoptimalkan penggunaan memori.
- **Langkah**:
  - Tentukan TTL berdasarkan frekuensi update data dan sensitivitas terhadap data real-time.
  - Gunakan `time.Duration` untuk nilai TTL (misalnya 5 menit, 1 jam).
  - Implementasikan TTL pada saat menyimpan data ke cache.
- **Contoh**:
  - Data task detail: 10 menit (karena jarang berubah).
  - List tasks: 5 menit (karena sering diakses tapi bisa berubah).

### 3. Penulisan Logika Getter/Setter Cache yang Konsisten

- **Tujuan**: Membuat fungsi helper untuk operasi cache yang reusable dan error-handling yang baik.
- **Langkah**:
  - Buat struct atau package untuk cache operations.
  - Implementasikan fungsi `Get` dan `Set` dengan error handling.
  - Gunakan JSON marshaling untuk menyimpan struct kompleks.
  - Implementasikan invalidation untuk operasi update/delete.

## Contoh Implementasi Kode

### Struktur Package Cache

```go
package cache

import (
    "context"
    "encoding/json"
    "time"
    "github.com/go-redis/redis/v8"
)

type Cache struct {
    client *redis.Client
}

func NewCache(client *redis.Client) *Cache {
    return &Cache{client: client}
}
```

### Fungsi Setter Cache

```go
func (c *Cache) Set(ctx context.Context, key string, value interface{}, ttl time.Duration) error {
    data, err := json.Marshal(value)
    if err != nil {
        return fmt.Errorf("failed to marshal cache value: %w", err)
    }

    err = c.client.Set(ctx, key, data, ttl).Err()
    if err != nil {
        return fmt.Errorf("failed to set cache: %w", err)
    }

    return nil
}
```

### Fungsi Getter Cache

```go
func (c *Cache) Get(ctx context.Context, key string, dest interface{}) error {
    val, err := c.client.Get(ctx, key).Result()
    if err == redis.Nil {
        return fmt.Errorf("cache miss for key: %s", key)
    }
    if err != nil {
        return fmt.Errorf("failed to get cache: %w", err)
    }

    err = json.Unmarshal([]byte(val), dest)
    if err != nil {
        return fmt.Errorf("failed to unmarshal cache value: %w", err)
    }

    return nil
}
```

### Fungsi Invalidation Cache

```go
func (c *Cache) Delete(ctx context.Context, key string) error {
    err := c.client.Del(ctx, key).Err()
    if err != nil {
        return fmt.Errorf("failed to delete cache: %w", err)
    }
    return nil
}
```

## Integrasi dengan Modul Task

### Contoh Penggunaan di Repository

```go
func (r *taskRepository) GetTaskByID(ctx context.Context, id int) (*Task, error) {
    key := fmt.Sprintf("task:%d", id)

    var task Task
    err := r.cache.Get(ctx, key, &task)
    if err == nil {
        // Cache hit
        return &task, nil
    }

    // Cache miss - get from DB
    task, err = r.db.GetTaskByID(ctx, id)
    if err != nil {
        return nil, err
    }

    // Store to cache
    err = r.cache.Set(ctx, key, task, 10*time.Minute)
    if err != nil {
        // Log error but don't fail the operation
        log.Printf("Failed to cache task %d: %v", id, err)
    }

    return &task, nil
}
```

### Invalidation pada Update

```go
func (r *taskRepository) UpdateTask(ctx context.Context, task *Task) error {
    err := r.db.UpdateTask(ctx, task)
    if err != nil {
        return err
    }

    // Invalidate cache
    key := fmt.Sprintf("task:%d", task.ID)
    err = r.cache.Delete(ctx, key)
    if err != nil {
        log.Printf("Failed to invalidate cache for task %d: %v", task.ID, err)
    }

    return nil
}
```

## Best Practices

- **Key Naming**: Gunakan separator konsisten (misalnya ":") dan hindari karakter spesial.
- **TTL Strategy**: Sesuaikan TTL berdasarkan pola akses data; gunakan TTL lebih pendek untuk data yang sering berubah.
- **Error Handling**: Selalu log error cache tapi jangan biarkan gagal operasi utama.
- **Monitoring**: Implementasikan metrics untuk hit rate, miss rate, dan error rate cache.
- **Testing**: Tulis unit tests untuk fungsi cache dan integration tests untuk end-to-end flow.

## Troubleshooting

- **Cache Miss Tinggi**: Periksa TTL atau pola akses; mungkin perlu adjust TTL.
- **Memory Usage**: Monitor Redis memory; implementasikan eviction policy jika perlu.
- **Connection Issues**: Pastikan connection pool dikonfigurasi dengan benar.

## Kesimpulan

Dengan mengikuti alur kerja ini, implementasi Redis pada modul baru akan konsisten, performant, dan mudah di-maintain. Pastikan untuk menguji implementasi secara menyeluruh sebelum deployment.
