# Prompt 1
Buatlah dokumen docs/product.md untuk proyek 'High-Performance Task API' menggunakan Golang. Tujuannya adalah mempercepat waktu respon aplikasi menggunakan Redis Cache. Fitur utama meliputi: pengambilan data list task, sistem penyimpanan cache otomatis saat data tidak ditemukan di DB, dan fitur hapus cache saat data diperbarui

# Prompt 2
Buatlah rancangan arsitektur di docs/architecture.md. Jelaskan alur Cache Layer: 1. Aplikasi mengecek data di Redis, 2. Jika tidak ada, ambil dari Database, 3. Simpan data tersebut ke Redis untuk request berikutnya. Tentukan stack teknis: Golang sebagai backend, PostgreSQL sebagai database utama, dan Redis sebagai cache layer

# Prompt 3
Buatlah file agent/agent-rules.md. Anda adalah seorang Senior Golang Developer. Aturan Anda adalah: 1. Gunakan kode yang bersih dan terstruktur (Clean Code), 2. Gunakan standard library Go atau framework yang efisien, 3. Implementasikan error handling di setiap fungsi, 4. Pastikan koneksi ke Redis menggunakan connection pool untuk performa maksimal

# Prompt 4
Buatlah dokumen alur kerja di workflows/implement-redis.md untuk mengimplementasikan Redis pada modul baru. Alurnya meliputi: definisi kunci cache, pengaturan waktu kadaluarsa (TTL), dan penulisan logika getter/setter cache yang konsisten

# Prompt 5
Tugas: Implementasikan fitur 'Get User Task' dengan Redis Caching. Instruksi: Baca dan ikuti seluruh file konteks di docs/product.md, docs/architecture.md, dan patuhi agent/agent-rules.md. Pastikan kode mengikuti pola arsitektur yang sudah kita definisikan dan berikan penjelasan singkat pada setiap keputusan teknis yang diambil

# Prompt 6
file go mod belum ada diproject ini. silahkan dibuat terlebih dahulu dan lanjutkan proses berikutnya

# Prompt 7
ada error pada file main.go
1. "context" imported and not used
2. undefined: ctx

# Prompt 8
buatkan request untuk setiap endpointnya agar bisa langsung di uji coba. request tersebut simpan kedalam file .http atau .rest agar bisa dieksekusi menggunakan extensi vscode REST Client

# Prompt 9
Buatlah file README.md yang komprehensif untuk proyek 'High-Performance Task API with Golang & Redis'.
Instruksi Khusus:
Project Overview: Ambil informasi dari docs/product.md untuk menjelaskan ringkasan proyek dan tujuan utama (optimasi kecepatan respon).
Technical Stack: Sebutkan penggunaan Golang, Redis sebagai Cache Layer, dan PostgreSQL sebagai RDBMS utama.
System Design: Deskripsikan arsitektur sistem yang mencakup Load Balancer dan Database Replication (Master-Slave) untuk High Availability.
Agentic Workflow: Jelaskan bahwa proyek ini dikembangkan menggunakan Agentic AI Workflow. Berikan petunjuk singkat bagaimana pengembang lain bisa menggunakan file di folder agent/ dan workflows/ untuk menambah fitur baru.
DevOps & Automation: Tambahkan bagian tentang strategi deployment otomatis (Automation) untuk memastikan konsistensi lingkungan.
Getting Started: Sertakan langkah-langkah instalasi standar (seperti docker-compose up jika tersedia) untuk memudahkan setup awal