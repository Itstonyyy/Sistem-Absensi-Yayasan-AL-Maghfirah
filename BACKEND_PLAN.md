# Rencana Pengembangan Backend: Sistem Absensi Karyawan Yayasan Al-Maghfirah

Dokumen ini merinci tahapan rencana implementasi backend secara sistematis dan terstruktur berdasarkan hasil audit proyek.

---

## Tahap 1: Pembaruan Skema Database (Prisma Schema)
- **Tujuan**: Mendefinisikan entitas relasional secara lengkap di `prisma/schema.prisma`.
- **Model yang Dibangun**:
  - `Employee` (Pengganti/pengembangan model `User` bawaan)
  - `Attendance` (Absensi masuk, pulang, lembur, koordinat GPS, status)
  - `LeaveRequest` (Izin, sakit, cuti, status approval)
  - `WorkSchedule` (Aturan jam kerja)
  - `Holiday` (Hari libur)
  - `GpsLocation` (Titik koordinat kantor & radius)
  - `Quiz` & `QuizSubmission` (Manajemen kuis harian)
  - `AuditLog` (Log koreksi absensi)
- **Catatan Penting**: Eksekusi migration atau db push hanya dilakukan atas persetujuan pengguna.

---

## Tahap 2: Pembentukan Validasi Zod & Service Layer
- **Tujuan**: Memisahkan logika bisnis dari API route handler dan memastikan keamanan data masuk.
- **Langkah Kerja**:
  - Membuat folder `src/validations/` untuk skema Zod (Auth, Attendance, Leave, Employee, MasterData).
  - Membuat folder `src/services/` untuk menampung seluruh fungsi bisnis yang berinteraksi langsung dengan Prisma client (`src/lib/db.ts`).

---

## Tahap 3: Implementasi Autentikasi & Otorisasi
- **Tujuan**: Sistem login aman dan pembatasan hak akses berbasis role (`admin` & `karyawan`).
- **Langkah Kerja**:
  - Endpoint Login (`POST /api/auth/login`) dengan verifikasi password hash dan pembuatan token session / JWT / Cookie.
  - Endpoint Logout (`POST /api/auth/logout`) dan Check Session (`GET /api/auth/me`).
  - Endpoint Ubah Password (`PUT /api/auth/password`).
  - Middleware keamanan untuk melindungi rute `/api/admin/*` dan `/api/attendance/*`.

---

## Tahap 4: Implementasi Core API Endpoints (Karyawan)
- **Tujuan**: Menyediakan fungsionalitas utama absensi dan pengajuan bagi karyawan.
- **Endpoint Utama**:
  - `POST /api/attendance/check-in` (Validasi jam kerja, radius GPS kantor, foto/selfie, status hadir/terlambat).
  - `POST /api/attendance/check-out` (Pencatatan jam pulang / lembur).
  - `GET /api/attendance/today` & `GET /api/attendance/history`.
  - `GET /api/leaves` & `POST /api/leaves` (Pengajuan izin/sakit/cuti).

---

## Tahap 5: Implementasi Endpoint Admin & Master Data
- **Tujuan**: Memfasilitasi kontrol penuh bagi administrator yayasan.
- **Endpoint Utama**:
  - `GET /api/admin/attendance/monitoring` (Monitoring kehadiran real-time).
  - `POST /api/admin/attendance/correct` (Koreksi data absensi karyawan).
  - `GET /api/admin/leaves` & `PATCH /api/admin/leaves/[id]` (Persetujuan/penolakan pengajuan).
  - CRUD Karyawan (`/api/admin/employees/...`).
  - CRUD Master Data: Jadwal Kerja (`/api/admin/schedules`), Lokasi GPS (`/api/admin/gps`), dan Hari Libur (`/api/admin/holidays`).
  - Laporan Rekapitulasi Absensi (`/api/admin/reports`).

---

## Tahap 6: Integrasi Frontend & Pengujian Sistem
- **Tujuan**: Menghubungkan antarmuka frontend yang ada dengan backend API yang baru dibangun.
- **Langkah Kerja**:
  - Mengganti pemanggilan data mock di komponen frontend dengan fetch / API client.
  - Menambahkan state loading dan handling error pada form dan tabel dashboard.
  - Pengujian end-to-end skenario absensi, pengajuan izin, dan panel admin.
