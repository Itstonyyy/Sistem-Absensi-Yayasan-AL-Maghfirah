import { PrismaClient } from '@prisma/client';

const db = new PrismaClient({ log: [] });

const WIB = 7 * 3600 * 1000;
function jakartaDayStr(d) {
  const j = new Date(d.getTime() + WIB);
  return `${j.getUTCFullYear()}-${String(j.getUTCMonth() + 1).padStart(2, '0')}-${String(j.getUTCDate()).padStart(2, '0')}`;
}

async function main() {
  const emps = await db.employees.findMany({ where: { deletedAt: null }, select: { id: true, name: true, nip: true } });
  console.log('EMPLOYEES:', emps.map(e => `${e.name} (${e.nip}) ${e.id}`));

  const leaves = await db.leave_requests.findMany({ where: { deletedAt: null }, orderBy: { id: 'asc' } });
  console.log('\nLEAVE REQUESTS:');
  for (const l of leaves) {
    console.log(`  ${l.id.slice(0,8)} jenis=${l.jenis} ${jakartaDayStr(l.tanggalMulai)} -> ${jakartaDayStr(l.tanggalSelesai)} status=${l.status} durasi=${l.durasiHari} emp=${l.employeeId}`);
  }

  // All attendances for the employee(s), mapped to jakarta day
  for (const e of emps) {
    const atts = await db.attendances.findMany({ where: { employeeId: e.id, deletedAt: null }, orderBy: { tanggal: 'asc' } });
    console.log(`\nATTENDANCES for ${e.name} (${atts.length}):`);
    for (const a of atts) {
      console.log(`  ${jakartaDayStr(a.tanggal)} status=${a.status} in=${a.jamMasuk?.toISOString()||'-'} out=${a.jamPulang?.toISOString()||'-'} ket=${a.keterangan||''}`);
    }
  }

  // Simulate the rekap query for a given month
  async function simulateMonth(tahun, bulan) {
    const tanggalMulai = new Date(tahun, bulan - 1, 1);
    const tanggalSelesai = new Date(tahun, bulan, 0);
    for (const e of emps) {
      const rows = await db.attendances.findMany({
        where: { employeeId: e.id, deletedAt: null, tanggal: { gte: tanggalMulai, lte: tanggalSelesai } },
        select: { status: true },
      });
      const counts = {};
      for (const r of rows) counts[r.status] = (counts[r.status]||0)+1;
      console.log(`\nMonth ${tahun}-${bulan} for ${e.name}: ${JSON.stringify(counts)} (query range ${tanggalMulai.toISOString()} .. ${tanggalSelesai.toISOString()})`);
    }
  }
  await simulateMonth(2026, 12);
  await simulateMonth(2026, 11);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
