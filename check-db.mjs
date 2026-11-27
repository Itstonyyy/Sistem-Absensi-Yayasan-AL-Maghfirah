import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

try {
  const employees = await db.employees.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      nip: true,
      role: true,
      isActive: true
    },
    take: 5
  });
  
  console.log(JSON.stringify(employees, null, 2));
} catch (error) {
  console.error('Error:', error.message);
  console.error('Stack:', error.stack);
} finally {
  await db.$disconnect();
}