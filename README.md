# High-Performance Task API with Golang & Redis

[![Go Version](https://img.shields.io/badge/Go-1.21+-blue.svg)](https://golang.org/)
[![Redis](https://img.shields.io/badge/Redis-6.0+-red.svg)](https://redis.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-13+-blue.svg)](https://www.postgresql.org/)

## Project Overview

High-Performance Task API adalah proyek yang dikembangkan menggunakan bahasa pemrograman Golang dengan tujuan utama untuk mempercepat waktu respons aplikasi melalui implementasi Redis Cache. API ini dirancang untuk menangani operasi task management dengan efisiensi tinggi, memanfaatkan caching untuk mengurangi latensi akses data dari database utama.

### Tujuan Utama
- Mempercepat waktu respons aplikasi dengan mengurangi beban pada database melalui mekanisme caching.
- Menyediakan API yang handal dan scalable untuk pengelolaan task.
- Mengoptimalkan performa aplikasi dengan strategi cache yang otomatis dan cerdas.

### Fitur Utama
- **Pengambilan Data List Task**: Endpoint cepat untuk mengambil daftar task dengan prioritas cache Redis.
- **Sistem Penyimpanan Cache Otomatis**: Cache otomatis saat data tidak ditemukan di database.
- **Fitur Hapus Cache Saat Data Diperbarui**: Invalidation cache otomatis untuk konsistensi data.

## Technical Stack

- **Backend**: Golang 1.21+ - Bahasa pemrograman utama untuk API server yang performant.
- **Cache Layer**: Redis 6.0+ - In-memory data store untuk caching data task.
- **Database**: PostgreSQL 13+ - Relational Database Management System (RDBMS) utama untuk penyimpanan data persistente.
- **Framework**: Gin - Web framework ringan dan cepat untuk Golang.
- **ORM**: GORM (opsional) - Untuk interaksi database yang efisien.
- **Containerization**: Docker - Untuk environment konsisten dan deployment.

## System Design

Arsitektur sistem dirancang untuk high availability dan scalability:

```
[Client Applications]
        |
        v
[Load Balancer (e.g., Nginx/HAProxy)]
        |
        +-------------------+
        | API Servers       |
        | (Golang + Gin)    |
        +-------------------+
        |                   |
        +-------------------+
        | Redis Cache       |
        | (In-Memory)       |
        +-------------------+
        |
        v
[Database Layer]
        |
        +-------------------+
        | PostgreSQL Master |
        +-------------------+
        |                   |
        +-------------------+
        | PostgreSQL Slave(s) |
        | (Replication)     |
        +-------------------+
```

### Komponen Utama
- **Load Balancer**: Mendistribusikan traffic ke multiple API servers untuk load balancing dan failover.
- **API Servers**: Menjalankan aplikasi Golang dengan Gin, terintegrasi dengan Redis dan PostgreSQL.
- **Redis Cache**: Layer cache untuk mengurangi query database.
- **Database Replication**: Master-Slave setup untuk high availability, read scaling, dan backup.

### Pola Arsitektur
- **Cache-Aside Pattern**: API cek cache dulu, jika miss ambil dari DB dan simpan ke cache.
- **Database Replication**: Master untuk writes, slaves untuk reads.
- **Horizontal Scaling**: Multiple API instances di belakang load balancer.

## Agentic Workflow

Proyek ini dikembangkan menggunakan Agentic AI Workflow, di mana AI agent membantu dalam pengembangan kode yang konsisten dan efisien. File-file berikut digunakan untuk memandu development:

- **`agent/agent-rules.md`**: Aturan-aturan yang harus diikuti oleh developer (atau AI agent), termasuk clean code, error handling, dan Redis connection pool.
- **`workflows/implement-redis.md`**: Panduan langkah-demi-langkah untuk mengimplementasikan Redis caching pada modul baru.

### Cara Menggunakan untuk Fitur Baru
1. Baca `agent/agent-rules.md` untuk memahami aturan coding.
2. Ikuti `workflows/implement-redis.md` untuk pola implementasi cache.
3. Pastikan kode mengikuti pola arsitektur yang ada (cache-aside, error handling).
4. Gunakan file `requests.http` untuk testing endpoint baru.

## DevOps & Automation

### Strategi Deployment Otomatis
Untuk memastikan konsistensi lingkungan dan deployment yang reliable, proyek ini menggunakan:

- **Containerization**: Docker untuk packaging aplikasi dan dependencies.
- **CI/CD Pipeline**: GitHub Actions atau Jenkins untuk automated build, test, dan deploy.
- **Infrastructure as Code**: Terraform atau Ansible untuk provisioning infrastructure.
- **Monitoring**: Prometheus + Grafana untuk metrics, ELK stack untuk logging.

### Contoh Pipeline CI/CD
```yaml
# .github/workflows/deploy.yml
name: Deploy
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Build Docker Image
      run: docker build -t task-api .
    - name: Run Tests
      run: docker run task-api go test ./...
    - name: Deploy
      run: # Deployment script
```

## Getting Started

### Prasyarat
- Go 1.21+
- Redis 6.0+
- PostgreSQL 13+
- Docker (opsional, untuk containerized setup)

### Instalasi Manual

1. **Clone Repository**
   ```bash
   git clone -b redis-implementation https://github.com/furqonaugust17/matkul-topik-khusus.git
   cd matkul-topik-khusus
   ```

2. **Install Dependencies**
   ```bash
   go mod tidy
   ```

3. **Setup Database**
   - Install PostgreSQL dan buat database `task_db`.
   - Jalankan script SQL untuk membuat tabel (jika ada).

4. **Setup Redis**
   ```bash
   # Install Redis
   # Ubuntu/Debian
   sudo apt-get install redis-server
   sudo systemctl start redis-server
   ```

5. **Konfigurasi Environment**
   - Copy `.env.example` ke `.env` dan isi konfigurasi database dan Redis.

6. **Jalankan Aplikasi**
   ```bash
   go run cmd/main.go
   ```

   Server akan berjalan di `http://localhost:8080`.

### Instalasi dengan Docker (Jika Tersedia)

1. **Build dan Jalankan**
   ```bash
   docker-compose up --build
   ```

   Ini akan menjalankan aplikasi, Redis, dan PostgreSQL dalam container.

## Usage

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/users/{userID}/tasks` | Get tasks for a user |
| POST | `/api/v1/tasks` | Create a new task |
| PUT | `/api/v1/tasks/{id}` | Update a task |
| DELETE | `/api/v1/tasks/{id}` | Delete a task |

### Testing dengan REST Client

Gunakan file `requests.http` untuk testing endpoint menggunakan VS Code REST Client extension.

## Contributing

1. Fork repository.
2. Buat branch fitur baru (`git checkout -b feature/new-feature`).
3. Ikuti `agent/agent-rules.md` dan `workflows/implement-redis.md`.
4. Commit perubahan (`git commit -m 'Add new feature'`).
5. Push ke branch (`git push origin feature/new-feature`).
6. Buat Pull Request.

## Authors

Proyek ini dibuat oleh berikut sebagai bagian dari tugas kuliah Topik Khusus:

- **Nama**: Furqon August Seventeenth
- **NIM**: 2311082018
- **Kampus**: Politeknik Negeri Padang
- **Program Studi**: Teknologi Rekayasa Perangkat Lunak
- **Email**: furqonaugustseventeenth@gmail.com

## Related Documentation

Untuk melihat prompt dan panduan yang digunakan dalam pembuatan proyek ini, lihat file README.md berikut:

- [Product Documentation](docs/product.md) - Deskripsi produk dan fitur utama.
- [Architecture Documentation](docs/architecture.md) - Rancangan arsitektur sistem.
- [Agent Rules](agent/agent-rules.md) - Aturan-aturan yang diikuti dalam development.
- [Redis Implementation Workflow](workflows/implement-redis.md) - Panduan implementasi Redis caching.
- [Prompt](docs/prompt.md) - Prompt yang digunakan untuk membuat project ini.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.