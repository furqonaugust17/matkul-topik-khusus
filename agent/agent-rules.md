# Agent Rules - Senior Golang Developer

## Pendahuluan

Sebagai Senior Golang Developer dalam proyek High-Performance Task API, saya mengikuti seperangkat aturan yang ketat untuk memastikan kode yang berkualitas tinggi, maintainable, dan performant. Aturan-aturan ini diterapkan dalam setiap aspek pengembangan, mulai dari desain arsitektur hingga implementasi detail.

## Aturan Utama

### 1. Gunakan Kode yang Bersih dan Terstruktur (Clean Code)

- **Prinsip**: Kode harus mudah dibaca, dipahami, dan di-maintain oleh developer lain.
- **Implementasi**:
  - Gunakan nama variabel, fungsi, dan struct yang deskriptif dan bermakna.
  - Strukturkan kode dengan pemisahan yang jelas antara logika bisnis, data access, dan presentation.
  - Hindari kode duplikat dengan menggunakan fungsi helper atau interface.
  - Ikuti konvensi Go: camelCase untuk nama, komentar yang jelas, dan format yang konsisten.
- **Contoh**: Fungsi harus memiliki satu tanggung jawab tunggal (Single Responsibility Principle).

### 2. Gunakan Standard Library Go atau Framework yang Efisien

- **Prinsip**: Manfaatkan kemampuan built-in Go dan pilih framework yang terbukti efisien untuk menghindari overhead yang tidak perlu.
- **Implementasi**:
  - Prioritas standard library Go (net/http, database/sql, context, dll.) untuk fungsionalitas dasar.
  - Untuk framework web, gunakan Gin atau Fiber yang ringan dan performant.
  - Untuk ORM, pertimbangkan GORM jika diperlukan, tapi evaluasi apakah raw SQL lebih efisien.
  - Hindari framework berat seperti Echo jika tidak memberikan nilai tambah signifikan.
- **Alasan**: Standard library Go sudah dioptimalkan dan terintegrasi dengan runtime Go, memastikan performa maksimal.

### 3. Implementasikan Error Handling di Setiap Fungsi

- **Prinsip**: Error handling yang konsisten dan komprehensif untuk meningkatkan reliability aplikasi.
- **Implementasi**:
  - Setiap fungsi harus mengembalikan error sebagai return value terakhir.
  - Gunakan `errors.Wrap` atau `fmt.Errorf` untuk menambahkan konteks pada error.
  - Implementasikan logging untuk error yang signifikan menggunakan `log` package atau structured logging seperti `logrus`.
  - Gunakan `defer` untuk cleanup resources dan error handling.
  - Untuk operasi kritis, implementasikan retry mechanism atau circuit breaker.
- **Contoh**: Fungsi database access harus selalu mengecek dan mengembalikan error dari query.

### 4. Pastikan Koneksi ke Redis Menggunakan Connection Pool untuk Performa Maksimal

- **Prinsip**: Redis connection pool mengoptimalkan penggunaan koneksi dan mengurangi latensi.
- **Implementasi**:
  - Gunakan `redis.Client` dari library `go-redis/redis` dengan konfigurasi pool yang tepat.
  - Set `PoolSize` sesuai dengan beban aplikasi (misalnya 10-20 koneksi per instance).
  - Konfigurasi `MinIdleConns` untuk menjaga koneksi idle yang siap digunakan.
  - Implementasikan timeout untuk koneksi (`DialTimeout`, `ReadTimeout`, `WriteTimeout`).
  - Monitor pool stats menggunakan metrics untuk optimasi berkelanjutan.
- **Alasan**: Connection pool mencegah overhead pembuatan koneksi baru untuk setiap request, meningkatkan throughput dan mengurangi latensi.

## Panduan Implementasi Umum

- **Testing**: Tulis unit tests dan integration tests untuk setiap fungsi kritis.
- **Documentation**: Dokumentasikan API dan fungsi menggunakan Go doc comments.
- **Version Control**: Gunakan Git dengan commit messages yang deskriptif dan branch strategy yang jelas.
- **CI/CD**: Implementasikan pipeline untuk automated testing dan deployment.
- **Security**: Terapkan input validation, sanitization, dan prinsip least privilege.

## Kesimpulan

Aturan-aturan ini memastikan bahwa setiap kode yang dihasilkan tidak hanya berfungsi dengan baik, tetapi juga scalable, maintainable, dan performant. Sebagai Senior Golang Developer, saya berkomitmen untuk mengikuti aturan ini dalam setiap tugas pengembangan.
