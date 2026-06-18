import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  BookOpen,
  Award,
  Clock,
  Star,
  ChevronRight,
  Settings,
  LogOut,
  GraduationCap,
  TrendingUp,
  FileText,
  CheckCircle,
} from 'lucide-react';
import Layout from '@/components/Layout/Layout';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import { useAuthStore } from '@/store/authStore';
import { useProgressStore } from '@/store/progressStore';
import { courses as allCourses, getCourseById } from '@/data/courses';
import { formatNumber, formatDate } from '@/utils/format';

const ProfilePage = () => {
  const { user, logout } = useAuthStore();
  const { getEnrollments, getCertificates, isEnrolled, calculateProgress } = useProgressStore();
  const [activeTab, setActiveTab] = useState<'courses' | 'certificates' | 'homework'>('courses');

  const enrollments = user ? getEnrollments(user.id) : [];
  const certificates = user ? getCertificates(user.id) : [];

  const enrolledCourses = enrollments
    .map(enrollment => {
      const course = getCourseById(enrollment.courseId);
      return course ? { ...course, enrollment } : null;
    })
    .filter(Boolean);

  const inProgressCourses = enrolledCourses.filter(
    (c: any) => c?.enrollment?.status === 'enrolled'
  );
  const completedCourses = enrolledCourses.filter(
    (c: any) => c?.enrollment?.status === 'completed'
  );

  const totalLearningTime = 48; // hours
  const completedCount = completedCourses.length;

  return (
    <Layout>
      <div className="bg-gradient-to-br from-primary-800 to-secondary-800 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              <img
                src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
                alt={user?.name || '用户'}
                className="w-24 h-24 rounded-full border-4 border-white/20"
              />
              <div className="absolute bottom-0 right-0 w-8 h-8 bg-secondary-500 rounded-full border-4 border-white flex items-center justify-center">
                <Award className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="text-center md:text-left flex-1">
              <h1 className="text-2xl font-bold mb-1">{user?.name || '学员'}</h1>
              <p className="text-white/60 mb-4">{user?.email}</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-400">{enrolledCourses.length}</div>
                  <div className="text-sm text-white/60">学习课程</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-400">{totalLearningTime}h</div>
                  <div className="text-sm text-white/60">学习时长</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-400">{certificates.length}</div>
                  <div className="text-sm text-white/60">获得证书</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-400">{completedCount}</div>
                  <div className="text-sm text-white/60">完成课程</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <nav className="p-2">
                {[
                  { key: 'courses', icon: BookOpen, label: '我的课程' },
                  { key: 'certificates', icon: Award, label: '我的证书' },
                  { key: 'homework', icon: FileText, label: '我的作业' },
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setActiveTab(item.key as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === item.key
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
              <hr className="border-gray-100" />
              <nav className="p-2">
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
                  <Settings className="w-5 h-5" />
                  <span>账户设置</span>
                </button>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span>退出登录</span>
                </button>
              </nav>
            </div>

            {/* Learning Stats */}
            <div className="mt-6 bg-gradient-to-br from-primary-50 to-secondary-50 rounded-xl p-5 border border-primary-100">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary-600" />
                学习统计
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">本月学习</span>
                    <span className="font-medium text-gray-900">12.5 小时</span>
                  </div>
                  <div className="h-2 bg-white rounded-full overflow-hidden">
                    <div className="h-full w-3/4 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">连续学习</span>
                    <span className="font-medium text-gray-900">7 天</span>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(7)].map((_, i) => (
                      <div
                        key={i}
                        className={`flex-1 h-6 rounded ${
                          i < 5 ? 'bg-secondary-400' : 'bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Courses Tab */}
            {activeTab === 'courses' && (
              <div className="space-y-6">
                {/* Tabs */}
                <div className="flex gap-2">
                  {[
                    { key: 'all', label: '全部', count: enrolledCourses.length },
                    { key: 'learning', label: '在学', count: inProgressCourses.length },
                    { key: 'completed', label: '已完成', count: completedCourses.length },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      className="px-4 py-2 text-sm font-medium rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                    >
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </div>

                {/* Course List */}
                {enrolledCourses.length > 0 ? (
                  <div className="space-y-4">
                    {enrolledCourses.map((course: any) => {
                      const progress = user?.id && course
                        ? calculateProgress(user.id, course.id, course.chapters || [])
                        : 0;

                      return (
                        <Link
                          key={course.id}
                          to={`/course/${course.id}`}
                          className="flex gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:shadow-md transition-all group"
                        >
                          <div className="w-40 h-24 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={course.cover}
                              alt={course.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 mb-1 truncate group-hover:text-primary-600 transition-colors">
                              {course.title}
                            </h3>
                            <p className="text-sm text-gray-500 mb-2">
                              {course.teacherName}
                            </p>
                            <div className="flex items-center gap-4">
                              <div className="flex-1 max-w-xs">
                                <ProgressBar progress={progress} size="sm" />
                              </div>
                              <span className="text-sm text-primary-600 font-medium flex-shrink-0">
                                {progress}%
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              {course.enrollment?.status === 'completed' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-secondary-100 text-secondary-600 text-xs font-medium rounded-full">
                                  <CheckCircle className="w-3 h-3" />
                                  已完成
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-100 text-primary-600 text-xs font-medium rounded-full">
                                  <Clock className="w-3 h-3" />
                                  学习中
                                </span>
                              )}
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary-500 transition-colors flex-shrink-0" />
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <BookOpen className="w-10 h-10 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">还没有学习课程</h3>
                    <p className="text-gray-500 mb-4">开始探索优质课程吧</p>
                    <Link
                      to="/"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      浏览课程
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Certificates Tab */}
            {activeTab === 'certificates' && (
              <div>
                {certificates.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {certificates.map((cert) => (
                      <Link
                        key={cert.id}
                        to={`/certificate/${cert.id}`}
                        className="group"
                      >
                        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all group-hover:-translate-y-1">
                          <div className="aspect-video bg-gradient-to-br from-primary-50 to-secondary-50 relative">
                            <div className="absolute inset-4 border-2 border-primary-200 rounded-lg flex flex-col items-center justify-center p-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mb-2">
                                <GraduationCap className="w-6 h-6 text-white" />
                              </div>
                              <h4 className="font-serif font-bold text-gray-900 text-center mb-1 line-clamp-1">
                                {cert.courseTitle}
                              </h4>
                              <p className="text-xs text-gray-500">{cert.studentName}</p>
                              <p className="text-xs text-gray-400 mt-1">{cert.certificateNo}</p>
                            </div>
                          </div>
                          <div className="p-4 flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                              {formatDate(cert.issuedAt)}
                            </span>
                            <span className="text-sm text-primary-600 font-medium flex items-center gap-1">
                              查看证书
                              <ChevronRight className="w-4 h-4" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Award className="w-10 h-10 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">还没有证书</h3>
                    <p className="text-gray-500 mb-4">完成课程学习即可获得专属结业证书</p>
                    <Link
                      to="/"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      去学习
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Homework Tab */}
            {activeTab === 'homework' && (
              <div>
                <div className="flex gap-2 mb-6">
                  {[
                    { key: 'all', label: '全部' },
                    { key: 'pending', label: '待提交' },
                    { key: 'submitted', label: '待批改' },
                    { key: 'graded', label: '已批改' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      className="px-4 py-2 text-sm font-medium rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-10 h-10 text-gray-300" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无作业</h3>
                  <p className="text-gray-500">报名课程后可查看作业</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProfilePage;
