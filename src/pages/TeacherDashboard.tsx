import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Clock,
  AlertCircle,
  Bell,
  ChevronRight,
  X,
  Award,
  FileText,
  ArrowLeft,
} from 'lucide-react';
import Layout from '@/components/Layout/Layout';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import { courses, getChaptersByCourseId } from '@/data/courses';
import { getUserById } from '@/data/users';
import { getHomeworksByCourseId } from '@/data/homework';
import { formatDateShort, formatNumber } from '@/utils/format';
import { useAuthStore } from '@/store/authStore';
import { useProgressStore } from '@/store/progressStore';
import type { User, Chapter, CourseEnrollment, Homework, HomeworkSubmission, LessonProgress } from '@/types';

interface StudentProgress {
  student: User;
  enrollment: CourseEnrollment;
  progress: number;
  lastStudyTime: string;
  completedHomeworkCount: number;
  pendingGradingCount: number;
}

interface ChapterProgress {
  chapter: Chapter;
  completedLessons: number;
  totalLessons: number;
}

interface StudentDetailData {
  student: User;
  courseProgress: number;
  chapterProgress: ChapterProgress[];
  stuckLessons: { chapterTitle: string; lessonTitle: string; progress: number }[];
  homeworkSubmissions: (Homework & { submission?: HomeworkSubmission })[];
}

const TeacherDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { enrollments, getLessonProgress, calculateProgress, submissions } = useProgressStore();

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentDetailData | null>(null);
  const [showReminderToast, setShowReminderToast] = useState(false);
  const [reminderStudentName, setReminderStudentName] = useState('');

  const isTeacher = useMemo(() => {
    return user?.role === 'teacher' || user?.id.startsWith('teacher-');
  }, [user]);

  useEffect(() => {
    if (!isTeacher) {
      navigate('/');
    }
  }, [isTeacher, navigate]);

  const teacherCourses = useMemo(() => {
    if (!user) return [];
    return courses.filter(course => course.teacherId === user.id);
  }, [user]);

  const selectedCourse = useMemo(() => {
    if (!selectedCourseId) return null;
    return courses.find(c => c.id === selectedCourseId) || null;
  }, [selectedCourseId]);

  const courseHomeworks = useMemo(() => {
    if (!selectedCourseId) return [];
    return getHomeworksByCourseId(selectedCourseId);
  }, [selectedCourseId]);

  const courseChapters = useMemo(() => {
    if (!selectedCourseId) return [];
    return getChaptersByCourseId(selectedCourseId);
  }, [selectedCourseId]);

  const studentProgressList = useMemo((): StudentProgress[] => {
    if (!selectedCourseId) return [];

    const courseEnrollments = enrollments.filter(e => e.courseId === selectedCourseId);

    return courseEnrollments.map(enrollment => {
      const student = getUserById(enrollment.userId);
      if (!student) return null;

      const progress = calculateProgress(enrollment.userId, selectedCourseId, courseChapters);

      const lessonProgresses = courseChapters.flatMap(chapter =>
        chapter.lessons.map(lesson => getLessonProgress(enrollment.userId, lesson.id))
      ).filter(Boolean) as LessonProgress[];

      const lastStudyTime = lessonProgresses.length > 0
        ? lessonProgresses.reduce((latest, p) =>
            p.lastWatched > latest.lastWatched ? p : latest
          ).lastWatched
        : enrollment.enrolledAt;

      const studentSubmissions = submissions.filter(
        s => s.userId === enrollment.userId && courseHomeworks.some(h => h.id === s.homeworkId)
      );

      const completedHomeworkCount = studentSubmissions.filter(s => s.status === 'graded').length;
      const pendingGradingCount = studentSubmissions.filter(s => s.status === 'submitted').length;

      return {
        student,
        enrollment,
        progress,
        lastStudyTime,
        completedHomeworkCount,
        pendingGradingCount,
      };
    }).filter(Boolean) as StudentProgress[];
  }, [selectedCourseId, enrollments, courseChapters, courseHomeworks, submissions, calculateProgress, getLessonProgress]);

  const getStudentDetail = (studentProgress: StudentProgress): StudentDetailData => {
    const { student } = studentProgress;

    const courseProgress = calculateProgress(student.id, selectedCourseId!, courseChapters);

    const chapterProgress: ChapterProgress[] = courseChapters.map(chapter => {
      const completedLessons = chapter.lessons.filter(lesson => {
        const progress = getLessonProgress(student.id, lesson.id);
        return progress?.completed;
      }).length;
      return {
        chapter,
        completedLessons,
        totalLessons: chapter.lessons.length,
      };
    });

    const stuckLessons: { chapterTitle: string; lessonTitle: string; progress: number }[] = [];
    courseChapters.forEach(chapter => {
      chapter.lessons.forEach(lesson => {
        const progress = getLessonProgress(student.id, lesson.id);
        if (progress && !progress.completed && progress.progress > 0) {
          stuckLessons.push({
            chapterTitle: chapter.title,
            lessonTitle: lesson.title,
            progress: progress.progress,
          });
        }
      });
    });

    const homeworkSubmissions: (Homework & { submission?: HomeworkSubmission })[] =
      courseHomeworks.map(homework => {
        const submission = submissions.find(
          s => s.homeworkId === homework.id && s.userId === student.id
        );
        return { ...homework, submission };
      });

    return {
      student,
      courseProgress,
      chapterProgress,
      stuckLessons,
      homeworkSubmissions,
    };
  };

  const handleViewDetail = (studentProgress: StudentProgress) => {
    const detail = getStudentDetail(studentProgress);
    setSelectedStudent(detail);
  };

  const handleRemindStudent = (studentName: string) => {
    setReminderStudentName(studentName);
    setShowReminderToast(true);
    setTimeout(() => setShowReminderToast(false), 3000);
  };

  if (!isTeacher) {
    return null;
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/" className="text-gray-500 hover:text-gray-700 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">教师管理中心</h1>
            <p className="text-gray-500 mt-1">管理您的课程和学生学习进度</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 mb-8 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-16 h-16 rounded-full border-4 border-primary-100"
            />
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900">{user?.name}</h2>
              <p className="text-gray-500 mt-0.5">{teacherCourses.length} 门课程 · {formatNumber(teacherCourses.reduce((sum, c) => sum + c.studentCount, 0))} 位学生</p>
            </div>
            <div className="flex gap-3">
              <div className="text-center px-4 py-2 bg-primary-50 rounded-xl">
                <p className="text-2xl font-bold text-primary-600">{teacherCourses.length}</p>
                <p className="text-xs text-gray-500">课程数</p>
              </div>
              <div className="text-center px-4 py-2 bg-secondary-50 rounded-xl">
                <p className="text-2xl font-bold text-secondary-600">{formatNumber(teacherCourses.reduce((sum, c) => sum + c.studentCount, 0))}</p>
                <p className="text-xs text-gray-500">学生总数</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">选择课程</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teacherCourses.map(course => (
              <button
                key={course.id}
                onClick={() => setSelectedCourseId(course.id)}
                className={`text-left p-5 rounded-2xl border-2 transition-all ${
                  selectedCourseId === course.id
                    ? 'border-primary-500 bg-primary-50 shadow-lg shadow-primary-100'
                    : 'border-gray-100 bg-white hover:border-primary-200 hover:shadow-md'
                }`}
              >
                <div className="flex gap-4">
                  <img
                    src={course.cover}
                    alt={course.title}
                    className="w-20 h-14 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 truncate">{course.title}</h4>
                    <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {formatNumber(course.studentCount)}
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        {getChaptersByCourseId(course.id).length}章
                      </span>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 transition-colors ${
                    selectedCourseId === course.id ? 'text-primary-500' : 'text-gray-300'
                  }`} />
                </div>
              </button>
            ))}
          </div>
        </div>

        {selectedCourse && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-primary-50 to-secondary-50 px-6 py-5 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedCourse.title}</h3>
                  <p className="text-gray-500 mt-1">
                    共 {studentProgressList.length} 位学生 · {courseHomeworks.length} 次作业
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary-600">
                      {studentProgressList.length > 0
                        ? Math.round(studentProgressList.reduce((sum, s) => sum + s.progress, 0) / studentProgressList.length)
                        : 0}%
                    </p>
                    <p className="text-xs text-gray-500">平均进度</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-accent-600">
                      {studentProgressList.reduce((sum, s) => sum + s.pendingGradingCount, 0)}
                    </p>
                    <p className="text-xs text-gray-500">待批改</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-50">
              {studentProgressList.length > 0 ? (
                studentProgressList.map(({ student, enrollment, progress, lastStudyTime, completedHomeworkCount, pendingGradingCount }) => (
                  <div key={student.id} className="px-6 py-5 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-5">
                      <img
                        src={student.avatar}
                        alt={student.name}
                        className="w-14 h-14 rounded-full"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-gray-900">{student.name}</h4>
                          {enrollment.status === 'completed' && (
                            <span className="px-2 py-0.5 bg-secondary-100 text-secondary-700 text-xs font-medium rounded-full flex items-center gap-1">
                              <Award className="w-3 h-3" />
                              已完成
                            </span>
                          )}
                          {pendingGradingCount > 0 && (
                            <span className="px-2 py-0.5 bg-accent-100 text-accent-700 text-xs font-medium rounded-full flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              {pendingGradingCount} 份待批改
                            </span>
                          )}
                        </div>
                        <div className="mb-3">
                          <div className="flex items-center justify-between text-sm mb-1.5">
                            <span className="text-gray-500">学习进度</span>
                            <span className="font-medium text-gray-900">{progress}%</span>
                          </div>
                          <ProgressBar progress={progress} size="sm" color={enrollment.status === 'completed' ? 'secondary' : 'primary'} />
                        </div>
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4" />
                            最近学习：{formatDateShort(lastStudyTime)}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <FileText className="w-4 h-4" />
                            作业：{completedHomeworkCount} / {courseHomeworks.length}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleViewDetail({ student, enrollment, progress, lastStudyTime, completedHomeworkCount, pendingGradingCount })}
                        className="px-5 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition-colors flex items-center gap-2"
                      >
                        查看详情
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-16 text-center">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">暂无学生报名该课程</p>
                </div>
              )}
            </div>
          </div>
        )}

        {selectedStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden animate-scale-in">
              <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedStudent.student.avatar}
                    alt={selectedStudent.student.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{selectedStudent.student.name}</h3>
                    <p className="text-sm text-gray-500">
                      加入时间：{formatDateShort(studentProgressList.find(s => s.student.id === selectedStudent.student.id)?.enrollment.enrolledAt || '')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="overflow-y-auto max-h-[calc(90vh-200px)] p-6 space-y-6">
                <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium text-gray-900">总体课程进度</span>
                    <span className="text-2xl font-bold text-primary-600">{selectedStudent.courseProgress}%</span>
                  </div>
                  <ProgressBar progress={selectedStudent.courseProgress} size="lg" color="primary" />
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary-600" />
                    各章节完成情况
                  </h4>
                  <div className="space-y-3">
                    {selectedStudent.chapterProgress.map(({ chapter, completedLessons, totalLessons }) => (
                      <div key={chapter.id} className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">{chapter.title}</span>
                          <span className={`text-sm font-medium ${
                            completedLessons === totalLessons ? 'text-secondary-600' : 'text-gray-600'
                          }`}>
                            {completedLessons} / {totalLessons} 课时
                          </span>
                        </div>
                        <ProgressBar
                          progress={totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0}
                          size="sm"
                          color={completedLessons === totalLessons ? 'secondary' : 'primary'}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {selectedStudent.stuckLessons.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      卡点分析（未完成课时）
                    </h4>
                    <div className="bg-red-50 border border-red-100 rounded-xl overflow-hidden">
                      {selectedStudent.stuckLessons.map((item, index) => (
                        <div
                          key={index}
                          className={`px-5 py-4 flex items-center justify-between ${
                            index !== selectedStudent.stuckLessons.length - 1 ? 'border-b border-red-100' : ''
                          }`}
                        >
                          <div>
                            <p className="text-sm text-red-500 font-medium">{item.chapterTitle}</p>
                            <p className="text-gray-900 mt-0.5">{item.lessonTitle}</p>
                          </div>
                          <span className="px-3 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-full">
                            {Math.round(item.progress)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary-600" />
                    作业提交与批改情况
                  </h4>
                  <div className="space-y-3">
                    {selectedStudent.homeworkSubmissions.map((homework) => (
                      <div key={homework.id} className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900">{homework.title}</p>
                            <p className="text-sm text-gray-500 mt-1">截止：{formatDateShort(homework.deadline)}</p>
                          </div>
                          <div className="flex-shrink-0 text-right">
                            {homework.submission ? (
                              homework.submission.status === 'graded' ? (
                                <div>
                                  <span className="px-3 py-1 bg-secondary-100 text-secondary-700 text-sm font-medium rounded-full">
                                    {homework.submission.score}分
                                  </span>
                                  <p className="text-xs text-gray-500 mt-1">已批改</p>
                                </div>
                              ) : (
                                <div>
                                  <span className="px-3 py-1 bg-accent-100 text-accent-700 text-sm font-medium rounded-full">
                                    待批改
                                  </span>
                                  <p className="text-xs text-gray-500 mt-1">
                                    提交：{formatDateShort(homework.submission.submittedAt || '')}
                                  </p>
                                </div>
                              )
                            ) : (
                              <span className="px-3 py-1 bg-gray-200 text-gray-600 text-sm font-medium rounded-full">
                                未提交
                              </span>
                            )}
                          </div>
                        </div>
                        {homework.submission?.comment && (
                          <div className="mt-3 p-3 bg-white rounded-lg border border-gray-100">
                            <p className="text-xs text-gray-500 mb-1">教师评语：</p>
                            <p className="text-sm text-gray-700">{homework.submission.comment}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="px-5 py-2.5 text-gray-600 hover:bg-gray-200 rounded-xl transition-colors"
                >
                  关闭
                </button>
                <button
                  onClick={() => {
                    handleRemindStudent(selectedStudent.student.name);
                    setSelectedStudent(null);
                  }}
                  className="px-5 py-2.5 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-medium rounded-xl hover:from-accent-600 hover:to-accent-700 transition-all flex items-center gap-2"
                >
                  <Bell className="w-4 h-4" />
                  提醒学习
                </button>
              </div>
            </div>
          </div>
        )}

        {showReminderToast && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50">
            <div className="bg-gray-900 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-bounce-in">
              <Bell className="w-5 h-5 text-accent-400" />
              <span>已向 {reminderStudentName} 发送学习提醒</span>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TeacherDashboardPage;
