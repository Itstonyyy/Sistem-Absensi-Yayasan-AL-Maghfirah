import { db } from '@/lib/db';

// Day names in Indonesian
export const DAY_NAMES_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// Day numbers: 0 = Sunday (Minggu), 1 = Monday (Senin), ..., 6 = Saturday (Sabtu)
export const DAY_NUMBERS = {
  MINGGU: 0,
  SENIN: 1,
  SELASA: 2,
  RABU: 3,
  KAMIS: 4,
  JUMAT: 5,
  SABTU: 6,
};

/**
 * Get routine holiday configuration from database
 * Returns an array of day names that are considered routine holidays (e.g., ['Minggu', 'Sabtu'])
 */
export async function getRoutineHolidayDays(): Promise<string[]> {
  // Find the routine holiday configuration
  const routineHoliday = await db.holidays.findFirst({
    where: {
      jenis: 'rutin',
      deletedAt: null,
    },
    select: {
      namaHari: true,
    },
  });

  if (!routineHoliday || !routineHoliday.namaHari) {
    return [];
  }

  try {
    const parsed = JSON.parse(routineHoliday.namaHari);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to parse routine holiday days:', e);
    return [];
  }
}

/**
 * Check if a date falls on a routine holiday day
 */
export async function isRoutineHoliday(date: Date): Promise<boolean> {
  const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
  const routineDays = await getRoutineHolidayDays();

  // Map day numbers to day names
  const dayName = DAY_NAMES_ID[dayOfWeek];

  return routineDays.includes(dayName);
}

/**
 * Save routine holiday configuration
 * @param days Array of day names to configure as routine holidays
 */
export async function saveRoutineHolidayDays(days: string[]): Promise<void> {
  // First, delete any existing routine holiday configuration to ensure uniqueness
  await db.holidays.deleteMany({
    where: {
      jenis: 'rutin',
    },
  });

  // Create new routine holiday configuration
  // Use a fixed name "Hari Libur Rutin" to identify this configuration
  await db.holidays.create({
    data: {
      nama: 'Hari Libur Rutin',
      tanggalMulai: new Date('1970-01-01'), // Dummy start date
      tanggalSelesai: new Date('2100-12-31'), // Far future end date
      jenis: 'rutin',
      keterangan: 'Hari-hari rutin yang tidak wajib absen',
      namaHari: JSON.stringify(days),
    },
  });
}

/**
 * Get the routine holiday configuration record for display
 */
export async function getRoutineHolidayConfig(): Promise<{
  id: string;
  nama: string;
  jenis: string;
  keterangan: string | null;
  namaHari: string[];
  createdAt: Date;
  updatedAt: Date;
} | null> {
  const config = await db.holidays.findFirst({
    where: {
      jenis: 'rutin',
      deletedAt: null,
    },
    select: {
      id: true,
      nama: true,
      jenis: true,
      keterangan: true,
      namaHari: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!config) {
    return null;
  }

  try {
    const namaHari = JSON.parse(config.namaHari || '[]');
    return {
      id: config.id,
      nama: config.nama,
      jenis: config.jenis,
      keterangan: config.keterangan,
      namaHari: Array.isArray(namaHari) ? namaHari : [],
      createdAt: config.createdAt,
      updatedAt: config.updatedAt,
    };
  } catch (e) {
    console.error('Failed to parse routine holiday config:', e);
    return {
      id: config.id,
      nama: config.nama,
      jenis: config.jenis,
      keterangan: config.keterangan,
      namaHari: [],
      createdAt: config.createdAt,
      updatedAt: config.updatedAt,
    };
  }
}