---
name: routine-holiday-consolidation
description: Changed routine holiday storage from multiple records to single record
metadata:
  type: project
---

# Perubahan pada Hari Libur Rutin

## Tujuan
Mengubah penyimpanan hari libur rutin dari **multiple records** (satu record per hari) menjadi **single record** yang menampung semua hari dalam field `namaHari` (JSON array).

## Perubahan yang Dilakukan

### 1. Service: `src/services/routine-holiday.service.ts`
- ✅ Fungsi `upsertSingleRoutineHoliday(days: string[], adminId?: string)` sudah ada - menggunakan pola UPDATE-first: update record pertama yang ada, lalu soft-delete sisa record lain

### 2. API Route: `src/app/api/admin/routine-holidays/route.ts`
- GET handler: Mengaggregate `namaHari` dari semua record rutin aktif menjadi `{ namaHari: [...] }`
- PUT handler (tanpa ID): Memanggil `upsertSingleRoutineHoliday` untuk konsolidasi ke 1 record
- DELETE handler: Memblokir delete untuk jenis 'rutin' (hanya bisa diedit lewat pengaturan)

### 3. Proteksi Endpoint `[id]/route.ts` - BARU
- ✅ GET: Blokir akses ke hari libur rutin, arahkan ke endpoint khusus
- ✅ PUT: Blokir update pada hari libur rutin, arahkan ke endpoint khusus
- ✅ DELETE: Blokir delete pada hari libur rutin, arahkan ke endpoint khusus

## Perilaku Baru
- `PUT /api/admin/routine-holidays { days: ['Minggu', 'Sabtu'] }` → 1 record dengan `namaHari: ["Minggu", "Sabtu"]`
- GET tetap mengembalikan `{ namaHari: [...] }` dengan meng-aggregate dari semua record
- Stats "Libur Rutin" di dashboard akan menunjukkan 1
- Edit hari libur rutin hanya bisa lewat `PengaturanHariLiburRutin`

## Catatan
- Record lama otomatis soft-delete saat ada konfigurasi baru
- Unique constraint `nama` tidak menjadi masalah karena record lama sudah `deletedAt` setuju
- TypeScript check: ✅ Tidak ada error