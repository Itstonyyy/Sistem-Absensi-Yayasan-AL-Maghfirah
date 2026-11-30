import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/auth-middleware';
import {
  getRoutineHolidayDays,
  saveRoutineHolidayDays,
  getRoutineHolidayConfig,
} from '@/services/routine-holiday.service';

// Day names in Indonesian for validation
const VALID_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/**
 * GET /api/admin/routine-holidays
 * Get current routine holiday configuration
 */
export async function GET(request: NextRequest) {
  // This endpoint requires admin role only
  const authResult = await authenticate(request, ['admin']);

  if (!authResult.isAuthenticated) {
    return NextResponse.json(
      { error: authResult.error || 'Tidak terautentikasi' },
      { status: 401 }
    );
  }

  try {
    const config = await getRoutineHolidayConfig();

    if (!config) {
      // Return default configuration if none exists
      return NextResponse.json({
        data: {
          id: '',
          nama: 'Hari Libur Rutin',
          jenis: 'rutin',
          keterangan: 'Hari-hari rutin yang tidak wajib absen',
          namaHari: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      });
    }

    return NextResponse.json({ data: config });
  } catch (error) {
    console.error('Error fetching routine holiday config:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil konfigurasi hari libur rutin' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/routine-holidays
 * Update routine holiday configuration
 */
export async function PUT(request: NextRequest) {
  // This endpoint requires admin role only
  const authResult = await authenticate(request, ['admin']);

  if (!authResult.isAuthenticated) {
    return NextResponse.json(
      { error: authResult.error || 'Tidak terautentikasi' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { days } = body;

    // Validate days
    if (!Array.isArray(days)) {
      return NextResponse.json(
        { error: 'Harus berupa array hari' },
        { status: 400 }
      );
    }

    // Validate each day
    for (const day of days) {
      if (!VALID_DAYS.includes(day)) {
        return NextResponse.json(
          { error: `Hari tidak valid: ${day}. Hari yang valid: ${VALID_DAYS.join(', ')}` },
          { status: 400 }
        );
      }
    }

    // Save the configuration
    await saveRoutineHolidayDays(days);

    const updatedConfig = await getRoutineHolidayConfig();

    return NextResponse.json({
      message: 'Konfigurasi hari libur rutin berhasil diperbarui',
      data: updatedConfig
    });
  } catch (error) {
    console.error('Error updating routine holiday config:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal memperbarui konfigurasi hari libur rutin' },
      { status: 500 }
    );
  }
}