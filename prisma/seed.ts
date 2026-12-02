import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'
import { hash } from 'bcryptjs'

// Generate simple ID
function generateId() {
  return crypto.randomUUID()
}

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Clear existing data first (in reverse dependency order)
  // Delete records that reference other tables first to avoid FK constraint violations
  await prisma.attendance_corrections.deleteMany()
  await prisma.leave_requests.deleteMany()
  await prisma.quiz_submissions.deleteMany()
  await prisma.attendances.deleteMany()
  await prisma.admin_activity_logs.deleteMany()
  await prisma.holiday_sync_logs.deleteMany()
  await prisma.work_schedules.deleteMany()  // Must be deleted before employees (FK: employeeId)
  await prisma.employees.deleteMany()
  await prisma.gps_locations.deleteMany()
  await prisma.holidays.deleteMany()
  await prisma.quizzes.deleteMany()
  await prisma.jabatans.deleteMany()
  console.log('✅ Cleared existing data')

  // Create jabatan (job positions) - MUST be done BEFORE creating employees
  const jabatans = [
    { kode: 'program', nama: 'Program Management' },
    { kode: 'ga', nama: 'General Affair' },
    { kode: 'finance', nama: 'Finance Controller' },
    { kode: 'takmir', nama: 'Takmir' },
    { kode: 'imam', nama: 'Imam Masjid' },
  ]

  for (const jabatan of jabatans) {
    await prisma.jabatans.create({ data: jabatan })
  }
  console.log('✅ Jabatan created:', jabatans.map(j => j.kode).join(', '))

  // Hash password with bcrypt
  const passwordHash = await hash('admin123', 10)
  const now = new Date()

  // Create main administrator
  const admin = await prisma.employees.create({
    data: {
      id: generateId(),
      nip: 'ADMIN-001',
      name: 'Admin Utama',
      email: 'almaghfirah@bpjsketenagakerjaan.go.id',
      passwordHash,
      role: 'admin',
      jabatan: {
        connect: { kode: 'program' },
      },
      telepon: '0851 1234 5678',
      jenisKelamin: 'Laki-laki',
      tempatLahir: 'Jakarta',
      tanggalLahir: new Date('1990-01-01'),
      sisaCuti: 12,
      createdAt: now,
      updatedAt: now,
    }
  })
  console.log('✅ Admin user created: Admin Utama (almaghfirah@bpjsketenagakerjaan.go.id)')

  // Create GPS locations
  await prisma.gps_locations.create({
    data: { id: generateId(), nama: 'Kantor Utama', latitude: -6.2163, longitude: 106.8231, radius: 100, isActive: true, createdAt: now, updatedAt: now }
  })
  await prisma.gps_locations.create({
    data: { id: generateId(), nama: 'Rumah Karyawan 1', latitude: -6.2168, longitude: 106.8229, radius: 50, isActive: true, createdAt: now, updatedAt: now }
  })
  await prisma.gps_locations.create({
    data: { id: generateId(), nama: 'Rumah Karyawan 2', latitude: -6.2170, longitude: 106.8232, radius: 50, isActive: true, createdAt: now, updatedAt: now }
  })
  console.log('✅ GPS locations created')

  // Create work schedules
  const defaultSchedules = [
    { namaJadwal: 'Jadwal Kerja Global', jamMasuk: '08:00', jamPulang: '17:00', toleransiTerlambat: 15, hariKerja: 'Senin - Jumat', isDefault: true },
    { namaJadwal: 'Jadwal Lembur', jamMasuk: '19:00', jamPulang: '21:00', toleransiTerlambat: 30, hariKerja: 'Senin - Jumat', isDefault: false },
  ]

  for (const schedule of defaultSchedules) {
    await prisma.work_schedules.create({
      data: { id: generateId(), ...schedule, createdAt: now, updatedAt: now }
    })
  }
  console.log('✅ Work schedules created')

  // Create holidays with all required fields
  await prisma.holidays.create({
    data: {
      id: generateId(),
      nama: 'Libur Rutin Mingguan (Sabtu & Minggu)',
      tanggalMulai: new Date('2026-01-01'),
      tanggalSelesai: new Date('2026-12-31'),
      jenis: 'rutin',
      keterangan: 'Libur rutin akhir pekan setiap Sabtu dan Minggu',
      createdAt: now,
      updatedAt: now
    }
  })
  console.log('✅ Holidays created')

  // Create initial quiz questions (based on frontend mock data)
  const quizzes = [
    { pertanyaan: 'Pada tahun berapa Hijriah dimulai?', opsiA: '622 M', opsiB: '632 M', opsiC: '642 M', opsiD: '652 M', kunci: 'A', pembahasan: 'Kalender Hijriah dimulai pada tahun 622 M, bertepatan dengan peristiwa Hijrah Nabi Muhammad SAW dari Mekkah ke Madinah.', status: 'aktif' },
    { pertanyaan: 'Siapakah khalifah pertama dalam sejarah Islam?', opsiA: 'Umar bin Khattab', opsiB: 'Utsman bin Affan', opsiC: 'Abu Bakar Ash-Shiddiq', opsiD: 'Ali bin Abi Thalib', kunci: 'C', pembahasan: 'Abu Bakar Ash-Shiddiq adalah khalifah pertama yang dipilih oleh umat Islam setelah wafatnya Nabi Muhammad SAW.', status: 'aktif' },
    { pertanyaan: 'Pertempuran pertama dalam sejarah Islam adalah?', opsiA: 'Perang Badar', opsiB: 'Perang Uhud', opsiC: 'Perang Khandaq', opsiD: 'Perang Hunain', kunci: 'A', pembahasan: 'Perang Badar terjadi pada tahun 2 Hijriah (624 M) dan merupakan pertempuran besar pertama umat Islam.', status: 'aktif' },
    { pertanyaan: 'Al-Quran pertama kali diturunkan di gua?', opsiA: 'Tsur', opsiB: 'Hira', opsiC: 'Uhud', opsiD: 'Badr', kunci: 'B', pembahasan: 'Wahyu Al-Quran pertama kali diturunkan kepada Nabi Muhammad SAW di Gua Hira, Jabal Nur, Mekkah.', status: 'aktif' },
    { pertanyaan: 'Kota Madinah dahulu bernama?', opsiA: 'Yatsrib', opsiB: 'Thaif', opsiC: 'Khaibar', opsiD: 'Fadak', kunci: 'A', pembahasan: 'Kota Madinah sebelumnya bernama Yatsrib, kemudian diubah menjadi Madinah an-Nabi (Kota Nabi) setelah Hijrah.', status: 'nonaktif' },
  ]

  for (const quiz of quizzes) {
    await prisma.quizzes.create({
      data: { id: generateId(), ...quiz, createdAt: now, updatedAt: now }
    })
  }
  console.log('✅ Quiz questions created')
  
  // Create employee accounts
  const karyawanPasswordHash = await hash('karyawan123', 10)
  const employees = [
    {
      nip: 'YAM-0001',
      name: 'Arif Fatoni',
      email: 'ariffatoni065@gmail.com',
      jabatan: 'program',
      telepon: '0812 3456 7890',
    },
    {
      nip: 'YAM-0002',
      name: 'Karyawan Satu',
      email: 'karyawan@ym.org.au',
      jabatan: 'ga',
      telepon: '0823 4567 8901',
    },
    {
      nip: 'YAM-0003',
      name: 'Naila Nasywa',
      email: 'naila.nasywa@ym.org.au',
      jabatan: 'finance',
      telepon: '0834 5678 9012',
    },
    {
      nip: 'YAM-0004',
      name: 'Reza Evriansyah',
      email: 'reza.evriansyah@ym.org.au',
      jabatan: 'takmir',
      telepon: '0845 6789 0123',
    },
  ]
  
  for (const emp of employees) {
    await prisma.employees.create({
      data: {
        id: generateId(),
        nip: emp.nip,
        name: emp.name,
        email: emp.email,
        jabatan: {
          connect: { kode: emp.jabatan as string },
        },
        telepon: emp.telepon as string,
        passwordHash: karyawanPasswordHash,
        role: 'karyawan',
        jenisKelamin: 'Laki-laki',
        tempatLahir: 'Jakarta',
        tanggalLahir: new Date('1990-01-01'),
        sisaCuti: 12,
        createdAt: now,
        updatedAt: now,
      }
    })
  }
  console.log('✅ Employee accounts created:', employees.map(e => e.name).join(', '))

  // Get employee IDs for leave requests
  const allEmployees = await prisma.employees.findMany();
  const empArif = allEmployees.find(e => e.email === 'ariffatoni065@gmail.com');
  const empNaila = allEmployees.find(e => e.email === 'naila.nasywa@ym.org.au');
  const empReza = allEmployees.find(e => e.email === 'reza.evriansyah@ym.org.au');
  const empKaryawan1 = allEmployees.find(e => e.email === 'karyawan@ym.org.au');

  // Create leave requests seed data
  const leaveRequests = [
    // Arif - Izin (approved)
    {
      id: crypto.randomUUID(),
      employeeId: empArif?.id,
      jenis: 'izin',
      tanggalMulai: new Date('2026-11-08'),
      tanggalSelesai: new Date('2026-11-08'),
      durasiHari: 1,
      alasan: 'Konsultasi dokter',
      status: 'approved',
      createdAt: new Date('2026-11-07T10:00:00Z'),
    },
    // Naila - Sakit (approved)
    {
      id: crypto.randomUUID(),
      employeeId: empNaila?.id,
      jenis: 'sakit',
      tanggalMulai: new Date('2026-11-09'),
      tanggalSelesai: new Date('2026-11-09'),
      durasiHari: 1,
      alasan: 'Laryngitis ringan',
      status: 'approved',
      createdAt: new Date('2026-11-08T09:00:00Z'),
    },
    // Arif - Cuti (pending)
    {
      id: crypto.randomUUID(),
      employeeId: empArif?.id,
      jenis: 'cuti',
      tanggalMulai: new Date('2026-11-12'),
      tanggalSelesai: new Date('2026-11-14'),
      durasiHari: 3,
      alasan: 'Cuti tahunan - liburan keluarga',
      status: 'pending',
      createdAt: new Date('2026-11-09T08:00:00Z'),
    },
    // Naila - Izin (pending)
    {
      id: crypto.randomUUID(),
      employeeId: empNaila?.id,
      jenis: 'izin',
      tanggalMulai: new Date('2026-11-11'),
      tanggalSelesai: new Date('2026-11-11'),
      durasiHari: 1,
      alasan: 'Mengurus dokumen keluarga',
      status: 'pending',
      createdAt: new Date('2026-11-10T08:00:00Z'),
    },
    // Reza - Sakit (pending)
    {
      id: crypto.randomUUID(),
      employeeId: empReza?.id,
      jenis: 'sakit',
      tanggalMulai: new Date('2026-11-10'),
      tanggalSelesai: new Date('2026-11-10'),
      durasiHari: 1,
      alasan: 'Demam tinggi',
      status: 'pending',
      createdAt: new Date('2026-11-10T07:30:00Z'),
    },
    // Karyawan1 - Cuti (pending)
    {
      id: crypto.randomUUID(),
      employeeId: empKaryawan1?.id,
      jenis: 'cuti',
      tanggalMulai: new Date('2026-11-13'),
      tanggalSelesai: new Date('2026-11-15'),
      durasiHari: 3,
      alasan: 'Cuti melahirkan',
      status: 'pending',
      createdAt: new Date('2026-11-08T09:00:00Z'),
    },
    // Arif - Izin (rejected)
    {
      id: crypto.randomUUID(),
      employeeId: empArif?.id,
      jenis: 'izin',
      tanggalMulai: new Date('2026-11-12'),
      tanggalSelesai: new Date('2026-11-12'),
      durasiHari: 1,
      alasan: 'Keperluan mendesak',
      status: 'rejected',
      catatanAdmin: 'Tidak ada hari cuti tersedia',
      approvedAt: new Date('2026-11-08T10:00:00Z'),
      createdAt: new Date('2026-11-05T06:00:00Z'),
    },
    // Naila - Izin (pending Dec 2026)
    {
      id: crypto.randomUUID(),
      employeeId: empNaila?.id,
      jenis: 'izin',
      tanggalMulai: new Date('2026-12-05'),
      tanggalSelesai: new Date('2026-12-05'),
      durasiHari: 1,
      alasan: 'Konsultasi dokter gigi',
      status: 'pending',
      createdAt: new Date('2026-11-27T08:00:00Z'),
    },
  ];

  for (const lr of leaveRequests) {
    if (lr.employeeId) {
      await prisma.leave_requests.create({
        data: lr as any
      });
    }
  }
  console.log('✅ Leave requests seed data created');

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