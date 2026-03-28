# Testing Distributed Task Processing

## Persiapan
1. Pastikan Docker dan Docker Compose sudah terpasang.
2. Jalankan di root proyek:

```bash
docker compose up -d
```

3. Verifikasi bahwa RabbitMQ, Publisher, dan Consumer berjalan:

```bash
docker compose ps
```

4. Buka RabbitMQ Management UI jika perlu:

- `http://localhost:15672`
- Username: `guest`
- Password: `guest`

## Menguji API menggunakan VS Code REST Client
1. Buka file `requests/requests.http`.
2. Jalankan setiap request dengan tombol `Send Request` yang muncul di atas blok request.
3. Periksa respons untuk memastikan API mengembalikan `status: accepted`.

### Request yang tersedia
- `Create Email Task`
- `Create WhatsApp Task`
- `Create Report Task`

## Verifikasi di Consumer
Setelah request dikirim, buka terminal atau gunakan Docker logs:

```bash
docker compose logs --tail=50 consumer
```

Cari log seperti:
- `[Email] notification sent successfully`
- `[WhatsApp] message sent successfully`
- `[Report] report generated successfully`

## Menutup layanan
Jika selesai, hentikan semua container:

```bash
docker compose down
```

## Catatan
- Pastikan `localhost:8080` dapat diakses dari VS Code.
- Jika RabbitMQ belum siap, Publisher dan Consumer akan retry sampai koneksi berhasil.
