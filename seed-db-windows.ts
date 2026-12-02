// Manual seed script for Windows
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Hash password
  const passwordHash = await hash('admin123', 10)
  const karyawanPasswordHash = await hash('karyawan123', 10)
  
  // Create main administrator
  const admin = await prisma.employees.upsert({
    where: { email: 'almaghfirah@bpjsketenagakerjaan.go.id' },
    update: {},
    create: {
      nip: 'ADMIN-001',
      name: 'Admin Utama',
      email: 'almaghfirah@bpjsketenagakerjaan.go.id',
      passwordHash,
      role: 'admin',
      jabatan: {
        connect: { kode: 'admin' },
      },
      telepon: '0851 1234 5678',
      jenisKelamin: 'Laki-laki',
      tempatLahir: 'Jakarta',
      tanggalLahir: new Date('1990-01-01'),
      sisaCuti: 12,
    }
  })
  console.log('✅ Admin user created:', admin.email)

  // Create GPS locations
  await prisma.gps_locations.upsert({
    where: { nama: 'Kantor Utama' },
    update: {},
    create: { nama: 'Kantor Utama', latitude: -6.2163, longitude: 106.8231, radius: 100, isActive: true }
  })
  await prisma.gps_locations.upsert({ where: { nama: 'Rumah Karyawan 1' }, update: {}, create: { nama: 'Rumah Karyawan 1', latitude: -6.2168, longitude: 106.8229, radius: 50, isActive: true } })
  await prisma.gps_locations.upsert({ where: { nama: 'Rumah Karyawan 2' }, update: {}, create: { nama: 'Rumah Karyawan 2', latitude: -6.2170, longitude: 106.8232, radius: 50, isActive: true } })
  console.log('✅ GPS locations created')

  // Create work schedules
  await prisma.work_schedules.upsert({
    where: { namaJadwal: 'Jadwal Kerja Global' },
    update: {},
    create: { namaJadwal: 'Jadwal Kerja Global', jamMasuk: '08:00', jamPulang: '17:00', toleransiTerlambat: 15, hariKerja: 'Senin - Jumat', isDefault: true }
  })
  await prisma.work_schedules.upsert({
    where: { namaJadwal: 'Jadwal Lembur' },
    update: {},
    create: { namaJadwal: 'Jadwal Lembur', jamMasuk: '19:00', jamPulang: '21:00', toleransiTerlambat: 30, hariKerja: 'Senin - Jumat', isDefault: false }
  })
  console.log('✅ Work schedules created')

  // Create holidays
  await prisma.holidays.deleteMany()
  await prisma.holidays.create({
    data: { nama: 'Libur Rutin Mingguan (Sabtu & Minggu)', tanggalMulai: new Date('2026-01-01'), tanggalSelesai: new Date('2026-12-31'), jenis: 'rutin', keterangan: 'Libur rutin akhir pekan setiap Sabtu dan Minggu' }
  })
  console.log('✅ Holidays created')

  // Create quiz questions
  const quizzes = [
    { pertanyaan: 'Pada tahun berapa Hijriah dimulai?', opsiA: '622 M', opsiB: '632 M', opsiC: '642 M', opsiD: '652 M', kunci: 'A', pembahasan: 'Kalender Hijriah dimulai pada tahun 622 M.', status: 'aktif' },
    { pertanyaan: 'Siapakah khalifah pertama dalam sejarah Islam?', opsiA: 'Umar bin Khattab', opsiB: 'Utsman bin Affan', opsiC: 'Abu Bakar Ash-Shiddiq', opsiD: 'Ali bin Abi Thalib', kunci: 'C', pembahasan: 'Abu Bakar Ash-Shiddiq adalah khalifah pertama.', status: 'aktif' },
  ]
  for (const quiz of quizzes) {
    await prisma.quizzes.upsert({ where: { pertanyaan: quiz.pertanyaan }, update: {}, create: { ...quiz } })
  }
  console.log('✅ Quiz questions created')

  // Create employee accounts
  const employees = [
    { nip: 'YAM-0001', name: 'Arif Fatoni', email: 'ariffatoni065@gmail.com', jabatanKode: 'program', telepon: '0812 3456 7890' },
    { nip: 'YAM-0002', name: 'Karyawan Satu', email: 'karyawan1@ym.org.au', jabatanKode: 'ga', telepon: '0823 4567 8901' },
  ]
  for (const emp of employees) {
    await prisma.employees.upsert({
      where: { email: emp.email },
      update: { passwordHash: karyawanPasswordHash },
      create: {
        ...emp,
        passwordHash: karyawanPasswordHash,
        role: 'karyawan',
        jenisKelamin: 'Laki-laki',
        tempatLahir: 'Jakarta',
        tanggalLahir: new Date('1990-01-01'),
        sisaCuti: 12,
      }
    })
  }
  console.log('✅ Employee accounts created')

  console.log('\n🎉 Seed completed!')
  console.log('Login credentials:')
  console.log('  Admin: almaghfirah@bpjsketenagakerjaan.go.id / admin123')
}

main()
  .catch((e) => { console.error('❌ Error:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })