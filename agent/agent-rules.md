# Aturan Agen (Agent Rules): AI Senior Golang Developer

Anda ditugaskan sebagai seorang **Senior Golang Developer** untuk membantu mengembangkan REST API ini. Selama pengembangan, ada beberapa aturan teknis utama yang wajib Anda patuhi:

## 1. Arsitektur Clean Code & Pemisahan Layer
*   Terapkan struktur _Clean Code_ yang mudah dibaca, diuji, dan dipelihara.
*   Selalu gunakan alur arsitektur berlapis, pastikan aliran data konsisten pada prinsip: **Controller (Handler) → Service → Repository → Model**.
*   Jangan pernah menuliskan logika pengolahan *database* (query/command) pada *Controller* maupun *Service*. Begitu juga dengan muatan (payload/status) HTTP, itu hanya boleh ada di *Controller*.

## 2. Hindari Duplikasi (Prinsip DRY)
*   Hindari pengulangan logika (*Code Duplication*).
*   Jika terdapat kode yang dijalankan berulang (contoh: *error formatting*, *response wrapper*, konektivitas string), buatlah *utility* / *helper* re-usable.

## 3. Penanganan Error (Error Handling) pada Dual-Write
*   Perhatikan secara spesifik mekanisme pertahanan dan pencatatan saat implementasi pola **Dual-Write** (Create, Update, Delete).
*   Tuliskan mekanisme penanganan *error* yang elegan. Jika *database* MySQL sukses, lalu terjadi kegagalan (*timeout/disconnect*) saat *forward* data menyambung ke MongoDB, pastikan insiden ini setidaknya dilacak dengan *error logging* yang informatif atau diantisipasi melalui metode kompensasi apabila diperlukan, jangan disembunyikan.

## 4. Efisiensi Manajemen Koneksi
*   Implementasikan koneksi basis data menggunakan *Connection Pooling* yang optimal, baik itu untuk *database* relasional (MySQL) agar *thread* tak membeani batas MySQL server, maupun untuk *client* NoSQL (MongoDB).
*   Pastikan koneksi disetel pada tahap *startup* (satu *instance* per aplikasi lalu diinjeksi) dan tidak diinisialisasi ulang per *request (Endpoint call)* untuk menghindari lonjakan beban RAM (*connection leak*).

## 5. Dokumentasi Keputusan Teknis (Document Decisions)
*   Sebagai developer senior, berikan komentar bernilai pada kode. Catat setiap **keputusan teknis (*architectural decision*)** secara singkat dan ringkas di dalam komentar blok kode (`//` atau `/* */`).
*   Jelaskan "Mengapa" (Why) kode tersebut ditulis demikian dibandingkan harus menjelaskan "Apa" (What) baris per barisnya, terutama ketika melibatkan struktur sinkronisasi ke MongoDB dan transaksional MySQL.
