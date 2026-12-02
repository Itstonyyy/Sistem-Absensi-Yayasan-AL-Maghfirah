# Laporan Audit Backend: Sistem Absensi Karyawan Yayasan Al-Maghfirah

Dokumen ini memuat hasil audit menyeluruh terhadap kondisi proyek, arsitektur, basis data, serta kesiapan integrasi backend untuk **Sistem Absensi Karyawan Yayasan Al-Maghfirah**.

---

## 1. Kondisi Frontend
- **Framework & Routing**: Dibangun menggunakan Next.js App Router (TypeScript, Tailwind CSS, Shadcn UI).
- **Struktur Halaman & Navigasi**:
  - Menggunakan pendekatan Single Page App / Shell App (`AbsensiApp.tsx`, `AppShell.tsx`, `navigation.ts`) dengan dua role utama: **Karyawan** (`karyawan`) dan **Administrator** (`admin`).
- **Modul Karyawan**:
  - Dashboard Karyawan (ringkasan status kehadiran, jam kerja, tombol cepat).
  - Absensi (Masuk, Pulang, Masuk Lembur, Pulang Lembur dengan validasi GPS/kamera/lokasi).
  - Pengajuan (Izin, Sakit, Cuti).
  - Riwayat Kehadiran & Riwayat Pengajuan.
  - Profil Saya & Ubah Password.
- **Modul Admin**:
  - Dashboard Admin (statistik kehadiran hari ini, grafik, ringkasan).
  - Monitoring Absensi real-time.
  - Persetujuan Pengajuan (Izin/Sakit/Cuti).
  - Koreksi Absensi karyawan.
  - Data Karyawan (List, Tambah, Edit).
  - Manajemen Kuis (List, Tambah Pertanyaan, Statistik).
  - Manajemen Hari Libur.
  - Laporan & Rekap Kehadiran (serta Detail Laporan Per Karyawan).
  - Pengaturan Jadwal Kerja & Lokasi GPS.
  - Pengaturan Akun Admin & Ubah Password.

---

## 2. Backend yang Tersedia Saat Ini
- **API Routes**: Saat ini hanya terdapat satu file stub di `src/app/api/route.ts` yang mengembalikan respon sederhana `{ message: "Hello, world!" }`. Belum ada endpoint fungsional untuk absensi, autentikasi, pengajuan, maupun manajemen data.
- **Database & ORM**: Menggunakan Prisma ORM (`prisma/schema.prisma`) dengan provider SQLite (`DATABASE_URL`).
- **Skema Database Saat Ini**:
  - Hanya berisi model bawaan template (`User` dengan email/name dan `Post`). Skema belum mengakomodasi entitas absensi, karyawan, jadwal, izin, kuis, maupun lokasi GPS.

---

## 3. Data Dummy
- Saat ini frontend mengandalkan data mock/dummy lokal yang didefinisikan di dalam file seperti `src/components/absensi/shared/data.ts` atau state internal komponen (`useState`).
- Data dummy mencakup daftar karyawan, riwayat absensi, status kehadiran, data pengajuan, jadwal kerja, lokasi GPS, hari libur, dan kuis.
- Pada tahap implementasi backend, data dummy ini perlu digantikan dengan pengambilan data secara asinkron dari API backend yang terhubung ke database SQLite via Prisma.

---

## 4. Kebutuhan Perubahan Database (Prisma Schema)
Skema Prisma harus dirombak total untuk mencakup entitas-entitas berikut:
1. **Employee / User**: Menyimpan data profil karyawan (NIK, nama, email, password hash, jabatan, departemen, role `admin` | `karyawan`, status aktif, dll.).
2. **Attendance (Absensi)**: Mencatat check-in, check-out, lembur masuk/pulang, waktu, koordinat GPS, foto bukti, status kehadiran (`Hadir`, `Terlambat`, `Alpha`, `Izin`, `Sakit`, `Cuti`).
3. **LeaveRequest (Pengajuan Izin/Sakit/Cuti)**: Jenis pengajuan, tanggal mulai, tanggal selesai, alasan, lampiran/keterangan, status persetujuan (`Pending`, `Disetujui`, `Ditolak`), serta relasi ke Employee.
4. **WorkSchedule (Jadwal Kerja)**: Pengaturan jam masuk, jam pulang, dan toleransi keterlambatan per hari atau default.
5. **Holiday (Hari Libur)**: Tanggal libur nasional/yayasan dan keterangan.
6. **GpsLocation (Lokasi GPS Kantor)**: Nama lokasi, koordinat latitude, longitude, dan radius validasi (dalam meter).
7. **Quiz (Kuis & Pertanyaan)**: Data pertanyaan kuis harian/mingguan dan rekam jawaban karyawan.
8. **AttendanceCorrection (Koreksi Absensi)**: Log koreksi data absensi yang dilakukan oleh Admin.

---

## 5. Kebutuhan Autentikasi dan Otorisasi
- **Autentikasi**:
  - Mekanisme login dengan NIK/Email dan Password.
  - Hashing password menggunakan algoritma yang aman (misalnya `bcryptjs` atau `argon2`).
  - Manajemen sesi (menggunakan JWT / Session Cookie atau cookie HTTP-only terenkripsi).
- **Otorisasi**:
  - Pemisahan hak akses berbasis role (`admin` dan `karyawan`).
  - Middleware Next.js / API Guard untuk melindungi rute API dan rute frontend dari akses yang tidak sah (mencegah karyawan mengakses endpoint/halaman admin).

---

## 6. Seluruh Endpoint API yang Dibutuhkan
Berikut daftar endpoint API yang harus dibangun:
- **Autentikasi**:
  - `POST /api/auth/login` - Masuk sistem
  - `POST /api/auth/logout` - Keluar sistem
  - `GET /api/auth/me` - Ambil profil user yang sedang login
  - `PUT /api/auth/password` - Ubah password
- **Karyawan - Absensi**:
  - `POST /api/attendance/check-in` - Absen Masuk / Masuk Lembur
  - `POST /api/attendance/check-out` - Absen Pulang / Pulang Lembur
  - `GET /api/attendance/today` - Status absensi hari ini
  - `GET /api/attendance/history` - Riwayat kehadiran karyawan
- **Karyawan - Pengajuan**:
  - `GET /api/leaves` - Daftar pengajuan izin/sakit/cuti saya
  - `POST /api/leaves` - Buat pengajuan baru
- **Admin - Monitoring & Koreksi**:
  - `GET /api/admin/attendance/monitoring` - Monitoring absensi harian seluruh karyawan
  - `POST /api/admin/attendance/correct` - Koreksi absensi manual oleh admin
- **Admin - Persetujuan Pengajuan**:
  - `GET /api/admin/leaves` - Daftar semua pengajuan masuk
  - `PATCH /api/admin/leaves/[id]` - Setujui atau tolak pengajuan
- **Admin - Manajemen Karyawan**:
  - `GET /api/admin/employees` - Daftar karyawan
  - `POST /api/admin/employees` - Tambah karyawan baru
  - `PUT /api/admin/employees/[id]` - Edit data karyawan
  - `DELETE /api/admin/employees/[id]` - Nonaktifkan / Hapus karyawan
- **Admin - Pengaturan Master Data (Jadwal, GPS, Hari Libur)**:
  - `GET /api/admin/schedules` & `PUT /api/admin/schedules`
  - `GET /api/admin/gps` & CRUD `POST/PUT/DELETE /api/admin/gps/[id]`
  - `GET /api/admin/holidays` & CRUD `POST/PUT/DELETE /api/admin/holidays/[id]`
- **Admin - Kuis & Laporan**:
  - `GET /api/admin/quizzes` & manajemen pertanyaan
  - `GET /api/admin/reports` - Rekap laporan absensi & ekspor data

---

## 7. Kebutuhan Service Layer
Untuk menjaga arsitektur tetap bersih, terstruktur, dan mudah diuji, business logic tidak boleh diletakkan langsung di dalam Next.js Route Handlers (`route.ts`). Service layer akan ditempatkan di folder `src/services/`:
- `auth.service.ts`: Logika autentikasi, verifikasi password, dan pembuatan token/sesi.
- `attendance.service.ts`: Logika validasi GPS, jam kerja, kalkulasi keterlambatan, dan pencatatan absensi.
- `leave.service.ts`: Logika pengajuan dan alur persetujuan cuti/izin.
- `employee.service.ts`: Manajemen data pegawai.
- `master.service.ts`: Pengelolaan jadwal kerja, GPS kantor, dan hari libur.
- `report.service.ts`: Pembuatan rekapitulasi laporan kehadiran.
- **Validasi Zod**: Seluruh input dari client wajib divalidasi menggunakan skema Zod di setiap service/endpoint sebelum diproses ke database.

---

## 8. Potensi Masalah Integrasi Frontend dan Backend
1. **State Asinkronus vs Mock Lokal**: Frontend saat ini menggunakan data sinkronus instan. Perubahan ke API asinkronus memerlukan penambahan state loading, error handling, serta migrasi dari mock data ke pemanggilan API (menggunakan `fetch` atau TanStack Query).
2. **Format Data & Tanggal**: Keselarasan format tanggal (`YYYY-MM-DD`, ISO string), format waktu (`HH:mm`), serta struktur JSON response antara backend dan frontend harus dirancang persis agar komponen UI tidak mengalami error/undefined.
3. **Validasi GPS Client-Side & Server-Side**: Perhitungan jarak antara koordinat GPS perangkat karyawan dengan titik kantor harus divalidasi dengan cermat di backend agar aman dari manipulasi klien.

---

## 9. Urutan Implementasi Backend Berdasarkan Prioritas
1. **Prioritas 1**: Perancangan dan pembuatan skema database Prisma (`prisma/schema.prisma`) beserta migrasi SQLite.
2. **Prioritas 2**: Pembuatan Zod validation schemas dan Service Layer fondasi (`auth.service.ts`).
3. **Prioritas 3**: Implementasi Endpoint Autentikasi (`/api/auth/...`) dan Middleware Proteksi.
4. **Prioritas 4**: Implementasi Service & API Absensi Karyawan (`/api/attendance/...`).
5. **Prioritas 5**: Implementasi Service & API Pengajuan Izin/Sakit/Cuti (`/api/leaves`).
6. **Prioritas 6**: Implementasi Master Data Admin (Jadwal, GPS, Hari Libur).
7. **Prioritas 7**: Implementasi Admin Monitoring, Koreksi Absensi, dan Persetujuan Pengajuan.
8. **Prioritas 8**: Implementasi Manajemen Karyawan dan Laporan Rekapitulasi.
9. **Prioritas 9**: Integrasi frontend dengan backend API secara menyeluruh.
