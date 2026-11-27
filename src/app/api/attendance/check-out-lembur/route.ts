import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/auth-middleware';
import { checkOutSchema } from '@/validations/attendance.validation';
import { processCheckOutLembur } from '@/services/attendance.service';

/**
 * POST /api/attendance/check-out-lembur
 * Check out for overtime after lembur check-in
 * - Time validation: must be after 19:00 WIB
 * - Check-out time is clamped to 21:00 WIB maximum
 * - Uses Asia/Jakarta timezone
 */
export async function POST(request: NextRequest) {
  const authResult = await authenticate(request, ['karyawan']);

  if (!authResult.isAuthenticated) {
    return NextResponse.json(
      { error: authResult.error || 'Tidak terautentikasi' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const validatedData = checkOutSchema.parse(body);

    const result = await processCheckOutLembur(authResult.user!.id, validatedData);
    
    return NextResponse.json({
      success: true,
      message: result.message,
      data: result.attendance,
      quizSubmission: result.quizSubmission,
      quiz: result.quiz,
      clampedTime: result.clampedTime,
    });
  } catch (error: any) {
    console.error('Check-out lembur error:', error);
    return NextResponse.json(
      { error: error.message || 'Gagal melakukan check-out lembur' },
      { status: 400 }
    );
  }
}
