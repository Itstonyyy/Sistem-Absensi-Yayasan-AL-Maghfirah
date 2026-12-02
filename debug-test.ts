import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testQuery() {
  try {
    console.log('Testing query...');

    const employee = await prisma.employees.findFirst({
      where: {
        OR: [{ email: 'almaghfirah@bpjsketenagakerjaan.go.id' }, { nip: 'ADMIN-001' }],
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        nip: true,
        passwordHash: true,
        isActive: true,
        jabatan: {
          select: {
            kode: true,
            nama: true,
          },
        },
      },
    });

    console.log('Result:', JSON.stringify(employee, null, 2));
  } catch (error) {
    console.error('ERROR:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testQuery();