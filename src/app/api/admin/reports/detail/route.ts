import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/auth-middleware';
import { getActiveEmployees } from '@/services/report.service';

/**
 * GET /api/admin/reports/detail - Get list of all active employees (for dropdowns)
 */
export async function GET(request: NextRequest) {
  const authResult = await authenticate(request, ['admin']);

  if (!authResult.isAuthenticated) {
    return NextResponse.json(
      { error: authResult.error || 'Tidak terautentikasi' },
      { status: 401 }
    );
  }

  try {
    const employees = await getActiveEmployees();

    return NextResponse.json({
      data: employees,
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil daftar karyawan' },
      { status: 500 }
    );
  }
}
