# Workflow Standar: Pembuatan CRUD dengan Dual-Write

Pekerjaan implementasi fungsionalitas CRUD pada *"Dual-Write Task API"* ini memiliki urutan dan alur penyusunan yang kaku (*strict*) demi menjaga konsistensi arsitektur *Clean Code*. Ikuti tahapan alur (Workflow) di bawah ini dalam mengeksekusi penambahan fitur:

## 1. Definisi Model Data
**Target File**: `models/task.go`
Pada langkah ini, Anda harus mendefinisikan representasi entitas data:
*   Buat `struct` Golang untuk `Task` yang berisi atribut dasar (misalnya: ID, Title, Description, Status, CreatedAt, UpdatedAt).
*   Lengkapi *struct* tersebut dengan tag komprehensif: JSON tag (`json:"id"`) untuk *response* API, BSON tag (`bson:"_id"`) untuk pemetaan spesifik dokumen MongoDB, serta relasi *mapping* kolom jika diperlukan pada konversi pembacaan baris MySQL.

## 2. Pembangunan Inisialisasi Koneksi
**Target File**: `config/config.go`
Pada langkah ini, Anda bertugas membuka gerbang koneksi:
*   Instansiasi koneksi ke server relasional **MySQL** (biasanya melalui pustaka standar `database/sql`). Pastikan alokasi *connection pool* yang optimal diterapkan.
*   Instansiasi sekaligus koneksi ke *cluster* basis data utama yaitu **MongoDB** (melalui `go.mongodb.org/mongo-driver`).
*   Variabel objek hasil inisiasi koneksi ini diekspos (menjadi huruf kapital/public) agar bisa di injeksi (*dependency injection*) ke dalam implementasi layer repositori.

## 3. Penyusunan Logika Akses Data (Repository)
**Target File**: `repositories/task_repository.go`
Implementasi *Dual-Write pattern* secara teknis dikonkritkan pada layer ini:
*   **Operasi Mutasi (Create/Update/Delete):** 
    1.  Terapkan eksekusi modifikasi pertama (sekuen awal) pada **MySQL** (menggunakan *Raw-SQL query query* standar seperti `INSERT INTO ...`, `UPDATE ...`, `DELETE FROM ...`).
    2.  Validasikan *output/error* MySQL. Jika gagal, kembalikan format *error* tanpa melanjutkan (*return err*).
    3.  Ketika eksekusi lapis MySQL dipastikan berhasil, lanjutkan operasi dengan memutasi dokumen (sekuen lanjut) di **MongoDB** (dengan instruksi perintah `InsertOne`, `UpdateOne/ReplaceOne`, dan `DeleteOne`).
*   **Operasi Informasi (GetAll/GetByID/Search):**
    Secara khusus lewatkan MySQL dengan eksklusif hanya menjalankan fungsi kueri baca dari koneksi mongoDB (`Find`, `FindOne`, atau *Aggregate*), untuk meraih keunggulan waktu proses yang cepat fleksibel berorientasi dokumen.

## 4. Eksposisi Jalur Komunikasi HTTP API (Endpoint)
**Target File**: `handlers/task_handler.go`
Tahap terakhir berupa melayani panggilan klien eksternal pada spesifik rute dari `main.go`.
*   Terima masuknya tangkapan muatan jaringan URL dan *JSON request body*. Ubah muatan tersebut *(unmarshal)* ke dalam bentuk `struct` dan pastikan tervalidasi sederhana.
*   Panggil metode (*interface*) logika bisnis *Dual-Write* menggunakan layer persisten repositori yang sudah ditanamkan.
*   Tentukan kodifikasi konvensi standar REST API untuk tanggapan balasan (seperti HTTP `200/201 Success` dibalut JSON obyek tunggal maupun *array*) atau HTTP *Error codes* jika eksekusi ditolak (misalnya dari MySQL atau Validasi internal).
