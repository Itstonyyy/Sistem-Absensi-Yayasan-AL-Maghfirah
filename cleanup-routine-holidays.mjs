// Script sekali pakai untuk membersihkan record hari libur rutin yang sudah soft-deleted
// Jalankan: node cleanup-routine-holidays.mjs
import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  console.log('=== Cleaning up soft-deleted routine holidays ===');

  // Ambil semua record rutin yang sudah soft-deleted
  const deletedRoutines = await db.holidays.findMany({
    where: {
      jenis: 'rutin',
      deletedAt: { not: null },
    },
    select: { id: true, nama: true, deletedAt: true },
  });

  console.log(`Ditemukan ${deletedRoutines.length} record soft-deleted:`);
  deletedRoutines.forEach((r) => {
    console.log(`  - [${r.id}] "${r.nama}" (deleted at ${r.deletedAt})`);
  });

  // Hard delete semua record tersebut
  for (const record of deletedRoutines) {
    await db.holidays.delete({
      where: { id: record.id },
    });
    console.log(`✅ Hard-deleted: ${record.id}`);
  }

  // Verifikasi tidak ada lagi record rutin yang tersisa (baik active maupun deleted)
  const remaining = await db.holidays.findMany({
    where: { jenis: 'rutin' },
    select: { id: true, nama: true, jenis: true, deletedAt: true },
  });

  console.log('\n=== Sisa record rutin setelah pembersihan ===');
  if (remaining.length === 0) {
    console.log('Tidak ada record rutin tersisa. ✅');
  } else {
    remaining.forEach((r) => {
      console.log(`  - [${r.id}] "${r.nama}" - ${r.jenis} - deletedAt: ${r.deletedAt || 'none'}`);
    });
  }

  console.log('\n=== Selesai ===');
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error('❌ Error:', e.message);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
