import { db } from '@/lib/db';
import { 
  CreateLeaveRequestInput, 
  UpdateLeaveRequestInput,
  LeaveRequestSearchParams,
  LeaveRequestResponse,
  LeaveJenis,
  LeaveStatus,
} from '@/validations/leave.validation';
import { isHoliday } from '@/services/holiday.service';
import { getEmployeeById } from '@/services/employee.service';

/**
 * Maximum leave days per year
 */
const MAX_LEAVE_DAYS_PER_YEAR = 12;

/**
 * Check if a date is a weekend (Saturday or Sunday)
 * Note: Date.getDay() returns 0 for Sunday, 6 for Saturday
 */
export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6; // Sunday (0) or Saturday (6)
}

/**
 * Check if a date falls on a special/holiday day
 * Combines weekend check with holiday check
 */
export async function isNonWorkingDay(date: Date): Promise<boolean> {
  // Check if weekend
  if (isWeekend(date)) {
    return true;
  }
  
  // Check if holiday
  const holidayResult = await isHoliday(date);
  return holidayResult.isHoliday;
}

/**
 * Count non-working days (weekends and holidays) between two dates inclusive
 * Used to calculate actual working days for leave requests
 */
export async function countNonWorkingDays(tanggalMulai: Date, tanggalSelesai: Date): Promise<number> {
  let nonWorkingDays = 0;
  const currentDate = new Date(tanggalMulai);
  
  while (currentDate <= tanggalSelesai) {
    if (await isNonWorkingDay(currentDate)) {
      nonWorkingDays++;
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return nonWorkingDays;
}

/**
 * Calculate working days between two dates (excluding weekends and holidays)
 */
export async function calculateWorkingDays(tanggalMulai: Date, tanggalSelesai: Date): Promise<number> {
  const totalDays = Math.ceil(
    (tanggalSelesai.getTime() - tanggalMulai.getTime()) / (1000 * 60 * 60 * 24)
  ) + 1; // Add 1 to include both start and end dates
  
  const nonWorkingDays = await countNonWorkingDays(tanggalMulai, tanggalSelesai);
  
  return Math.max(1, totalDays - nonWorkingDays);
}

/**
 * Get all leave requests for admin with pagination and filtering
 */
export async function getAllLeaveRequests(
  params: LeaveRequestSearchParams
): Promise<LeaveRequestResponse> {
  const { jenis, status, employeeId, page = 1, limit = 10 } = params;
  const skip = (page - 1) * limit;

  const where: any = {
    deletedAt: null,
  };

  if (jenis) where.jenis = jenis;
  if (status) where.status = status;
  if (employeeId) where.employeeId = employeeId;

  const [data, total] = await Promise.all([
    db.leave_requests.findMany({
      skip,
      take: limit,
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            nip: true,
            jabatan: true,
            sisaCuti: true,
          },
        },
        approvedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
    db.leave_requests.count({ where }),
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
 * Get leave requests for a specific employee with optional filters
 */
export async function getLeaveRequestsByEmployee(
  employeeId: string,
  options?: {
    jenis?: LeaveJenis;
    status?: LeaveStatus;
    page?: number;
    limit?: number;
    month?: number;
    year?: number;
    startDate?: string;
    endDate?: string;
  }
): Promise<LeaveRequestResponse> {
  const {
    jenis,
    status,
    page = 1,
    limit = 10,
    month,
    year,
    startDate,
    endDate,
  } = options || {};
  
  const where: any = {
    employeeId,
    deletedAt: null,
  };

  if (jenis) where.jenis = jenis;
  if (status) where.status = status;

  // Date filters - filter by period of leave request (tanggalMulai/tanggalSelesai)
  if (month && year) {
    const tanggalMulaiFilter = new Date(year, month - 1, 1); // First day of month
    const tanggalSelesaiFilter = new Date(year, month, 0); // Last day of month (day 0 of next month)
    where.tanggalMulai = {
      gte: tanggalMulaiFilter,
      lte: tanggalSelesaiFilter,
    };
  } else if (startDate || endDate) {
    where.OR = [];
    if (startDate) {
      where.OR.push({ tanggalMulai: { gte: new Date(startDate) } });
    }
    if (endDate) {
      where.OR.push({ tanggalSelesai: { lte: new Date(endDate) } });
    }
  }

  const [data, total] = await Promise.all([
    db.leave_requests.findMany({
      skip: (page - 1) * limit,
      take: limit,
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            nip: true,
            jabatan: true,
            sisaCuti: true,
          },
        },
        approvedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
    db.leave_requests.count({ where }),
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
 * Get leave request by ID
 */
export async function getLeaveRequestById(id: string): Promise<any | null> {
  return await db.leave_requests.findUnique({
    where: { id, deletedAt: null },
    include: {
      employee: {
        select: {
          id: true,
          name: true,
          nip: true,
          jabatan: true,
          sisaCuti: true,
        },
      },
      approvedBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

/**
 * Get pending leave requests for admin approval
 */
export async function getPendingLeaveRequests(
  adminId: string,
  page = 1,
  limit = 10
): Promise<LeaveRequestResponse> {
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    db.leave_requests.findMany({
      skip,
      take: limit,
      where: {
        status: 'pending',
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            nip: true,
            jabatan: true,
            sisaCuti: true,
          },
        },
        approvedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
    db.leave_requests.count({
      where: {
        status: 'pending',
        deletedAt: null,
      },
    }),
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
 * Create a new leave request
 */
export async function createLeaveRequest(
  employeeId: string,
  input: CreateLeaveRequestInput
): Promise<any> {
  const employee = await getEmployeeById(employeeId);
  if (!employee) {
    throw new Error('Karyawan tidak ditemukan');
  }

  // Check if employee already has pending requests for the same period
  const existingPending = await db.leave_requests.findFirst({
    where: {
      employeeId,
      status: 'pending',
      OR: [
        {
          tanggalMulai: { lte: input.tanggalSelesai },
          tanggalSelesai: { gte: input.tanggalMulai },
        },
      ],
      deletedAt: null,
    },
  });

  if (existingPending) {
    throw new Error('Anda sudah memiliki pengajuan cuti/izin yang menunggu persetujuan untuk periode tersebut');
  }

  // For cuti, check leave balance
  let durasiHari = 1;
  if (input.jenis === 'cuti') {
    durasiHari = Math.ceil(
      (input.tanggalSelesai.getTime() - input.tanggalMulai.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;
    
    if (durasiHari > MAX_LEAVE_DAYS_PER_YEAR) {
      throw new Error(`Cuti tidak boleh lebih dari ${MAX_LEAVE_DAYS_PER_YEAR} hari`);
    }
    
    // Calculate working days (excluding weekends and holidays)
    const workingDays = await calculateWorkingDays(input.tanggalMulai, input.tanggalSelesai);
    durasiHari = workingDays;
    
    // Check if employee has enough leave balance
    if (employee.sisaCuti < durasiHari) {
      throw new Error(`Sisa cuti (${employee.sisaCuti} hari) tidak mencukupi untuk permintaan ${durasiHari} hari kerja`);
    }
  } else {
    // For izin/sakit, durasi adalah total hari (weekend juga dihitung)
    durasiHari = Math.ceil(
      (input.tanggalSelesai.getTime() - input.tanggalMulai.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;
  }

  // For sick leave > 3 days, require doctor's note (lampiran)
  if (input.jenis === 'sakit' && durasiHari > 3 && !input.lampiranUrl) {
    throw new Error('Untuk izin sakit lebih dari 3 hari, lampiran surat dokter wajib diunggah');
  }

  // Create leave request
  const leaveRequest = await db.leave_requests.create({
    data: {
      employeeId,
      jenis: input.jenis,
      tanggalMulai: input.tanggalMulai,
      tanggalSelesai: input.tanggalSelesai,
      durasiHari: durasiHari,
      alasan: input.alasan,
      lampiranUrl: input.lampiranUrl || null,
      izinKeperluan: input.izinKeperluan || null,
    },
    include: {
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

  return leaveRequest;
}

/**
 * Create admin activity log
 */
async function createAdminActivityLog(params: {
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
 * Update leave request status (admin approval/rejection)
 */
export async function updateLeaveRequestStatus(
  id: string,
  adminId: string,
  input: UpdateLeaveRequestInput
): Promise<any> {
  const leaveRequest = await db.leave_requests.findUnique({
    where: { id, deletedAt: null },
    include: {
      employee: {
        select: {
          id: true,
          name: true,
          nip: true,
          jabatan: true,
          sisaCuti: true,
        },
      },
      approvedBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!leaveRequest) {
    throw new Error('Pengajuan cuti tidak ditemukan');
  }

  if (leaveRequest.status !== 'pending') {
    throw new Error('Pengajuan sudah tidak dalam status pending');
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

  // Store old values for audit log
  const sisaCutiSebelum = leaveRequest.employee?.sisaCuti ?? MAX_LEAVE_DAYS_PER_YEAR;

  // Deduct leave balance for cuti when approved
  if (input.status === 'approved' && leaveRequest.jenis === 'cuti') {
    await db.employees.update({
      where: { id: leaveRequest.employeeId },
      data: {
        sisaCuti: {
          decrement: leaveRequest.durasiHari,
        },
      },
    });
  }

  // Calculate new balance after change
  let sisaCutiSetelah = sisaCutiSebelum;
  if (input.status === 'approved' && leaveRequest.jenis === 'cuti') {
    sisaCutiSetelah = sisaCutiSebelum - leaveRequest.durasiHari;
  }
  // Note: When rejected, balance stays the same (no adjustment)

  // Update leave request
  const updatedRequest = await db.leave_requests.update({
    where: { id },
    data: {
      status: input.status,
      catatanAdmin: input.catatanAdmin || null,
      approvedById: adminId,
      approvedAt: input.status === 'approved' ? new Date() : null,
    },
    include: {
      employee: {
        select: {
          id: true,
          name: true,
          nip: true,
          jabatan: true,
          sisaCuti: true,
        },
      },
      approvedBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  // Create activity log
  await createAdminActivityLog({
    adminId: admin.id,
    actionType: 'leave_approval',
    entityId: id,
    entityType: 'LeaveRequest',
    action: input.status,
    reason: input.status === 'rejected' ? input.alasanPenolakan : undefined,
    notes: input.catatanAdmin || undefined,
    metadata: {
      karyawan: {
        id: updatedRequest.employee?.id,
        nama: updatedRequest.employee?.name,
        nip: updatedRequest.employee?.nip,
        jabatan: updatedRequest.employee?.jabatan,
      },
      jenis: updatedRequest.jenis,
      tanggalMulai: updatedRequest.tanggalMulai,
      tanggalSelesai: updatedRequest.tanggalSelesai,
      durasiHari: updatedRequest.durasiHari,
      sisaCutiSebelum,
      sisaCutiSetelah,
    },
  });

  return updatedRequest;
}

/**
 * Delete (soft delete) a leave request
 * Only pending requests can be deleted
 */
export async function deleteLeaveRequest(id: string, employeeId: string): Promise<void> {
  const leaveRequest = await db.leave_requests.findUnique({
    where: { id },
  });

  if (!leaveRequest) {
    throw new Error('Pengajuan cuti tidak ditemukan');
  }

  // Only creator can delete
  if (leaveRequest.employeeId !== employeeId) {
    throw new Error('Anda tidak memiliki izin untuk menghapus pengajuan ini');
  }

  // Only pending requests can be deleted
  if (leaveRequest.status !== 'pending') {
    throw new Error('Hanya pengajuan dalam status pending yang dapat dihapus');
  }

  await db.leave_requests.update({
    where: { id },
    data: {
      deletedAt: new Date(),
    },
  });
}

/**
 * Get employee's leave balance for current year
 */
export async function getEmployeeLeaveBalance(year: number, employeeId: string): Promise<{
  sisaCuti: number;
  terpakaiCuti: number;
  totalCuti: number;
}> {
  const employee = await getEmployeeById(employeeId);
  if (!employee) {
    throw new Error('Karyawan tidak ditemukan');
  }

  // Count used cuti days in the current year
  const startOfYear = new Date(`${year}-01-01`);
  const endOfYear = new Date(`${year}-12-31T23:59:59.999`);

  const approvedCutiRequests = await db.leave_requests.findMany({
    where: {
      employeeId,
      jenis: 'cuti',
      status: 'approved',
      createdAt: {
        gte: startOfYear,
        lte: endOfYear,
      },
      deletedAt: null,
    },
  });

  const terpakaiCuti = approvedCutiRequests.reduce(
    (sum, req) => sum + req.durasiHari,
    0
  );

  return {
    sisaCuti: MAX_LEAVE_DAYS_PER_YEAR - terpakaiCuti,
    terpakaiCuti,
    totalCuti: MAX_LEAVE_DAYS_PER_YEAR,
  };
}

/**
 * Get statistics for leave requests grouped by jenis and status
 * Used for dashboard KPI cards
 */
export async function getLeaveStats() {
  const [pendingCount, totalPendingCount, approvedCount, rejectedCount, totalCount] = await Promise.all([
    db.leave_requests.count({ where: { status: 'pending' } }),
    db.leave_requests.count({ where: { status: 'pending', deletedAt: null } }),
    db.leave_requests.count({ where: { status: 'approved', deletedAt: null } }),
    db.leave_requests.count({ where: { status: 'rejected', deletedAt: null } }),
    db.leave_requests.count({ where: { deletedAt: null } }),
  ]);

  // Count pending requests by jenis (izin, sakit, cuti)
  const pendingByJenis = await db.leave_requests.groupBy({
    by: ['jenis'],
    where: { status: 'pending', deletedAt: null },
    _count: true,
  });

  const izinCount = pendingByJenis.find(b => b.jenis === 'izin')?._count || 0;
  const sakitCount = pendingByJenis.find(b => b.jenis === 'sakit')?._count || 0;
  const cutiCount = pendingByJenis.find(b => b.jenis === 'cuti')?._count || 0;

  return {
    total: totalCount,
    pending: pendingCount,
    approved: approvedCount,
    rejected: rejectedCount,
    byJenis: {
      izin: izinCount,
      sakit: sakitCount,
      cuti: cutiCount,
    },
  };
}
