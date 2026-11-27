import { db } from '@/lib/db';

/**
 * Get all active quizzes
 */
export async function getActiveQuizzes() {
  return await db.quizzes.findMany({
    where: {
      status: 'aktif',
      deletedAt: null,
    },
    orderBy: {
      createdAt: 'asc',
    },
  });
}

/**
 * Get a random active quiz
 */
export async function getActiveQuiz() {
  // Get all active quizzes
  const quizzes = await getActiveQuizzes();
  
  if (quizzes.length === 0) {
    return null;
  }

  // Return a random one
  const randomIndex = Math.floor(Math.random() * quizzes.length);
  return quizzes[randomIndex];
}

/**
 * Get quiz by ID
 */
export async function getQuizById(id: string) {
  return await db.quizzes.findUnique({
    where: {
      id,
    },
  });
}

/**
 * Get quiz submissions for an employee
 */
export async function getQuizSubmissions(employeeId: string, limit = 10) {
  return await db.quiz_submissions.findMany({
    where: {
      employeeId,
    },
    orderBy: {
      tanggal: 'desc',
    },
    take: limit,
    include: {
      quiz: {
        select: {
          id: true,
          pertanyaan: true,
          opsiA: true,
          opsiB: true,
          opsiC: true,
          opsiD: true,
          kunci: true,
        },
      },
    },
  });
}

/**
 * Get quiz statistics for an employee
 */
export async function getQuizStatistics(employeeId: string) {
  const submissions = await getQuizSubmissions(employeeId);
  
  const total = submissions.length;
  const benar = submissions.filter(s => s.isBenar).length;
  const salah = total - benar;

  return {
    total,
    benar,
    salah,
    persentase: total > 0 ? ((benar / total) * 100).toFixed(2) : '0',
  };
}
