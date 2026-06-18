import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  Users,
  Clock,
  BookOpen,
  Play,
  CheckCircle,
  Lock,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  FileText,
  Award,
  ShoppingCart,
  ArrowLeft,
  GraduationCap,
  ThumbsUp,
} from 'lucide-react';
import Layout from '@/components/Layout/Layout';
import StarRating from '@/components/StarRating/StarRating';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import { getCourseById, getChaptersByCourseId, getFirstLessonByCourseId } from '@/data/courses';
import { calculateAverageRating, calculateRatingDistribution } from '@/data/ratings';
import { formatNumber, formatDuration, getLevelText, formatDate } from '@/utils/format';
import { useAuthStore } from '@/store/authStore';
import { useProgressStore } from '@/store/progressStore';
import type { Rating } from '@/types';

const CourseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { isEnrolled, enrollCourse, calculateProgress, hasRated, addRating, getRatings } = useProgressStore();
  
  const [activeTab, setActiveTab] = useState<'outline' | 'reviews'>('outline');
  const [expandedChapters, setExpandedChapters] = useState<string[]>([]);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  
  const course = id ? getCourseById(id) : undefined;
  const chapters = id ? getChaptersByCourseId(id) : [];
  const ratings = id ? getRatings(id) : [];
  const averageRating = calculateAverageRating(ratings);
  const ratingDistribution = calculateRatingDistribution(ratings);
  const ratingCount = ratings.length;
  
  const enrolled = user && course ? isEnrolled(user.id, course.id) : false;
  const progress = user && course ? calculateProgress(user.id, course.id, chapters) : 0;
  const firstLesson = id ? getFirstLessonByCourseId(id) : undefined;
  const alreadyRated = user && course ? hasRated(user.id, course.id) : false;

  useEffect(() => {
    if (chapters.length > 0) {
      setExpandedChapters([chapters[0].id]);
    }
  }, [id, chapters.length]);

  if (!course) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">课程不存在</h2>
          <Link to="/" className="text-primary-600 hover:text-primary-700">
            ← 返回课程列表
          </Link>
        </div>
      </Layout>
    );
  }

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters(prev =>
      prev.includes(chapterId)
        ? prev.filter(id => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const handleEnroll = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    enrollCourse(user.id, course.id, course.isFree ? 0 : course.price, course.isFree);
    if (firstLesson) {
      navigate(`/course/${course.id}/learn/${firstLesson.id}`);
    }
  };

  const handleStartLearning = () => {
    if (firstLesson) {
      navigate(`/course/${course.id}/learn/${firstLesson.id}`);
    }
  };

  const isLessonFree = (chapterIndex: number, lessonIndex: number): boolean => {
    let count = 0;
    for (let i = 0; i < chapterIndex; i++) {
      count += chapters[i].lessons.length;
    }
    count += lessonIndex + 1;
    return count <= course.freeLessonCount;
  };

  const handleSubmitRating = () => {
    if (!user || !newComment.trim()) return;
    
    const rating: Rating = {
      id: `rating-${Date.now()}`,
      courseId: course.id,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      score: newRating,
      comment: newComment,
      createdAt: new Date().toISOString().split('T')[0],
    };
    
    addRating(rating);
    setShowRatingModal(false);
    setNewComment('');
    setNewRating(5);
  };

  const totalLessons = chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);
  const totalDuration = chapters.reduce(
    (sum, ch) => sum + ch.lessons.reduce((s, l) => s + l.duration, 0),
    0
  );

  return (
    <Layout>
      {/* Course Header */}
      <div className="bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-800 text-white">
        <div className="container mx-auto px-4 py-6">
          <Link to="/" className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" />
            <span>返回课程列表</span>
          </Link>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 bg-white/10 text-sm rounded-full">
                  {getLevelText(course.level)}
                </span>
                <span className="px-2.5 py-1 bg-secondary-500/30 text-secondary-200 text-sm rounded-full">
                  {course.category === 'programming' ? '编程开发' : 
                   course.category === 'design' ? '设计创意' :
                   course.category === 'business' ? '商业管理' : '语言学习'}
                </span>
              </div>
              
              <h1 className="text-3xl md:text-4xl font-serif font-bold mb-4">
                {course.title}
              </h1>
              
              <p className="text-gray-200 mb-6 line-clamp-3">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <img
                    src={course.teacherAvatar}
                    alt={course.teacherName}
                    className="w-10 h-10 rounded-full border-2 border-white/20"
                  />
                  <div>
                    <p className="font-medium">{course.teacherName}</p>
                    <p className="text-sm text-white/60">{course.teacherTitle}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-accent-400 fill-accent-400" />
                  <span className="font-semibold">{averageRating}</span>
                  <span className="text-white/60">({formatNumber(ratingCount)}条评价)</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>{formatNumber(course.studentCount)}人学习</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2 text-white/70">
                  <BookOpen className="w-4 h-4" />
                  <span>{chapters.length}章 · {totalLessons}课时</span>
                </div>
                <div className="flex items-center gap-2 text-white/70">
                  <Clock className="w-4 h-4" />
                  <span>总时长 {formatDuration(totalDuration)}</span>
                </div>
                <div className="flex items-center gap-2 text-white/70">
                  <GraduationCap className="w-4 h-4" />
                  <span>完课颁发证书</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 text-gray-900 shadow-xl">
                <div className="relative rounded-xl overflow-hidden mb-4">
                  <img
                    src={course.cover}
                    alt={course.title}
                    className="w-full aspect-video object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
                      <Play className="w-8 h-8 text-primary-600 ml-1" />
                    </div>
                  </div>
                </div>

                <div className="flex items-baseline gap-2 mb-4">
                  {course.isFree ? (
                    <span className="text-3xl font-bold text-secondary-600">免费</span>
                  ) : (
                    <>
                      <span className="text-3xl font-bold text-primary-600">¥{course.price}</span>
                      <span className="text-gray-400 line-through">¥{Math.round(course.price * 1.5)}</span>
                    </>
                  )}
                </div>

                {enrolled ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">学习进度</span>
                      <span className="font-medium text-primary-600">{progress}%</span>
                    </div>
                    <ProgressBar progress={progress} color="primary" />
                    <button
                      onClick={handleStartLearning}
                      className="w-full py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-medium rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all flex items-center justify-center gap-2"
                    >
                      <Play className="w-5 h-5" />
                      {progress > 0 ? '继续学习' : '开始学习'}
                    </button>
                    <Link
                      to={`/course/${course.id}/homework`}
                      className="block w-full py-3 text-center text-primary-600 font-medium border border-primary-200 rounded-xl hover:bg-primary-50 transition-colors"
                    >
                      查看作业
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      onClick={handleEnroll}
                      className="w-full py-3 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-medium rounded-xl hover:from-accent-600 hover:to-accent-700 transition-all flex items-center justify-center gap-2 shadow-lg"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      {course.isFree ? '免费加入' : '立即购买'}
                    </button>
                    <p className="text-center text-sm text-gray-500">
                      前 {course.freeLessonCount} 节免费试学
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6">
              <button
                onClick={() => setActiveTab('outline')}
                className={`flex-1 py-2.5 px-4 rounded-lg font-medium text-sm transition-all ${
                  activeTab === 'outline'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                课程大纲
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`flex-1 py-2.5 px-4 rounded-lg font-medium text-sm transition-all ${
                  activeTab === 'reviews'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                学员评价 ({ratings.length})
              </button>
            </div>

            {/* Outline Tab */}
            {activeTab === 'outline' && (
              <div className="space-y-3">
                {chapters.map((chapter, chapterIndex) => {
                  const isExpanded = expandedChapters.includes(chapter.id);
                  const completedCount = 0;

                  return (
                    <div
                      key={chapter.id}
                      className="bg-white rounded-xl border border-gray-100 overflow-hidden"
                    >
                      <button
                        onClick={() => toggleChapter(chapter.id)}
                        className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center font-semibold text-sm">
                            {chapterIndex + 1}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{chapter.title}</h3>
                            <p className="text-sm text-gray-500 mt-0.5">
                              {chapter.lessons.length}课时 · 
                              {formatDuration(chapter.lessons.reduce((s, l) => s + l.duration, 0))}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {completedCount === chapter.lessons.length && chapter.lessons.length > 0 && (
                            <CheckCircle className="w-5 h-5 text-secondary-500" />
                          )}
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-gray-100">
                          {chapter.lessons.map((lesson, lessonIndex) => {
                            const isFree = isLessonFree(chapterIndex, lessonIndex) || lesson.isFree;
                            const isLocked = !enrolled && !isFree;

                            return (
                              <button
                                key={lesson.id}
                                onClick={() => {
                                  if (isLocked) {
                                    return;
                                  }
                                  navigate(`/course/${course.id}/learn/${lesson.id}`);
                                }}
                                className={`w-full px-5 py-3.5 flex items-center gap-4 text-left transition-colors ${
                                  isLocked
                                    ? 'opacity-60 cursor-not-allowed'
                                    : 'hover:bg-gray-50 cursor-pointer'
                                }`}
                              >
                                <div className="flex-shrink-0">
                                  {isLocked ? (
                                    <Lock className="w-5 h-5 text-gray-300" />
                                  ) : lesson.type === 'video' ? (
                                    <div className="w-5 h-5 bg-primary-100 rounded-full flex items-center justify-center">
                                      <Play className="w-3 h-3 text-primary-600 ml-0.5" />
                                    </div>
                                  ) : (
                                    <FileText className="w-5 h-5 text-gray-400" />
                                  )}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <p className="text-gray-700 truncate">{lesson.title}</p>
                                </div>

                                <div className="flex items-center gap-3 flex-shrink-0">
                                  {!enrolled && isFree && (
                                    <span className="px-2 py-0.5 bg-accent-100 text-accent-600 text-xs font-medium rounded-full">
                                      免费
                                    </span>
                                  )}
                                  <span className="text-sm text-gray-400">
                                    {formatDuration(lesson.duration)}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div>
                {/* Rating Summary */}
                <div className="bg-white rounded-xl p-6 border border-gray-100 mb-6">
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="text-center md:text-left">
                      <div className="text-5xl font-bold text-primary-600 mb-1">
                        {averageRating}
                      </div>
                      <StarRating score={averageRating} size={20} />
                      <p className="text-sm text-gray-500 mt-2">
                        {formatNumber(ratingCount)} 条评价
                      </p>
                    </div>

                    <div className="flex-1 space-y-2">
                      {[5, 4, 3, 2, 1].map((score) => {
                        const count = ratingDistribution[score - 1] || 0;
                        const percent = ratingCount > 0 ? (count / ratingCount) * 100 : 0;
                        return (
                          <div key={score} className="flex items-center gap-3">
                            <span className="w-8 text-sm text-gray-600">{score}星</span>
                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-accent-500 rounded-full"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <span className="w-12 text-sm text-gray-500 text-right">
                              {count}条
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {enrolled && !alreadyRated && progress === 100 && (
                    <div className="mt-6 pt-6 border-t border-gray-100">
                      <button
                        onClick={() => setShowRatingModal(true)}
                        className="w-full py-3 text-primary-600 font-medium border border-primary-200 rounded-xl hover:bg-primary-50 transition-colors"
                      >
                        写评价
                      </button>
                    </div>
                  )}
                </div>

                {/* Rating List */}
                <div className="space-y-4">
                  {ratings.map((rating) => (
                    <div
                      key={rating.id}
                      className="bg-white rounded-xl p-5 border border-gray-100"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={rating.userAvatar}
                          alt={rating.userName}
                          className="w-10 h-10 rounded-full"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-gray-900">{rating.userName}</span>
                            <span className="text-sm text-gray-400">{rating.createdAt}</span>
                          </div>
                          <StarRating score={rating.score} size={14} />
                          <p className="text-gray-700 mt-2 leading-relaxed">
                            {rating.comment}
                          </p>
                          <button className="flex items-center gap-1 mt-3 text-gray-400 hover:text-primary-500 transition-colors text-sm">
                            <ThumbsUp className="w-4 h-4" />
                            <span>有帮助</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Teacher Card */}
              <div className="bg-white rounded-xl p-6 border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-4">授课讲师</h3>
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={course.teacherAvatar}
                    alt={course.teacherName}
                    className="w-14 h-14 rounded-full"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{course.teacherName}</p>
                    <p className="text-sm text-gray-500">{course.teacherTitle}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  10年一线开发经验，曾就职于知名互联网公司，专注前端技术领域。
                </p>
              </div>

              {/* What You'll Learn */}
              <div className="bg-white rounded-xl p-6 border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-4">你将学到</h3>
                <ul className="space-y-3">
                  {[
                    '掌握 React 核心概念与 Hooks 用法',
                    '学会使用状态管理工具',
                    '理解组件化开发思想',
                    '掌握性能优化技巧',
                    '具备独立项目开发能力',
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-secondary-500 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Certificate Info */}
              <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-xl p-6 border border-primary-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900">完课证书</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  完成全部课程学习后，系统自动颁发专属结业证书，可下载PDF版本。
                </p>
                <button className="text-sm text-primary-600 font-medium hover:text-primary-700">
                  查看证书示例 →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">评价课程</h3>
            
            <div className="flex items-center gap-2 mb-4">
              <span className="text-gray-600">评分：</span>
              <StarRating
                score={newRating}
                size={28}
                interactive
                onRate={setNewRating}
              />
              <span className="text-primary-600 font-semibold">{newRating}星</span>
            </div>

            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="写下你的学习感受..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              rows={4}
            />

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowRatingModal(false)}
                className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmitRating}
                disabled={!newComment.trim()}
                className="px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                提交评价
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default CourseDetailPage;
