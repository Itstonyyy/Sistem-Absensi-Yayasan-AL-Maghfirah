import { z } from 'zod';

// Schema untuk check-in absensi
export const checkInSchema = z.object({
  latitude: z.number()
    .min(-90, 'Latitude harus antara -90 dan 90')
    .max(90, 'Latitude harus antara -90 dan 90'),
  longitude: z.number()
    .min(-180, 'Longitude harus antara -180 dan 180')
    .max(180, 'Longitude harus antara -180 dan 180'),
  accuracy: z.number().positive('Akurasi harus bernilai positif').optional(),
});

// Schema untuk check-out absensi
export const checkOutSchema = z.object({
  latitude: z.number()
    .min(-90, 'Latitude harus antara -90 dan 90')
    .max(90, 'Latitude harus antara -90 dan 90'),
  longitude: z.number()
    .min(-180, 'Longitude harus antara -180 dan 180')
    .max(180, 'Longitude harus antara -180 dan 180'),
  accuracy: z.number().positive('Akurasi harus bernilai positif').optional(),
  quizId: z.string().optional(),
  quizAnswer: z.enum(['A', 'B', 'C', 'D']).optional(),
});

// Schema untuk query riwayat absensi
export const attendanceHistoryQuerySchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  status: z.enum(['hadir', 'terlambat', 'izin', 'sakit', 'cuti', 'tidak-hadir', 'lembur', 'libur']).optional(),
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 10)),
});

// Schema untuk submit jawaban kuis
export const quizSubmitSchema = z.object({
  quizId: z.string(),
  answer: z.enum(['A', 'B', 'C', 'D']),
});

// Type exports
export type CheckInInput = z.infer<typeof checkInSchema>;
export type CheckOutInput = z.infer<typeof checkOutSchema>;
export type AttendanceHistoryQuery = z.infer<typeof attendanceHistoryQuerySchema>;
export type QuizSubmitInput = z.infer<typeof quizSubmitSchema>;
