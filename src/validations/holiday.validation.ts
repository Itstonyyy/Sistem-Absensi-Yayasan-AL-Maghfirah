import { z } from 'zod';

// Valid jenis hari libur
const HOLIDAY_JENIS_OPTIONS = ['rutin', 'nasional', 'khusus'] as const;

// Schema untuk membuat holiday baru
export const createHolidaySchema = z.object({
  nama: z.string()
    .min(1, 'Nama hari libur tidak boleh kosong')
    .max(100, 'Nama hari libur terlalu panjang'),
  tanggalMulai: z.string()
    .min(1, 'Tanggal mulai harus diisi')
    .transform((val) => new Date(val)),
  tanggalSelesai: z.string()
    .min(1, 'Tanggal selesai harus diisi')
    .transform((val) => new Date(val)),
  jenis: z.enum(HOLIDAY_JENIS_OPTIONS),
  keterangan: z.string()
    .max(500, 'Keterangan terlalu panjang')
    .optional(),
  namaHari: z.string()
    .optional()
    .transform((val) => val ? JSON.parse(val) : []),
}).refine(
  (data) => {
    // For jenis 'rutin', skip date validation and namaHari is required
    if (data.jenis === 'rutin') {
      return true;
    }
    return data.tanggalMulai instanceof Date && data.tanggalSelesai instanceof Date && data.tanggalMulai <= data.tanggalSelesai;
  },
  { message: 'Tanggal mulai tidak boleh lebih dari tanggal selesai' }
);

// Schema untuk update holiday
export const updateHolidaySchema = z.object({
  nama: z.string()
    .min(1, 'Nama hari libur tidak boleh kosong')
    .max(100, 'Nama hari libur terlalu panjang')
    .optional(),
  tanggalMulai: z.coerce.date().optional(),
  tanggalSelesai: z.coerce.date().optional(),
  jenis: z.enum(HOLIDAY_JENIS_OPTIONS).optional(),
  keterangan: z.string()
    .max(500, 'Keterangan terlalu panjang')
    .optional(),
  namaHari: z.string()
    .optional()
    .transform((val) => val ? JSON.parse(val) : []),
  deletedAt: z.coerce.date().optional(),
}).refine(
  (data) => {
    // For jenis 'rutin', skip date validation and namaHari is required
    if (data.jenis === 'rutin') {
      return true;
    }
    if (data.tanggalMulai && data.tanggalSelesai) {
      return data.tanggalMulai <= data.tanggalSelesai;
    }
    return true;
  },
  { message: 'Tanggal mulai tidak boleh lebih dari tanggal selesai' }
);

// Validasi untuk pencarian holiday
export const holidaySearchParamsSchema = z.object({
  jenis: z.enum(HOLIDAY_JENIS_OPTIONS).optional(),
  search: z.string().min(1).optional(),
  year: z.string().regex(/^\d{4}$/, 'Tahun harus 4 digit').optional(),
});

// Valid jenis rutin hari libur
export const RUTIN_HARI_LIBUR_OPTIONS = ['Sabtu', 'Minggu'] as const;

// Export types
export type CreateHolidayInput = z.infer<typeof createHolidaySchema>;
export type UpdateHolidayInput = z.infer<typeof updateHolidaySchema>;
export type HolidayJenis = typeof HOLIDAY_JENIS_OPTIONS[number];
export type RutinHariLibur = typeof RUTIN_HARI_LIBUR_OPTIONS[number];
