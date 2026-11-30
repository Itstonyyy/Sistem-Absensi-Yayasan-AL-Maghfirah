import { db } from '@/lib/db';
import { z } from 'zod';
import {
  CreateAttendanceCorrectionInput,
  UpdateAttendanceCorrectionInput,
  AttendanceCorrectionSearchParams,
  AttendanceCorrectionResponse,
  JenisKoreksi,
  AttendanceCorrectionStatus,
  createAdminAttendanceCorrectionSchema,
} from '@/validations/attendance.validation';
import { getAttendanceById, getAttendanceByEmployeeAndDate, getAllAttendances } from '@/services/attendance.service';
import { getEmployeeById } from '@/services/employee.service';

/**
 * Get all attendance corrections for admin with pagination and filtering
 */
export async function getAttendanceCorrections(
  params: AttendanceCorrectionSearchParams
): Promise<AttendanceCorrectionResponse> {
  const { status, jenisKoreksi, adminId, page = 1, limit = 10 } = params;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (status) where.status = status;
  if (jenisKoreksi) where.jenisKoreksi = jenisKoreksi;
  if (adminId) where.adminId = adminId;

  const [data, total] = await Promise.all([
    db.attendance_corrections.findMany({
      skip,
      take: limit,
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        attendances: {
          select: {
            id: true,
            employeeId: true,
            tanggal: true,
            jamMasuk: true,
            jamPulang: true,
            jamMasukLembur: true,
            jamPulangLembur: true,
            status: true,
            dikoreksi: true,
          },
        },
        employee: {
          select: {
            id: true,
            name: true,
            nip: true,
            jabatan: true,
          },
        },
      },
    }),
    db.attendance_corrections.count({ where }),
  ]);

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Get attendance correction by ID
 */
export async function getAttendanceCorrectionById(
  id: string
): Promise<any | null> {
  return await db.attendance_corrections.findUnique({
    where: { id },
    include: {
      attendances: {
        select: {
          id: true,
          employeeId: true,
          tanggal: true,
          jamMasuk: true,
          jamPulang: true,
          jamMasukLembur: true,
          jamPulangLembur: true,
          status: true,
          dikoreksi: true,
        },
      },
      employee: {
        select: {
          id: true,
          name: true,
          nip: true,
          jabatan: true,
        },
      },
    },
  });
}

/**
 * Create a new attendance correction request
 * For employees to request corrections on their attendance records
 */
export async function createAttendanceCorrection(
  input: CreateAttendanceCorrectionInput & { employeeId: string }
): Promise<any> {
  // Verify employee exists
  const employee = await getEmployeeById(input.employeeId);
  if (!employee) {
    throw new Error('Karyawan tidak ditemukan');
  }

  // Verify attendance exists and belongs to the employee
  const attendance = await getAttendanceById(input.attendanceId!);
  if (!attendance) {
    throw new Error('Data kehadiran tidak ditemukan');
  }

  if (attendance.employeeId !== input.employeeId) {
    throw new Error('Anda tidak memiliki izin untuk mengajukan koreksi pada data kehadiran orang lain');
  }

  // Create attendance correction
  const correction = await db.attendance_corrections.create({
    data: {
      tanggal: input.tanggal,
      attendanceId: input.attendanceId,
      employeeId: input.employeeId,
      jenisKoreksi: input.jenisKoreksi,
      deskripsi: input.deskripsi,
      jamMasukBaru: input.jamMasukBaru ? new Date(`1970-01-01T${input.jamMasukBaru}:00.000Z`) : null,
      jamPulangBaru: input.jamPulangBaru ? new Date(`1970-01-01T${input.jamPulangBaru}:00.000Z`) : null,
      status: 'pending' as AttendanceCorrectionStatus,
    },
    include: {
      attendances: {
        select: {
          id: true,
          employeeId: true,
          tanggal: true,
          jamMasuk: true,
          jamPulang: true,
          jamMasukLembur: true,
          jamPulangLembur: true,
          status: true,
          dikoreksi: true,
        },
      },
      employee: {
        select: {
          id: true,
          name: true,
          nip: true,
          jabatan: true,
        },
      },
    },
  });

  return correction;
}

/**
 * Create attendance correction by admin
 * Admin can create correction with just employeeId + tanggal (attendanceId is optional)
 * If attendanceId not provided, will look up attendance by employee + date
 */
export async function createAdminAttendanceCorrection(
  input: z.infer<typeof createAdminAttendanceCorrectionSchema> & { adminId: string }
): Promise<any> {
  // Validate with the schema first
  // The schema already validates that required times are present based on jenisKoreksi
  const validatedInput = createAdminAttendanceCorrectionSchema.parse(input);

  // Verify employee exists
  const employee = await getEmployeeById(validatedInput.employeeId);
  if (!employee) {
    throw new Error('Karyawan tidak ditemukan');
  }

  let attendanceId: string | null = null;

  // If attendanceId provided, verify it exists and belongs to the employee
  if (validatedInput.attendanceId) {
    const attendance = await getAttendanceById(validatedInput.attendanceId);
    if (!attendance) {
      throw new Error('Data kehadiran tidak ditemukan');
    }
    if (attendance.employeeId !== validatedInput.employeeId) {
      throw new Error('ID kehadiran tidak cocok dengan karyawan yang dipilih');
    }
    attendanceId = validatedInput.attendanceId;
  } else {
    // Look up attendance by employee and date
    const attendance = await getAttendanceByEmployeeAndDate(validatedInput.employeeId, validatedInput.tanggal);
    if (!attendance) {
      throw new Error('Data kehadiran untuk karyawan tersebut pada tanggal yang dipilih tidak ditemukan. Pastikan karyawan sudah melakukan absen.');
    }
    attendanceId = attendance.id;
  }

  // Create attendance correction
  const correction = await db.attendance_corrections.create({
    data: {
      employeeId: validatedInput.employeeId,
      adminId: input.adminId,
      attendanceId: attendanceId,
      tanggal: validatedInput.tanggal,
      jenisKoreksi: validatedInput.jenisKoreksi,
      deskripsi: validatedInput.deskripsi,
      jamMasukBaru: validatedInput.jamMasukBaru ? new Date(`1970-01-01T${validatedInput.jamMasukBaru}:00.000Z`) : null,
      jamPulangBaru: validatedInput.jamPulangBaru ? new Date(`1970-01-01T${validatedInput.jamPulangBaru}:00.000Z`) : null,
      jamMasukLemburBaru: validatedInput.jamMasukLemburBaru ? new Date(`1970-01-01T${validatedInput.jamMasukLemburBaru}:00.000Z`) : null,
      jamPulangLemburBaru: validatedInput.jamPulangLemburBaru ? new Date(`1970-01-01T${validatedInput.jamPulangLemburBaru}:00:00Z`) : null,
      status: 'pending' as AttendanceCorrectionStatus,
    },
    include: {
      attendances: {
        select: {
          id: true,
          employeeId: true,
          tanggal: true,
          jamMasuk: true,
          jamPulang: true,
          jamMasukLembur: true,
          jamPulangLembur: true,
          status: true,
          dikoreksi: true,
        },
      },
      employee: {
        select: {
          id: true,
          name: true,
          nip: true,
          jabatan: true,
        },
      },
      adminPerson: {
        select: {
          id: true,
          name: true,
          nip: true,
        },
      },
    },
  });

  return correction;
}

/**
 * Create admin activity log
 */
export async function createAdminActivityLog(params: {
  adminId: string;
  actionType: string;
  entityId: string;
  entityType: string;
  action: string;
  reason?: string;
  notes?: string;
  metadata?: any;
}) {
  return await db.admin_activity_logs.create({
    data: {
      adminId: params.adminId,
      actionType: params.actionType,
      entityId: params.entityId,
      entityType: params.entityType,
      action: params.action,
      reason: params.reason || null,
      notes: params.notes || null,
      metadata: params.metadata ? JSON.stringify(params.metadata) : undefined,
    },
  });
}

/**
 * Update attendance correction status (admin approval/rejection)
 * Admin can approve corrections and the system will update the attendance record
 */
export async function updateAttendanceCorrectionStatus(
  id: string,
  adminId: string,
  input: UpdateAttendanceCorrectionInput
): Promise<any> {
  const correction = await db.attendance_corrections.findUnique({
    where: { id },
    include: {
      attendances: true,
    },
  });

  if (!correction) {
    throw new Error('Permintaan koreksi tidak ditemukan');
  }

  if (correction.status !== 'pending') {
    throw new Error('Permintaan koreksi sudah tidak dalam status pending');
  }

  // Get admin info
  const admin = await db.employees.findUnique({
    where: { id: adminId, role: 'admin' },
    select: {
      id: true,
      name: true,
      nip: true,
    },
  });

  if (!admin) {
    throw new Error('Admin tidak ditemukan');
  }

  // If approved, update the attendance record based on jenisKoreksi
  // Only update if attendanceId exists (for admin-created corrections without existing attendance,
  // the correction will be stored but attendance won't be updated since no record exists to modify)
  if (input.status === 'approved' && correction.attendanceId) {
    const attendanceUpdateData: any = {};

    switch (correction.jenisKoreksi) {
      case 'koreksi_masuk':
        // Correct check-in time - use jamMasukBaru if provided, otherwise mark as corrected
        if (correction.jamMasukBaru) {
          attendanceUpdateData.jamMasuk = correction.jamMasukBaru;
        }
        attendanceUpdateData.dikoreksi = true;
        break;
      case 'koreksi_pulang':
        // Correct check-out time
        if (correction.jamPulangBaru) {
          attendanceUpdateData.jamPulang = correction.jamPulangBaru;
        }
        attendanceUpdateData.dikoreksi = true;
        break;
      case 'koreksi_keduanya':
        // Correct both check-in and check-out
        if (correction.jamMasukBaru) {
          attendanceUpdateData.jamMasuk = correction.jamMasukBaru;
        }
        if (correction.jamPulangBaru) {
          attendanceUpdateData.jamPulang = correction.jamPulangBaru;
        }
        attendanceUpdateData.dikoreksi = true;
        break;
      case 'koreksi_masuk_lembur':
        // Correct check-in time for overtime
        if (correction.jamMasukBaru) {
          attendanceUpdateData.jamMasuk = correction.jamMasukBaru;
        }
        attendanceUpdateData.dikoreksi = true;
        break;
      case 'koreksi_pulang_lembur':
        // Correct check-out time for overtime
        if (correction.jamPulangBaru) {
          attendanceUpdateData.jamPulang = correction.jamPulangBaru;
        }
        attendanceUpdateData.dikoreksi = true;
        break;
      case 'koreksi_lembur_keduanya':
        // Correct both times for overtime scenario
        if (correction.jamMasukBaru) {
          attendanceUpdateData.jamMasuk = correction.jamMasukBaru;
        }
        if (correction.jamPulangBaru) {
          attendanceUpdateData.jamPulang = correction.jamPulangBaru;
        }
        attendanceUpdateData.dikoreksi = true;
        break;
    }

    // Only update if there are changes to apply
    if (Object.keys(attendanceUpdateData).length > 0) {
      await db.attendances.update({
        where: { id: correction.attendanceId },
        data: attendanceUpdateData,
      });
    }
  }

  // Update attendance correction with status and admin notes
  const updatedCorrection = await db.attendance_corrections.update({
    where: { id },
    data: {
      status: input.status,
      catatanAdmin: input.catatanAdmin || null,
      alasanPenolakan: input.status === 'rejected' ? input.alasanPenolakan || null : null,
      approvedAt: input.status === 'approved' ? new Date() : null,
      approvedById: adminId,
    },
    include: {
      attendances: {
        select: {
          id: true,
          employeeId: true,
          tanggal: true,
          jamMasuk: true,
          jamPulang: true,
          jamMasukLembur: true,
          jamPulangLembur: true,
          status: true,
          dikoreksi: true,
        },
      },
      employee: {
        select: {
          id: true,
          name: true,
          nip: true,
          jabatan: true,
        },
      },
      adminPerson: {
        select: {
          id: true,
          name: true,
          nip: true,
        },
      },
    },
  });

  // Note: Data karyawan and jabatan are now included in attendance correction response
  // No need for separate audit log since data is now saved to attendance corrections

  return updatedCorrection;
}