import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const dbPath = path.join(process.cwd(), 'prisma', 'custom.db')

// Close Prisma connection and delete database
async function resetDb() {
  const prisma = new PrismaClient()
  try {
    await prisma.$disconnect()
    console.log('Prisma disconnected')
  } catch (e) {
    console.log('No active connection')
  }
  
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath)
    console.log('Database deleted:', dbPath)
  } else {
    console.log('Database file not found')
  }
}

resetDb().catch(console.error)