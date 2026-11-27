import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const dbPath = path.join(process.cwd(), 'prisma', 'custom.db')

async function resetAndSeed() {
  const prisma = new PrismaClient()
  
  try {
    console.log('Clearing data...')
    // Delete all data
    await prisma.employees.deleteMany()
    await prisma.gps_locations.deleteMany()
    await prisma.work_schedules.deleteMany()
    await prisma.holidays.deleteMany()
    await prisma.quizzes.deleteMany()
    console.log('✅ Data cleared')
    
    await prisma.$disconnect()
    console.log('Prisma disconnected')
  } catch (error) {
    console.error('Error:', error.message)
    try {
      await prisma.$disconnect()
    } catch {}
  }
}

resetAndSeed().then(() => process.exit(0))