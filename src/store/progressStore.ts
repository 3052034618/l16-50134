import { create } from 'zustand';
import type { LessonProgress, CourseEnrollment, Certificate, Comment, HomeworkSubmission, Rating } from '@/types';
import { lessonProgressList, enrollments, updateLessonProgress as updateProgress, enrollCourse as enrollInCourse, getEnrollmentByCourseId, getLessonProgress, calculateCourseProgress } from '@/data/enrollments';
import { certificates, createCertificate, getCertificatesByUserId } from '@/data/certificates';
import { comments, addComment as addNewComment, getCommentsByLessonId } from '@/data/comments';
import { homeworkSubmissions } from '@/data/homework';
import { ratings, getRatingsByCourseId } from '@/data/ratings';
import { getLocalStorage, setLocalStorage } from '@/hooks/useLocalStorage';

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
  ratings,

  updateLessonProgress: (userId, lessonId, progress, currentTime) => {
    const result = updateProgress(userId, lessonId, progress, currentTime);
    set((state) => ({
      lessonProgress: state.lessonProgress.map(p =>
        p.id === result.id ? result : p
      ),
    }));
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

  getRatings: (courseId) => {
    return getRatingsByCourseId(courseId);
  },

  addRating: (rating) => {
    set((state) => ({
      ratings: [...state.ratings, rating],
    }));
  },

  hasRated: (userId, courseId) => {
    return get().ratings.some(r => r.userId === userId && r.courseId === courseId);
  },
}));
