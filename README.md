# SIM Rekrutmen & Penempatan CPMI — LPK Delta Abadi International

Prototipe web interaktif **Sistem Informasi Manajemen (SIM) Rekrutmen & Penempatan Calon Pekerja Migran Indonesia (CPMI)** untuk tujuan **Negara Kuwait** pada **LPK Delta Abadi International** (Sukabumi) bermitra dengan **P3MI PT. Dwi Tunggal Jaya Abadi**.

Proyek ini dikembangkan sebagai artefak penelitian skripsi berbasis pendekatan **Design Thinking** dan evaluasi kegunaan menggunakan **System Usability Scale (SUS)**.

## Fitur Utama

- **5 Peran Pengguna (Multi-Role Simulation)**:
  - **Kandidat CPMI** — Registrasi biodata (usia minimal 21 tahun, 16 pilihan sektor/job Kuwait, riwayat kerja terstruktur), unggah pasfoto, pembayaran deposit keseriusan Rp1.000.000, pemantauan stepper 4 tahap, pratinjau/cetak CV, serta tautan Zoom interview.
  - **Admin Pendaftaran** — Manajemen data kandidat, input pendaftaran jalur Mandiri/Sponsor, serta generator **CV Standar Bahasa Inggris ukuran A4** berlogo resmi **PT. Dwi Tunggal Jaya Abadi** siap cetak PDF.
  - **Staf Keuangan** — Pemeriksaan dan persetujuan/penolakan bukti transfer deposit keseriusan (`Operational Gate`).
  - **Divisi Penempatan** — Promosi CV siap salur ke perusahaan mitra Kuwait serta penerbitan jadwal & tautan **Zoom Interview**.
  - **Ringkasan Eksekutif** — Pemantauan *pipeline* konversi kandidat dan rekap keuangan deposit secara *real-time*.
- **Panel Pengujian SUS (`DemoBar`)**: Mendukung perpindahan peran 1-klik, panduan skenario uji (`TS-01` s.d. `TS-04`), dan tombol **Reset Data**.
- **Penyimpanan Lokal Mandiri (`localStorage`)**: Tidak memerlukan database eksternal atau variabel lingkungan (`.env`). Setiap perangkat/browser responden berjalan independen tanpa saling menimpa data uji.

## Akun Demo Pengujian

| Peran | Username | Password |
| --- | --- | --- |
| Admin Pendaftaran | `admin` | `admin123` |
| Staf Keuangan | `keuangan` | `keuangan123` |
| Divisi Penempatan | `penempatan` | `penempatan123` |
| Ringkasan Eksekutif | `eksekutif` | `eksekutif123` |
| Kandidat CPMI (5 profil) | `ahmad.fauzi`, `siti.rahmawati`, `budi.santoso`, `dewi.lestari`, `rizki.pratama` | `kandidat123` |

## Skenario Pengujian SUS (`TS-01` – `TS-04`)

1. **TS-01**: Registrasi akun & biodata kandidat baru (termasuk validasi usia minimal 21 tahun dan pengalaman kerja terstruktur).
2. **TS-02**: Unggah bukti transfer deposit Rp1.000.000 oleh kandidat hingga verifikasi disetujui Staf Keuangan.
3. **TS-03**: Pembuatan, pratinjau/cetak PDF A4 CV Bahasa Inggris standar PT. Dwi Tunggal Jaya Abadi, dan penerusan ke Divisi Penempatan.
4. **TS-04**: Promosi kandidat ke perusahaan mitra Kuwait dan penjadwalan wawancara lengkap dengan tautan Zoom Meeting.

## Teknologi yang Digunakan

- **Next.js 16** (App Router) & **React 19**
- **TypeScript**
- **Tailwind CSS 4**
- **Lucide React**

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser untuk melihat aplikasi.

## Deploy ke Vercel

Aplikasi ini siap di-deploy langsung ke [Vercel](https://vercel.com) tanpa konfigurasi *Environment Variables* (`.env`) tambahan.
