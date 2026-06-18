import { create } from 'zustand';
import type { LessonProgress, CourseEnrollment, Certificate, Comment, HomeworkSubmission, Rating } from '@/types';
import { lessonProgressList, enrollments, updateLessonProgress as updateProgress, enrollCourse as enrollInCourse, getEnrollmentByCourseId, getLessonProgress, calculateCourseProgress, completeCourse, updateEnrollmentProgress } from '@/data/enrollments';
import { certificates, createCertificate, getCertificatesByUserId } from '@/data/certificates';
import { comments, addComment as addNewComment, getCommentsByLessonId } from '@/data/comments';
import { homeworkSubmissions, gradeSubmission as gradeSubmissionData } from '@/data/homework';
import { ratings as defaultRatings } from '@/data/ratings';
import { getCourseById, getChaptersByCourseId, getChapterByLessonId } from '@/data/courses';
import { getUserById } from '@/data/users';
import { getLocalStorage, setLocalStorage } from '@/hooks/useLocalStorage';

const storedRatings = getLocalStorage<Rating[]>('progress_ratings', defaultRatings);

interface ProgressState {
  lessonProgress: LessonProgress[];
  enrollments: CourseEnrollment[];
  certificates: Certificate[];
  comments: Comment[];
  submissions: HomeworkSubmission[];
  ratings: Rating[];

  updateLessonProgress: (userId: string, lessonId: string, progress: number, currentTime: number) => void;
  getLessonProgress: (userId: string, lessonId: string) => LessonProgress | undefined;
  enrollCourse: (userId: string, courseId: string, amount?: number, isFree?: boolean) => CourseEnrollment;
  isEnrolled: (userId: string, courseId: string) => boolean;
  getEnrollment: (userId: string, courseId: string) => CourseEnrollment | undefined;
  getEnrollments: (userId: string) => CourseEnrollment[];
  calculateProgress: (userId: string, courseId: string, chapters: any[]) => number;
  getCertificates: (userId: string) => Certificate[];
  generateCertificate: (userId: string, courseId: string, courseTitle: string, studentName: string, teacherName: string, score: number, courseCover?: string) => Certificate;
  getComments: (lessonId: string) => Comment[];
  addComment: (lessonId: string, userId: string, userName: string, userAvatar: string, content: string, parentId?: string) => Comment;
  getSubmissions: (homeworkId: string, userId?: string) => HomeworkSubmission[];
  addSubmission: (submission: HomeworkSubmission) => void;
  gradeSubmission: (submissionId: string, score: number, comment: string, teacherId: string) => HomeworkSubmission;
  getRatings: (courseId: string) => Rating[];
  addRating: (rating: Rating) => void;
  hasRated: (userId: string, courseId: string) => boolean;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  lessonProgress: lessonProgressList,
  enrollments,
  certificates,
  comments,
  submissions: homeworkSubmissions,
  ratings: storedRatings,

  updateLessonProgress: (userId, lessonId, progress, currentTime) => {
    const result = updateProgress(userId, lessonId, progress, currentTime);
    set((state) => ({
      lessonProgress: state.lessonProgress.map(p =>
        p.id === result.id ? result : p
      ),
    }));

    const chapter = getChapterByLessonId(lessonId);
    if (!chapter) return;

    const courseId = chapter.courseId;
    const course = getCourseById(courseId);
    if (!course) return;

    const chapters = getChaptersByCourseId(courseId);
    const courseProgress = calculateCourseProgress(userId, courseId, chapters);

    const enrollment = getEnrollmentByCourseId(userId, courseId);
    if (enrollment && enrollment.status !== 'completed') {
      updateEnrollmentProgress(userId, courseId, courseProgress);
      set((state) => ({
        enrollments: state.enrollments.map(e =>
          e.id === enrollment.id ? { ...e, progress: courseProgress } : e
        ),
      }));

      if (courseProgress >= 100) {
        const completedEnrollment = completeCourse(userId, courseId);
        if (completedEnrollment) {
          set((state) => ({
            enrollments: state.enrollments.map(e =>
              e.id === completedEnrollment.id ? completedEnrollment : e
            ),
          }));

          const user = getUserById(userId);
          if (user) {
            const state = get();
            const existingCert = state.certificates.find(
              c => c.userId === userId && c.courseId === courseId
            );
            if (!existingCert) {
              state.generateCertificate(
                userId,
                courseId,
                course.title,
                user.name,
                course.teacherName,
                100,
                course.cover
              );
            }
          }
        }
      }
    }
  },

  getLessonProgress: (userId, lessonId) => {
    return get().lessonProgress.find(p => p.userId === userId && p.lessonId === lessonId);
  },

  enrollCourse: (userId, courseId, amount, isFree = false) => {
    const enrollment = enrollInCourse(userId, courseId, amount, isFree);
    set((state) => ({
      enrollments: [...state.enrollments, enrollment],
    }));
    return enrollment;
  },

  isEnrolled: (userId, courseId) => {
    return get().enrollments.some(e => e.userId === userId && e.courseId === courseId);
  },

  getEnrollment: (userId, courseId) => {
    return getEnrollmentByCourseId(userId, courseId);
  },

  getEnrollments: (userId) => {
    return get().enrollments.filter(e => e.userId === userId);
  },

  calculateProgress: (userId, courseId, chapters) => {
    return calculateCourseProgress(userId, courseId, chapters);
  },

  getCertificates: (userId) => {
    return getCertificatesByUserId(userId);
  },

  generateCertificate: (userId, courseId, courseTitle, studentName, teacherName, score, courseCover) => {
    const cert = createCertificate(userId, courseId, courseTitle, studentName, teacherName, score, courseCover);
    set((state) => ({
      certificates: [...state.certificates, cert],
    }));
    return cert;
  },

  getComments: (lessonId) => {
    return getCommentsByLessonId(lessonId);
  },

  addComment: (lessonId, userId, userName, userAvatar, content, parentId) => {
    const newComment = addNewComment(lessonId, userId, userName, userAvatar, content, parentId);
    set((state) => ({
      comments: [...state.comments, newComment],
    }));
    return newComment;
  },

  getSubmissions: (homeworkId, userId) => {
    let subs = get().submissions.filter(s => s.homeworkId === homeworkId);
    if (userId) {
      subs = subs.filter(s => s.userId === userId);
    }
    return subs;
  },

  addSubmission: (submission) => {
    set((state) => ({
      submissions: [...state.submissions, submission],
    }));
  },

  gradeSubmission: (submissionId, score, comment, teacherId) => {
    const updated = gradeSubmissionData(submissionId, score, comment, teacherId);
    set((state) => ({
      submissions: state.submissions.map(s =>
        s.id === submissionId ? updated : s
      ),
    }));
    return updated;
  },

  getRatings: (courseId) => {
    return get().ratings.filter(r => r.courseId === courseId);
  },

  addRating: (rating) => {
    set((state) => {
      const newRatings = [...state.ratings, rating];
      setLocalStorage('progress_ratings', newRatings);
      return { ratings: newRatings };
    });
  },

  hasRated: (userId, courseId) => {
    return get().ratings.some(r => r.userId === userId && r.courseId === courseId);
  },
}));
