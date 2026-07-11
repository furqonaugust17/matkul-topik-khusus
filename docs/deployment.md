# Panduan Deployment EventHub

Panduan ini ditujukan untuk memandu administrator dalam men-deploy sistem EventHub ke lingkungan *Production*.

## Persyaratan Infrastruktur (Production)

- VPS (Virtual Private Server) berbasis Linux (Ubuntu 22.04 LTS direkomendasikan).
- Minimum RAM 4GB, CPU 2 Cores.
- Docker dan Docker Compose V2 terpasang.
- Domain aktif (misal `api.eventhub.com` dan `www.eventhub.com`).
- Layanan SMTP untuk pengiriman email transaksi (SendGrid / AWS SES / Mailgun).

## Langkah-langkah Deployment dengan Docker Compose

### 1. Kloning Repositori & Persiapan File Environment
Kloning repositori pada server tujuan dan salin file contoh environment.

```bash
git clone <repo_url> /opt/eventhub
cd /opt/eventhub
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Modifikasi Environment Variables
Ubah beberapa environment variable krusial di produksi:

**`backend/.env`**:
- `DATABASE_URL`: Pastikan password kompleks (hindari `eventhub_password` default).
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`: Harus *cryptographically secure* (Gunakan `openssl rand -base64 32`).
- `QR_SECRET`: Sama, buat secara acak untuk keamanan check-in gate.
- `FRONTEND_URL`: Arahkan ke domain publik (contoh: `https://www.eventhub.com`).

**`frontend/.env`**:
- `NEXT_PUBLIC_API_URL`: Arahkan ke endpoint publik backend (contoh: `https://api.eventhub.com/api/v1`).

### 3. Build & Up Container (Production Mode)

Pada produksi, hindari menggunakan image `-dev` atau melampirkan direktori secara langsung (*bind mounts*). Gunakan *Docker Compose* untuk melakukan *build* image produksi.

```bash
docker-compose -f docker-compose.prod.yml up -d --build
```
*(Catatan: pastikan file `docker-compose.prod.yml` mendefinisikan network dan volume yang benar, tanpa mode *watch/sync* file host).*

### 4. Menjalankan Database Migrations & Seeding

Setelah database Postgres berjalan, jalankan perintah prisma di dalam kontainer backend:

```bash
# Menjalankan migrasi database
docker compose exec backend npx prisma migrate deploy

# Menjalankan seeder (jika diperlukan untuk akun super admin awal)
docker compose exec backend npm run seed
```

## Setup HTTPS (Rekomendasi Nginx & Certbot)

Sangat disarankan untuk tidak mengekspos port Node.js secara langsung ke publik. Gunakan *Nginx* sebagai *Reverse Proxy*.

1. Instal Nginx dan Certbot:
   ```bash
   sudo apt install nginx python3-certbot-nginx
   ```
2. Konfigurasi Nginx (`/etc/nginx/sites-available/eventhub-api`):
   ```nginx
   server {
       server_name api.eventhub.com;
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
3. Aktifkan HTTPS:
   ```bash
   sudo certbot --nginx -d api.eventhub.com
   ```

## Backup & Pemeliharaan

### Backup Database (PostgreSQL)
Disarankan menjalankan *Cron Job* harian untuk mencadangkan database PostgreSQL dari dalam kontainer:

```bash
0 2 * * * docker exec -t eventhub_postgres pg_dumpall -c -U eventhub_user > /backup/dump_`date +\%d-\%m-\%Y`.sql
```

### Monitoring (RabbitMQ dan Redis)
- **RabbitMQ**: Panel manajemen bisa diakses via `http://<server-ip>:15672`. Di produksi, pastikan password *guest* default diubah atau manajemen RabbitMQ tidak diekspos ke publik tanpa proxy otentikasi.
- **Redis**: Sebaiknya hanya menerima koneksi dari dalam *Docker network* internal dan dilindungi dengan *password* (`requirepass` pada konfigurasi redis) jika diakses antar *node* berbeda.
