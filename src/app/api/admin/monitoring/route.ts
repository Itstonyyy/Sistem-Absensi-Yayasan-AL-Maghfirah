import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/auth-middleware';
import { getAllAttendances } from '@/services/attendance.service';
import { getCurrentDateInJakarta } from '@/lib/utils';
import type { AttendanceStatus } from '@/services/attendance.service';

/**
 * GET /api/admin/monitoring
 * Get attendance monitoring data for admin
 * Query params: tanggal (date string in YYYY-MM-DD format)
 * Returns list of all attendances with employee details for the specified date
 */
export async function GET(request: NextRequest) {
  // Only admin can access monitoring data
  const authResult = await authenticate(request, ['admin']);

  if (!authResult.isAuthenticated) {
    return NextResponse.json(
      { error: authResult.error || 'Tidak terautentikasi' },
      { status: 401 }
    );
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const tanggalParam = searchParams.get('tanggal');
    const statusParam = searchParams.get('status');

    // Use provided date or today's date in Jakarta timezone
    const tanggal = tanggalParam ?? getCurrentDateInJakarta();

    // Parse the date to get start and end of that day
    const dateStart = new Date(tanggal);
    dateStart.setHours(0, 0, 0, 0);

    const dateEnd = new Date(tanggal);
    dateEnd.setHours(23, 59, 59, 999);

    const result = await getAllAttendances({
      startDate: dateStart.toISOString(),
      endDate: dateEnd.toISOString(),
      status: statusParam as AttendanceStatus | undefined,
      page: 1,
      limit: 100, // Get all for monitoring view
    });

    // Transform data to monitoring format
    const monitoringData = result.data.map(attendance => ({
      id: attendance.id,
      nama: attendance.employees?.name || '-',
      nip: attendance.employees?.nip || '-',
      jabatan: attendance.employees?.jabatan || '-',
      email: attendance.employees?.email || '-',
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
      status: attendance.status,
      keterangan: attendance.keterangan || '',
      dikoreksi: attendance.dikoreksi || false,
    }));

    // Calculate stats
    const stats = {
      total: monitoringData.length,
      hadir: monitoringData.filter(m => m.status === 'hadir').length,
      terlambat: monitoringData.filter(m => m.status === 'terlambat').length,
      izin: monitoringData.filter(m => m.status === 'izin').length,
      sakit: monitoringData.filter(m => m.status === 'sakit').length,
      cuti: monitoringData.filter(m => m.status === 'cuti').length,
      tidakHadir: monitoringData.filter(m => m.status === 'tidak-hadir').length,
      lembur: monitoringData.filter(m => m.status === 'lembur').length,
      liburRutin: monitoringData.filter(m => m.status === 'libur-rutin').length,
    };

    return NextResponse.json({
      data: monitoringData,
      stats,
      total: stats.total,
    });
  } catch (error) {
    console.error('Error fetching monitoring data:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data monitoring' },
      { status: 500 }
    );
  }
}