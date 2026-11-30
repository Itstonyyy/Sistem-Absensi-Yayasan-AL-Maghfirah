# Tahap 2: Rencana Implementasi Dashboard & Statistics Feature

## Ringkasan Audit (Tahap 1)
- DashboardAdmin.tsx menggunakan **HARDCODED VALUES** untuk KPI cards (lines 65-71)
- StatistikKuis component sudah menggunakan **API CALLS** ke `/api/admin/quizzes/stats`
- API `/api/admin/monitoring` sudah mengembalikan data statistik kehadiran
- Tidak ada data antarmuka antara DashboardAdmin dan API monitoring

---

## 1. KPI Cards yang Perlu Diperbarui

### File: `src/components/absensi/screens/DashboardAdmin.tsx`

**KPI Cards yang ada (lines 65-71):**
- Total Karyawan: 72 (hardcoded)
- Hadir Hari Ini: 58 (hardcoded)
- Terlambat: 6 (hardcoded)
- Tidak Hadir: 8 (hardcoded)
- Pengajuan Izin: 5 (hardcoded)
- Pengajuan Sakit: 3 (hardcoded)
- Pengajuan Cuti: 4 (hardcoded)

**API yang tersedia:**
- `/api/admin/monitoring` - Mengembalikan `data`, `stats`, `total`
  - `stats` berisi: `{ label, value, icon, tone }` untuk total, hadir, terlambat, tidak-hadir
- `/api/admin/leave-requests` (perlu dicek jika ada)

---

## 2. Service Functions yang Diperlukan

### File: `src/app/api/admin/monitoring/route.ts` (UDAH ADA)

API ini sudah ada dan mengembalikan:
```json
{
  "data": [...],
  "stats": [
    { "label": "Total Karyawan", "value": 10, ... },
    { "label": "Hadir Hari Ini", "value": 8, ... },
    { "label": "Terlambat", "value": 1, ... },
    { "label": "Tidak Hadir", "value": 1, ... }
  ],
  "total": 10
}
```

### File: `src/app/api/admin/leave-requests/route.ts` (PERLU DICHECK)

API untuk mendapatkan statistik pengajuan izin/sakit/cuti.

---

## 3. Perubahan yang Diperlukan pada DashboardAdmin.tsx

### Langkah 1: Tambahkan State Management untuk KPI
```typescript
const [kpiStats, setKpiStats] = React.useState<{
  totalKaryawan: number;
  hadir: number;
  terlambat: number;
  tidakHadir: number;
  izin: number;
  sakit: number;
  cuti: number;
} | null>(null);
```

### Langkah 2: Fetch Data dari API Monitoring
```typescript
React.useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/admin/monitoring?tanggal=today');
      const data = await response.json();
      setKpiStats({
        totalKaryawan: data.total,
        hadir: data.stats.find(s => s.label === 'Hadir Hari Ini')?.value || 0,
        terlambat: data.stats.find(s => s.label === 'Terlambat')?.value || 0,
        tidakHadir: data.stats.find(s => s.label === 'Tidak Hadir')?.value || 0,
        izin: 0, // Perlu fetch dari API leave-requests
        sakit: 0,
        cuti: 0,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };
  fetchDashboardData();
}, []);
```

### Langkah 3: Update Chart Data dari API
Ganti data statis `STATistik_7_HARI` dengan data real-time dari API.

---

## 4. API Route untuk Leave Requests Stats

### File: `src/app/api/admin/leave-stats/route.ts` (BARU)

Endpoint untuk mendapatkan statistik pengajuan izin/sakit/cuti:
```typescript
export async function GET(request: NextRequest) {
  const authResult = await authenticate(request, ['admin']);
  
  if (!authResult.isAuthenticated) {
    return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
  }
  
  try {
    const stats = await getLeaveStats(); // Implementasi di leave.service.ts
    
    return NextResponse.json({ data: stats });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil statistik pengajuan' }, { status: 500 });
  }
}
```

---

## 5. Service Functions untuk Leave Stats

### File: `src/services/leave.service.ts` (PERLU DITAMBAHKAN)

```typescript
export async function getLeaveStats() {
  const [pendingCount, approvedCount, rejectedCount, totalCount] = await Promise.all([
    db.leave_requests.count({ where: { status: 'pending' } }),
    db.leave_requests.count({ where: { status: 'approved' } }),
    db.leave_requests.count({ where: { status: 'rejected' } }),
    db.leave_requests.count({ where: { deletedAt: null } }),
  ]);
  
  const byJenis = await db.leave_requests.groupBy({
    by: ['jenis'],
    where: { status: 'pending' },
    _count: true,
  });
  
  return {
    total: totalCount,
    pending: pendingCount,
    approved: approvedCount,
    rejected: rejectedCount,
    byJenis: {
      izin: byJenis.find(b => b.jenis === 'izin')?._count || 0,
      sakit: byJenis.find(b => b.jenis === 'sakit')?._count || 0,
      cuti: byJenis.find(b => b.jenis === 'cuti')?._count || 0,
    },
  };
}
```

---

## 6. Komponen yang Perlu Dibuat

### File: `src/components/absensi/screens/DashboardAdmin.tsx` (PERLU DIEDIT)

**Komponen DashboardDataFetcher:** Untuk mengambil dan mengelola data dashboard secara real-time.

---

## 7. Daftar File yang Diubah

| File | Status | Perubahan |
|------|--------|-----------|
| `src/components/absensi/screens/DashboardAdmin.tsx` | Diubah | Ganti hardcoded values dengan API calls |
| `src/services/leave.service.ts` | Diubah | Tambah fungsi `getLeaveStats()` |
| `src/app/api/admin/leave-stats/route.ts` | Baru | API endpoint untuk leave statistics |

---

## 8. Checklist Implementasi

### Tahap 2A: Backend API
- [ ] Tambah fungsi `getLeaveStats()` di `leave.service.ts`
- [ ] Buat API route `src/app/api/admin/leave-stats/route.ts`

### Tahap 2B: Frontend
- [ ] Update `DashboardAdmin.tsx` untuk fetch KPI stats dari API
- [ ] Update chart data dengan real-time data
- [ ] Tambahkan loading states yang sesuai
- [ ] Tambahkan error handling

### Tahap 2C: Testing
- [ ] Uji API monitoring dengan parameter tanggal
- [ ] Uji API leave-stats
- [ ] Verifikasi KPI cards menampilkan data yang benar

---

## 9. Timeline Estimasi

| No | Tugas | Estimasi Waktu |
|----|-------|----------------|
| 1 | Buat API leave-stats + service function | 30 menit |
| 2 | Update DashboardAdmin.tsx | 45 menit |
| 3 | Testing & verifikasi | 30 menit |
| **Total** | | **1 jam 45 menit** |

---

## 10. Catatan Penting

1. Semua API calls harus menggunakan `credentials: 'include'` untuk autentikasi
2. Timezone: Asia/Jakarta - pastikan format tanggal konsisten
3. Statistik yang diperlukan untuk Dashboard Admin:
   - Total Karyawan aktif
   - Statistik kehadiran (hadir, terlambat, tidak hadir, izin, sakit, cuti)
   - Total pengajuan yang menunggu persetujuan
   - Data untuk chart statistik 7 hari terakhir