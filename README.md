# Kuesioner Kualitas Layanan WiFi Kampus

Aplikasi web kuesioner penelitian kualitas layanan jaringan WiFi kampus berbasis **React + TypeScript + Vite + Tailwind CSS**, terintegrasi dengan **Google Sign-In**, **Google Apps Script**, dan **Google Sheets**.

## Fitur Utama

- **Verifikasi Responden:** Wajib login **Akun Google** (*Google Identity Services*) dan menyetujui *Informed Consent* sebelum mengisi.
- **Navigasi 4 Bagian:**
  1. **Identitas & Pola Penggunaan:** Nama (panggilan/lengkap), NIM, Program Studi, Semester, Area Akses, Perangkat, dan Durasi.
  2. **Penilaian Teknis Jaringan (`Q1`–`Q7`):** Kecepatan, performa, kestabilan, dan cakupan sinyal (Skala Likert 1–5).
  3. **Akses & Kepuasan (`Q8`–`Q14`):** Kemudahan autentikasi *Shared Password* (WPA2/WPA3-PSK) dan kepuasan layanan.
  4. **Pertanyaan Terbuka & Submit:** Kendala, saran perbaikan (opsional), ringkasan kelengkapan, dan pengiriman data.
- **Integritas Data:** Validasi seluruh kolom wajib, proteksi *double-submit*, serta pembatasan pengisian ganda pada browser.

## Konfigurasi Awal

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup Google Sheets & Apps Script**
   - Buat Google Sheets baru, lalu buka **Ekstensi > Apps Script**.
   - Salin isi [`google-apps-script/Code.gs`](google-apps-script/Code.gs) ke editor Apps Script dan simpan.
   - Klik **Terapkan > Deployment baru** (pilih jenis **Aplikasi web**):
     - **Jalankan sebagai:** `Saya`
     - **Yang memiliki akses:** `Siapa saja`
   - Salin URL Web App yang berakhiran `/exec`.
   - Data responden otomatis tersimpan di sheet `Responden_WiFi` (kolom **A–X**: `Timestamp`, `Nama_Inisial`, `Prodi_Semester`, `Area_Akses`, `Perangkat`, `Durasi`, `Q1`–`Q14`, `Kendala_Terbuka`, `Saran_Sistem`, `Email_Google`, `NIM`).

3. **Setup Google OAuth Client ID**
   - Buat **OAuth 2.0 Client ID** bertipe *Web application* di Google Cloud Console.
   - Tambahkan origin yang diizinkan (misalnya `http://localhost:5173` dan domain produksi).

4. **Atur Environment Variables**
   Salin `.env.example` menjadi `.env`, lalu isi:
   ```env
   VITE_GAS_WEBAPP_URL=https://script.google.com/macros/s/.../exec
   VITE_GOOGLE_CLIENT_ID=...apps.googleusercontent.com
   ```

## Perintah Pengembangan

```bash
npm run dev        # Jalankan server pengembangan lokal
npm test           # Jalankan unit test validasi & simulasi Code.gs
npm run typecheck  # Cek tipe TypeScript
npm run build      # Build produksi ke folder dist/
```
