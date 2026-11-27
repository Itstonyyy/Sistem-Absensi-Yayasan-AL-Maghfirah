import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const employees = await prisma.employees.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      passwordHash: true,
      isActive: true
    }
  })
  
  console.log('Employees:', employees.length)
  for (const e of employees) {
    console.log(`  - ${e.email} | role: ${e.role} | isActive: ${e.isActive} (${typeof e.isActive})`)
  }
  
  await prisma.$disconnect()
}

main().catch(e => { console.error(e); process.exit(1) })