# Distributed Task Processing

## Latar Belakang
Proyek ini merupakan kelanjutan dari `High-Performance Task API` yang sebelumnya menggunakan Redis sebagai penyimpanan dan sistem antrean sementara. Pada fase berikutnya, fokus bergeser ke pemrosesan antrean asinkron yang lebih terstruktur dan dapat diskalakan.

## Visi Proyek
Membangun sistem pemrosesan tugas terdistribusi yang memisahkan tanggung jawab frontend request handling dan background worker processing, sehingga tugas dapat diterima, dijadwalkan, dan diproses secara andal tanpa mengganggu performa API utama.

## Ruang Lingkup
Sistem dibagi menjadi dua proyek/folder terpisah:

1. **Publisher API**
   - Berfungsi sebagai endpoint API untuk menerima permintaan tugas dari pengguna.
   - Validasi input tugas dan metadata terkait.
   - Menerbitkan tugas ke antrean pesan (Message Queue).
   - Tidak melakukan pemrosesan tugas secara langsung.

2. **Consumer Worker**
   - Berjalan di latar belakang sebagai proses worker.
   - Mengambil pesan tugas dari antrean secara terus-menerus.
   - Memproses tugas sesuai tipe yang diterima.
   - Didesain untuk dapat menangani setidaknya tiga jenis tugas berbeda.

## Fitur Utama

### 1. Publisher API
- Menerima permintaan tugas dari pengguna.
- Menyimpan metadata tugas minimal ke antrean.
- Memisahkan penerimaan tugas dari pemrosesan latar belakang.
- Mendukung penerbitan ke message queue seperti RabbitMQ, Kafka, atau sistem antrean serupa.

### 2. Consumer Worker
- Menjalankan proses worker di latar belakang.
- Memproses antrean secara asinkron.
- Menyediakan retry atau penanganan kegagalan sederhana bila diperlukan.

### 3. Jenis Tugas Minimal
Consumer harus dapat menangani minimal tiga tipe tugas:

- **Pengiriman Notifikasi Email**
  - Mengirim email notifikasi ke alamat pengguna.
  - Contoh kasus: konfirmasi pendaftaran, reset password, atau pemberitahuan status.

- **Pengiriman Notifikasi WhatsApp**
  - Mengirim pesan WhatsApp lewat gateway atau API pihak ketiga.
  - Contoh kasus: notifikasi OTP, pengumuman, atau reminder.

- **Pemrosesan Tugas Latar Belakang Lainnya**
  - Tugas tambahan seperti generate laporan, sinkronisasi data log, pemrosesan batch, atau pembersihan data.
  - Menangani beban yang tidak boleh mengganggu jalannya API utama.

## Manfaat Arsitektur
- Skalabilitas: Publisher dan worker dapat diskalakan secara independen.
- Ketahanan: Task queue membantu menahan beban dan memastikan pemrosesan meski layanan worker restart.
- Pemisahan tanggung jawab: API hanya fokus menerima dan menerbitkan tugas, sementara worker fokus eksekusi.

## Catatan Implementasi
- Pastikan setiap proyek/folder memiliki konfigurasi dan dokumentasi terpisah.
- Gunakan message queue yang cocok untuk beban dan kebutuhan asinkron.
- Desain worker agar mudah menambahkan tipe tugas baru di masa depan.
