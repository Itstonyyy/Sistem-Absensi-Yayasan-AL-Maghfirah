# Analisis Relasi & Integritas Basis Data
## Sistem Absensi Karyawan Yayasan Al-Maghfirah

Dokumen ini memuat penjelasan mendalam mengenai aturan relasi antar entitas, tindakan foreign key (Referential Actions), verifikasi normalisasi data (3NF), serta pertimbangan keamanan dan integritas basis data untuk **Sistem Absensi Karyawan Yayasan Al-Maghfirah**.

---

## 1. Pemetaan Relasi & Kebijakan Foreign Key

Setiap relasi antartabel dikonfigurasi dengan *referential action* yang tepat untuk mencegah kebocoran atau kehilangan data yang tidak disengaja (data corruption).

| Tabel Sumber (Parent) | Tabel Tujuan (Child) | Kolom Foreign Key | Aturan ON DELETE | Aturan ON UPDATE | Alasan & Rasionalisasi |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `Employee` | `Attendance` | `employeeId` | `RESTRICT` | `CASCADE` | Data absensi historis karyawan tidak boleh terhapus secara sengaja jika akun karyawan dinonaktifkan. Penghapusan karyawan wajib menggunakan *soft delete*. |
| `Employee` | `LeaveRequest` (Pemohon) | `employeeId` | `RESTRICT` | `CASCADE` | Mengamankan rekam jejak pengajuan izin/sakit/cuti karyawan agar tetap ada dalam audit trail. |
| `Employee` (Admin) | `LeaveRequest` (Penyetuju) | `approvedById` | `SET NULL` | `CASCADE` | Jika akun administrator yang menyetujui diarsipkan, data pengajuan tetap valid dengan catatan `approvedById` menjadi `null`. |
| `Employee` (Admin) | `AttendanceCorrection` | `adminId` | `RESTRICT` | `CASCADE` | Mengamankan audit trail koreksi absensi. Admin yang melakukan koreksi tidak boleh dihapus secara hard-delete. |
| `Employee` | `WorkSchedule` | `employeeId` | `CASCADE` | `CASCADE` | Jika jadwal khusus karyawan tertentu dihapus/dibersihkan, konfigurasi jadwal khusus ikut terhapus. |
| `GpsLocation` | `Attendance` | `gpsLocationId` | `SET NULL` | `CASCADE` | Jika lokasi GPS dinonaktifkan/dihapus, data absensi terdahulu yang merujuk pada titik tersebut tetap aman (lokasi ID menjadi `null`). |
| `Attendance` | `AttendanceCorrection` | `attendanceId` | `CASCADE` | `CASCADE` | Log koreksi bersifat melekat pada satu transaksi absensi spesifik. Jika transaksi absensi di-hard-delete, log koreksinya ikut terhapus. |
| `Quiz` | `QuizSubmission` | `quizId` | `RESTRICT` | `CASCADE` | Soal kuis yang pernah dijawab oleh karyawan tidak boleh dihapus dari database demi menjaga integritas data statistik. |

---

## 2. Analisis Normalisasi Basis Data (3NF)

Desain basis data ini telah diverifikasi memenuhi **Bentuk Normal Ketiga (3NF)**:

1. **Bentuk Normal Pertama (1NF)**:
   - Seluruh kolom bersifat atomik (tidak ada array atau objek JSON bersarang dalam satu kolom).
   - Setiap baris dapat diidentifikasi secara unik menggunakan Primary Key `id` berbasis `cuid()`.
2. **Bentuk Normal Kedua (2NF)**:
   - Seluruh atribut non-key memiliki ketergantungan fungsional penuh (*Full Functional Dependency*) pada Primary Key masing-masing tabel. Tidak ada atribut yang hanya bergantung pada sebagian komposit key.
3. **Bentuk Normal Ketiga (3NF)**:
   - Tidak ada ketergantungan transitif (*Transitive Dependency*). Atribut non-key tidak bergantung pada atribut non-key lainnya.
   - *Contoh Penanganan Redundansi*: Informasi nama kantor dan radius tidak disimpan di dalam tabel `Attendance`, melainkan dirujuk via `gpsLocationId` ke tabel `GpsLocation`. Nama karyawan dan jabatan tidak disimpan berulang di tabel `Attendance` maupun `LeaveRequest`, melainkan dirujuk via `employeeId`.

---

## 3. Mekanisme Soft Delete

Untuk mematuhi kebutuhan audit sistem absensi dan pelaporan bulanan yayasan:
- Seluruh entitas utama (`Employee`, `GpsLocation`, `WorkSchedule`, `Attendance`, `LeaveRequest`, `Holiday`, `Quiz`) memiliki kolom `deletedAt DateTime?`.
- Apabila terjadi operasi penghapusan data (misal: menghapus karyawan atau menghapus titik GPS), backend service tidak akan menjalankan query `DELETE FROM ...`, melainkan melakukan query `UPDATE ... SET deletedAt = NOW()`.
- Rangkaian query `SELECT` pada Service Layer secara otomatis memfilter record dengan constraint `WHERE deletedAt IS NULL`.

---

## 4. Keamanan & Integritas Data

1. **Keamanan Autentikasi**:
   - Kolom `passwordHash` pada tabel `Employee` hanya menyimpan hash password menggunakan algoritma terenkripsi (Bcrypt dengan salt factor minimum 10). Password plain-text **tidak pernah** disimpan dalam database.
2. **Pencegahan Double-Absen (Concurrency & Race Condition)**:
   - Unique constraint `@@unique([employeeId, tanggal])` pada tabel `Attendance` menjamin bahwa seorang karyawan secara fisik hanya memiliki 1 baris transaksi absensi per tanggal kalender.
3. **Validasi Geofencing (GPS)**:
   - Perhitungan koordinat `latMasuk` & `longMasuk` terhadap `latitude` & `longitude` pada `GpsLocation` dihitung secara ketat menggunakan rumus *Haversine* di Service Layer backend, sehingga tidak bergantung pada klaim perangkat klien semata.
4. **Validasi Toleransi Keterlambatan**:
   - Status absensi (`"hadir"` vs `"terlambat"`) dihitung secara otomatis oleh `attendance.service.ts` dengan membandingkan `jamMasuk` aktual terhadap `WorkSchedule.jamMasuk` + `WorkSchedule.toleransiTerlambat`.

---

## 5. Pemetaan Fitur PRD / Frontend ke Tabel Basis Data

| Rute / Fitur Frontend | Modul UI / Screen | Tabel Utama yang Terlibat |
| :--- | :--- | :--- |
| **Login & Auth** | `LoginScreen.tsx` | `Employee` |
| **Dashboard Karyawan** | `DashboardKaryawan.tsx` | `Attendance`, `Employee`, `WorkSchedule` |
| **Absensi Masuk / Pulang** | `AbsensiScreen.tsx` | `Attendance`, `GpsLocation`, `WorkSchedule`, `QuizSubmission` |
| **Pengajuan Izin/Sakit/Cuti** | `PengajuanScreen.tsx` | `LeaveRequest`, `Employee` |
| **Riwayat Kehadiran** | `RiwayatScreens.tsx` | `Attendance` |
| **Riwayat Pengajuan** | `RiwayatScreens.tsx` | `LeaveRequest` |
| **Profil Saya & Password** | `ProfilScreens.tsx` | `Employee` |
| **Dashboard Admin & Monitoring**| `DashboardAdmin.tsx`, `AdminScreens1.tsx` | `Attendance`, `Employee`, `GpsLocation` |
| **Persetujuan Pengajuan** | `AdminScreens1.tsx` | `LeaveRequest`, `Employee` |
| **Koreksi Absensi** | `AdminScreens1.tsx` | `Attendance`, `AttendanceCorrection`, `Employee` |
| **Master Karyawan** | `AdminScreens2.tsx` | `Employee` |
| **Bank Soal & Statistik Kuis** | `AdminScreens2.tsx` | `Quiz`, `QuizSubmission`, `Employee` |
| **Manajemen Hari Libur** | `AdminScreens3.tsx` | `Holiday` |
| **Jadwal Kerja** | `AdminScreens3.tsx` | `WorkSchedule`, `Employee` |
| **Lokasi GPS Kantor** | `AdminScreens3.tsx` | `GpsLocation` |
| **Laporan & Rekap** | `AdminScreens3.tsx` | `Attendance`, `LeaveRequest`, `Employee` |
