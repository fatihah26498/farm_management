# 🚀 Panduan Deployment Produksi — FarmConnect 🌾🐄

Panduan ini menjelaskan langkah-langkah lengkap untuk melakukan hosting aplikasi **FarmConnect** secara online secara gratis menggunakan **Vercel** (untuk Frontend React SPA) dan **Render** atau **Railway** (untuk Backend Express API & Database).

---

## 🏗️ 1. Arsitektur Deployment Terpisah

Untuk efisiensi dan keandalan optimal di skala produksi:
1.  **Frontend (React + Vite)**: Di-deploy ke **Vercel** (Gratis, include CDN global, kompresi otomatis, sertifikat SSL HTTPS instan).
2.  **Backend (Node.js Express)**: Di-deploy ke **Railway** atau **Render** (Node.js runtime environment).
3.  **Database Storage**:
    *   **Metode Relasional SQL Online (Direkomendasikan)**: Menghubungkan RDS MySQL di AWS, aiven.io, atau planetscale.
    *   **Metode Portable JSON (Default)**: Menggunakan built-in `farmconnect_db.json` dengan database lokal ter-cache (otomatis mendaftarkan mutasi aman).

---

## ⚡ 2. Deployment Frontend di Vercel

### Langkah Mandiri (Vercel Integration)
1.  **Push Kode ke GitHub**:
    *   Buat repositori baru di akun GitHub Anda (misal `FarmConnect`).
    *   Jalankan git command berikut di terminal proyek:
        ```bash
        git init
        git add .
        git commit -m "feat: config production ready"
        git branch -M main
        git remote add origin https://github.com/USERNAME/FarmConnect.git
        git push -u origin main
        ```
2.  **Import ke Vercel**:
    *   Masuk/daftar ke [Vercel](https://vercel.com/).
    *   Klik **Add New** > **Project**.
    *   Pilih repositori `FarmConnect` dari akun GitHub Anda.
3.  **Konfigurasi Proyek**:
    *   **Framework Preset**: Pilih **Vite**.
    *   **Build Command**: `npm run build`
    *   **Output Directory**: `dist`
4.  **Konfigurasi Environment Variable (SANGAT PENTING)**:
    *   Buka bagian **Environment Variables** di Vercel UI.
    *   Tambahkan variabel kunci berikut:
        *   `VITE_API_URL` ➡️ Isi dengan URL endpoint API Backend Anda (contoh: `https://farmconnect-api.render.com` atau `https://farmconnect-api.railway.app`). *Pastikan tidak diakhiri dengan tanda garis miring `/`*.
5.  **Deploy**:
    *   Klik **Deploy**. Selesai! Aplikasi React Anda sekarang online dengan URL dari Vercel (misal: `https://farmconnect.vercel.app`).

---

## 📡 3. Deployment Backend API di Railway atau Render

### Opsi A — Melalui Railway (Sangat Cepat & Mudah)
1.  Masuk/daftar ke [Railway](https://railway.app/).
2.  Klik **New Project** > **Deploy from GitHub repo**.
3.  Pilih repositori `FarmConnect` Anda.
4.  Buka bagian **Variables** di Railway Dashboard, tambahkan:
    *   `PORT` ➡️ `3000` (atau biarkan Railway mengisi otomatis)
    *   `NODE_ENV` ➡️ `production`
    *   `JWT_SECRET` ➡️ Isi dengan string rahasia buatan Anda (contoh: `kunci_rahasia_farmconnect_2026`)
5.  Masuk ke tab **Settings** > klik **Generate Domain** untuk mendapatkan URL publik (contoh: `https://farmconnect-production.up.railway.app`). *URL inilah yang dimasukkan ke VITE_API_URL milik Vercel*.

### Opsi B — Melalui Render (Gratis)
1.  Masuk/daftar ke [Render](https://render.com/).
2.  Klik **New** > **Web Service**.
3.  Hubungkan akun GitHub Anda dan pilih repositori `FarmConnect`.
4.  Konfigurasikan detail instans:
    *   **Environment**: `Node`
    *   **Build Command**: `npm install && npm run build`
    *   **Start Command**: `npm run start` (Menjalankan `node dist/server.cjs`)
5.  Buka bagian **Advanced** > tambahkan **Environment Variables**:
    *   `NODE_ENV` ➡️ `production`
    *   `JWT_SECRET` ➡️ `kunci_rahasia_farmconnect_2026`
6.  Klik **Deploy Web Service**. Render akan memberikan URL HTTPS publik secara otomatis setelah build berhasil dijalankan.

---

## 🧹 4. Cara Pengujian Lokal

Sebelum di-upload, pastikan fungsionalitas build berjalan baik secara lokal:
1.  Pasang semua dependensi sistem:
    ```bash
    npm install
    ```
2.  Konfigurasi berkas `.env` lokal:
    ```env
    PORT=3000
    NODE_ENV=production
    JWT_SECRET="lokal_rahasia_123"
    ```
3.  Lakukan testing bundler compiler:
    ```bash
    npm run build
    ```
4.  Nyalakan server produksi lokal:
    ```bash
    npm run start
    ```
    Buka `http://localhost:3000` di peramban untuk memverifikasi aplikasi berjalan normal.

---
*FarmConnect — Solusi Peternakan Modern Berbasis Komputasi Paralel & Terdistribusi.*
