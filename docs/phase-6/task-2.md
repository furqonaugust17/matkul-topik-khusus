# Phase 6 — Dashboard & Frontend Integration (Hari ke-10)

## Task 2: Frontend — Layout, Navigation & Auth Pages

**Tujuan:** Implementasi layout dasar, navigasi, dan halaman autentikasi di frontend Next.js.

---

### Sub-task

#### 2.1 Design System & Global Styles

- [ ] Setup Google Fonts (Inter / Roboto)
- [ ] Buat file CSS global dengan variabel warna:
  - Primary, Secondary, Accent, Background, Text colors
  - Dark mode variables
- [ ] Buat komponen utility:
  - Button (primary, secondary, outline, danger, loading state)
  - Input (text, email, password, number, with validation error display)
  - Card
  - Badge (status badges: DRAFT, PUBLISHED, PAID, dll.)
  - Modal
  - Toast/Alert notification
  - Loading spinner / skeleton
  - Empty state

#### 2.2 Layout Utama

- [ ] Buat `Navbar` component:
  - Logo EventHub
  - Navigation links: Home, Events, (conditional berdasarkan role)
  - Auth buttons: Login, Register (jika belum login)
  - User dropdown: Profile, My Orders/My Events, Dashboard, Logout (jika sudah login)
  - Mobile responsive (hamburger menu)
- [ ] Buat `Footer` component
- [ ] Buat `Sidebar` component (untuk dashboard pages)
- [ ] Buat `MainLayout` yang menggabungkan Navbar + Content + Footer
- [ ] Buat `DashboardLayout` yang menggabungkan Sidebar + Content

#### 2.3 Auth Context & API Client

- [ ] Buat `AuthContext` (React Context):
  - State: `user`, `accessToken`, `isAuthenticated`, `isLoading`
  - Methods: `login()`, `logout()`, `register()`, `refreshToken()`
  - Simpan token di localStorage (atau httpOnly cookie)
  - Auto-refresh token sebelum expired
- [ ] Buat `apiClient` (Axios instance):
  - Base URL dari environment variable
  - Interceptor: auto-attach Authorization header
  - Interceptor: auto-refresh token pada 401 response
  - Error handling global

#### 2.4 Halaman Register

- [ ] Buat halaman `/register`:
  - Form: nama, email, password, konfirmasi password
  - Validasi client-side
  - Submit ke `POST /api/v1/auth/register`
  - Tampilkan pesan sukses: "Cek email untuk verifikasi"
  - Link ke halaman login
- [ ] Responsive design

#### 2.5 Halaman Login

- [ ] Buat halaman `/login`:
  - Form: email, password
  - "Lupa password?" link
  - Submit ke `POST /api/v1/auth/login`
  - Redirect ke home atau halaman sebelumnya setelah sukses
  - Error handling: tampilkan pesan error dari API
- [ ] Responsive design

#### 2.6 Halaman Verify Email

- [ ] Buat halaman `/verify-email`:
  - Ambil token dari query param `?token=...`
  - Auto-submit ke `POST /api/v1/auth/verify-email`
  - Tampilkan status: loading → sukses/gagal
  - Link ke login jika sukses

#### 2.7 Halaman Forgot Password

- [ ] Buat halaman `/forgot-password`:
  - Form: email
  - Submit ke `POST /api/v1/auth/forgot-password`
  - Tampilkan pesan: "Jika email terdaftar, link reset akan dikirim"

#### 2.8 Halaman Reset Password

- [ ] Buat halaman `/reset-password`:
  - Ambil token dari query param `?token=...`
  - Form: password baru, konfirmasi password
  - Submit ke `POST /api/v1/auth/reset-password`
  - Redirect ke login setelah sukses

#### 2.9 Protected Route

- [ ] Buat `ProtectedRoute` wrapper/middleware:
  - Redirect ke `/login` jika belum authenticated
  - Cek role jika diperlukan (misal: halaman dashboard hanya untuk admin)
- [ ] Buat `RoleGuard` component: tampilkan 403 jika role tidak sesuai

---

### Kriteria Selesai (Definition of Done)

- [ ] Layout responsif dan konsisten di semua halaman
- [ ] Navigasi dinamis berdasarkan status login dan role
- [ ] Semua halaman auth berfungsi (register, login, verify, forgot, reset)
- [ ] Token management berfungsi (simpan, refresh, auto-attach)
- [ ] Protected route mencegah akses tanpa auth
- [ ] Error dari API ditampilkan dengan user-friendly
