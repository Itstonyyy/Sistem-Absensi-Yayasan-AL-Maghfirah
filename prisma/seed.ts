import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()


async function main() {
  console.log('🌱 Seeding database...')

  // Clear existing data first (in reverse dependency order)
  await prisma.quiz_submissions.deleteMany()
  await prisma.quizzes.deleteMany()
  await prisma.admin_activity_logs.deleteMany()
  await prisma.leave_requests.deleteMany()
  await prisma.attendance_corrections.deleteMany()
  await prisma.holiday_sync_logs.deleteMany()
  await prisma.work_schedules.deleteMany()
  await prisma.employees.deleteMany()
  await prisma.gps_locations.deleteMany()
  await prisma.holidays.deleteMany()
  await prisma.jabatans.deleteMany()
  await prisma.attendances.deleteMany()
  console.log('✅ Cleared existing data')

  const passwordHash = await hash('admin123', 10)
  const now = new Date()

  // Create main administrator
  await prisma.employees.create({
    data: {
      id: crypto.randomUUID(),
      nip: 'ADMIN-001',
      name: 'Admin Utama',
      email: 'almaghfirah@bpjsketenagakerjaan.go.id',
      passwordHash,
      role: 'admin',
      jabatanKode: 'program',
      telepon: '0851 1234 5678',
      jenisKelamin: 'Laki-laki',
      tempatLahir: 'Jakarta',
      tanggalLahir: new Date('1990-01-01'),
      sisaCuti: 12,
      createdAt: now,
      updatedAt: now,
    },
  })
  console.log('✅ Admin user created: Admin Utama (almaghfirah@bpjsketenagakerjaan.go.id)')

  // Create quiz questions
  const quizzes = [
    { pertanyaan: 'Pada tahun berapa Hijriah dimulai?', opsiA: '622 M', opsiB: '632 M', opsiC: '642 M', opsiD: '652 M', kunci: 'A', pembahasan: 'Kalender Hijriah dimulai pada tahun 622 M, bertepatan dengan peristiwa Hijrah Nabi Muhammad SAW dari Mekkah ke Madinah.', status: 'aktif' },
    { pertanyaan: 'Siapakah khalifah pertama dalam sejarah Islam?', opsiA: 'Umar bin Khattab', opsiB: 'Utsman bin Affan', opsiC: 'Abu Bakar Ash-Shiddiq', opsiD: 'Ali bin Abi Thalib', kunci: 'C', pembahasan: 'Abu Bakar Ash-Shiddiq adalah khalifah pertama yang dipilih oleh umat Islam setelah wafatnya Nabi Muhammad SAW.', status: 'aktif' },
    { pertanyaan: 'Pertempuran pertama dalam sejarah Islam adalah?', opsiA: 'Perang Badar', opsiB: 'Perang Uhud', opsiC: 'Perang Khandaq', opsiD: 'Perang Hunain', kunci: 'A', pembahasan: 'Perang Badar terjadi pada tahun 2 Hijriah (624 M) dan merupakan pertempuran besar pertama umat Islam.', status: 'aktif' },
    { pertanyaan: 'Al-Quran pertama kali diturunkan di gua?', opsiA: 'Tsur', opsiB: 'Hira', opsiC: 'Uhud', opsiD: 'Badr', kunci: 'B', pembahasan: 'Wahyu Al-Quran pertama kali diturunkan kepada Nabi Muhammad SAW di Gua Hira, Jabal Nur, Mekkah.', status: 'aktif' },
    { pertanyaan: 'Kota Madinah dahulu bernama?', opsiA: 'Yatsrib', opsiB: 'Thaif', opsiC: 'Khaibar', opsiD: 'Fadak', kunci: 'A', pembahasan: 'Kota Madinah sebelumnya bernama Yatsrib, kemudian diubah menjadi Madinah an-Nabi (Kota Nabi) setelah Hijrah.', status: 'nonaktif' },
  ]

  for (const quiz of quizzes) {
    await prisma.quizzes.create({ data: { id: crypto.randomUUID(), ...quiz, createdAt: now, updatedAt: now } })
  }
  console.log('✅ Quiz questions created:', quizzes.length, 'questions')

  console.log('🌱 Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
