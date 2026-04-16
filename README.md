# Dual-Write Task API (Golang)

Proyek ini adalah implementasi REST API berskala produksi untuk manajemen tugas (*Task Management*) yang disusun menggunakan Arsitektur Berlapis (*Layered Architecture*), serta memanfaatkan daya tahan mekanisme sinkronisasi penyimpanan ganda (**Dual-Write Pattern**).

Pendekatan ini mendayagunakan **MySQL** sebagai penjaga integritas relasional data (*System of Record/Transactional Backup*), sembari mengandalkan **MongoDB** sebagai antarmuka pasokan operasional bacaan kilat (*Primary Read Source*).

---

## 1. Analisa Kode & Pola Dual-Write

Pola Dual-Write diorkestrasikan oleh *Service Layer* aplikasi untuk menjamin mutasi ditulis kepada dua basis data secara sekuensial. Berikut adalah peta pemrosesan operasi data:

| Operasi (CRUD) | Eksekusi MySQL (`db_store`) | Eksekusi MongoDB (`store`) | Alur Dual-Write & Analisa |
| :--- | :--- | :--- | :--- |
| **Create** | ✅ Terkoneksi (Utama) | ✅ Terkoneksi (Replikasi) | *Service* secara transaksional melempar tugas penciptaan data berwujud `INSERT` ke tabel SQL lebih dulu. Suksesnya tahap ini, dilanjutkan pembuatan dokumen `InsertOne` BSON ke Mongo. |
| **Update** | ✅ Terkoneksi | ✅ Terkoneksi | Sinkronisasi perampingan pembaruan `UPDATE` terdistribusi. |
| **Delete** | ✅ Terkoneksi | ✅ Terkoneksi | Peniadaan entitas permanen dikerjakan seketika pada kedua baris koleksi. |
| **Get All** | ❌ (Bypassed) | ✅ Terkoneksi (Eksklusif) | Beban pembacaan basis data seratus persen diatur menuju utilitas `Find` dokumen MongoDB guna meraup waktu respons tersingkat. |
| **Get By ID**| ❌ (Bypassed) | ✅ Terkoneksi (Eksklusif) | Pembacaan baris *single query* dieksekusi menengok koleksi indeks mongo. |
| **Search** | ❌ (Bypassed) | ✅ Terkoneksi (Eksklusif) | Permintaan saring data (*filtering*) via Aggregate Mongo. |

*(Analisa error handling: Jika penulisan pertama ke MySQL sukses, namun replikasi transisi MongoDB menolak (*timeout/disconnect*), kegagalan parsial akan dicatat log dan harus masuk ke skenario *retry message queue* skala industri).*

---

## 2. Struktur Package & Daftar API Endpoints

Aplikasi mengadopsi partisi fungsional berlapis per *folder directory* layaknya *Clean Code Architecture*.

| Nama Package / Layer | Tanggung Jawab Operasional |
| :--- | :--- |
| **`main.go`** (Layer Terluar)| Deklarasi konfigurasi Env lokal, menjadwalkan *Dependency Injection*, serta meregistrasikan rute antarmuka *framework* web (Gin Router). |
| **`config`** | Inisialisasi percontohan konektivitas kolam relasional MySQL (*Connection Pooling*) serta *Client session* MongoDB. |
| **`models`** | Lapisan pendalaman mendefinisikan *schema entities struct* (`Task`) dilengkapi konversi parameter tag (BSON, DB SQL, JSON Web). |
| **`repositories`**| Jembatan *Data Access Layer* menuju memori. Terbagi pada Adapter pengolah SQL secara *Raw Queries*, disandingkan Adapter Mongo. |
| **`services`** | Ruang pusat kendali transaksional. Logika asimilitasi sinkron *Dual-Write* (SQL -> Sukses -> Mongo) dikerjakan di sini. |
| **`handlers`** | Komponen terluar pembungkus permintaan mentah HTTP. Menjalankan *parsing* Validasi Request *Payload* ke ranah Go, dan membalas dengan HTTP Response status (*Controller*). |

### Daftar API Endpoints

| Endpoint Route | HTTP Method | Deskripsi Pekerjaan API |
| :--- | :---: | :--- |
| `/task` | `POST` | Mendeklarasikan tugas baru disalin pada dua simpanan (*Dual-Write*). |
| `/tasks` | `GET` | Memanggil seluruh koleksi rincian tugas secara independen dari MongoDB. |
| `/task/:id` | `GET` | Mencermati satu tugas merujuk kepada ID (*Unique Identifier string*) tugas. |
| `/task/:id` | `PUT` | Melayangkan substitusi atribut pembaharuan entitas *Task* komplit. |
| `/task/:id` | `DELETE` | Mengeksekusi peniadaan objek pada riwayat pangkalan dan dokumen mongo. |

---

## 3. Diagram Sequence & Skema Database

### A. Diagram Model Sequence Alur 'Create Task'
```mermaid
sequenceDiagram
    participant Client as HTTP Client
    participant Handler as Gin Handler
    participant Service as TaskService
    participant MySQLRepo as MySQLRepository
    participant MySQLDB as MySQL DB
    participant MongoRepo as MongoRepository
    participant MongoDB as MongoDB

    Client->>Handler: HTTP POST /task (Payload JSON)
    Handler->>Handler: validasi muatan format
    Handler->>Service: mengoordinasikan "Dual-Write Transaction"
    
    Note right of Service: Langkah 1
    Service->>MySQLRepo: Mengeksekusi raw: "INSERT INTO tasks..."
    MySQLRepo->>MySQLDB: Exec MySQL
    MySQLDB-->>MySQLRepo: Returns (Success / Error DB)
    MySQLRepo-->>Service: return result
    
    alt Jika MySQL Error
        Service-->>Handler: (Jika MySQL Error, membatalkan operasi)
    else Jika MySQL Sukses
        Note right of Service: Langkah 2
        Service->>MongoRepo: Mengeksekusi: "collection.InsertOne(...)"
        MongoRepo->>MongoDB: Insert Document
        MongoDB-->>MongoRepo: Returns (Success / Replication Timeout)
        MongoRepo-->>Service: return result
        
        Service-->>Handler: Merangkum Logika Error ke Handler
    end

    Handler-->>Client: JSON Dibalas sebagai HTTP 201 Created
```

### B. Relational Architecture Schema (MySQL DDL)
Digunakan sebagai acuan relasional `db_store`.
```sql
CREATE TABLE tasks (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### C. Dokumen Ekstrapolasi Representasi BSON (MongoDB)
Menggambarkan kerangka tipe penyusunan di koleksi komputasi non-terstruktur.
```json
{
  "_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "title": "Migrasi Database",
  "description": "Buka koneksi pool max 25",
  "status": "pending",
  "created_at": { "$date": "2026-04-16T15:00:00Z" },
  "updated_at": { "$date": "2026-04-16T15:00:00Z" }
}
```

---

## 4. Testing Praktis melalui cURL CLI

Untuk menavigasikan pemastian bahwa sistem melayani interaksi sesuai standar, susunan terminal skrip berikut bisa Anda copy:

*   **Create (Menyisipkan Data):**
    ```bash
    curl -X POST http://localhost:8080/task \
      -H "Content-Type: application/json" \
      -d '{"title": "Mempelajari Arsitektur", "description": "Implementasi Dual Writing MySQL & Mongo", "status": "in_progress"}'
    ```

*   **Get All (Rekapitulasi Mongo):**
    ```bash
    curl -X GET http://localhost:8080/tasks
    ```

*   **Get By ID (Membaca Identitas Individual)**
    *(Bila id sistem adalah c9d22-19bc32):*
    ```bash
    curl -X GET http://localhost:8080/task/c9d22-19bc32
    ```

*   **Update (Revisi Sistematic):**
    ```bash
    curl -X PUT http://localhost:8080/task/c9d22-19bc32 \
      -H "Content-Type: application/json" \
      -d '{"title": "Mempelajari Arsitektur (Final)", "description": "Penyelesaian kode via Clean Architecture", "status": "completed"}'
    ```

*   **Delete (Penghapusan Kolektif Relasional):**
    ```bash
    curl -X DELETE http://localhost:8080/task/c9d22-19bc32
    ```

---

## 5. Panduan Konfigurasi MCP Server (Integrasi Copilot untuk Editor)

Sebagai alat efisiensi produktivitas, Anda dapat memanggil keajaiban Model Context Protocol (MCP) untuk membiarkan AI Asisten Virtual, contoh halnya GitHub Copilot pada visual studio code Anda membaca interaksi tabel transaksional serta memformulasikan *query* langsung merujuk pemetaan databasenya.

### Prasyarat Inti
1. Lingkungan IDE Visual Studio Code disertai modul "GitHub Copilot Extension".
2. Peralatan utilitas Node.js terpasang pada terminal CLI OS (`npm` dan `npx` berjalan lancar).
3. Server Mongo dan Server MySQL aktif dan hidup secara lokal.

### Langkah-Langkah Sambung Jaringan Lokal
Tidak perlu *hard script build*, cukup operasikan dengan adapter eksekusi `npx` dan persuratan mcp *on-the-fly*.

1. Bukalah ruang lingkup *Workspace Folder* repositori proyek Anda di ekstensi VS Code.
2. Buat folder bersembunyi untuk penampung modifikasi (dengan _command_ `mkdir .vscode`).
3. Sentuh dan reka sebuah file *konfigurasi pemanggilan* yaitu `.vscode/mcp.json`.
4. Rangkai kode sintaks deklarasi server *bridge* pada `mcp.json` seperti formulasi di bawah ini:
```json
{
  "mcpServers": {
    "mongodb-assistant": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-mongodb", "mongodb://localhost:27017"]
    },
    "mysql-assistant": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-mysql", "mysql://root:password@localhost:3306/taskdb"]
    }
  }
}
```

### Cara Eksekusi Pemantapan Interaktif (`stdio` Link)
1. Setelah menyimpan fail tersebut tutup IDE Anda atau kerjakan perintah muat ulang melalui *Command Palette* (Cari instruksi **Developer: Reload Window**).
2. Panggil asisten di jendela ruang chat Copilot (biasanya melalui CMD+i / CTRL+i atau belahan panel utama).
3. Uji *Prompt* kecerdasan MCP dengan kalimat: 
   > *"Gunakan tools mongodb-assistant mcp. Cari struktur indeks yang saya miliki di database saya `taskdb`."*
   > Atau layangkan kalimat manipulatif: *"Cobalah tools find dari koleksi database mysql-assistant untuk menengok struktur DDL dari DB."*
4. Kini model Copilot via MCP beraksi bagaikan admin mengarungi lalu lintas STDIO sistem operasional mengintersep respons alat pemanggil secara magis.

---

## 6. Kumpulan Query MongoDB Compass Lanjutan (E-Commerce Level)

Pangkalan Data MongoDB dapat beradaptasi sangat kencang merespons arsitektur kompleks ala operasional E-Commerce, dimana rentetan `filtering` sangat fleksibel dan masiv. Berikut rujukan tata cara menabur *query* andaikata proyek diletakkan pada mode UI **MongoDB Compass**.

**(Asumsi entitas bertransformasi sebagai `"Produk"` komersial):**

**A. Input Data Skalar Dasar**
*   *Modus Eksekusi*: Tekan tombol `"Insert Document"`.
    ```json
    { "title": "Buku Algoritma", "status": "active", "price": 450, "tags": ["book", "it", "backend"], "specs": { "pages": 500, "cover": "hard" } }
    ```
*   **Pencarian Trivial (Find All):** Biarkan panel filter string paling atas bernada `{}` atau kekosongan total.

**B. Penguraian Kombinasi (Kategori & Multi-Tingkat Rentang Komposisi)**
*   *Modus Eksekusi*: Isi porsi kolom indikatif **FILTER**:
    ```json
    {
      "status": "active",
      "price": { "$gte": 200, "$lte": 1000 },
      "specs.pages": { "$exists": true, "$gte": 300 }
    }
    ```
    *(Mencari benda seharga 200 s/d 1000 dan haruslah memiliki laman di atas 300 lembaran, dengan properti specs yang diwajibkan exist/hadir).*

**C. Saringan Menggunakan Relasi Indeks Pencarian Mutlak Array (`$all`)**
*   *Modus Eksekusi*: Di kolom **FILTER**:
    ```json
    {
      "tags": { "$all": ["book", "backend"] }
    }
    ```
    *(Mewajibkan bahwa dua tipe label tag ini berstatus hadir sekaligus tanpa terkecuali mengabaikan urutan peletakannya).*

**D. Full-Text Search Abstraktif**
*   *Prasyarat*: Kolom `title` telah memiliki indeksisasi `Text` dari setting kompensasi Indexs UI Compass.
*   *Modus Eksekusi*: Porsi Kolom **FILTER**:
    ```json
    {
      "$text": { "$search": "\"Algoritma\" Golang -php" }
    }
    ```
    *(Daya tembak memicu kata exact dengan Algoritma, kata acak Golang, dan MENOLAK keras eksistensi referensi php dengan tanda penolakan minus dalam *query*).*

**E. Penataan Estetika Lanjut (Sorting & Pagination Limit)**
Gunakan kolom pendukung lanjutan MongoDB compass di sebelah kanan:
- **Batasan Kolom `SORT`**: Gunakan representasi logis numerik ` { "price": 1 } ` guna mengekang urutan mulai harga recehan / termurah, hingga mahal `(-1)`.
- **Implementasi Kotak `SKIP`**: Ketik `20` yang menafsirkan lonjakan perpindahan batas perayapan (merujuk menuju Halaman berurutan selanjutnya alias halaman 3 bila per-halaman isinya 10 iterasi).
- **Implementasi Kotak `LIMIT`**: Ketik `10` untuk mendoktrin batasan maksimum yang dikirim memori MongoDB demi kehematan kuota HTTP dan komputasi per-tarikan pemunculan *request*.
