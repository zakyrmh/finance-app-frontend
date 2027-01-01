# AGENTS.md — Finance App Frontend

Panduan singkat konteks project untuk agent. Selalu baca file ini
sebelum mengubah kode.

## Stack
- Bahasa: **TypeScript 5.8** (ESM)
- Framework: **Nuxt 4** (Vue 3 Composition API)
- Build tool: **Vite**
- Styling: **Tailwind CSS v4**
- State: Nuxt `useState` + composables (`useAuth`, `useApi`, dsb.)
- HTTP client: **Nitro `$fetch`** via composable `useApi()`
- Router: **Vue Router 5** (Nuxt file-based routing)
- Test: **Vitest 4** + `@vue/test-utils` + `happy-dom`

## Struktur folder
- `app/components/` — UI reusable (AppHeader, AppSidebar)
- `app/pages/` — route pages (login, register, dashboard, wallets, transactions, debts, categories)
- `app/composables/` — business logic (`useApi`, `useAuth`, `useWallets`, `useTransactions`, `useCategories`, `useDebts`)
- `app/layouts/` — app layout (default.vue)
- `app/middleware/` — route guards (`auth.ts`, `guest.ts`)
- `app/types/` — TypeScript interfaces (DTO)
- `app/assets/css/` — Tailwind + theme
- `tests/` — unit tests (vitest)
- `docs/API.md` — dokumentasi backend yang sinkron

## Konvensi (dari kode nyata)
- **API call**: semua lewat `app/composables/useApi.ts` yang membuat `$fetch` dengan `baseURL` dari `useRuntimeConfig().public.apiBase`
- **Auth**: session user disimpan di cookie `waletify_user` (Lax) + `useState('auth:user')`. Token otomatis via HttpOnly cookie backend.
- **Error handling**: composable menyimpan pesan di `error.value` (`err?.data?.error || err?.message`), ditampilkan di page via `errorMessage`. Middleware cek `401` untuk validasi session.
- **Validasi form**: validasi manual di halaman, hasil dalam object `errors[field]` (pesan bahasa Indonesia); belum pakai library form (mis. `vee-validate`).
- **Types DTO**: definisi di `app/types/`, ditulis manual (tidak auto-generate dari backend)
- **Env var**: `NUXT_PUBLIC_API_BASE` → fallback `/api/v1`, diset di `nuxt.config.ts` runtimeConfig

## Perintah
- Dev: `pnpm dev`
- Build: `pnpm build`
- Preview: `pnpm preview`
- Typecheck: `pnpm typecheck`
- Test: `pnpm test`

## PANTANGAN
- JANGAN hardcode URL backend — pakai `useRuntimeConfig().public.apiBase` atau `$fetch` via composable.
- JANGAN hapus error handling yang ada — perbaiki di tempat, jangan hapus middleware atau try/catch.
- JANGAN ubah file `docs/API.md` — dokumentasi backend, tidak untuk diedit.
- JANGAN tambah dependency baru tanpa konfirmasi saya.
- Kalau butuh keputusan desain yang tidak tercakup, TANYA dulu sebelum implementasi.

## Status integrasi backend
- Backend: Go + Fiber + pgx, dokumentasi API di `docs/API.md`
- Auth: cookie `token` HttpOnly (24 jam), fallback Bearer header
- Endpoint: `POST /auth/login|register`, `GET /auth/me`, `GET /wallets`, `GET /transactions`, `POST /transactions`
- Rate limit: `429` untuk auth brute-force, `401` untuk session expired
- Kategori per item: API v1.1 support category_id per item bukan per transaksi
- Balance dompet: selalu dari server (`wallet.balance`), tidak dihitung frontend

## TODO: Perlu diklarifikasi
- Tidak ada script `lint` di `package.json` — apakah perlu ditambah ESLint/Prettier?
- Tidak ada `.env.example` — apakah perlu dibuat agar `NUXT_PUBLIC_API_BASE` terdokumentasi?
- Tidak ada CI (`.github/`) — apakah perlu pipeline lint/typecheck/test?
- `nuxt.config.ts` punya proxy `/api/v1/**` → `http://127.0.0.1:8080` untuk dev; pastikan apakah ini dipakai di produksi juga.
- Apakah DTO di `app/types/` perlu diselaraskan ulang dengan `docs/API.md` setelah v1.1?
- `tests/formatters.test.ts` dan `tests/validation.test.ts` mendefinisikan helper lokal sendiri, bukan mengimpor dari `app/` — perlu tahu apakah ini disengaja atau perlu refactor.