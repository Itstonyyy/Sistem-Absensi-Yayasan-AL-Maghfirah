import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();

async function main() {
  try {
    // Check jabatan data
    const jabatans = await p.jabatans.findMany({ select: { kode: true, nama: true } });
    console.log('Jabatan:', JSON.stringify(jabatans));

    // Check admin employee
    const admins = await p.employees.findMany({
      where: { role: 'admin' },
      select: { id: true, email: true, role: true, jabatanKode: true, isActive: true }
    });
    console.log('Admins:', JSON.stringify(admins));

    // Check karyawan employees
    const karyawans = await p.employees.findMany({
      where: { role: 'karyawan' },
      select: { id: true, email: true, name: true, role: true, jabatanKode: true, isActive: true }
    });
    console.log('Karyawans:', JSON.stringify(karyawans));

  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await p.$disconnect();
  }
}

main();
