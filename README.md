# PintarMenabung - Backend REST API (LKS Web Technologies 2026 Phase 1)

PintarMenabung adalah aplikasi manajemen keuangan yang dikembangkan menggunakan **Laravel 11** dan **Laravel Sanctum**. REST API ini dirancang khusus untuk memenuhi kualifikasi Modul Server Side Backend (Phase 1) LKS Web Technologies 2026, dengan response yang rapi, validasi yang kuat, otorisasi data yang ketat, dan penanganan error yang tersentralisasi.

---

## 🛠️ Persyaratan System (System Requirements)
- **PHP** >= 8.2 (Disarankan PHP 8.3)
- **Composer** (untuk dependensi PHP)
- **MySQL Server** (Laragon / XAMPP / Native)

---

## 🚀 Langkah Instalasi & Setup

Ikuti langkah-langkah berikut untuk menjalankan aplikasi:

### 1. Ekstrak Berkas Lomba
Pastikan berkas berada pada struktur berikut:
```
XX_SERVER_MODULE/
  BACKEND/
    [kode Laravel]
  db-dump.sql
  db-diagram.pdf
```

### 2. Install Dependensi PHP
Buka terminal di dalam direktori `BACKEND/` lalu jalankan:
```bash
composer install
```

### 3. Konfigurasi Environment (`.env`)
Salin berkas `.env.example` menjadi `.env` di dalam folder `BACKEND/`:
```bash
cp .env.example .env
```
Secara default, konfigurasi koneksi database di `.env` adalah sebagai berikut (sesuaikan dengan XAMPP/Laragon Anda):
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=pintarmenabung
DB_USERNAME=root
DB_PASSWORD=
```
*Catatan: Pastikan Anda telah membuat database kosong bernama `pintarmenabung` di MySQL sebelum melanjutkan.*

### 4. Generate Application Key
Jalankan perintah berikut untuk menggenerasi app key Laravel:
```bash
php artisan key:generate
```

### 5. Jalankan Migrasi & Database Seeder
Jalankan perintah berikut untuk mengonfigurasi tabel dan mengisi data awal (mata uang, kategori, akun pengujian, dan saldo awal):
```bash
php artisan migrate:fresh --seed
```

### 6. Jalankan Local Server
Jalankan server Laravel menggunakan artisan:
```bash
php artisan serve
```
Secara default, server akan berjalan di `http://127.0.0.1:8000`. Endpoint API dapat diakses dengan prefix `/api`.

---

## 🔑 Akun Pengujian (Testing Accounts)

Untuk mempermudah penilaian, database seeder telah menyiapkan akun pengujian berikut:

### Akun 1 (Pemilik Wallet & Transaksi Utama)
- **Email:** `budi@webtech.id`
- **Password:** `secret123`
- **Wallet yang dimiliki:**
  - `Cash IDR` (ID: 1, Saldo awal: Rp 4.865.000)
  - `Bank` (ID: 2, Saldo awal: Rp 12.250.000)

### Akun 2 (Untuk Menguji 403 Forbidden Access)
- **Email:** `joko@webtech.id`
- **Password:** `secret123`
- **Wallet yang dimiliki:**
  - `Joko Wallet` (ID: 3)

---

## 📬 Daftar Endpoint & Contoh Request (Postman/Bruno)

Semua request wajib memiliki header berikut:
- `Accept: application/json`
- `Content-Type: application/json`

Untuk endpoint protected, sertakan header:
- `Authorization: Bearer <TOKEN>`

---

### A. AUTHENTICATION

#### A1. Register
* **Method & URL:** `POST http://127.0.0.1:8000/api/auth/register`
* **Request Body (JSON):**
```json
{
  "full_name": "Dedi",
  "email": "dedi@webtech.id",
  "password": "secret123"
}
```
* **Response (201 Created):**
```json
{
  "status": "success",
  "message": "Registration successful",
  "data": {
    "name": "Dedi",
    "email": "dedi@webtech.id",
    "updated_at": "2026-06-08T01:13:47.000000Z",
    "created_at": "2026-06-08T01:13:47.000000Z",
    "id": 6,
    "token": "..."
  }
}
```

#### A2. Login
* **Method & URL:** `POST http://127.0.0.1:8000/api/auth/login`
* **Request Body (JSON):**
```json
{
  "email": "budi@webtech.id",
  "password": "secret123"
}
```
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "id": 1,
    "name": "Budi",
    "email": "budi@webtech.id",
    "created_at": "2026-06-08T01:13:47.000000Z",
    "updated_at": "2026-06-08T01:13:47.000000Z",
    "token": "..."
  }
}
```

#### A3. Logout (Auth Required)
* **Method & URL:** `POST http://127.0.0.1:8000/api/auth/logout`
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Logout successful"
}
```

---

### B. CURRENCY & CATEGORY (Auth Required)

#### B1. Get All Currencies
* **Method & URL:** `GET http://127.0.0.1:8000/api/currencies`
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Get all currencies successful",
  "data": {
    "currencies": [
      {
        "id": 1,
        "name": "Indonesian Rupiah",
        "symbol": "Rp",
        "code": "IDR",
        "created_at": "...",
        "updated_at": "..."
      },
      {
        "id": 2,
        "name": "US Dollar",
        "symbol": "$",
        "code": "USD",
        "created_at": "...",
        "updated_at": "..."
      }
    ]
  }
}
```

#### B2. Get All Categories
* **Method & URL:** `GET http://127.0.0.1:8000/api/categories`
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Get all categories successful",
  "data": {
    "categories": [
      {
        "id": 2,
        "name": "Incoming Transfer",
        "icon": "⬇",
        "color": "#00B894",
        "type": "INCOME",
        "created_at": "...",
        "updated_at": "..."
      },
      {
        "id": 3,
        "name": "Food & Drinks",
        "icon": "🍔",
        "color": "#E74C3C",
        "type": "EXPENSE",
        "created_at": "...",
        "updated_at": "..."
      }
    ]
  }
}
```

---

### C. WALLET MANAGEMENT (Auth Required)

#### C1. Add Wallet
* **Method & URL:** `POST http://127.0.0.1:8000/api/wallets`
* **Request Body (JSON):**
```json
{
  "name": "Savings IDR",
  "currency_code": "IDR"
}
```
* **Response (201 Created):**
```json
{
  "status": "success",
  "message": "Wallet added successful",
  "data": {
    "name": "Savings IDR",
    "user_id": 1,
    "updated_at": "...",
    "created_at": "...",
    "id": 4,
    "currency_code": "IDR"
  }
}
```

#### C2. Update Wallet
* **Method & URL:** `PUT http://127.0.0.1:8000/api/wallets/1`
* **Request Body (JSON):**
```json
{
  "name": "Cash IDR Baru"
}
```
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Wallet updated successful",
  "data": {
    "id": 1,
    "user_id": 1,
    "name": "Cash IDR Baru",
    "created_at": "...",
    "updated_at": "...",
    "deleted_at": null,
    "currency_code": "IDR",
    "balance": 4865000
  }
}
```

#### C3. Delete Wallet
* **Method & URL:** `DELETE http://127.0.0.1:8000/api/wallets/1`
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Wallet deleted successful"
}
```

#### C4. Get All Wallets
* **Method & URL:** `GET http://127.0.0.1:8000/api/wallets`
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Get all wallets successful",
  "data": {
    "wallets": [
      {
        "id": 2,
        "user_id": 1,
        "name": "Bank",
        "created_at": "...",
        "updated_at": "...",
        "deleted_at": null,
        "currency_code": "IDR",
        "balance": 12250000
      }
    ]
  }
}
```

#### C5. Get Detail Wallet
* **Method & URL:** `GET http://127.0.0.1:8000/api/wallets/1`
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Get detail wallet successful",
  "data": {
    "id": 1,
    "user_id": 1,
    "name": "Cash IDR",
    "created_at": "...",
    "updated_at": "...",
    "deleted_at": null,
    "currency_code": "IDR",
    "balance": 4865000
  }
}
```

---

### D. TRANSACTION MANAGEMENT (Auth Required)

#### D1. Add Transaction
* **Method & URL:** `POST http://127.0.0.1:8000/api/transactions`
* **Request Body (JSON):**
```json
{
  "wallet_id": 1,
  "category_id": 3,
  "amount": 50000,
  "date": "2025-07-31",
  "note": "starbucks"
}
```
* **Response (201 Created):**
```json
{
  "status": "success",
  "message": "Transaction added successful",
  "data": {
    "category_id": 3,
    "wallet_id": 1,
    "amount": 50000,
    "note": "starbucks",
    "date": "2025-07-31",
    "updated_at": "...",
    "created_at": "...",
    "id": 103
  }
}
```

#### D2. Get Transactions (with Month/Year Filters & Pagination)
* **Method & URL:** `GET http://127.0.0.1:8000/api/transactions?page=1&per_page=2&month=7&year=2025`
* **Response (200 OK):**
```json
{
  "current_page": 1,
  "data": [
    {
      "id": 101,
      "category_id": 2,
      "wallet_id": 1,
      "amount": 4865000,
      "note": "Initial balance",
      "date": "2025-07-01",
      "created_at": "...",
      "updated_at": "...",
      "wallet": {
        "id": 1,
        "user_id": 1,
        "name": "Cash IDR",
        "currency_code": "IDR",
        "deleted_at": null
      },
      "category": {
        "id": 2,
        "name": "Incoming Transfer",
        "icon": "⬇",
        "color": "#00B894",
        "type": "INCOME"
      }
    }
  ],
  "from": 1,
  "last_page": 1,
  "per_page": 2,
  "to": 1,
  "total": 1
}
```

#### D3. Delete Transaction
* **Method & URL:** `DELETE http://127.0.0.1:8000/api/transactions/101`
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Transaction deleted successful"
}
```

---

### E. FINANCIAL REPORT (Auth Required)

#### E1. Summary by Expense Category
* **Method & URL:** `GET http://127.0.0.1:8000/api/reports/summary-by-category/expense?month=7&year=2025`
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Get summary by expense category successful",
  "data": {
    "summary": [
      {
        "category": {
          "id": 13,
          "name": "Groceries",
          "icon": "🛒",
          "color": "#55EFC4",
          "type": "EXPENSE"
        },
        "amount": 50000
      }
    ]
  }
}
```

#### E2. Summary by Income Category
* **Method & URL:** `GET http://127.0.0.1:8000/api/reports/summary-by-category/income?month=7&year=2025`
* **Response (200 OK):**
```json
{
  "status": "success",
  "message": "Get summary by income category successful",
  "data": {
    "summary": [
      {
        "category": {
          "id": 2,
          "name": "Incoming Transfer",
          "icon": "⬇",
          "color": "#00B894",
          "type": "INCOME"
        },
        "amount": 1050000
      }
    ]
  }
}
```

---

## 🚫 Standard Error Responses

Sistem secara otomatis menangani error global dengan format berikut:

#### Validasi Gagal (422 Unprocessable Content)
```json
{
  "status": "error",
  "message": "Invalid field",
  "errors": {
    "email": ["The email has already been taken."]
  }
}
```

#### Tidak Terautentikasi (401 Unauthorized)
```json
{
  "status": "error",
  "message": "Unauthenticated."
}
```

#### Hak Akses Ditolak / Forbidden (403 Forbidden)
```json
{
  "status": "error",
  "message": "Forbidden access"
}
```

#### Data Tidak Ditemukan (404 Not Found)
```json
{
  "status": "error",
  "message": "Not found"
}
```
