# Architecture Document: Dual-Write Task API

## 1. Ikhtisar Arsitektur
Dokumen ini mendeskripsikan secara rinci arsitektur teknis dari proyek "Dual-Write Task API". Proyek ini dibangun menggunakan **Golang** dengan memadukan basis data relasional (**MySQL**) sebagai cadangan dan basis data NoSQL (**MongoDB**) sebagai sumber baca utama. 

## 2. Pola Arsitektur (Layered Architecture)
Sistem ini mengadopsi pola penyusunan kode berlapis (*Layered Architecture*). Pemisahan berlapis ini bertujuan untuk memudahkan pemeliharaan kode (maintainable), modularitas, serta kemudahan dalam penulisan tes (*testing*). Alur interaksi dari masuknya *request* klien adalah sebagai berikut:

**`Router (main.go) -> Handler -> Service -> Repository -> Model`**

*   **Router (`main.go`)**: Bertindak sebagai titik masuk aplikasi (*entry-point*). Menangani rute *endpoint* REST API, mengatur *middleware*, menginisialisasi konfigurasi sistem, mengatur koneksi ke *database*, serta melakukan *dependency injection* yang merekatkan antar *layer*.
*   **Handler**: Lapisan pengatur aliran web/HTTP (*Controllers*). Bertugas merespons panggilan (HTTP *Request*), memastikan muatan *request* divalidasi, menyalurkannya kepada *service layer* yang tepat, lalu merangkai kembalian status dan memproses *(marshaling)* format HTTP *Response* (biasanya ke format JSON). 
*   **Service**: Lapisan logika bisnis (*Business Logic*). Tempat di mana proses bisnis dikerjakan (contohnya perulangan sistem *dual-write* diatur dalam layer ini). *Service layer* tidak memiliki koneksi dengan muatan HTTP maupun bentuk struktur *database*; ia hanya fokus berinteraksi memanggil lapisan di bawahnya.
*   **Repository**: Lapisan pengelolaan interaksi langsung dengan basis data (*Data Access*). Repository menjembatani kode aplikasi ke komponen memori (MySQL dan MongoDB). *Query Builder* dan deklarasi skrip pencarian spesifik berada di lapisan ini. 
*   **Model**: Definisi struktur (*structs*) tipe data tunggal entitas domain seperti `Task`. Model ini akan dikenali di setiap lapisan, dipakai sebagai perantara format untuk mewakili tabel MySQL maupun dokumen JSON/BSON pada MongoDB.

## 3. Struktur Direktori dan Paket
Berdasarkan pendekatan arsitektur berlapis, maka berikut panduan standar direktori *(package)* pada folder proyek:

```text
/
├── config/        # Setup dan inisialisasi koneksi basis data (MySQL DB & MongoDB Connection), load environment.
├── models/        # Penjabaran struct schema / model struktural data aplikasi (seperti Task struct, Request & Response struct).
├── repositories/  # Konkretisasi abstraksi logic akses ke dua penyimpanan database.
├── services/      # Konkretisasi core penerapan Dual-Write logic & validasinya.
├── handlers/      # API controller, menerima URL paramer, query param, serta payload JSON request.
└── main.go        # Komposisi utama aplikasi, inisialisasi framework gin/fiber/dll, serta mendaftarkan route endpoint.
```

## 4. Konsep dan Pola Penulisan / Pembacaan

Tujuan dari proyek ini terletak pada perlakuan dan rute penyimpanan ganda.

### Mutasi (Write): Create, Update, Delete
Setiap penulisan/mutasi pada entitas *Task* harus menggunakan skema operasional paralel-sekuensial. Layanan (*Service*) bertanggung jawab atas:
1. Menjalankan fungsi di *repository* untuk mengeksekusi operasi pada **MySQL** (biasa dirujuk *domain* / *db_store*), guna menjaga keamanan data (*failover safety*) serta *system-of-record*.
2. Setelah tersimpan dengan status *Success* pada basis data SQL, operasi kemudian disambung meneruskan tulis yang sama terhadap **MongoDB** (dinamakan *store*).
Jika gagal dari sisi manapun, arsitektur dapat merespons pembekuan atau log pada sistem kompensasi *(meskipun implementasi saga pattern dapat melebihi scope saat ini, maka prioritas utamanya tetap memastikan penulisan harus pada dua DB tersebut per-request)*.

### Menarik Data (Read): GetAll, GetByID, Search
Semua operasional yang mengeklaim data atau membaca data **Hanya Difokuskan Pada MongoDB**.
Operasi baca (R pada CRUD), beserta fungsi pelengkapnya (*Search menggunakan Filter*) semata bertumpu dan mengambil koleksi pada **MongoDB**. Konsep desain ini membuat kinerja operasional pencarian cepat layaknya sebuah sistem pengindeksan, memanfaatkan fleksibilitas pencarian berbasis dokumen NoSQL di luar dari keterbatasan model *join* basis data relasional.
