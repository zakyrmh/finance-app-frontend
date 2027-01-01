# 📡 Finance Backend API — Panduan untuk Frontend

Dokumen ini mendeskripsikan seluruh endpoint REST API, termasuk **format data yang harus dikirim frontend** dan **format respons yang diterima**, dengan contoh nyata yang sudah diverifikasi dari server berjalan.

**Base URL:** `http://localhost:8080/api/v1`

**Format data:** Seluruh request/response menggunakan `application/json`. Nominal uang bertipe integer (Rupiah, tanpa desimal). Timestamp memakai RFC3339.

---

## 1. Autentikasi

### 1.1 Mekanisme
- **`POST /auth/register`** dan **`POST /auth/login`** otomatis menyetel cookie `token` (HttpOnly, kedaluwarsa 24 jam) lewat `Set-Cookie`.
- Permintaan berikutnya tidak wajib mengirim header apa pun dari browser (cookie dikirim otomatis).
- **Fallback Bearer:** jika tidak memakai cookie, kirim header `Authorization: Bearer <token>`.
- Endpoint privat tanpa autentikasi → `401 {"error":"Unauthorized: Silakan login terlebih dahulu"}`.

### 1.2 `POST /auth/register`
**Request body:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123"
}
```
Validasi: `name` wajib (≤100), `email` wajib & format valid (≤150), `password` minimal 8 karakter. Email harus unik.

**Response `201`:**
```json
{
  "data": {
    "id": "5bdf4272-0e46-495f-be01-b5c62d8163bf",
    "name": "User A",
    "email": "usera@test.local",
    "created_at": "2026-12-31T11:56:59.629+07:00"
  },
  "message": "Register berhasil"
}
```
✓ Set-Cookie `token` terpasang otomatis.

**Error:** `400` (validasi), `409` (email sudah terdaftar).

### 1.3 `POST /auth/login`
**Request body:**
```json
{ "email": "user@example.com", "password": "password123" }
```
**Response `200`:** bentuknya sama persis dengan register (field `data` berisi user).

**Error:** `400` (validasi), `401` (email/password salah).

### 1.4 `POST /auth/logout`
Tidak ada body. Menghapus cookie `token`.

**Response `200`:**
```json
{ "message": "Logout berhasil" }
```

### 1.5 `GET /auth/me`
Profil user yang sedang login.

**Response `200`:**
```json
{
  "data": {
    "id": "9d450503-94c8-4f86-bb60-cb76e8aebe3a",
    "name": "Test User",
    "email": "test@local",
    "created_at": "2026-12-31T12:35:25.608+07:00"
  },
  "message": "Data user berhasil diambil"
}
```

---

## 2. Wallets (Dompet)

### 2.1 `POST /wallets`
**Request body:**
```json
{ "name": "BCA Utama" }
```
`user_id` diisi otomatis server dari token; jangan kirim.

**Response `201`:**
```json
{
  "data": {
    "id": "5d53f57d-7ffb-455b-88df-d492c6213b9c",
    "user_id": "9d450503-94c8-4f86-bb60-cb76e8aebe3a",
    "name": "BCA Utama",
    "balance": 0,
    "created_at": "2026-12-31T12:41:48.689+07:00",
    "updated_at": "2026-12-31T12:41:48.689+07:00"
  },
  "message": "Dompet berhasil dibuat"
}
```
> `balance` diupdate otomatis oleh database trigger setiap ada transaksi income/expense/transfer.

### 2.2 `GET /wallets?page=1&limit=20`
**Response `200`:**
```json
{
  "message": "Data dompet berhasil diambil",
  "page": 1,
  "limit": 5,
  "data": [
    { "id": "...", "user_id": "...", "name": "BCA Utama", "balance": 9977500, "created_at": "...", "updated_at": "..." }
  ]
}
```
`page` default `1`, `limit` default `20` (maks `100`).

### 2.3 `PUT /wallets/{id}`
**Request body:** `{ "name": "BCA Tabungan" }`
**Response `200`:** `{ "message": "Nama dompet berhasil diubah" }`
**Error:** `404` (tidak ditemukan / bukan milik user).

### 2.4 `DELETE /wallets/{id}`
**Response `200`:** `{ "message": "Dompet berhasil dihapus" }`
**Error:** `409` bila masih punya riwayat transaksi:
```json
{ "error": "dompet tidak bisa dihapus karena masih memiliki riwayat transaksi" }
```

---

## 3. Categories (Kategori)

> **Poin kunci:** ada **tiga** tipe kategori: `income`, `expense`, dan `transfer`. Kategori bertipe `transfer` diperlukan untuk transaksi transfer (mis. "Transfer Internal").

### 3.1 `POST /categories`
**Request body:**
```json
{ "name": "Makanan & Minuman", "type": "expense" }
```
**Response `201`:** objek `Category` + `"message": "Kategori berhasil dibuat"`.

Contoh respons (tipe `transfer` juga diizinkan):
```json
{
  "data": {
    "id": "fa25b098-81e0-4515-abd5-a22070fb940d",
    "user_id": "9d450503-94c8-4f86-bb60-cb76e8aebe3a",
    "name": "Transfer Internal",
    "type": "transfer",
    "created_at": "2026-12-31T11:57:21.832+07:00"
  },
  "message": "Kategori berhasil dibuat"
}
```

### 3.2 `GET /categories`
Daftar seluruh kategori milik user (diurutkan nama A-Z).

**Response `200`:**
```json
{
  "message": "Daftar kategori berhasil diambil",
  "data": [
    { "id": "...", "user_id": "...", "name": "Belanja", "type": "expense", "created_at": "..." },
    { "id": "...", "user_id": "...", "name": "Gaji", "type": "income", "created_at": "..." },
    { "id": "...", "user_id": "...", "name": "Transfer Internal", "type": "transfer", "created_at": "..." }
  ]
}
```

### 3.3 `PUT /categories/{id}`
**Request body:** `{ "name": "Makanan" }` (hanya rename).

### 3.4 `DELETE /categories/{id}`
**Response `200`:** `{ "message": "Kategori berhasil dihapus" }`
**Error `409`** bila masih dipakai oleh item transaksi (dicek terhadap `transaction_items`):
```json
{ "error": "kategori tidak bisa dihapus karena masih digunakan dalam riwayat transaksi" }
```

---

## 4. Transactions (Transaksi) — ⚠️ baca dulu

### 4.1 Aturan baru (v1.1): kategori per ITEM
- Setiap item **wajib** punya `category_id`.
- Tipe kategori **harus sama** dengan tipe transaksi (expense → kategori expense, dst). Transaksi transfer memakai kategori bertipe `transfer`.
- `category_id` di **level transaksi (header) wajib KOSONG**. Jangan mengirimnya; kalau terkirim → `422`.
- Kategori harus milik user yang sama.

### 4.2 `POST /transactions`
**Request body — contoh expense multi-item (kategori berbeda per item):**
```json
{
  "type": "expense",
  "wallet_id": "5d53f57d-7ffb-455b-88df-d492c6213b9c",
  "description": "Minimarket",
  "items": [
    { "item_name": "Bakso", "qty": 1, "price": 15000, "category_id": "8980df8a-9893-44bd-9186-0fc10a411e64" },
    { "item_name": "Es Teh", "qty": 2, "price": 5000, "category_id": "e87c54ea-42e2-4e1d-92c9-50d25b1770c8" }
  ]
}
```

**Contoh income (1 item):**
```json
{
  "type": "income",
  "wallet_id": "5d53f57d-7ffb-455b-88df-d492c6213b9c",
  "description": "Gaji bulanan",
  "items": [
    { "item_name": "Gaji Desember", "qty": 1, "price": 10000000,
      "category_id": "f7199581-0ac3-4fe5-847f-93b93d495a14" }
  ]
}
```

**Contoh transfer (wajib `to_wallet_id` + kategori transfer):**
```json
{
  "type": "transfer",
  "wallet_id": "5d53f57d-7ffb-455b-88df-d492c6213b9c",
  "to_wallet_id": "c4033fad-5d18-41f4-bded-9a983506131d",
  "description": "Top-up GoPay",
  "items": [
    { "item_name": "Transfer Saldo", "qty": 1, "price": 200000,
      "category_id": "fa25b098-81e0-4515-abd5-a22070fb940d" }
  ]
}
```

**Contoh pembayaran cicilan hutang (item ber-`debt_id`):**
```json
{
  "type": "expense",
  "wallet_id": "5d53f57d-7ffb-455b-88df-d492c6213b9c",
  "description": "Cicilan",
  "items": [
    { "item_name": "Angsuran", "qty": 1, "price": 150000,
      "category_id": "<kategori expense>", "debt_id": "374d4b59-088d-43b5-a4c1-4da23467bfd3" }
  ]
}
```

**Field item yang didukung:**
| Field | Tipe | Keterangan |
|---|---|---|
| `item_name` | string | Nama item. |
| `qty` | int | > 0. Default 1. |
| `price` | int64 | ≥ 0, Rupiah. |
| `is_split` | bool | `true` → masuk `split_amount` (patungan), default `false` → `personal_amount`. |
| `category_id` | uuid | **WAJIB**. Harus milik user & tipe cocok dengan transaksi. |
| `debt_id` | uuid | Opsional. Ada pada item pembayaran cicilan. |

Server menghitung `subtotal = qty × price`, `total_amount = Σ subtotal`, `personal_amount` (item non-split), `split_amount` (item split).

**Response `201`** (berisi item lengkap + `category_name`, `category_type`; header `category_id` selalu `null`):
```json
{
  "data": {
    "id": "162f8b95-3e72-48cc-8ea8-a00296a5ddd5",
    "user_id": "9d450503-94c8-4f86-bb60-cb76e8aebe3a",
    "type": "expense",
    "reference_code": "TRX-42",
    "wallet_id": "5d53f57d-7ffb-455b-88df-d492c6213b9c",
    "total_amount": 25000,
    "personal_amount": 25000,
    "split_amount": 0,
    "description": "Minimarket",
    "created_at": "2026-12-31T12:42:39.375+07:00",
    "items": [
      { "transaction_id": "162f8b95...", "item_name": "Bakso", "qty": 1, "price": 15000,
        "subtotal": 15000, "is_split": false,
        "category_id": "8980df8a-9893-44bd-9186-0fc10a411e64",
        "category_name": "Makanan", "category_type": "expense" },
      { "transaction_id": "162f8b95...", "item_name": "Es Teh", "qty": 2, "price": 5000,
        "subtotal": 10000, "is_split": false,
        "category_id": "e87c54ea-42e2-4e1d-92c9-50d25b1770c8",
        "category_name": "Minuman", "category_type": "expense" }
    ],
    "category_id": null
  },
  "message": "Transaksi berhasil dicatat"
}
```

**Error khas (semua `422`, pesan menyebut index item):**
```json
{ "error": "item[0].category_id: kategori wajib diisi" }
{ "error": "item[1].category_id: kategori tidak ditemukan" }
{ "error": "item[0].category_id: kategori bukan milik user ini" }
{ "error": "item[0].category_id: category type 'income' tidak cocok dengan transaksi bertipe 'expense'" }
{ "error": "transactions.category_id: kategori transaksi harus kosong, isi kategori di item" }
```

Error lain: `400` (format JSON, type salah, wallet kosong, qty/price salah), `401` (unauthorized).

### 4.3 `GET /transactions?page=1&limit=20`
Riwayat transaksi. **Tanpa array `items`** (untuk efisiensi). Field nominal `personal_amount`/`split_amount` ikut dikirim.

**Response `200`:**
```json
{
  "message": "Riwayat transaksi berhasil diambil",
  "page": 1,
  "limit": 5,
  "data": [
    {
      "id": "162f8b95-3e72-48cc-8ea8-a00296a5ddd5",
      "user_id": "9d450503-94c8-4f86-bb60-cb76e8aebe3a",
      "type": "expense",
      "reference_code": "TRX-42",
      "wallet_id": "5d53f57d-7ffb-455b-88df-d492c6213b9c",
      "total_amount": 25000, "personal_amount": 25000, "split_amount": 0,
      "description": "Minimarket",
      "created_at": "2026-12-31T12:42:39.375+07:00",
      "category_id": null
    }
  ]
}
```

### 4.4 `GET /transactions/{id}`
**Detail transaksi + seluruh item + `category_name`/`category_type` per item.**

**Response `200`:** persis seperti respons `POST /transactions` (lihat 4.2), plus `"id"` di tiap item.

---

## 5. Debts (Hutang & Piutang)

### 5.1 `POST /debts`
**Request body:**
```json
{ "counterparty_name": "Toko Maju", "type": "payable", "total_amount": 500000 }
```
- `type`: `payable` (hutang kita), `receivable` (piutang ke kita).
- `total_amount` harus > 0.

**Response `201`:**
```json
{
  "data": {
    "id": "374d4b59-088d-43b5-a4c1-4da23467bfd3",
    "user_id": "9d450503-94c8-4f86-bb60-cb76e8aebe3a",
    "counterparty_name": "Toko Maju",
    "type": "payable",
    "total_amount": 500000,
    "paid_amount": 0,
    "status": "active",
    "created_at": "2026-12-31T12:49:07.068+07:00",
    "updated_at": "2026-12-31T12:49:07.068+07:00"
  },
  "message": "Data hutang/piutang berhasil dicatat"
}
```
> `paid_amount` dan `status` diupdate otomatis oleh database trigger: tiap transaksi ber-`debt_id` menambah `paid_amount`; begitu ≥ `total_amount`, `status` jadi `paid_off`.

### 5.2 `GET /debts?page=1&limit=20`
**Response `200`:**
```json
{
  "message": "Data hutang/piutang berhasil diambil",
  "page": 1, "limit": 5,
  "data": [
    {
      "id": "374d4b59-088d-43b5-a4c1-4da23467bfd3",
      "user_id": "9d450503-94c8-4f86-bb60-cb76e8aebe3a",
      "counterparty_name": "Toko Maju", "type": "payable",
      "total_amount": 500000, "paid_amount": 150000, "status": "active",
      "created_at": "...", "updated_at": "..."
    }
  ]
}
```
Diurutkan status `active` dulu, lalu tanggal.

### 5.3 `PUT /debts/{id}`
**Request body:**
```json
{ "counterparty_name": "Toko Maju", "total_amount": 600000 }
```
Hanya untuk koreksi data awal; **kedua field wajib** (nama + total). Tidak bisa mengubah hutang berstatus `paid_off`.

**Response `200`:** `{ "message": "Data hutang/piutang berhasil diperbarui" }`

### 5.4 `DELETE /debts/{id}`
**Response `200`:** `{ "message": "Data hutang/piutang berhasil dihapus" }`
**Error `409`** bila sudah punya transaksi pembayaran:
```json
{ "error": "hutang/piutang tidak bisa dihapus karena masih memiliki transaksi terkait" }
```

---

## 6. Ringkasan Status Code

| Kode | Arti | Contoh |
|---|---|---|
| `200` | Sukses (GET/PUT/DELETE) | Login, list, hapus |
| `201` | Berhasil dibuat | Register, wallet, kategori, transaksi, debt |
| `400` | Validasi / format JSON salah | Type tidak valid, qty ≤ 0 |
| `401` | Tidak/belum login | Token hilang/kedaluwarsa |
| `404` | Tidak ditemukan / bukan milik user | ID salah, IDOR dicegah |
| `409` | Konflik relasi data | Hapus wallet/kategori/debt yang masih dipakai; email duplikat |
| `422` | Kategori item tidak valid | `item[N].category_id` bermasalah |

Format error selalu:
```json
{ "error": "<pesan>" }
```

## 7. Catatan Implementasi Frontend
1. **Kategori per item:** saat form transaksi dibuat, mapping kategori per item (bukan satu kategori per transaksi). Instrumentasi: transaksi minimarket dengan item kategori berbeda kini sah.
2. **Pemisahan pribadi/patungan:** tampilkan `personal_amount` dan `split_amount` untuk fitur split-bill. Item dengan `is_split: true` masuk patungan.
3. **Transfer butuh kategori:** sediakan kategori bertipe `transfer` saat membuat transaksi transfer.
4. **List vs Detail:** gunakan `GET /transactions` untuk daftar ringkas; panggil `GET /transactions/{id}` saat user membuka detail.
5. **Balance dompet:** jangan dihitung di frontend; selalu pakai `wallet.balance` dari server (diupdate trigger).
