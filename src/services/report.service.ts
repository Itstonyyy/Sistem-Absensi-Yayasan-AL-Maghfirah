import { db } from '@/lib/db';
import { LaporanRow, DetailLaporanRow } from '@/components/absensi/shared/data';

/**
 * Format duration (jam) from minutes to human readable format
 */
function formatDuration(totalMinutes: number | null): string {
  if (totalMinutes === null || totalMinutes === 0) return '-';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) {
    return `${hours}j ${minutes}m`;
  } else if (hours > 0) {
    return `${hours}j`;
  } else if (minutes > 0) {
    return `${minutes}m`;
  }
  return '-';
}

/**
 * Get monthly attendance summary (Laporan Rekap) for admin
 * Returns summary of each employee's attendance for a given month
 */
export async function getAttendanceSummaryByMonth(
  bulan: number,
  tahun: number
): Promise<LaporanRow[]> {
  // Get all active employees
  const employees = await db.employees.findMany({
    where: {
      isActive: true,
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      nip: true,
      jabatan: true,
    },
    orderBy: { name: 'asc' },
  });

  // Calculate date range for the month
  const tanggalMulai = new Date(tahun, bulan - 1, 1);
  const tanggalSelesai = new Date(tahun, bulan, 0); // Last day of month

  // Get all attendances for the month
  const attendances = await db.attendances.findMany({
    where: {
      tanggal: {
        gte: tanggalMulai,
        lte: tanggalSelesai,
      },
      deletedAt: null,
    },
    select: {
      status: true,
    },
  });

  // Group attendances by employee and count by status
  const attendanceCounts = new Map<string, Map<string, number>>();

  // Initialize counts for each employee
  for (const emp of employees) {
    const statusMap = new Map<string, number>();
    statusMap.set('hadir', 0);
    statusMap.set('terlambat', 0);
    statusMap.set('izin', 0);
    statusMap.set('sakit', 0);
    statusMap.set('cuti', 0);
    statusMap.set('tidak-hadir', 0);
    statusMap.set('lembur', 0);
    statusMap.set('libur', 0);
    attendanceCounts.set(emp.id, statusMap);
  }

  // Count attendances by status
  for (const att of attendances) {
    const empId = att.employeeId;
    const status = att.status;
    const existingMap = attendanceCounts.get(empId);
    if (existingMap) {
      existingMap.set(status, (existingMap.get(status) || 0) + 1);
    }
  }

  // Build result
  const hasil: LaporanRow[] = [];
  for (const emp of employees) {
    const counts = attendanceCounts.get(emp.id);
    if (counts) {
      hasil.push({
        id: employees.indexOf(emp) + 1,
        nama: emp.name,
        nip: emp.nip,
        jabatan: emp.jabatan,
        hadir: counts.get('hadir') || 0,
        terlambat: counts.get('terlambat') || 0,
        tidakHadir: counts.get('tidak-hadir') || 0,
        izin: counts.get('izin') || 0,
        sakit: counts.get('sakit') || 0,
        cuti: counts.get('cuti') || 0,
        lembur: counts.get('lembur') || 0,
      });
    }
  }

  return hasil;
}

/**
 * Get detailed attendance by employee (Detail Laporan Perkaryawan)
 * Returns daily attendance records for a specific employee
 */
export async function getAttendanceDetailByEmployee(
  employeeId: string,
  bulan: number,
  tahun: number
): Promise<DetailLaporanRow[]> {
  // Calculate date range for the month
  const tanggalMulai = new Date(tahun, bulan - 1, 1);
  const tanggalSelesai = new Date(tahun, bulan, 0); // Last day of month

  // Get employee
  const employee = await db.employees.findUnique({
    where: {
      id: employeeId,
      isActive: true,
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      nip: true,
    },
  });

  if (!employee) {
    return [];
  }

  // Get attendances for the employee in the month
  const attendances = await db.attendances.findMany({
    where: {
      employeeId,
      tanggal: {
        gte: tanggalMulai,
        lte: tanggalSelesai,
      },
      deletedAt: null,
    },
    orderBy: { tanggal: 'asc' },
  });

  // Get holidays for the month
  const holidays = await db.holidays.findMany({
    where: {
      tanggalMulai: {
        lte: tanggalSelesai,
      },
      tanggalSelesai: {
        gte: tanggalMulai,
      },
      deletedAt: null,
    },
  });

  // Build result
  const hasil: DetailLaporanRow[] = [];
  let id = 1;

  // Iterate through each day of the month
  for (let day = 1; day <= new Date(tahun, bulan, 0).getDate(); day++) {
    const tanggal = new Date(tahun, bulan - 1, day);
    const hariNama = tanggal.toLocaleDateString('id-ID', { weekday: 'long' });
    const tanggalStr = tanggal.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

    // Check if it's a holiday
    const isHoliday = holidays.some(h => {
      const start = new Date(h.tanggalMulai);
      const end = new Date(h.tanggalSelesai);
      return tanggal >= start && tanggal <= end;
    });

    // Find attendance for this date
    const attendance = attendances.find(
      a => new Date(a.tanggal).toDateString() === tanggal.toDateString()
    );

    if (attendance) {
      hasil.push({
        id,
        nama: employee.name,
        tanggal: tanggalStr,
        hari: hariNama,
        jamMasuk: attendance.jamMasuk
          ? new Date(attendance.jamMasuk).toISOString().split('T')[1].slice(0, 5)
          : null,
        jamPulang: attendance.jamPulang
          ? new Date(attendance.jamPulang).toISOString().split('T')[1].slice(0, 5)
          : null,
        jamMasukLembur: attendance.jamMasukLembur
          ? new Date(attendance.jamMasukLembur).toISOString().split('T')[1].slice(0, 5)
          : null,
        jamPulangLembur: attendance.jamPulangLembur
          ? new Date(attendance.jamPulangLembur).toISOString().split('T')[1].slice(0, 5)
          : null,
        status: attendance.status as any,
        keterangan: attendance.keterangan || (isHoliday ? `Libur (${holidays.find(h => {
          const start = new Date(h.tanggalMulai);
          const end = new Date(h.tanggalSelesai);
          return tanggal >= start && tanggal <= end;
        })?.nama ?? 'Hari Libur'})` : ''),
      });
    } else if (isHoliday) {
      // Holiday without attendance record
      hasil.push({
        id,
        nama: employee.name,
        tanggal: tanggalStr,
        hari: hariNama,
        jamMasuk: null,
        jamPulang: null,
        jamMasukLembur: null,
        jamPulangLembur: null,
        status: 'libur' as any,
        keterangan: `Libur (${holidays.find(h => {
          const start = new Date(h.tanggalMulai);
          const end = new Date(h.tanggalSelesai);
          return tanggal >= start && tanggal <= end;
        })?.nama ?? 'Hari Libur'})`,
      });
    } else {
      // No attendance and not holiday - tidak-hadir
      hasil.push({
        id,
        nama: employee.name,
        tanggal: tanggalStr,
        hari: hariNama,
        jamMasuk: null,
        jamPulang: null,
        jamMasukLembur: null,
        jamPulangLembur: null,
        status: 'tidak-hadir' as any,
        keterangan: 'Tidak Hadir',
      });
    }

    id++;
  }

  return hasil;
}

/**
 * Get all active employees (for dropdowns in detail report)
 */
export async function getActiveEmployees() {
  const employees = await db.employees.findMany({
    where: {
      isActive: true,
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      nip: true,
      jabatan: true,
    },
    orderBy: { name: 'asc' },
  });

  // The frontend report screens expect a `nama` field (not Prisma's `name`),
  // otherwise the employee dropdowns render as "undefined - <nip>".
  return employees.map((e) => ({
    id: e.id,
    nama: e.name,
    nip: e.nip,
    jabatan: e.jabatan,
  }));
}

/**
 * Get months with attendance data for the current year
 */
export async function getMonthsWithAttendanceData(tahun: number) {
  const months: { bulan: number; jumlahKaryawan: number }[] = [];

  for (let bulan = 1; bulan <= 12; bulan++) {
    const tanggalMulai = new Date(tahun, bulan - 1, 1);
    const tanggalSelesai = new Date(tahun, bulan, 0);

    const count = await db.attendances.count({
      where: {
        tanggal: {
          gte: tanggalMulai,
          lte: tanggalSelesai,
        },
        deletedAt: null,
      },
    });

    if (count > 0) {
      // Get unique employee count
      const uniqueEmployees = await db.attendances.groupBy({
        by: ['employeeId'],
        where: {
          tanggal: {
            gte: tanggalMulai,
            lte: tanggalSelesai,
          },
          deletedAt: null,
        },
      });

      months.push({
        bulan,
        jumlahKaryawan: uniqueEmployees.length,
      });
    }
  }

  return months;
}