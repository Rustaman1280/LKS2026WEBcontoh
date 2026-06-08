# PintarMenabung Frontend - React + Vite (LKS Web Technologies 2026 Phase 2)

Aplikasi client-side PintarMenabung yang dibangun menggunakan **React**, **Vite**, **React Router**, **Axios**, dan **Chart.js** untuk manajemen keuangan terpadu.

---

## 🚀 Langkah Instalasi & Setup

Jalankan perintah berikut di dalam direktori `FRONTEND/`:

### 1. Install Dependensi
```bash
npm install
```

### 2. Jalankan Mode Development (Local Server)
```bash
npm run dev
```
Secara default, aplikasi akan berjalan di `http://localhost:5173`. Pastikan backend API Anda juga berjalan.

### 3. Build Project (Kompilasi Production)
```bash
npm run build
```
Folder output kompilasi akan berada pada folder `dist/`.

---

## ⚙️ Mengganti API Base URL

Konfigurasi API Base URL terletak di dalam file:
👉 **`src/config/api.js`**

Ganti string API URL sesuai dengan nomor komputer/alokasi server Anda:
```javascript
export const API_BASE_URL = 'http://XX.api-server-module.lksn.id/api'; // Ganti XX dengan nomor PC Anda
```
*Secara default terkonfigurasi ke http://localhost:8000/api untuk development lokal.*

---

## ⌨️ Keyboard Shortcuts Global (Auth Required)

Shortcut berikut aktif secara global ketika user telah masuk (log in):

* **Alt + W**: Membuka form **Add Wallet** (mengarahkan ke Overview terlebih dahulu).
* **Alt + N**: Membuka form **Add Transaction**.
* **Alt + T**: Membuka form **Transfer Money** (jika di Detail Wallet, Dompet asal otomatis terpilih).
* **Esc**: Menutup modal/dialog konfirmasi yang sedang aktif.

*Catatan: Shortcut Alt+W/N/T otomatis diabaikan jika pengguna sedang fokus mengetik di dalam field form (input, textarea, select) agar tidak mengganggu pengetikan.*

---

## 📝 Ringkasan Fitur Modul 3 Frontend
1. **Autentikasi Lengkap**: Register, Login, & Logout. Token otentikasi disimpan di localStorage (`pintar_token` & `pintar_user`).
2. **Global Redirect & Route Guards**: Halaman login/register me-redirect user terautentikasi ke `/`, dan halaman protected me-redirect tamu ke `/login`.
3. **Overview Dashboard**:
   - Menampilkan daftar wallet beserta saldo dinamis terformat currency (`IDR 75.000` / `USD 12`).
   - List 10 Transaksi Terbaru dengan visualisasi warna hijau (+) untuk income, merah (-) untuk expense.
   - Pengelompokan tanggal transaksi (date grouping) sehingga tanggal yang sama hanya muncul sekali per grup.
   - Aksi tambah wallet baru (menampilkan error validation dari API di form field terkait).
   - Aksi tambah transaksi baru.
   - Aksi hapus transaksi dengan double-click pada list item, yang memicu dialog konfirmasi kustom.
4. **Detail Wallet Page**:
   - Menampilkan detail informasi dan transaksi dompet terpilih.
   - Fitur filter bulan dan tahun (dengan range dropdown tahun 2015 s.d 2030).
   - **Diagram Doughnut** visualisasi pengeluaran dan pemasukan berdasarkan kategori menggunakan Chart.js.
   - Inline edit nama dompet secara instan (klik nama -> ketik nama baru -> Enter untuk simpan).
   - Hapus dompet dengan cara mengosongkan nama dompet lalu tekan Enter (memicu konfirmasi hapus).
   - Aksi transfer uang antardompet yang diotomasi dengan mengirimkan 2 request transaksi (EXPENSE Outgoing Transfer pada dompet asal dan INCOME Incoming Transfer pada dompet tujuan) untuk menjaga konsistensi data tanpa penambahan endpoint backend.
