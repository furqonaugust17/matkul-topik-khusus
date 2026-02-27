# Task Manager MCP Server

Ini adalah contoh Model Context Protocol (MCP) Server yang ditulis menggunakan Golang. Server ini menyediakan fungsi dasar untuk manajemen *task* in-memory.

## Fitur

Server ini mengekspos fitur-fitur berikut kepada MCP Client (seperti Claude Desktop):

1. **Tools:**
   - `add_task`: Menambahkan task baru.
   - `list_tasks`: Menampilkan daftar semua task.
   - `complete_task`: Menandai task sebagai selesai berdasarkan ID.
2. **Resources:**
   - `status://server`: Menampilkan resource berformat JSON yang berisi uptime server dan statistik task.
3. **Prompts:**
   - `task_summary`: Template prompt yang memandu LLM untuk meringkas status semua task dengan bahasa yang memotivasi.

## Persyaratan

- Go 1.22+
- Docker (opsional, jika ingin menjalankan via container)
- [MCP Inspector](https://github.com/modelcontextprotocol/inspector) (opsional, untuk testing)

## Cara Instalasi & Menjalankan

### Cara 1: Menjalankan Langsung via Go

```bash
go mod download
go run main.go
```

*(Catatan: Menjalankan ini secara langsung di terminal akan terlihat seperti *hang* karena server berjalan menggunakan transport `stdio` yang mendengarkan input dari stdin).*

### Cara 2: Menjalankan via Docker

```bash
docker compose build
docker compose run --rm mcp-server
```

## Testing Menggunakan MCP Inspector

Anda bisa menggunakan tool resmi MCP Inspector untuk melakukan debug dan uji coba terhadap server ini:

```bash
# Mengetes server lokal
npx @modelcontextprotocol/inspector go run main.go

# Mengetes server docker
npx @modelcontextprotocol/inspector docker run -i --rm implementasi-mcp-server-mcp-server
```
*(Buka URL yang diberikan npx di browser Anda, biasanya `http://localhost:5173`, untuk mencoba Tools, Resources, dan Prompts dari server ini).*

## Konfigurasi untuk Claude Desktop

Agar Claude Desktop di komputer Anda dapat menggunakan MCP Server ini, tambahkan konfigurasi berikut ke file konfigurasi Claude Desktop (biasanya di `~/.gemini/config/mcp_config.json` atau `%APPDATA%\Claude\claude_desktop_config.json`):

Isi file konfigurasi ada di `claude_desktop_config.json` di dalam repositori ini.
