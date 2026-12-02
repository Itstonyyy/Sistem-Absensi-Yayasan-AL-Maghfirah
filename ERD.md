# Entity Relationship Diagram (ERD)
## Sistem Absensi Karyawan Yayasan Al-Maghfirah

Dokumen ini memuat visualisasi dan penjelasan diagram hubungan antar entitas (Entity Relationship Diagram) untuk backend **Sistem Absensi Karyawan Yayasan Al-Maghfirah**.

---

## 1. Diagram ERD (Mermaid Format)

```mermaid
erDiagram
    Employee ||--o{ Attendance : "memiliki"
    Employee ||--o{ LeaveRequest : "mengajukan"
    Employee ||--o{ LeaveRequest : "menyetujui/menolak (Admin)"
    Employee ||--o{ AttendanceCorrection : "mengoreksi (Admin)"
    Employee ||--o{ WorkSchedule : "memiliki jadwal khusus"
    Employee ||--o{ QuizSubmission : "mengerjakan"

    GpsLocation ||--o{ Attendance : "menjadi titik acuan"

    Attendance ||--o{ AttendanceCorrection : "memiliki riwayat koreksi"
    Attendance ||--o| QuizSubmission : "terkait saat absen pulang"

    Quiz ||--o{ QuizSubmission : "dijawab dalam"

    Employee {
        string id PK
        string nip UK
        string name
        string email UK
        string passwordHash
        enum role
        string jabatan
        string telepon
        enum jenisKelamin
        string tempatLahir
        datetime tanggalLahir
        string agama
        string alamat
        string avatarColor
        boolean isActive
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    GpsLocation {
        string id PK
        string nama
        float latitude
        float longitude
        int radius
        boolean isActive
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    WorkSchedule {
        string id PK
        string employeeId FK "Nullable (null = global default)"
        string namaJadwal
        string jamMasuk
        string jamPulang
        int toleransiTerlambat
        string hariKerja
        boolean isDefault
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    Attendance {
        string id PK
        string employeeId FK
        string gpsLocationId FK "Nullable"
        datetime tanggal UK_Composite
        datetime jamMasuk
        datetime jamPulang
        datetime jamMasukLembur
        datetime jamPulangLembur
        float latMasuk
        float longMasuk
        float latPulang
        float longPulang
        string fotoMasukUrl
        string fotoPulangUrl
        enum status
        string keterangan
        boolean dikoreksi
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    AttendanceCorrection {
        string id PK
        string attendanceId FK
        string adminId FK
        datetime jamMasukLama
        datetime jamMasukBaru
        datetime jamPulangLama
        datetime jamPulangBaru
        string statusLama
        string statusBaru
        string alasanKoreksi
        datetime createdAt
    }

    LeaveRequest {
        string id PK
        string employeeId FK
        string approvedById FK "Nullable"
        enum jenis
        datetime tanggalMulai
        datetime tanggalSelesai
        int durasiHari
        string alasan
        string lampiranUrl
        enum status
        string catatanAdmin
        datetime approvedAt
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    Holiday {
        string id PK
        string nama
        datetime tanggalMulai
        datetime tanggalSelesai
        enum jenis
        string keterangan
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    Quiz {
        string id PK
        string pertanyaan
        string opsiA
        string opsiB
        string opsiC
        string opsiD
        string kunci
        string pembahasan
        enum status
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    QuizSubmission {
        string id PK
        string quizId FK
        string employeeId FK
        string attendanceId FK "Nullable"
        string jawaban
        boolean isBenar
        datetime tanggal
        datetime createdAt
    }
```

---

## 2. Rincian Entitas & Kardinalitas Relasi

| Entitas Asal | Entitas Tujuan | Jenis Relasi | Deskripsi Relasi |
| :--- | :--- | :---: | :--- |
| `Employee` | `Attendance` | `1 : N` | Satu karyawan dapat memiliki banyak catatan absensi harian. |
| `Employee` | `LeaveRequest` (Pemohon) | `1 : N` | Satu karyawan dapat mengajukan banyak permohonan izin/sakit/cuti. |
| `Employee` (Admin) | `LeaveRequest` (Penyetuju) | `1 : N` | Satu admin dapat menyetujui/menolak banyak pengajuan cuti karyawan. |
| `Employee` (Admin) | `AttendanceCorrection` | `1 : N` | Satu admin dapat melakukan banyak audit koreksi absensi. |
| `Employee` | `WorkSchedule` | `1 : N` | Satu karyawan dapat ditetapkan jadwal kerja khusus (opsional). |
| `Employee` | `QuizSubmission` | `1 : N` | Satu karyawan dapat menjawab kuis harian berkali-kali (1x per hari). |
| `GpsLocation` | `Attendance` | `1 : N` | Satu titik lokasi GPS kantor dapat menjadi titik acuan banyak absensi. |
| `Attendance` | `AttendanceCorrection` | `1 : N` | Satu baris data absensi dapat memiliki log histori koreksi oleh admin. |
| `Attendance` | `QuizSubmission` | `1 : 1` / `1 : 0..1` | Absen pulang karyawan mencatat 1 submission kuis harian. |
| `Quiz` | `QuizSubmission` | `1 : N` | Satu pertanyaan kuis dapat dijawab oleh banyak karyawan. |

---

## 3. Matriks Hak Akses & Integritas Entitas

1. **Employee (Pengguna)**:
   - Role `admin` memiliki wewenang mengelola master data (`GpsLocation`, `WorkSchedule`, `Holiday`, `Quiz`), menyetujui `LeaveRequest`, serta melakukan koreksi di `AttendanceCorrection`.
   - Role `karyawan` hanya dapat membuat `Attendance`, `LeaveRequest`, dan `QuizSubmission` milik dirinya sendiri.
2. **Audit Trail**:
   - Perubahan data absensi sensitif wajib tercatat pada `AttendanceCorrection` dan tidak boleh langsung ditimpa tanpa riwayat audit.
3. **Soft Delete**:
   - Entitas utama (`Employee`, `GpsLocation`, `WorkSchedule`, `Attendance`, `LeaveRequest`, `Holiday`, `Quiz`) menerapkan soft delete via kolom `deletedAt` untuk menjaga keutuhan laporan rekapitulasi historis.
