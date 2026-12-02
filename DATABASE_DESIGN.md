# Desain Basis Data (Database Design)
## Sistem Absensi Karyawan Yayasan Al-Maghfirah

Dokumen ini memuat spesifikasi detail seluruh tabel, tipe data, atribut, constraint, indeks, serta cetak biru skema Prisma (`prisma/schema.prisma`) untuk backend **Sistem Absensi Karyawan Yayasan Al-Maghfirah**.

---

## 1. Standar Tipe Data & Konvensi Naming

- **DBMS**: SQLite (via Prisma ORM v6)
- **Primary Key**: String berbasis `cuid()` untuk mencegah enum/ID collision & kemudahan migrasi distributed system.
- **Waktu & Tanggal**: `DateTime` (tersimpan dalam format ISO-8601 UTC di SQLite).
- **Format Jam**: String `"HH:mm"` (misal: `"08:00"`, `"17:00"`) pada tabel konfigurasi jadwal kerja.
- **Konvensi Naming**:
  - Nama Model / Tabel Prisma: `PascalCase` (contoh: `Employee`, `Attendance`).
  - Nama Field / Kolom: `camelCase` (contoh: `passwordHash`, `jamMasuk`).
  - Relasi & FK: `camelCaseId` (contoh: `employeeId`, `gpsLocationId`).

---

## 2. Kamus Data (Data Dictionary)

### 2.1 Model `Employee` (Karyawan & Admin)
Menyimpan profil akun karyawan dan administrator yayasan.

| Nama Kolom | Tipe Data Prisma | Attributes / Constraints | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id @default(cuid())` | Primary Key |
| `nip` | String | `@unique` | NIP Karyawan (contoh: `YAM-0001`) |
| `name` | String | | Nama Lengkap |
| `email` | String | `@unique` | Alamat Email resmi |
| `passwordHash` | String | | Password terenkripsi (Bcrypt/Argon2) |
| `role` | String | `@default("karyawan")` | Role: `"karyawan"` atau `"admin"` |
| `jabatan` | String | | Jabatan (Staf Program, Admin, Operator) |
| `telepon` | String? | | Nomor WhatsApp / Telepon |
| `jenisKelamin` | String? | | `"Laki-laki"` / `"Perempuan"` |
| `tempatLahir` | String? | | Kota Tempat Lahir |
| `tanggalLahir` | DateTime? | | Tanggal Lahir |
| `agama` | String? | `@default("Islam")` | Agama |
| `alamat` | String? | | Alamat Domisili Karyawan |
| `avatarColor` | String? | | Gradien warna avatar frontend |
| `isActive` | Boolean | `@default(true)` | Status keaktifan akun |
| `deletedAt` | DateTime? | | Timestamp soft delete |
| `createdAt` | DateTime | `@default(now())` | Tanggal pendaftaran |
| `updatedAt` | DateTime | `@updatedAt` | Timestamp pembaruan |

---

### 2.2 Model `GpsLocation` (Titik Absensi GPS Kantor)
Menyimpan koordinat pusat kantor / lokasi cabang / TPQ tempat absensi diperbolehkan.

| Nama Kolom | Tipe Data Prisma | Attributes / Constraints | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id @default(cuid())` | Primary Key |
| `nama` | String | | Nama Lokasi (contoh: "Kantor Pusat") |
| `latitude` | Float | | Koordinat Latitude (contoh: -6.2087634) |
| `longitude` | Float | | Koordinat Longitude (contoh: 106.8455984) |
| `radius` | Int | `@default(100)` | Radius toleransi dalam meter |
| `isActive` | Boolean | `@default(true)` | Lokasi dapat digunakan/tidak |
| `deletedAt` | DateTime? | | Timestamp soft delete |
| `createdAt` | DateTime | `@default(now())` | Tanggal dibuat |
| `updatedAt` | DateTime | `@updatedAt` | Timestamp pembaruan |

---

### 2.3 Model `WorkSchedule` (Jadwal Kerja Karyawan)
Konfigurasi jam masuk, jam pulang, dan toleransi keterlambatan. Bisa bersifat global (default) atau spesifik per karyawan.

| Nama Kolom | Tipe Data Prisma | Attributes / Constraints | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id @default(cuid())` | Primary Key |
| `employeeId` | String? | | FK ke `Employee.id` (null jika jadwal default) |
| `namaJadwal` | String | | Nama konfigurasi jadwal |
| `jamMasuk` | String | | Jam masuk (format `"HH:mm"`, misal `"08:00"`) |
| `jamPulang` | String | | Jam pulang (format `"HH:mm"`, misal `"17:00"`) |
| `toleransiTerlambat`| Int | `@default(15)` | Toleransi keterlambatan (menit) |
| `hariKerja` | String | `@default("Senin - Jumat")` | Keterangan hari kerja |
| `isDefault` | Boolean | `@default(false)` | Flag apakah jadwal default yayasan |
| `deletedAt` | DateTime? | | Timestamp soft delete |
| `createdAt` | DateTime | `@default(now())` | Tanggal dibuat |
| `updatedAt` | DateTime | `@updatedAt` | Timestamp pembaruan |

---

### 2.4 Model `Attendance` (Pencatatan Absensi Utama)
Menyimpan transaksi absensi harian karyawan (masuk, pulang, lembur, koordinat GPS, foto bukti, dan status).

| Nama Kolom | Tipe Data Prisma | Attributes / Constraints | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id @default(cuid())` | Primary Key |
| `employeeId` | String | | FK ke `Employee.id` |
| `gpsLocationId` | String? | | FK ke `GpsLocation.id` |
| `tanggal` | DateTime | | Tanggal Absensi (Pukul 00:00:00) |
| `jamMasuk` | DateTime? | | Timestamp saat tombol Absen Masuk ditekan |
| `jamPulang` | DateTime? | | Timestamp saat tombol Absen Pulang ditekan |
| `jamMasukLembur` | DateTime? | | Timestamp saat Masuk Lembur |
| `jamPulangLembur`| DateTime? | | Timestamp saat Pulang Lembur |
| `latMasuk` | Float? | | Koordinat Lat perangkat saat masuk |
| `longMasuk` | Float? | | Koordinat Long perangkat saat masuk |
| `latPulang` | Float? | | Koordinat Lat perangkat saat pulang |
| `longPulang` | Float? | | Koordinat Long perangkat saat pulang |
| `fotoMasukUrl` | String? | | Path / URL foto selfie saat masuk |
| `fotoPulangUrl` | String? | | Path / URL foto selfie saat pulang |
| `status` | String | | Status (`"hadir"`, `"terlambat"`, `"izin"`, `"sakit"`, `"cuti"`, `"tidak-hadir"`, `"lembur"`, `"libur"`) |
| `keterangan` | String? | | Keterangan tambahan |
| `dikoreksi` | Boolean | `@default(false)` | Flag apakah pernah dikoreksi admin |
| `deletedAt` | DateTime? | | Timestamp soft delete |
| `createdAt` | DateTime | `@default(now())` | Tanggal dibuat |
| `updatedAt` | DateTime | `@updatedAt` | Timestamp pembaruan |

---

### 2.5 Model `AttendanceCorrection` (Log Audit Koreksi Absensi)
Mencatat riwayat pengubahan data absensi karyawan oleh Administrator.

| Nama Kolom | Tipe Data Prisma | Attributes / Constraints | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id @default(cuid())` | Primary Key |
| `attendanceId` | String | | FK ke `Attendance.id` |
| `adminId` | String | | FK ke `Employee.id` (Admin pemproses) |
| `jamMasukLama` | DateTime? | | Jam masuk sebelum koreksi |
| `jamMasukBaru` | DateTime? | | Jam masuk sesudah koreksi |
| `jamPulangLama` | DateTime? | | Jam pulang sebelum koreksi |
| `jamPulangBaru` | DateTime? | | Jam pulang sesudah koreksi |
| `statusLama` | String? | | Status sebelum koreksi |
| `statusBaru` | String? | | Status sesudah koreksi |
| `alasanKoreksi` | String | | Alasan koreksi oleh admin |
| `createdAt` | DateTime | `@default(now())` | Tanggal koreksi dilakukan |

---

### 2.6 Model `LeaveRequest` (Pengajuan Izin, Sakit, & Cuti)
Menyimpan berkas dan status permohonan ketidakhadiran karyawan.

| Nama Kolom | Tipe Data Prisma | Attributes / Constraints | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id @default(cuid())` | Primary Key |
| `employeeId` | String | | FK ke `Employee.id` |
| `approvedById` | String? | | FK ke `Employee.id` (Admin penyetuju) |
| `jenis` | String | | Jenis pengajuan (`"izin"`, `"sakit"`, `"cuti"`) |
| `tanggalMulai` | DateTime | | Tanggal awal izin |
| `tanggalSelesai` | DateTime | | Tanggal akhir izin |
| `durasiHari` | Int | | Jumlah hari kerja |
| `alasan` | String | | Alasan ketidakhadiran |
| `lampiranUrl` | String? | | URL surat dokter / bukti pendukung |
| `status` | String | `@default("pending")` | Status (`"pending"`, `"approved"`, `"rejected"`) |
| `catatanAdmin` | String? | | Catatan respon dari admin |
| `approvedAt` | DateTime? | | Timestamp saat disetujui/ditolak |
| `deletedAt` | DateTime? | | Timestamp soft delete |
| `createdAt` | DateTime | `@default(now())` | Tanggal pengajuan dibuat |
| `updatedAt` | DateTime | `@updatedAt` | Timestamp pembaruan |

---

### 2.7 Model `Holiday` (Manajemen Hari Libur)
Menyimpan hari libur rutin, nasional, maupun khusus yayasan.

| Nama Kolom | Tipe Data Prisma | Attributes / Constraints | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id @default(cuid())` | Primary Key |
| `nama` | String | | Nama hari libur |
| `tanggalMulai` | DateTime | | Tanggal mulai libur |
| `tanggalSelesai` | DateTime | | Tanggal selesai libur |
| `jenis` | String | | Jenis (`"rutin"`, `"nasional"`, `"khusus"`) |
| `keterangan` | String? | | Keterangan libur |
| `deletedAt` | DateTime? | | Timestamp soft delete |
| `createdAt` | DateTime | `@default(now())` | Tanggal dibuat |
| `updatedAt` | DateTime | `@updatedAt` | Timestamp pembaruan |

---

### 2.8 Model `Quiz` (Bank Soal Kuis Sejarah Islam)
Soal kuis interaktif yang ditampilkan saat karyawan melakukan Absen Pulang.

| Nama Kolom | Tipe Data Prisma | Attributes / Constraints | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id @default(cuid())` | Primary Key |
| `pertanyaan` | String | | Teks Soal |
| `opsiA` | String | | Pilihan Jawaban A |
| `opsiB` | String | | Pilihan Jawaban B |
| `opsiC` | String | | Pilihan Jawaban C |
| `opsiD` | String | | Pilihan Jawaban D |
| `kunci` | String | | Kunci Jawaban (`"A"`, `"B"`, `"C"`, `"D"`) |
| `pembahasan` | String | | Pembahasan jawaban |
| `status` | String | `@default("aktif")` | Status (`"aktif"`, `"nonaktif"`) |
| `deletedAt` | DateTime? | | Timestamp soft delete |
| `createdAt` | DateTime | `@default(now())` | Tanggal dibuat |
| `updatedAt` | DateTime | `@updatedAt` | Timestamp pembaruan |

---

### 2.9 Model `QuizSubmission` (Riwayat Pengerjaan Kuis)
Menyimpan hasil jawaban kuis karyawan untuk analisis statistik admin.

| Nama Kolom | Tipe Data Prisma | Attributes / Constraints | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id @default(cuid())` | Primary Key |
| `quizId` | String | | FK ke `Quiz.id` |
| `employeeId` | String | | FK ke `Employee.id` |
| `attendanceId` | String? | | FK ke `Attendance.id` (Opsional) |
| `jawaban` | String | | Pilihan karyawan (`"A"`, `"B"`, `"C"`, `"D"`) |
| `isBenar` | Boolean | | `true` jika jawaban sesuai kunci |
| `tanggal` | DateTime | `@default(now())` | Tanggal pengerjaan |
| `createdAt` | DateTime | `@default(now())` | Timestamp dibuat |

---

## 3. Strategi Pengindeksan & Unique Constraints

1. **Unique Constraints**:
   - `Employee`: `nip` (mencegah duplikasi NIP).
   - `Employee`: `email` (mencegah duplikasi Email).
   - `Attendance`: `[employeeId, tanggal]` (memastikan 1 karyawan hanya memiliki 1 catatan absensi utama per tanggal kalender).
2. **Indeks Performa Database**:
   - `Attendance(tanggal, status)`: Untuk mempercepat query monitoring absensi harian dan statistik dashboard admin.
   - `Attendance(employeeId, tanggal)`: Untuk pencarian riwayat absensi per karyawan.
   - `LeaveRequest(employeeId, status)`: Untuk query riwayat pengajuan izin karyawan.
   - `LeaveRequest(status)`: Untuk filter antrean persetujuan admin.
   - `QuizSubmission(employeeId, tanggal)`: Untuk statistik hasil kuis.

---

## 4. Cetak Biru Skema Prisma (`prisma/schema.prisma`)

*(Skema di bawah ini adalah cetak biru resmi yang siap diterapkan setelah persetujuan)*

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Employee {
  id            String    @id @default(cuid())
  nip           String    @unique
  name          String
  email         String    @unique
  passwordHash  String
  role          String    @default("karyawan") // "karyawan" | "admin"
  jabatan       String
  telepon       String?
  jenisKelamin  String?   // "Laki-laki" | "Perempuan"
  tempatLahir   String?
  tanggalLahir  DateTime?
  agama         String?   @default("Islam")
  alamat        String?
  avatarColor   String?
  isActive      Boolean   @default(true)
  deletedAt     DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Relasi
  attendances            Attendance[]
  leaveRequests          LeaveRequest[]          @relation("EmployeeLeaveRequests")
  approvedLeaves         LeaveRequest[]          @relation("AdminApprovedLeaves")
  attendanceCorrections  AttendanceCorrection[]  @relation("AdminCorrections")
  workSchedules          WorkSchedule[]
  quizSubmissions        QuizSubmission[]

  @@map("employees")
}

model GpsLocation {
  id        String    @id @default(cuid())
  nama      String
  latitude  Float
  longitude Float
  radius    Int       @default(100) // dalam meter
  isActive  Boolean   @default(true)
  deletedAt DateTime?
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  attendances Attendance[]

  @@map("gps_locations")
}

model WorkSchedule {
  id                 String    @id @default(cuid())
  employeeId         String?
  employee           Employee? @relation(fields: [employeeId], references: [id], onDelete: Cascade)
  namaJadwal         String
  jamMasuk           String    // "08:00"
  jamPulang          String    // "17:00"
  toleransiTerlambat Int       @default(15) // menit
  hariKerja          String    @default("Senin - Jumat")
  isDefault          Boolean   @default(false)
  deletedAt          DateTime?
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt

  @@map("work_schedules")
}

model Attendance {
  id              String       @id @default(cuid())
  employeeId      String
  employee        Employee     @relation(fields: [employeeId], references: [id], onDelete: Restrict)
  gpsLocationId   String?
  gpsLocation     GpsLocation? @relation(fields: [gpsLocationId], references: [id], onDelete: SetNull)

  tanggal         DateTime     // 2026-11-23 00:00:00
  jamMasuk        DateTime?
  jamPulang       DateTime?
  jamMasukLembur  DateTime?
  jamPulangLembur DateTime?

  latMasuk        Float?
  longMasuk       Float?
  latPulang       Float?
  longPulang      Float?

  fotoMasukUrl    String?
  fotoPulangUrl   String?

  status          String       // "hadir", "terlambat", "izin", "sakit", "cuti", "tidak-hadir", "lembur", "libur"
  keterangan      String?
  dikoreksi       Boolean      @default(false)
  deletedAt       DateTime?
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt

  corrections     AttendanceCorrection[]
  quizSubmissions QuizSubmission[]

  @@unique([employeeId, tanggal])
  @@index([tanggal, status])
  @@index([employeeId, tanggal])
  @@map("attendances")
}

model AttendanceCorrection {
  id             String     @id @default(cuid())
  attendanceId   String
  attendance     Attendance @relation(fields: [attendanceId], references: [id], onDelete: Cascade)
  adminId        String
  admin          Employee   @relation("AdminCorrections", fields: [adminId], references: [id], onDelete: Restrict)

  jamMasukLama   DateTime?
  jamMasukBaru   DateTime?
  jamPulangLama  DateTime?
  jamPulangBaru  DateTime?
  statusLama     String?
  statusBaru     String?
  alasanKoreksi  String
  createdAt      DateTime   @default(now())

  @@map("attendance_corrections")
}

model LeaveRequest {
  id           String    @id @default(cuid())
  employeeId   String
  employee     Employee  @relation("EmployeeLeaveRequests", fields: [employeeId], references: [id], onDelete: Restrict)
  approvedById String?
  approvedBy   Employee? @relation("AdminApprovedLeaves", fields: [approvedById], references: [id], onDelete: SetNull)

  jenis        String    // "izin", "sakit", "cuti"
  tanggalMulai DateTime
  tanggalSelesai DateTime
  durasiHari   Int
  alasan       String
  lampiranUrl  String?
  status       String    @default("pending") // "pending", "approved", "rejected"
  catatanAdmin String?
  approvedAt   DateTime?
  deletedAt    DateTime?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  @@index([employeeId, status])
  @@index([status])
  @@map("leave_requests")
}

model Holiday {
  id             String    @id @default(cuid())
  nama           String
  tanggalMulai   DateTime
  tanggalSelesai DateTime
  jenis          String    // "rutin", "nasional", "khusus"
  keterangan     String?
  deletedAt      DateTime?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  @@map("holidays")
}

model Quiz {
  id          String    @id @default(cuid())
  pertanyaan  String
  opsiA       String
  opsiB       String
  opsiC       String
  opsiD       String
  kunci       String    // "A" | "B" | "C" | "D"
  pembahasan  String
  status      String    @default("aktif") // "aktif", "nonaktif"
  deletedAt   DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  submissions QuizSubmission[]

  @@map("quizzes")
}

model QuizSubmission {
  id           String      @id @default(cuid())
  quizId       String
  quiz         Quiz        @relation(fields: [quizId], references: [id], onDelete: Restrict)
  employeeId   String
  employee     Employee    @relation(fields: [employeeId], references: [id], onDelete: Restrict)
  attendanceId String?
  attendance   Attendance? @relation(fields: [attendanceId], references: [id], onDelete: SetNull)

  jawaban      String      // "A" | "B" | "C" | "D"
  isBenar      Boolean
  tanggal      DateTime    @default(now())
  createdAt    DateTime    @default(now())

  @@index([employeeId, tanggal])
  @@map("quiz_submissions")
}
```
