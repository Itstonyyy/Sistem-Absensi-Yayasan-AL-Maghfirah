import { z } from 'zod';

export const createQuizSchema = z.object({
  pertanyaan: z.string().min(1, 'Pertanyaan wajib diisi'),
  opsiA: z.string().min(1, 'Opsi A wajib diisi'),
  opsiB: z.string().min(1, 'Opsi B wajib diisi'),
  opsiC: z.string().min(1, 'Opsi C wajib diisi'),
  opsiD: z.string().min(1, 'Opsi D wajib diisi'),
  kunci: z.enum(['A', 'B', 'C', 'D'], {
    errorMap: () => ({ message: 'Kunci harus salah satu: A, B, C, atau D' }),
  }),
  pembahasan: z.string().optional(),
  status: z.enum(['aktif', 'tidak_aktif']).default('aktif'),
});

export const updateQuizSchema = createQuizSchema.partial({
  pertanyaan: z.string().min(1, 'Pertajuan tidak boleh kosong'),
});

export type CreateQuizInput = z.infer<typeof createQuizSchema>;
export type UpdateQuizInput = z.infer<typeof updateQuizSchema>;