import type { CourseEnrollment, LessonProgress } from '@/types';
import { getTotalLessonsByCourseId } from './courses';

export const enrollments: CourseEnrollment[] = [
  {
    id: 'enroll-1',
    userId: 'student-1',
    courseId: 'course-1',
    status: 'enrolled',
    progress: 35,
    enrolledAt: '2024-05-01',
    paymentStatus: 'paid',
    amount: 299,
  },
  {
    id: 'enroll-2',
    userId: 'student-1',
    courseId: 'course-4',
    status: 'completed',
    progress: 100,
    enrolledAt: '2024-03-15',
    completedAt: '2024-06-15',
    paymentStatus: 'free',
  },
  {
    id: 'enroll-3',
    userId: 'student-1',
    courseId: 'course-3',
    status: 'enrolled',
    progress: 12,
    enrolledAt: '2024-06-01',
    paymentStatus: 'paid',
    amount: 259,
  },
];

export const lessonProgressList: LessonProgress[] = [
  {
    id: 'progress-1',
    userId: 'student-1',
    lessonId: 'lesson-1-1',
    progress: 100,
    completed: true,
    lastWatched: '2024-05-02',
    currentTime: 1200,
  },
  {
    id: 'progress-2',
    userId: 'student-1',
    lessonId: 'lesson-1-2',
    progress: 100,
    completed: true,
    lastWatched: '2024-05-03',
    currentTime: 1800,
  },
  {
    id: 'progress-3',
    userId: 'student-1',
    lessonId: 'lesson-1-3',
    progress: 75,
    completed: false,
    lastWatched: '2024-05-05',
    currentTime: 1575,
  },
  {
    id: 'progress-4',
    userId: 'student-1',
    lessonId: 'lesson-1-4',
    progress: 20,
    completed: false,
    lastWatched: '2024-05-06',
    currentTime: 480,
  },
  {
    id: 'progress-5',
    userId: 'student-1',
    lessonId: 'lesson-2-1',
    progress: 0,
    completed: false,
    lastWatched: '2024-05-07',
    currentTime: 0,
  },
];

export const getEnrollmentsByUserId = (userId: string): CourseEnrollment[] => {
  return enrollments.filter(e => e.userId === userId);
};

export const getEnrollmentByCourseId = (userId: string, courseId: string): CourseEnrollment | undefined => {
  return enrollments.find(e => e.userId === userId && e.courseId === courseId);
};

export const isEnrolled = (userId: string, courseId: string): boolean => {
  return enrollments.some(e => e.userId === userId && e.courseId === courseId);
};

export const getLessonProgress = (userId: string, lessonId: string): LessonProgress | undefined => {
  return lessonProgressList.find(p => p.userId === userId && p.lessonId === lessonId);
};

export const getLessonsProgressByCourse = (userId: string, courseId: string): LessonProgress[] => {
  return lessonProgressList.filter(p => {
    return true;
  });
};

export const calculateCourseProgress = (userId: string, courseId: string, chapters: any[]): number => {
  const totalLessons = chapters.reduce((sum: number, chapter: any) => sum + chapter.lessons.length, 0);
  if (totalLessons === 0) return 0;

  const completedLessons = chapters.reduce((sum: number, chapter: any) => {
    return sum + chapter.lessons.filter((lesson: any) => {
      const progress = getLessonProgress(userId, lesson.id);
      return progress?.completed;
    }).length;
  }, 0);

  return Math.round((completedLessons / totalLessons) * 100);
};

export const updateLessonProgress = (
  userId: string,
  lessonId: string,
  progress: number,
  currentTime: number
): LessonProgress => {
  let existingProgress = lessonProgressList.find(p => p.userId === userId && p.lessonId === lessonId);

  if (existingProgress) {
    existingProgress.progress = Math.max(existingProgress.progress, progress);
    existingProgress.currentTime = currentTime;
    existingProgress.lastWatched = new Date().toISOString().split('T')[0];
    if (progress >= 90) {
      existingProgress.completed = true;
    }
    return existingProgress;
  } else {
    const newProgress: LessonProgress = {
      id: `progress-${Date.now()}`,
      userId,
      lessonId,
      progress,
      completed: progress >= 90,
      lastWatched: new Date().toISOString().split('T')[0],
      currentTime,
    };
    lessonProgressList.push(newProgress);
    return newProgress;
  }
};

export const updateEnrollmentProgress = (
  userId: string,
  courseId: string,
  progress: number
): CourseEnrollment | undefined => {
  const enrollment = enrollments.find(e => e.userId === userId && e.courseId === courseId);
  if (enrollment) {
    enrollment.progress = progress;
  }
  return enrollment;
};

export const completeCourse = (
  userId: string,
  courseId: string
): CourseEnrollment | undefined => {
  const enrollment = enrollments.find(e => e.userId === userId && e.courseId === courseId);
  if (enrollment && enrollment.status !== 'completed') {
    enrollment.status = 'completed';
    enrollment.progress = 100;
    enrollment.completedAt = new Date().toISOString().split('T')[0];
  }
  return enrollment;
};

export const enrollCourse = (
  userId: string,
  courseId: string,
  amount?: number,
  isFree = false
): CourseEnrollment => {
  const existing = enrollments.find(e => e.userId === userId && e.courseId === courseId);
  if (existing) return existing;

  const enrollment: CourseEnrollment = {
    id: `enroll-${Date.now()}`,
    userId,
    courseId,
    status: 'enrolled',
    progress: 0,
    enrolledAt: new Date().toISOString().split('T')[0],
    paymentStatus: isFree ? 'free' : 'paid',
    amount,
  };
  enrollments.push(enrollment);
  return enrollment;
};
