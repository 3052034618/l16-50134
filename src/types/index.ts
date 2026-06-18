export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'student' | 'teacher' | 'admin';
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  cover: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  teacherTitle: string;
  category: string;
  price: number;
  isFree: boolean;
  freeLessonCount: number;
  rating: number;
  ratingCount: number;
  studentCount: number;
  duration: number;
  level: 'beginner' | 'intermediate' | 'advanced';
  createdAt: string;
  chapters?: Chapter[];
}

export interface Chapter {
  id: string;
  courseId: string;
  title: string;
  sortOrder: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  chapterId: string;
  title: string;
  type: 'video' | 'article';
  videoUrl?: string;
  content?: string;
  duration: number;
  sortOrder: number;
  isFree: boolean;
}

export interface LessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  progress: number;
  completed: boolean;
  lastWatched: string;
  currentTime?: number;
}

export interface CourseEnrollment {
  id: string;
  userId: string;
  courseId: string;
  status: 'enrolled' | 'completed';
  progress: number;
  enrolledAt: string;
  completedAt?: string;
  paymentStatus: 'free' | 'paid' | 'pending';
  amount?: number;
}

export interface Homework {
  id: string;
  courseId: string;
  chapterId: string;
  chapterTitle?: string;
  title: string;
  description: string;
  deadline: string;
  createdAt: string;
  totalScore: number;
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  status: 'pending' | 'submitted' | 'graded';
  score?: number;
  comment?: string;
  submittedAt?: string;
  gradedAt?: string;
  gradedBy?: string;
}

export interface Rating {
  id: string;
  courseId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  score: number;
  comment: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  lessonId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  parentId?: string;
  content: string;
  createdAt: string;
  replies?: Comment[];
  likeCount?: number;
  isTeacher?: boolean;
}

export interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  courseCover?: string;
  certificateNo: string;
  issuedAt: string;
  score: number;
  studentName: string;
  teacherName: string;
}

export interface Note {
  id: string;
  userId: string;
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  content: string;
  timestamp?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  userId: string;
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  timestamp?: number;
  note?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
}
