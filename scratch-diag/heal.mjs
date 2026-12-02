import { PrismaClient } from '@prisma/client';
const db = new PrismaClient({ log: [] });

const WIB = 7 * 3600 * 1000;
function isWeekend(d) { return d.getUTCDay() === 0 || d.getUTCDay() === 6; }
function jktDayStartUTC(day) {
  return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate() - 1, 17, 0, 0, 0));
}
function jakartaDayFromDateUTC(d) {
  const j = new Date(d.getTime() + WIB);
  return `${j.getUTCFullYear()}-${String(j.getUTCMonth() + 1).padStart(2, '0')}-${String(j.getUTCDate()).padStart(2, '0')}`;
}
const DAY_NAMES_ID = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

// Read routine holiday days from holidays table (jenis='rutin'), namaHari JSON.
async function getRoutineDays() {
  const rows = await db.holidays.findMany({ where: { jenis: 'rutin', deletedAt: null }, select: { namaHari: true } });
  const set = new Set();
  for (const r of rows) {
    try { const arr = JSON.parse(r.namaHari || '[]'); for (const d of arr) set.add(d); } catch {}
  }
  return set;
}

async function ensureForRequest(l, routine) {
  const start = new Date(l.tanggalMulai);
  const end = new Date(l.tanggalSelesai);
  const label = l.jenis === 'cuti' ? 'Cuti' : l.jenis === 'izin' ? 'Izin' : 'Sakit';
  const rangeStart = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() - 1, 17, 0, 0, 0));
  const rangeEnd = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() + 1, 17, 0, 0, 0));
  const existing = await db.attendances.findMany({
    where: { employeeId: l.employeeId, tanggal: { gte: rangeStart, lt: rangeEnd }, deletedAt: null },
    select: { tanggal: true },
  });
  const covered = new Set();
  for (const a of existing) {
    covered.add(jakartaDayFromDateUTC(new Date(a.tanggal.getTime() + WIB)));
    covered.add(jakartaDayFromDateUTC(a.tanggal));
  }
  const toCreate = [];
  const cursor = new Date(start);
  let guard = 0;
  while (cursor.getTime() <= end.getTime() && guard < 400) {
    guard++;
    const dayUTC = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate()));
    if (!isWeekend(dayUTC) && !routine.has(DAY_NAMES_ID[dayUTC.getUTCDay()])) {
      const dayStr = jakartaDayFromDateUTC(dayUTC);
      if (!covered.has(dayStr)) {
        toCreate.push({ tanggal: jktDayStartUTC(dayUTC), status: l.jenis, keterangan: `${label} - ${l.alasan || ''}` });
      }
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  for (const rec of toCreate) {
    console.log(`  creating ${jakartaDayFromDateUTC(rec.tanggal)} ${l.jenis} for ${l.employeeId}`);
    await db.attendances.create({ data: { employeeId: l.employeeId, ...rec } });
  }
  return toCreate.length;
}

async function main() {
  const routine = await getRoutineDays();
  const approved = await db.leave_requests.findMany({ where: { status: 'approved', deletedAt: null } });
  let total = 0;
  for (const req of approved) {
    const n = await ensureForRequest(req, routine);
    total += n;
    console.log(`  ${req.id.slice(0,8)} ${req.jenis}: created ${n}`);
  }
  console.log(`TOTAL created: ${total}`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
