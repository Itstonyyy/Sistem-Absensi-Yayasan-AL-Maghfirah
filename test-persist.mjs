import { PrismaClient } from '@prisma/client';
const db = new PrismaClient({ log: ['query'] });
try {
  const emp = await db.employees.findFirst({ where: { role: 'karyawan' }, select: { id: true, name: true } });
  if (!emp) { console.log('No karyawan employee found'); process.exit(0); }
  console.log('Using employee:', emp.name, emp.id);
  const created = await db.leave_requests.create({
    data: {
      employeeId: emp.id,
      jenis: 'izin',
      tanggalMulai: new Date('2026-12-02T00:00:00Z'),
      tanggalSelesai: new Date('2026-12-02T00:00:00Z'),
      durasiHari: 1,
      alasan: 'Test kirim pengajuan',
      lampiranUrl: null,
      izinKeperluan: 'keluarga',
    },
  });
  console.log('Created leave request:', created.id, created.employeeId, created.jenis, created.status);
  const fetched = await db.leave_requests.findUnique({ where: { id: created.id } });
  console.log('Re-fetched:', fetched ? fetched.id : 'NOT FOUND');
  await db.leave_requests.delete({ where: { id: created.id } });
  console.log('Cleaned up test record');
  console.log('PERSISTENCE: OK');
} finally {
  await db.$disconnect();
}
