# Changelog

Semua perubahan penting pada project ini akan didokumentasikan di file ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
dan project ini mengikuti [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2027-01-01

### Added
- **Aplikasi keuangan pribadi** dengan Nuxt 4 (Vue 3 Composition API), TypeScript 5.8, Vite, dan Tailwind CSS v4.
- **Autentikasi & Registrasi:** Halaman `login` dan `register`; session user disimpan di cookie `waletify_user` (Lax) + `useState('auth:user')`; token otomatis via HttpOnly cookie backend.
- **Dashboard:** Ringkasan keuangan pengguna.
- **Manajemen Dompet (Wallets):** Halaman CRUD dompet dengan saldo selalu diambil dari server (`wallet.balance`).
- **Manajemen Transaksi:** Halaman CRUD transaksi dengan kategori per item (API v1.1), mendukung income/expense/transfer.
- **Kategori:** Halaman CRUD kategori transaksi (`useCategories`).
- **Hutang & Piutang:** Halaman CRUD debts dengan status aktif/selesai.
- **Route guards:** Middleware `auth.ts` (validasi session, cek 401) dan `guest.ts` (redirect pengguna sudah login).
- **Error handling terpusat:** Composable menyimpan pesan di `error.value` (`err?.data?.error || err?.message`), ditampilkan ke halaman.
- **Proxy dev:** `routeRules` `/api/v1/**` → `http://127.0.0.1:8080` di `nuxt.config.ts` untuk development.

### Changed
- **SSR fix:** Nonaktifkan `appManifest` dan gunakan cookie check pada redirect root agar berfungsi di mode server-side rendering.
- **Dokumentasi:** README berisi ringkasan project, fitur, dan panduan setup.

### Fixed
- **Root redirect:** Redirect akar (`/`) mempertimbangkan status cookie login untuk menuju halaman yang benar.

## [0.1.0] - 2026-12-01

### Added
- **Initial project setup:** Struktur awal Nuxt 4 + TypeScript + Tailwind CSS + Vitest, dengan komposables `useApi`, `useAuth`, dan dasar halaman.

---

## [1.0.0] - 2027-01-01  (Dirilis bersama Backend v1.0.0)

### Added
- Rilis pertama stabilitas penuh untuk dipakai di production/VPS.
- Paket build **Nuxt 4** siap dijalankan tanpa build di VPS (lihat `RELEASES.md`).