# Phase 6 — Dashboard & Frontend Integration (Hari ke-10)

## Task 2: Frontend — Layout, Navigation & Auth Pages

**Tujuan:** Implementasi layout dasar, navigasi, dan halaman autentikasi di frontend Next.js.

---

### Sub-task

#### 2.1 Design System & Global Styles

- [x] Setup Google Fonts (Inter / Roboto)
- [x] Buat file CSS global dengan variabel warna:
  - Primary, Secondary, Accent, Background, Text colors
  - Dark mode variables
- [x] Buat komponen utility:
  - Button (primary, secondary, outline, danger, loading state)
  - Input (text, email, password, number, with validation error display)
  - Card
  - Badge (status badges: DRAFT, PUBLISHED, PAID, dll.)
  - Modal
  - Toast/Alert notification
  - Loading spinner / skeleton
  - Empty state

#### 2.2 Layout Utama

- [x] Buat `Navbar` component:
  - Logo EventHub
  - Navigation links: Home, Events, (conditional berdasarkan role)
  - Auth buttons: Login, Register (jika belum login)
  - User dropdown: Profile, My Orders/My Events, Dashboard, Logout (jika sudah login)
  - Mobile responsive (hamburger menu)
- [x] Buat `Footer` component
- [x] Buat `Sidebar` component (untuk dashboard pages)
- [x] Buat `MainLayout` yang menggabungkan Navbar + Content + Footer
- [x] Buat `DashboardLayout` yang menggabungkan Sidebar + Content

#### 2.3 Auth Context & API Client

- [x] Buat `AuthContext` (React Context):
  - State: `user`, `accessToken`, `isAuthenticated`, `isLoading`
  - Methods: `login()`, `logout()`, `register()`, `refreshToken()`
  - Simpan token di localStorage (atau httpOnly cookie)
  - Auto-refresh token sebelum expired
- [x] Buat `apiClient` (Axios instance):
  - Base URL dari environment variable
  - Interceptor: auto-attach Authorization header
  - Interceptor: auto-refresh token pada 401 response
  - Error handling global

#### 2.4 Halaman Register

- [x] Buat halaman `/register`:
  - Form: nama, email, password, konfirmasi password
  - Validasi client-side
  - Submit ke `POST /api/v1/auth/register`
  - Tampilkan pesan sukses: "Cek email untuk verifikasi"
  - Link ke halaman login
- [x] Responsive design

#### 2.5 Halaman Login

- [x] Buat halaman `/login`:
  - Form: email, password
  - "Lupa password?" link
  - Submit ke `POST /api/v1/auth/login`
  - Redirect ke home atau halaman sebelumnya setelah sukses
  - Error handling: tampilkan pesan error dari API
- [x] Responsive design

#### 2.6 Halaman Verify Email

- [x] Buat halaman `/verify-email`:
  - Ambil token dari query param `?token=...`
  - Auto-submit ke `POST /api/v1/auth/verify-email`
  - Tampilkan status: loading → sukses/gagal
  - Link ke login jika sukses

#### 2.7 Halaman Forgot Password

- [x] Buat halaman `/forgot-password`:
  - Form: email
  - Submit ke `POST /api/v1/auth/forgot-password`
  - Tampilkan pesan: "Jika email terdaftar, link reset akan dikirim"

#### 2.8 Halaman Reset Password

- [x] Buat halaman `/reset-password`:
  - Ambil token dari query param `?token=...`
  - Form: password baru, konfirmasi password
  - Submit ke `POST /api/v1/auth/reset-password`
  - Redirect ke login setelah sukses

#### 2.9 Protected Route

- [x] Buat `ProtectedRoute` wrapper/middleware:
  - Redirect ke `/login` jika belum authenticated
  - Cek role jika diperlukan (misal: halaman dashboard hanya untuk admin)
- [x] Buat `RoleGuard` component: tampilkan 403 jika role tidak sesuai
- [x] Buat `RoleGuard` component: tampilkan 403 jika role tidak sesuai

---

### Kriteria Selesai (Definition of Done)

- [x] Layout responsif dan konsisten di semua halaman
- [x] Konfigurasi Axios & interseptor untuk token handling.
- [x] Persiapkan Layout Utama (Admin, Organizer, Public).
- [x] Kembangkan halaman Autentikasi (Login, Register, dsb.).
- [x] Buat komponen UI reusable dasar (Button, Input, Card).
- [x] Token management berfungsi (simpan, refresh, auto-attach)
- [x] Protected route mencegah akses tanpa auth
- [x] Error dari API ditampilkan dengan user-friendly
