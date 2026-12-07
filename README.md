# Kuesioner Kualitas Layanan WiFi Kampus (Standar Riset SINTA 4)

Aplikasi web kuesioner penelitian kualitas jaringan WiFi kampus (sistem autentikasi **Shared Password / WPA2-WPA3 PSK** tanpa *Captive Portal*), terintegrasi langsung dengan **Google Apps Script Web App** dan **Google Sheets**.

---

## Fitur Utama

1. **Etika Riset & Kriteria Inklusi (*Informed Consent*):**
   - Halaman awal memuat tujuan penelitian, jaminan anonimitas (*nama lengkap/NIM tidak diwajibkan*), serta verifikasi kriteria inklusi (mahasiswa aktif & pengguna WiFi kampus dalam 1 bulan terakhir).
2. **Desain Responsif (*Mobile-First* $\ge 360\text{px}$):**
   - Optimal diakses lewat tautan/QR Code WhatsApp di smartphone maupun desktop.
3. **Navigasi Bertahap 4 Bagian:**
   - **Bagian 1:** Demografi & Pola Penggunaan (`Nama_Inisial` opsional, `Prodi_Semester`, `Area_Akses`, `Perangkat`, `Durasi`).
   - **Bagian 2:** Penilaian Teknis Jaringan — *Kecepatan & Performa* (`Q1`–`Q4`) dan *Kestabilan & Cakupan Sinyal* (`Q5`–`Q7`).
   - **Bagian 3:** Evaluasi Sistem Akses Password & Kepuasan — *Sistem Login Password & Beban Jaringan* (`Q8`–`Q11`) dan *Kepuasan & Dukungan IT* (`Q12`–`Q14`).
   - **Bagian 4:** Pertanyaan Terbuka (`Kendala_Terbuka`, `Saran_Sistem`) + Ringkasan Kelengkapan + Submit.
4. **Skala Likert 1–5 Eksplisit:**
   - Menampilkan legenda skala lengkap dan label ujung kiri (`1 = Sangat Tidak Setuju (STS)`) hingga kanan (`5 = Sangat Setuju (SS)`).
5. **Validasi & Integritas Data:**
   - Seluruh kolom wajib & `Q1`–`Q14` berstatus `required`.
   - Proteksi *double-click* (`disabled` + spinner `"Mengirim data..."`).
   - Pencegahan pengisian ganda (*anti-spam / single submission*) menggunakan `localStorage` dan *cookie*.
   - Halaman konfirmasi permanen (*Thank You State*) setelah terkirim.

---

## Struktur Proyek

```text
wifi-kampus-kuesioner/
├── google-apps-script/
│   └── Code.gs              # Backend Google Apps Script (doPost, doGet, setupHeaders)
├── src/
│   ├── components/          # Komponen UI tiap bagian kuesioner
│   ├── data/questions.ts    # Daftar butir Q1-Q14 & opsi demografi
│   ├── services/            # Integrasi HTTP POST ke Google Apps Script
│   ├── types/               # Definisi tipe TypeScript
│   └── utils/               # Validasi & anti-duplicate submission lock
├── tests/survey.test.ts     # Pengujian unit validasi & simulasi backend Code.gs
├── .env.example             # Template konfigurasi VITE_GAS_WEBAPP_URL
└── package.json
```

---

## Panduan Setup Google Sheets & Google Apps Script

1. Buat **Google Sheets** baru di Google Drive Anda.
2. Buka menu **Extensions > Apps Script**.
3. Salin seluruh isi file `google-apps-script/Code.gs` dan tempel ke editor `Code.gs` di Apps Script.
4. *(Opsional)* Pilih fungsi `setupHeaders` di toolbar atas lalu klik **Run** untuk membuat sheet `Responden_WiFi` beserta header kolom **A–V** secara otomatis. (Jika dilewati, `doPost` juga otomatis membuatnya pada kiriman pertama).
5. Klik **Deploy > New deployment**:
   - **Select type:** `Web app`
   - **Execute as:** `Me` (Akun pemilik spreadsheet)
   - **Who has access:** `Anyone` *(wajib agar mahasiswa dapat mengirim jawaban tanpa login Google)*
6. Salin URL Web App yang berakhiran `/exec`.
7. **Penting:** Setiap kali mengubah kode di `Code.gs`, wajib klik **Deploy > New deployment** agar perubahan aktif pada URL `/exec`.

### Spesifikasi Kolom Spreadsheet (Row 1: A–V)

| Kolom | Header | Tipe |
| :--- | :--- | :--- |
| A | `Timestamp` | DateTime (`new Date()`) |
| B | `Nama_Inisial` | String (default `"-"`) |
| C | `Prodi_Semester` | String (`"Informatika - Sem 5"`) |
| D | `Area_Akses` | String |
| E | `Perangkat` | String |
| F | `Durasi` | String |
| G–J | `Q1`–`Q4` | Number (`1–5`) |
| K–M | `Q5`–`Q7` | Number (`1–5`) |
| N–Q | `Q8`–`Q11` | Number (`1–5`) |
| R–T | `Q12`–`Q14` | Number (`1–5`) |
| U | `Kendala_Terbuka` | Text (default `"-"`) |
| V | `Saran_Sistem` | Text (default `"-"`) |

---

## Menjalankan Aplikasi Web Secara Lokal & Build Produksi

1. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
2. Isi `VITE_GAS_WEBAPP_URL` di `.env` dengan URL `/exec` dari Google Apps Script.
3. Jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
4. Jalankan pengujian & typecheck:
   ```bash
   npm test
   npm run typecheck
   ```
5. Build file statis untuk hosting (Vercel, Netlify, GitHub Pages, atau server kampus):
   ```bash
   npm run build
   ```
   Hasil build siap pakai berada di folder `dist/`.
