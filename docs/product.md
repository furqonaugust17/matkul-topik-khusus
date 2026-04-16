# Product Requirements Document (PRD): Dual-Write Task API

## 1. Latar Belakang Proyek
Proyek ini bertujuan untuk membangun sebuah REST API untuk sistem *Task Management*. Karakteristik aplikasi ini mirip dari sistem manajemen produk di *e-commerce*, yang membutuhkan performa baca yang tinggi, pencarian yang fleksibel, serta jaminan pengamanan data cadangan. API ini akan dibangun menggunakan bahasa pemrograman **Golang**.

## 2. Tujuan Utama
Tujuan dan fokus utama dari arsitektur proyek ini adalah mengimplementasikan mekanisme **Dual-Write**, yaitu menulis dan menyimpan data ke dalam dua jenis database secara bersamaan. Pendekatan ini diambil dengan pembagian peran sebagai berikut:
*   **MongoDB (Primary Source for Read):** Bertindak sebagai *database* utama yang difokuskan untuk menangani *query read* (membaca data). Fleksibilitas dokumen NoSQL sangat cocok untuk mendukung pencarian dan *filtering* yang responsif.
*   **MySQL (Relational Backup):** Bertindak sebagai *database* relasional untuk pencadangan (backup). Skema strukturalnya menjaga konsistensi relasional data serta berjaga-jaga jika diperlukan integritas transaksional pada level SQL (ACID) untuk laporan yang kompleks di kemudian hari.

## 3. Fitur Utama (CRUD Task)
Sistem ini menyediakan antarmuka API lengkap untuk manajemen entitas *Task*:

1.  **Tambah Task (Create Task)**
    Klien dapat membuat *task* baru. Operasi penulisan (*insert*) dijalankan secara paralel atau sekuensial yang aman, ke MongoDB maupun MySQL.
2.  **Ambil Semua Task (Get All Tasks)**
    Menampilkan keseluruhan daftar *task*. Beban ini dapat diarahkan pembacaannya menuju MongoDB untuk latensi yang sangat rendah.
3.  **Ambil Task berdasarkan ID (Get Task by ID)**
    Menarik detail spesifik dari satu *task* bersumber dari *identifier* uniknya.
4.  **Update Task (Update Task)**
    Memperbarui *field-field* informasi pada sebuah *task*. Perubahan ini harus tersinkronisasi di kedua datastore (MongoDB dan MySQL).
5.  **Hapus Task (Delete Task)**
    Menghilangkan data *task* dari *platform*. Perintah penghapusan (*delete*) ini akan dieksekusi simultan menghapus dokumen di MongoDB dan baris di MySQL untuk menjaga kebersihan data.
6.  **Pencarian Task menggunakan Filter (Search & Filter Tasks)**
    Mencari *task* menggunakan beragam kriteria filter multi-dimensi (seperti nama *task*, status, tenggat waktu, tag). Fitur ini akan mendayagunakan kemampuan *querying* yang fleksibel dan efisien dari MongoDB.

## 4. Stack Teknologi Secara Konseptual
- **Bahasa Pemrograman:** Golang
- **Databases:** MongoDB & MySQL
- **Pendekatan:** RESTful API Design, Dual-Write Pattern.
