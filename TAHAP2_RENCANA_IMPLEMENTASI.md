# Tahap 2: Rencana Implementasi Attendance Correction Module

## Ringkasan Audit (Tahap 1)
- Schema `attendance_corrections` di database **INCOMPLETE** - missing `tanggal`, `jenisKoreksi` enum, `status` field
- Frontend `AdminScreens1.tsx:KoreksiAbsensi()` menggunakan **DUMMY DATA** - tidak ada API calls
- Tidak ada mekanisme WhatsApp confirmation di codebase
- Tidak ada implementasi AttendanceEvent di codebase
- Pola `createAdminActivityLog` di `leave.service.ts` adalah **FUNCTION PRIVATE** (tidak diekspor)

---

## 1. Perubahan Database Schema

### File: `prisma/schema.prisma`

**Model yang ada (diperkecil):**
```prisma
model attendance_corrections {
  id          String   @id @default(cuid())
  attendanceId String
  adminId     String
  jenisKoreksi String
  deskripsi   String?
  status      String
  createdAt   DateTime
  updatedAt   DateTime
}
```

**Perubahan yang diperlukan:**
1. Tambah field `tanggal` (Date) - tanggal yang dikoreksi
2. Buat enum `JenisKoreksi` dengan 6 tipe:
   - `koreksi_masuk`
   - `koreksi_pulang`
   - `koreksi_keduanya`
   - `koreksi_masuk_lembur`
   - `koreksi_pulang_lembur`
   - `koreksi_lembur_keduanya`
3. Tambah field `status` dengan enum: `pending`, `approved`, `rejected`
4. Tambah field `catatanAdmin` (String?) - untuk komentar admin
5. Tambah field `approvedAt` (DateTime?) - timestamp persetujuan
6. Tambah field `approvedById` (String?) - admin yang menyetujui
7. Tambah relate ke `attendances`, `employees`

**Schema yang disarankan:**
```prisma
enum JenisKoreksi {
  koreksi_masuk
  koreksi_pulang
  koreksi_keduanya
  koreksi_masuk_lembur
  koreksi_pulang_lembur
  koreksi_lembur_keduanya
}

enum AttendanceCorrectionStatus {
  pending
  approved
  rejected
}

model attendance_corrections {
  id            String   @id @default(cuid())
  tanggal       DateTime
  attendanceId  String
  adminId       String
  jenisKoreksi  JenisKoreksi
  deskripsi     String?
  status        AttendanceCorrectionStatus @default(pending)
  catatanAdmin  String?
  approvedAt    DateTime?
  approvedById  String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@map("attendance_corrections")
}
```

**Perintah:**
```bash
npm run db:push  # Setelah schema diupdate dan migrasi dibuat
```

---

## 2. API Endpoints yang Diperlukan

### Lokasi: `src/app/api/attendance-corrections/`

#### 2.1 GET /api/attendance-corrections
**Purpose:** Daftar koreksi absensi (untuk admin)
- Query params: `status`, `jenisKoreksi`, `page`, `limit`
- Auth: Role ADMIN only
- Response: Pagination response

#### 2.2 GET /api/attendance-corrections/[id]
**Purpose:** Detail koreksi absensi
- Auth: Role ADMIN only
- Response: Detail koreksi dengan data attendance dan employee

#### 2.3 POST /api/attendance-corrections
**Purpose:** Buat permintaan koreksi
- Body: `attendanceId`, `tanggal`, `jenisKoreksi`, `deskripsi`
- Auth: Role EMPLOYEE only
- Validasi: Hanya dapat koreksi untuk attendance yang dimilikinya
- Respons: Buat admin activity log

#### 2.4 PUT /api/attendance-corrections/[id]/status
**Purpose:** Setujui/tolak koreksi (admin action)
- Body: `status`, `catatanAdmin`, `alasanPenolakan`
- Auth: Role ADMIN only
- Respons: Update attendance, buat admin activity log

---

## 3. Validation Schemas

### File: `src/validations/attendance.validation.ts`

**Tipe data yang didefinisikan:**
```typescript
export const ATTENDANCE_JENIS_KOREKSI_OPTIONS = [
  'koreksi_masuk',
  'koreksi_pulang', 
  'koreksi_keduanya',
  'koreksi_masuk_lembur',
  'koreksi_pulang_lembur',
  'koreksi_lembur_keduanya'
] as const;

export const ATTENDANCE_CORRECTION_STATUS_OPTIONS = ['pending', 'approved', 'rejected'] as const;
```

**Schema:**
```typescript
export const createAttendanceCorrectionSchema = z.object({
  attendanceId: z.string().cuid('ID kehadiran tidak valid'),
  tanggal: z.string().transform((val) => new Date(val)),
  jenisKoreksi: z.enum(ATTENDANCE_JENIS_KOREKSI_OPTIONS),
  deskripsi: z.string().min(1, 'Deskripsi wajib diisi').max(500, 'Maksimal 500 karakter'),
});

export const updateAttendanceCorrectionSchema = z.object({
  status: z.enum(ATTENDANCE_CORRECTION_STATUS_OPTIONS),
  catatanAdmin: z.string().max(500, 'Catatan admin terlalu panjang').optional(),
  alasanPenolakan: z.string().max(500, 'Alasan penolakan terlalu panjang').optional(),
});
```

---

## 4. Service Functions

### File: `src/services/attendance-correction.service.ts` (BARU)

**Fungsi utama:**
```typescript
// 1. Get all attendance corrections (admin)
export async function getAttendanceCorrections(params: {
  status?: AttendanceCorrectionStatus;
  jenisKoreksi?: JenisKoreksi;
  page?: number;
  limit?: number;
})

// 2. Get correction by ID
export async function getAttendanceCorrectionById(id: string)

// 3. Create correction request
export async function createAttendanceCorrection(input: CreateAttendanceCorrectionInput & { employeeId: string })

// 4. Update correction status
export async function updateAttendanceCorrectionStatus(id: string, adminId: string, input: UpdateAttendanceCorrectionInput)

// 5. Export createAdminActivityLog (dari leave.service.ts)
export async function createAdminActivityLog(params: {
  adminId: string;
  actionType: string;
  entityId: string;
  entityType: string;
  action: string;
  reason?: string;
  notes?: string;
  metadata?: any;
})
```

---

## 5. Frontend Integration

### File: `src/components/absensi/screens/AdminScreens1.tsx`

**Perubahan pada `KoreksiAbsensi()` function (baris 660-849):**

1. Ganti dummy data dengan fetch API:
```typescript
const { data: koreksiList, isLoading, error } = useQuery({
  queryKey: ['attendance-corrections'],
  queryFn: () => fetchAttendanceCorrections(),
});
```

2. State management untuk modal detail & action:
```typescript
const [selectedKoreksi, setSelectedKoreksi] = useState<AttendanceCorrection | null>(null);
const [showDetailModal, setShowDetailModal] = useState(false);
```

3. Handler untuk approve/reject:
```typescript
const handleApprove = async (id: string, catatanAdmin: string) => {...}
const handleReject = async (id: string, alasanPenolakan: string) => {...}
```

### File: `src/components/absensi/shared/api.ts`

**Tambah endpoint API:**
```typescript
export const attendanceCorrectionApi = {
  getAll: (params?: any) => fetch('/api/attendance-corrections', { method: 'GET', params }),
  getById: (id: string) => fetch(`/api/attendance-corrections/${id}`),
  create: (data: any) => fetch('/api/attendance-corrections', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id: string, data: any) => fetch(`/api/attendance-corrections/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),
};
```

---

## 6. 6 Jenis Koreksi - Detil Desain

| Jenis | Deskripsi | Field yang Diubah |
|-------|-----------|-------------------|
| **koreksi_masuk** | Perbaiki waktu masuk | `checkIn` di tabel attendances |
| **koreksi_pulang** | Perbaiki waktu pulang | `checkOut` di tabel attendances |
| **koreksi_keduanya** | Perbaiki masuk dan pulang | `checkIn`, `checkOut` |
| **koreksi_masuk_lembur** | Tambah/Perbaiki masuk & lembur | `checkIn`, `overtimeStart`, `overtimeEnd` |
| **koreksi_pulang_lembur** | Perbaiki pulang & lembur | `checkOut`, `overtimeStart`, `overtimeEnd` |
| **koreksi_lembur_keduanya** | Tambahkan lembur | `overtimeStart`, `overtimeEnd` |

**Logika Validasi:**
- Hanya bisa koreksi untuk attendance yang `dikoreksi = true` oleh sistem (misal: absensi terlewat jam minimal)
- atau koreksi yang diajukan oleh karyawan

---

## 7. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| Konflik data attendance | Data tidak konsisten | Transaksi database, lock row saat update |
| Double approval | Perubahan ganda | Status workflow yang ketat (pending → approved/rejected) |
| Penyalahgunaan koreksi oleh admin | Data tidak valid | Audit trail dengan activity logs, notifikasi ke karyawan |
| Mass correction request | Overload sistem | Rate limiting, batch processing |

---

## 8. Skenario Pengujian

### Unit Tests
1. **Attendance Correction Service**
   - `createAttendanceCorrection` - berhasil, gagal (attendance tidak ditemukan)
   - `updateAttendanceCorrectionStatus` - approve, reject, gagal (status sudah final)

2. **Validation**
   - Schema validasi untuk 6 jenis koreksi
   - Validasi deskripsi maksimal 500 karakter

### Integration Tests
1. Flow complete: Karyawan ajukan koreksi → Admin setujui → Data attendance update
2. Flow penolakan: Karyawan ajukan koreksi → Admin tolak → Status rejected, tidak ada change data attendance

### E2E Tests
1. Admin dapat melihat daftar koreksi di halaman "Koreksi Absensi"
2. Admin dapat click "Detail" dan melihat informasi lengkap
3. Admin dapat "Setujui" dengan catatan
4. Admin dapat "Tolak" dengan alasan penolakan

---

## 9. Checklist Implementasi

### Tahap 2A: Database & Backend
- [ ] Update `prisma/schema.prisma` dengan field terbaru
- [ ] Run `npm run db:push`
- [ ] Export `createAdminActivityLog` dari `attendance-correction.service.ts`
- [ ] Buat file `src/services/attendance-correction.service.ts`
- [ ] Buat file `src/validations/attendance.validation.ts`
- [ ] Buat API route `src/app/api/attendance-corrections/route.ts`
- [ ] Buat API route `src/app/api/attendance-corrections/[id]/route.ts`
- [ ] Buat API route `src/app/api/attendance-corrections/[id]/status/route.ts`

### Tahap 2B: Frontend
- [ ] Update `src/components/absensi/shared/api.ts`
- [ ] Update `KoreksiAbsensi()` di `AdminScreens1.tsx`
- [ ] Buat komponen `AttendanceCorrectionDetailModal`
- [ ] Buat komponen `AttendanceCorrectionForm` (untuk karyawan input koreksi di halaman riwayat mereka)

### Tahap 2C: Testing
- [ ] Unit tests untuk service functions
- [ ] Unit tests untuk validation schemas
- [ ] Integration tests untuk API endpoints

---

## 10. File Change Summary

**Baru Dibuat:**
- `src/services/attendance-correction.service.ts`
- `src/validations/attendance.validation.ts`
- `src/app/api/attendance-corrections/route.ts`
- `src/app/api/attendance-corrections/[id]/route.ts`
- `src/app/api/attendance-corrections/[id]/status/route.ts`

**Diubah:**
- `prisma/schema.prisma` - tambah model & enum
- `src/components/absensi/screens/AdminScreens1.tsx` - ganti dummy data dengan API calls
- `src/components/absensi/shared/api.ts` - tambah endpoint

**Ekspor Baru:**
- Dari `leave.service.ts`: `createAdminActivityLog` (perlu diekspor)
- Dari `attendance-correction.service.ts`: Semua fungsi service baru