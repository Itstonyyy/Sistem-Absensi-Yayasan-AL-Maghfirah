import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const holidays = await prisma.holidays.findMany();
  console.log('=== HOLIDAYS ===');
  console.log(JSON.stringify(holidays, null, 2));

  const schedules = await prisma.work_schedules.findMany();
  console.log('=== WORK SCHEDULES ===');
  console.log(JSON.stringify(schedules, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());