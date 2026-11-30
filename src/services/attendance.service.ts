import { db } from '@/lib/db';
import {
  CheckInInput,
  CheckOutInput,
  AttendanceHistoryQuery
} from '@/validations/attendance.validation';
import { validatePositionAgainstAnyLocation } from '@/services/gps.service';
import { isHoliday } from '@/services/holiday.service';
import { getWorkScheduleByEmployeeId, isWeekend, isNonWorkingDay } from '@/services/schedule.service';
import { isRoutineHoliday } from '@/services/routine-holiday.service';
import {
  getCurrentTimeInJakarta,
  isTimeAfterOrEqualInJakarta,
  isTimeBeforeInJakarta,
  isTimeAfterInJakarta,
  getCurrentJakartaDateTime,
  getTodayStartInJakarta,
  getTomorrowEndInJakarta,
  isTimeInRangeInJakarta,
} from '@/lib/utils';

export type AttendanceStatus = 'hadir' | 'terlambat' | 'izin' | 'sakit' | 'cuti' | 'tidak-hadir' | 'lembur' | 'libur' | 'libur-rutin';

/**
 * Get today's attendance for an employee
 * Uses Jakarta timezone to determine "today"
 */
export async function getTodayAttendance(employeeId: string) {
  // Get today's start in Jakarta timezone (as UTC Date)
  const today = getTodayStartInJakarta();
  const tomorrow = getTomorrowEndInJakarta();

  return await db.attendances.findFirst({
    where: {
      employeeId,
      tanggal: {
        gte: today,
        lt: tomorrow,
      },
    },
    include: {
      gps_locations: true,
    },
  });
}

/**
 * Process check-in attendance
 * - Can check-in anytime before or at 08:00 WIB: status HADIR
 * - Can check-in after 08:00 WIB: status TERLAMBAT
 * - Check-in time validation uses Asia/Jakarta timezone
 */
export async function processCheckIn(
  employeeId: string,
  input: CheckInInput
) {
  // Get today's date in Jakarta timezone
  const today = getTodayStartInJakarta();
  const tomorrow = getTomorrowEndInJakarta();

  // Check if already checked out today (no more check-ins allowed after check-out)
  const existingAttendance = await db.attendances.findFirst({
    where: {
      employeeId,
      tanggal: {
        gte: today,
        lt: tomorrow,
      },
      jamPulang: { not: null },
    },
  });

  if (existingAttendance) {
    throw new Error('Anda sudah melakukan check-out hari ini. Tidak bisa absen lagi.');
  }

  // Check if today is a non-working day (holiday or routine holiday)
  const isNonWorking = await isNonWorkingDay(today);
  if (isNonWorking) {
    // First check if it's a specific holiday
    const isHolidayToday = await isHoliday(today);
    if (isHolidayToday) {
      throw new Error('Hari libur. Tidak bisa absen');
    }
    // Otherwise it's a routine holiday (weekend that is configured as non-working)
    throw new Error('Hari libur rutin. Tidak bisa absen');
  }

  // Validate GPS position - get first active location and validate
  const gpsValidation = await validatePositionAgainstAnyLocation({
    latitude: input.latitude,
    longitude: input.longitude,
    accuracy: input.accuracy,
  });

  if (!gpsValidation) {
    throw new Error('Tidak ada lokasi GPS aktif yang tersedia');
  }

  if (!gpsValidation.isValid) {
    throw new Error('Lokasi Anda tidak valid. Anda berada di luar radius yang diizinkan');
  }

  // Get work schedule (default 08:00-17:00 or ustadz 11:00-20:00)
  const schedule = await getWorkScheduleByEmployeeId(employeeId);
  const jamMasuk = schedule?.jamMasuk || '08:00';

  // Get current server time in Jakarta timezone
  const currentTime = getCurrentTimeInJakarta(); // HH:MM:SS in Jakarta

  // Parse the scheduled jamMasuk time
  const [scheduledHour, scheduledMinute] = jamMasuk.split(':').map(Number);
  
  // Determine status based on Jakarta time
  // HADIR: check-in at or before scheduled time
  // TERLAMBAT: check-in after scheduled time
  let status: 'hadir' | 'terlambat' = 'hadir';

  // Check if late (using Jakarta time comparison)
  if (isTimeAfterInJakarta(scheduledHour, scheduledMinute)) {
    status = 'terlambat';
  }

  // Get current Jakarta datetime for storage
  const jakartaDateTime = getCurrentJakartaDateTime();

  // Find existing attendance record
  const attendance = await db.attendances.findFirst({
    where: {
      employeeId,
      tanggal: {
        gte: today,
        lt: tomorrow,
      },
    },
  });

  if (attendance) {
    if (attendance.jamMasuk) {
      throw new Error('Anda sudah melakukan check-in hari ini');
    }
    if (attendance.jamPulang) {
      throw new Error('Anda sudah melakukan check-out hari ini. Tidak bisa absen lagi.');
    }
    // This is a record without jamMasuk (shouldn't happen) - allow update
  }

  // Create new attendance record or update existing
  let newAttendance;
  
  if (!attendance) {
    // Create new attendance record
    newAttendance = await db.attendances.create({
      data: {
        employeeId,
        tanggal: today,
        jamMasuk: jakartaDateTime,
        latMasuk: input.latitude,
        longMasuk: input.longitude,
        gpsLocationId: gpsValidation.location?.id,
        status,
        keterangan: status === 'terlambat' ? 'Terlambat' : undefined,
      },
    });
  } else {
    // Update existing record without jamMasuk
    newAttendance = await db.attendances.update({
      where: { id: attendance.id },
      data: {
        jamMasuk: jakartaDateTime,
        latMasuk: input.latitude,
        longMasuk: input.longitude,
        status,
        gpsLocationId: gpsValidation.location?.id,
      },
    });
  }

  return {
    success: true,
    attendance: newAttendance,
    message: status === 'hadir' 
      ? 'Check-in berhasil' 
      : `Check-in berhasil. Status: Terlambat (${currentTime} > ${jamMasuk})`,
    status,
  };
}

/**
 * Process check-out attendance (after check-in, before lembur check-out)
 * - Can only check-out after 17:00 WIB server time
 * - Uses Asia/Jakarta timezone for time validation
 */
export async function processCheckOut(
  employeeId: string,
  input: CheckOutInput
) {
  // Get today's date in Jakarta timezone
  const today = getTodayStartInJakarta();
  const tomorrow = getTomorrowEndInJakarta();

  // Check if already checked out today
  const checkInRecord = await db.attendances.findFirst({
    where: {
      employeeId,
      tanggal: {
        gte: today,
        lt: tomorrow,
      },
      jamMasuk: { not: null },
    },
  });

  if (!checkInRecord) {
    throw new Error('Anda belum melakukan check-in. Silakan check-in terlebih dahulu');
  }

  // Check if already checked out
  if (checkInRecord.jamPulang) {
    throw new Error('Anda sudah melakukan check-out hari ini');
  }

  // Validate that current server time is 17:00 WIB or later
  if (!isTimeAfterOrEqualInJakarta(17, 0)) {
    const currentTime = getCurrentTimeInJakarta();
    throw new Error(`Check-out hanya dapat dilakukan setelah pukul 17.00 WIB. Waktu saat ini: ${currentTime}`);
  }

  // Validate GPS position
  const gpsValidation = await validatePositionAgainstAnyLocation({
    latitude: input.latitude,
    longitude: input.longitude,
    accuracy: input.accuracy,
  });

  if (!gpsValidation) {
    throw new Error('Tidak ada lokasi GPS aktif yang tersedia');
  }

  if (!gpsValidation.isValid) {
    throw new Error('Lokasi Anda tidak valid. Anda berada di luar radius yang diizinkan');
  }

  // Fetch a random quiz (without answer key) for the employee to answer
  let quiz: any = null;
  const existingQuiz = input.quizId
    ? await db.quizzes.findUnique({ where: { id: input.quizId } })
    : null;

  if (existingQuiz && existingQuiz.status === 'aktif' && !existingQuiz.deletedAt) {
    quiz = await db.quizzes.findUnique({
      where: { id: input.quizId },
      select: {
        id: true,
        pertanyaan: true,
        opsiA: true,
        opsiB: true,
        opsiC: true,
        opsiD: true,
        status: true,
        pembahasan: true,
      },
    });
  } else {
    quiz = await db.quizzes.findFirst({
      where: {
        status: 'aktif',
        deletedAt: null,
      },
      orderBy: {
        createdAt: 'asc',
      },
      select: {
        id: true,
        pertanyaan: true,
        opsiA: true,
        opsiB: true,
        opsiC: true,
        opsiD: true,
        status: true,
        pembahasan: true,
      },
    });
  }

  // Submit quiz if answer provided
  let quizSubmission: any = null;
  if (input.quizAnswer && checkInRecord.id && quiz) {
    const quizWithKey = await db.quizzes.findUnique({
      where: { id: quiz.id },
    });

    if (quizWithKey) {
      quizSubmission = await db.quiz_submissions.create({
        data: {
          quizId: quiz.id,
          employeeId,
          attendanceId: checkInRecord.id,
          jawaban: input.quizAnswer,
          isBenar: input.quizAnswer === quizWithKey.kunci,
        },
      });
    }
  }

  // Get current Jakarta datetime for storage
  const jakartaDateTime = getCurrentJakartaDateTime();

  // Update attendance with check-out
  const updatedAttendance = await db.attendances.update({
    where: { id: checkInRecord.id },
    data: {
      jamPulang: jakartaDateTime,
      latPulang: input.latitude,
      longPulang: input.longitude,
      gpsLocationId: gpsValidation.location?.id,
    },
  });

  // Fetch the updated attendance with relations
  const fullAttendance = await db.attendances.findUnique({
    where: { id: checkInRecord.id },
    include: {
      gps_locations: true,
      quiz_submissions: true,
    },
  });

  return {
    success: true,
    attendance: fullAttendance,
    quizSubmission,
    quiz,
    message: 'Check-out berhasil',
  };
}

/**
 * Process check-in lembur (overtime check-in)
 * - Can only check-in between 19:00 WIB and 21:00 WIB (inclusive)
 * - Must have already checked in normally
 * - Uses Asia/Jakarta timezone for time validation
 */
export async function processCheckInLembur(
  employeeId: string,
  input: CheckInInput
) {
  // Get today's date in Jakarta timezone
  const today = getTodayStartInJakarta();
  const tomorrow = getTomorrowEndInJakarta();

  // Validate current time is within 19:00-21:00 WIB window
  if (!isTimeInRangeInJakarta(19, 0, 21, 0)) {
    const currentTime = getCurrentTimeInJakarta();
    throw new Error(`Absen masuk lembur hanya dapat dilakukan mulai pukul 19.00 WIB sampai 21.00 WIB. Waktu saat ini: ${currentTime}`);
  }

  // Must have already checked in normally
  const attendance = await db.attendances.findFirst({
    where: {
      employeeId,
      tanggal: {
        gte: today,
        lt: tomorrow,
      },
      jamMasuk: { not: null },
    },
  });

  if (!attendance) {
    throw new Error('Anda belum melakukan absen masuk. Silakan absen masuk terlebih dahulu.');
  }

  // If already checked out, cannot do lembur
  if (attendance.jamPulang) {
    throw new Error('Anda sudah melakukan absen pulang. Tidak bisa absen lembur.');
  }

  // Validate GPS position
  const gpsValidation = await validatePositionAgainstAnyLocation({
    latitude: input.latitude,
    longitude: input.longitude,
    accuracy: input.accuracy,
  });

  if (!gpsValidation) {
    throw new Error('Tidak ada lokasi GPS aktif yang tersedia');
  }

  if (!gpsValidation.isValid) {
    throw new Error('Lokasi Anda tidak valid. Anda berada di luar radius yang diizinkan');
  }

  // Get current Jakarta datetime for storage
  const jakartaDateTime = getCurrentJakartaDateTime();

  // Update attendance with lembur check-in time
  const updatedAttendance = await db.attendances.update({
    where: { id: attendance.id },
    data: {
      jamMasukLembur: jakartaDateTime,
      status: 'lembur',
      gpsLocationId: gpsValidation.location?.id,
    },
  });

  return {
    success: true,
    attendance: updatedAttendance,
    message: 'Absen masuk lembur berhasil',
    status: 'lembur',
  };
}

/**
 * Process check-out lembur (overtime check-out)
 * - Can only check-out after 19:00 WIB
 * - Check-out time is clamped to 21:00 WIB maximum
 * - Uses Asia/Jakarta timezone for time validation
 */
export async function processCheckOutLembur(
  employeeId: string,
  input: CheckOutInput
) {
  // Get today's date in Jakarta timezone
  const today = getTodayStartInJakarta();
  const tomorrow = getTomorrowEndInJakarta();

  // Validate current time is after 19:00 WIB
  if (!isTimeAfterOrEqualInJakarta(19, 0)) {
    const currentTime = getCurrentTimeInJakarta();
    throw new Error(`Absen pulang lembur hanya dapat dilakukan mulai pukul 19.00 WIB.  Waktu saat ini: ${currentTime}`);
  }

  // Find today's attendance record
  const attendance = await db.attendances.findFirst({
    where: {
      employeeId,
      tanggal: {
        gte: today,
        lt: tomorrow,
      },
    },
  });

  if (!attendance) {
    throw new Error('Anda belum melakukan absen hari ini');
  }

  // Must have lembur check-in first
  if (!attendance.jamMasukLembur) {
    throw new Error('Anda belum melakukan absen masuk lembur. Silakan absen masuk lembur terlebih dahulu.');
  }

  // If already checked out (normal), cannot do lembur checkout
  if (attendance.jamPulang) {
    throw new Error('Anda sudah melakukan absen pulang. Tidak bisa absen pulang lembur.');
  }

  // Validate GPS position
  const gpsValidation = await validatePositionAgainstAnyLocation({
    latitude: input.latitude,
    longitude: input.longitude,
    accuracy: input.accuracy,
  });

  if (!gpsValidation) {
    throw new Error('Tidak ada lokasi GPS aktif yang tersedia');
  }

  if (!gpsValidation.isValid) {
    throw new Error('Lokasi Anda tidak valid. Anda berada di luar radius yang diizinkan');
  }

  // Always fetch quiz for employee (without kunci)
  let quiz: any = null;
  let quizForVerification: any = null;

  if (input.quizId) {
    quizForVerification = await db.quizzes.findUnique({
      where: { id: input.quizId },
    });
    if (quizForVerification) {
      quiz = await db.quizzes.findUnique({
        where: { id: input.quizId },
        select: {
          id: true,
          pertanyaan: true,
          opsiA: true,
          opsiB: true,
          opsiC: true,
          opsiD: true,
          status: true,
          pembahasan: true,
        },
      });
    }
  }

  if (!quiz) {
    quizForVerification = await db.quizzes.findFirst({
      where: {
        status: 'aktif',
        deletedAt: null,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
    if (quizForVerification) {
      quiz = await db.quizzes.findFirst({
        where: {
          status: 'aktif',
          deletedAt: null,
        },
        orderBy: {
          createdAt: 'asc',
        },
        select: {
          id: true,
          pertanyaan: true,
          opsiA: true,
          opsiB: true,
          opsiC: true,
          opsiD: true,
          status: true,
          pembahasan: true,
        },
      });
    }
  }

  // Submit quiz if answer provided
  let quizSubmission: any = null;
  if (input.quizAnswer && attendance.id && quizForVerification) {
    quizSubmission = await db.quiz_submissions.create({
      data: {
        quizId: quizForVerification.id,
        employeeId,
        attendanceId: attendance.id,
        jawaban: input.quizAnswer,
        isBenar: input.quizAnswer === quizForVerification.kunci,
      },
    });
  }

  // Get current Jakarta time in minutes
  const currentMinutes = getCurrentTimeInJakarta().split(':').map(Number);
  const currentTimeMinutes = currentMinutes[0] * 60 + currentMinutes[1];
  const maxTimeMinutes = 21 * 60; // 21:00

  // Determine the time to store:
  // - Before or at 21:00 WIB: use actual time
  // - After 21:00 WIB: clamp to 21:00 WIB
  let jamPulangLembur: Date;
  const jakartaDateTime = getCurrentJakartaDateTime();
  
  if (currentTimeMinutes > maxTimeMinutes) {
    // Clamp to 21:00 WIB - set hours and minutes to 21:00:00
    const clampedDate = new Date(jakartaDateTime);
    clampedDate.setUTCHours(21, 0, 0, 0);
    jamPulangLembur = clampedDate;
  } else {
    jamPulangLembur = jakartaDateTime;
  }

  // Update attendance with lembur check-out time
  const updatedAttendance = await db.attendances.update({
    where: { id: attendance.id },
    data: {
      jamPulangLembur,
      latPulang: input.latitude,
      longPulang: input.longitude,
      gpsLocationId: gpsValidation.location?.id,
    },
  });

  // Fetch full attendance with relations
  const fullAttendance = await db.attendances.findUnique({
    where: { id: attendance.id },
    include: {
      gps_locations: true,
      quiz_submissions: true,
    },
  });

  return {
    success: true,
    attendance: fullAttendance,
    quizSubmission,
    quiz,
    message: 'Absen pulang lembur berhasil',
    clampedTime: currentTimeMinutes > maxTimeMinutes,
    storedTime: jamPulangLembur,
  };
}

/**
 * Get attendance history for an employee
 */
export async function getAttendanceHistory(
  employeeId: string,
  query: AttendanceHistoryQuery
) {
  const { startDate, endDate, status, page = 1, limit = 10 } = query;
  const skip = (page - 1) * limit;

  const where: any = {
    employeeId,
  };

  if (startDate) {
    where.tanggal = {
      gte: new Date(startDate),
    };
  }

  if (endDate) {
    if (!where.tanggal) where.tanggal = {};
    where.tanggal.lt = new Date(endDate);
    where.tanggal.lt.setHours(23, 59, 59, 999);
  }

  if (status) {
    where.status = status;
  }

  const [attendances, total] = await Promise.all([
    db.attendances.findMany({
      skip,
      take: limit,
      where,
      orderBy: {
        tanggal: 'desc',
      },
      include: {
        gps_locations: true,
      },
    }),
    db.attendances.count({ where }),
  ]);

  return {
    data: attendances,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Get attendance summary statistics for an employee
 * Returns count of each status type within a date range
 */
export async function getAttendanceSummaryStats(
  employeeId: string,
  query: { startDate?: string; endDate?: string }
) {
  const where: any = {
    employeeId,
  };

  if (query.startDate) {
    where.tanggal = {
      gte: new Date(query.startDate),
    };
  }

  if (query.endDate) {
    if (!where.tanggal) where.tanggal = {};
    where.tanggal.lt = new Date(query.endDate);
    where.tanggal.lt.setHours(23, 59, 59, 999);
  }

  const [total, hadir, terlambat, izin, sakit, cuti, tidakHadir, lembur, libur, liburRutin] = await Promise.all([
    db.attendances.count({ where }),
    db.attendances.count({ where: { ...where, status: 'hadir' } }),
    db.attendances.count({ where: { ...where, status: 'terlambat' } }),
    db.attendances.count({ where: { ...where, status: 'izin' } }),
    db.attendances.count({ where: { ...where, status: 'sakit' } }),
    db.attendances.count({ where: { ...where, status: 'cuti' } }),
    db.attendances.count({ where: { ...where, status: 'tidak-hadir' } }),
    db.attendances.count({ where: { ...where, status: 'lembur' } }),
    db.attendances.count({ where: { ...where, status: 'libur' } }),
    db.attendances.count({ where: { ...where, status: 'libur-rutin' } }),
  ]);

  return {
    total,
    hadir,
    terlambat,
    izin,
    sakit,
    cuti,
    tidakHadir,
    lembur,
    libur,
    liburRutin,
  };
}

/**
 * Get attendance by ID
 */
export async function getAttendanceById(id: string) {
  return await db.attendances.findUnique({
    where: { id, deletedAt: null },
    include: {
      employees: {
        select: {
          id: true,
          name: true,
          nip: true,
          jabatan: true,
        },
      },
      gps_locations: {
        select: {
          id: true,
          nama: true,
          latitude: true,
          longitude: true,
          radius: true,
        },
      },
    },
  });
}

/**
 * Get attendance by employee and date
 * Used by admin when creating corrections without attendanceId
 */
export async function getAttendanceByEmployeeAndDate(
  employeeId: string,
  tanggal: Date
) {
  // Get the start of the day in Jakarta timezone for date comparison
  const tanggalStart = new Date(tanggal);
  tanggalStart.setHours(0, 0, 0, 0);

  const tanggalEnd = new Date(tanggal);
  tanggalEnd.setHours(23, 59, 59, 999);

  return await db.attendances.findFirst({
    where: {
      employeeId,
      deletedAt: null,
      tanggal: {
        gte: tanggalStart,
        lte: tanggalEnd,
      },
    },
    include: {
      employees: {
        select: {
          id: true,
          name: true,
          nip: true,
          jabatan: true,
        },
      },
      gps_locations: {
        select: {
          id: true,
          nama: true,
        },
      },
    },
  });
}

/**
 * Get all attendances (admin only)
 */
export async function getAllAttendances(
  options: {
    startDate?: string;
    endDate?: string;
    status?: AttendanceStatus;
    employeeId?: string;
    page?: number;
    limit?: number;
  }
) {
  const { startDate, endDate, status, employeeId, page = 1, limit = 10 } = options;
  const skip = (page - 1) * limit;

  const where: any = {
    deletedAt: null,
  };

  if (startDate) {
    where.tanggal = {
      gte: new Date(startDate),
    };
  }

  if (endDate) {
    if (!where.tanggal) where.tanggal = {};
    where.tanggal.lt = new Date(endDate);
    where.tanggal.lt.setHours(23, 59, 59, 999);
  }

  if (status) {
    where.status = status;
  }

  if (employeeId) {
    where.employeeId = employeeId;
  }

  const [attendances, total] = await Promise.all([
    db.attendances.findMany({
      skip,
      take: limit,
      where,
      orderBy: {
        tanggal: 'desc',
      },
      include: {
        employees: {
          select: {
            id: true,
            name: true,
            nip: true,
            jabatan: true,
            email: true,
          },
        },
        gps_locations: {
          select: {
            id: true,
            nama: true,
          },
        },
      },
    }),
    db.attendances.count({ where }),
  ]);

  return {
    data: attendances,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}
