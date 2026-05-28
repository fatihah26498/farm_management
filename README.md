# FarmConnect 🌾🐄
> **Sistem Manajemen Peternakan Berbasis Sistem Terdistribusi dan Paralel**

FarmConnect adalah platform full-stack mutakhir yang dirancang khusus untuk memodernisasi manajemen aktivitas peternakan secara terintegrasi. Platform ini menggunakan arsitektur komputasi terdistribusi dengan sinkronisasi multi-node untuk mengatasi masalah hilangnya catatan manual, tidak sinkronnya stok inventaris, serta keterlambatan respon medis pada hewan ternak.

---

## 🚀 Fitur Utama

### 1. Sistem Terdistribusi & Replikasi Gossip
*   **Multilateral Node Simulation**: Mendukung simulasi node independen untuk kluster regional (e.g. `Node-Jawa-01`, `Node-Sumatra-02`).
*   **Anti-Entropy Gossip Replication**: Penyelarasan mutasi data antar kluster regional secara asinkron atau paralel guna menjaga konsistensi replika data.
*   **Consensus Heartbeats**: Pencatatan log transaksi (Raft-like consensus term tracking) pada setiap mutasi data untuk menjamin integritas data (Term Term-14 Consensus).

### 2. Autentikasi & Otorisasi Berbasis JWT
*   **Keamanan Token JWT**: Perlindungan server-side stateless token dengan enkripsi `HS256`.
*   **Role-Based Access Control (RBAC)**: Halaman dasbor yang dipetakan secara ketat sesuai peran pengguna:
    *   **Admin**: Manajemen pengguna, konfigurasi node jaringan, dan log replikasi audit.
    *   **Petugas Kandang**: Pemantauan kapasitas kandang, penambahan hewan ternak baru, serta pencatatan produksi harian.
    *   **Petugas Gudang**: Manajemen stok pakan, obat-obatan, log inventaris harian, dan alert persediaan menipis.
    *   **Dokter Hewan**: Rekam medis diagnosa penyakit hewan, karantina ternak, dan jadwal imunisasi vaksin harian.
    *   **Owner (Pemilik)**: Analisis finansial produksi, database arsip laporan, serta fitur ekspor laporan cetak (.pdf/print format).

### 3. Otomatisasi Alert & Logika Proaktif
*   **Auto Sanitasi & Warning**: Deteksi otomatis penurunan produksi susu harian dan alert instan persediaan stok menipis (<300 Kg pakan).
*   **Auto Koreksi Stok Pakan**: Pengurangan otomatis stok pakan di gudang ketika petugas kandang mencentang checklist jadwal makan harian.

---

## 🛠️ Stack Teknologi

*   **Frontend**: React (v19) + Vite + TypeScript (v5) + Tailwind CSS + Framer Motion (untuk transisi halaman micro-interactions)
*   **Backend**: Node.js + Express.js (RESTful API Architecture) + JWT (`jsonwebtoken`) + Secure Hashing (`bcryptjs`)
*   **Database**: MySQL & JSON State-Store Wrapper (Relational table-based architecture)
*   **Development Tools**: `tsx` (Type execution wrapper) + `esbuild` (High-performance production bundler compiles to standard standalone CommonJS `.cjs` output)

---

## 🗄️ Database Entity-Relationship Diagram (ERD)

Berikut adalah relasi tabel dalam database FarmConnect:

```text
  +-------------------+              +-------------------+
  |       USER        |              |      KANdang      |
  +-------------------+              +-------------------+
  | PK  id            |              | PK  id            |
  |     username      |              |     nama          |
  |     password      |              |     kapasitasMax  |
  |     fullName      |              |     kondisi       |
  |     role          |              |     lokasiMain    |
  |     nodeId        |              +---------+---------+
  +-------------------+                        |
                                               | 1
                                               |
                                               | N
  +-------------------+              +---------v---------+
  | RIWAYAT_KESEHATAN |              |      TERNAK       |
  +-------------------+              +---------+---------+
  | PK  id            |              | PK  id            |
  | FK  ternakId  ----+------------->| FK  kandangId     |
  |     diagnosa      |              |     jenis         |
  |     tindakan      |              |     jumlah        |
  |     tanggal       |              |     kondisi       |
  |     dokter        |              |     umurBulan     |
  +-------------------+              +---------+---------+
                                               |
                                               | 1
                                               |
                                               | N
  +-------------------+              +---------v---------+
  |   JADWAL_VAKSIN   |              |  PRODUKSI_TERNAK  |
  +-------------------+              +-------------------+
  | PK  id            |              | PK  id            |
  | FK  ternakId  ----+              | FK  ternakId      |
  |     vaksinNama    |              |     tipe (Susu/Tel|
  |     tanggal       |              |     jumlah        |
  |     status        |              |     tanggal       |
  +-------------------+              +-------------------+

  +-------------------+              +-------------------+
  |   BARANG_GUDANG   |              |    LOG_GUDANG     |
  +-------------------+              +-------------------+
  | PK  id            | 1            | PK  id            |
  |     nama          | +----------->| FK  barangId      |
  |     kategori      |            N |     tipe (Masuk/Ke|
  |     stok          |              |     jumlah        |
  |     satuan        |              |     keterangan    |
  +-------------------+              |     petugas       |
                                     +-------------------+
```

---

## 📡 API Endpoints (Dokumentasi REST API)

Semua endpoint dilindungi oleh JWT Token, dikirimkan melalui header `Authorization: Bearer <token_jwt>`.

### Autentikasi (`/api/auth`)
*   `POST /api/auth/login` - Melakukan verifikasi kredensial pengguna dan mengembalikan JWT Token & Profil Pengguna.
*   `POST /api/auth/register` - Mendaftarkan akun petugas/admin baru dalam sistem.
*   `GET /api/auth/me` - Mengembalikan profile pengguna aktif berdasarkan token JWT.

### Hewan Ternak (`/api/ternak`)
*   `GET /api/ternak` - Mengambil list kelompok hewan ternak dari database relasional.
*   `POST /api/ternak` - Menambah kelompok hewan baru ke dalam kandang tertentu.
*   `PUT /api/ternak/:id` - Memperbarui status, umur, atau memindahkan kelompok ternak ke kandang lain.
*   `DELETE /api/ternak/:id` - Menghapus kelompok ternak dari database.

### Gudang & Inventaris (`/api/gudang`)
*   `GET /api/gudang/items` - Mengambil stok pakan, obat-obatan, dan suplemen gudang.
*   `POST /api/gudang/items` - Menambahkan SKU barang baru dalam gudang.
*   `GET /api/gudang/logs` - Audit log keluar-masuk logistik gudang.
*   `POST /api/gudang/logs` - Mencatat transaksi pengeluaran atau pemasukan barang di gudang.

### Dokter & Vaksinasi (`/api/kesehatan` & `/api/vaksin`)
*   `POST /api/kesehatan` - Membuat rekam medis diagnosa baru oleh dokter hewan.
*   `POST /api/vaksin` - Membuat jadwal imunisasi kelompok ternak.
*   `PUT /api/vaksin/:id/complete` - Menandai pemberian vaksinasi telah selesai diserap ternak.

---

## 💻 Panduan Instalasi Lokal

### Prasyarat
*   Node.js (LTS v18 atau v20+)
*   npm (v10+)

### Langkah-Langkah

1.  **Clone atau Ekstrak Repositori**
    ```sh
    git clone https://github.com/user/FarmConnect.git
    cd FarmConnect
    ```

2.  **Konfigurasi Environment Variable**
    Salin berkas `.env.example` ke `.env` dan sesuaikan nilainya:
    ```sh
    cp .env.example .env
    ```
    Isi `.env` Anda dengan nilai:
    ```env
    JWT_SECRET="farmconnect-secret-authentication-key-2026"
    ```

3.  **Instalasi Dependensi**
    ```sh
    npm install
    ```

4.  **Menjalankan Mode Pengembangan (Vite + Express concurrently)**
    ```sh
    npm run dev
    ```
    Buka `http://localhost:3000` di peramban Anda. Port `3000` mengombinasikan routing frontend statis dan runtime backend Express secara paralel.

5.  **Build untuk Produksi (Bundling)**
    ```sh
    npm run build
    ```
    Ini akan menghasilkan berkas statis terkompilasi dalam direktori `/dist/` serta membundel Express server ke berkas tunggal CJS `/dist/server.cjs` menggunakan `esbuild`.

6.  **Menjalankan Server Produksi**
    ```sh
    npm run start
    ```

---

## 🎨 Pedoman Desain (Visual & UX Craft)
*   **Typography**: Memadukan font **Inter** untuk keterbacaan tinggi di dashboard admin dengan **Space Grotesk** pada heading display agar terlihat modern, tajam, dan profesional.
*   **Colors**: Memanfaatkan tema dominan off-white slate dengan aksen hijau emerald segar (`emerald-600`) sebagai representasi teknologi peternakan ramah lingkungan.
*   **Stateless Transitions**: Efek transisi antar menu dimatangkan tanpa flickering layar, lengkap dengan visual ripple-effect pada setiap interaksi tombol.

---
*FarmConnect — Solusi Peternakan Modern Berbasis Komputasi Paralel & Terdistribusi.*
