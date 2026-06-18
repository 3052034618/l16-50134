import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  MessageSquare,
  FileText,
  Play,
  Lock,
  Send,
  Award,
  Clock,
  CheckCircle,
} from 'lucide-react';
import Layout from '@/components/Layout/Layout';
import VideoPlayer from '@/components/VideoPlayer/VideoPlayer';
import ChapterTree from '@/components/ChapterTree/ChapterTree';
import CommentList from '@/components/CommentList/CommentList';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import { getCourseById, getChaptersByCourseId, getLessonById, getChapterByLessonId, getFirstLessonByCourseId } from '@/data/courses';
import { formatDuration, formatDate } from '@/utils/format';
import { useAuthStore } from '@/store/authStore';
import { useProgressStore } from '@/store/progressStore';

const CourseLearnPage = () => {
  const { id, lessonId } = useParams<{ id: string; lessonId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    isEnrolled,
    updateLessonProgress,
    getLessonProgress,
    calculateProgress,
    enrollCourse,
    getComments,
    addComment,
  } = useProgressStore();

  const [activeTab, setActiveTab] = useState<'content' | 'discussion'>('content');
  const [showSidebar, setShowSidebar] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [commentRefreshKey, setCommentRefreshKey] = useState(0);
  
  const course = id ? getCourseById(id) : undefined;
  const chapters = id ? getChaptersByCourseId(id) : [];
  const lesson = lessonId ? getLessonById(lessonId) : undefined;
  const chapter = lessonId ? getChapterByLessonId(lessonId) : undefined;
  
  const enrolled = user && course ? isEnrolled(user.id, course.id) : false;
  const progress = user && course ? calculateProgress(user.id, course.id, chapters) : 0;
  const lessonProgress = user && lesson ? getLessonProgress(user.id, lesson.id) : null;
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const comments = useMemo(() => {
    return lessonId ? getComments(lessonId) : [];
  }, [lessonId, commentRefreshKey, getComments]);

  useEffect(() => {
    if (!lessonId && id) {
      const firstLesson = getFirstLessonByCourseId(id);
      if (firstLesson) {
        navigate(`/course/${id}/learn/${firstLesson.id}`, { replace: true });
      }
    }
  }, [id, lessonId, navigate]);

  if (!course || !lesson) {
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

  const isLessonFree = (): boolean => {
    let count = 0;
    for (let i = 0; i < chapters.length; i++) {
      for (let j = 0; j < chapters[i].lessons.length; j++) {
        count++;
        if (chapters[i].lessons[j].id === lesson.id) {
          return count <= course.freeLessonCount;
        }
      }
    }
    return false;
  };

  const isLocked = !enrolled && !isLessonFree();

  const handleLessonClick = (lessonId: string, locked: boolean) => {
    if (locked) {
      setShowLockedModal(true);
      return;
    }
    navigate(`/course/${course.id}/learn/${lessonId}`);
  };

  const handleTimeUpdate = (time: number, progressPercent: number) => {
    if (!user || isLocked) return;
    
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    
    saveTimerRef.current = setTimeout(() => {
      updateLessonProgress(user.id, lesson.id, Math.round(progressPercent), time);
    }, 5000);
  };

  const handleVideoEnded = () => {
    if (!user || isLocked) return;
    updateLessonProgress(user.id, lesson.id, 100, lesson.duration);
  };

  const handleArticleComplete = () => {
    if (!user || isLocked) return;
    updateLessonProgress(user.id, lesson.id, 100, lesson.duration);
  };

  const handleEnroll = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    enrollCourse(user.id, course.id, course.isFree ? 0 : course.price, course.isFree);
    setShowLockedModal(false);
  };

  const handleSubmitComment = (content: string, parentId?: string) => {
    if (!user || !lesson || !content.trim()) return;
    addComment(
      lesson.id,
      user.id,
      user.name,
      user.avatar,
      content.trim(),
      parentId
    );
    setCommentText('');
    setCommentRefreshKey(prev => prev + 1);
  };

  const allLessons = chapters.flatMap(c => c.lessons);
  const currentIndex = allLessons.findIndex(l => l.id === lesson.id);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const navigateLesson = (direction: 'prev' | 'next') => {
    const targetLesson = direction === 'prev' ? prevLesson : nextLesson;
    if (targetLesson) {
      navigate(`/course/${course.id}/learn/${targetLesson.id}`);
    }
  };

  return (
    <Layout>
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-40">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Link
              to={`/course/${course.id}`}
              className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">返回课程</span>
            </Link>
            <div className="h-5 w-px bg-gray-200" />
            <div>
              <h1 className="font-semibold text-gray-900">{course.title}</h1>
              <p className="text-sm text-gray-500 hidden sm:block">
                {chapter?.title} · {lesson.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:block w-32">
              <ProgressBar progress={progress} size="sm" />
            </div>
            <span className="hidden md:inline text-sm text-gray-600">
              {progress}% 完成
            </span>
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
            >
              <ChevronRight className={`w-5 h-5 transition-transform ${showSidebar ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Video / Content Area */}
          <div className="bg-gray-900">
            {isLocked ? (
              <div className="aspect-video flex flex-col items-center justify-center text-white p-8">
                <Lock className="w-16 h-16 text-white/40 mb-4" />
                <h3 className="text-2xl font-semibold mb-2">本课时需要购买后观看</h3>
                <p className="text-white/60 mb-6 text-center max-w-md">
                  购买完整课程，解锁全部 {allLessons.length} 课时内容，
                  还可获得专属结业证书
                </p>
                <button
                  onClick={handleEnroll}
                  className="px-8 py-3 bg-gradient-to-r from-accent-500 to-accent-600 rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all shadow-lg"
                >
                  {course.isFree ? '免费加入' : `立即购买 ¥${course.price}`}
                </button>
              </div>
            ) : lesson.type === 'video' ? (
              <div className="max-w-5xl mx-auto">
                <VideoPlayer
                  src={lesson.videoUrl || ''}
                  poster={course.cover}
                  currentTime={lessonProgress?.currentTime || 0}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={handleVideoEnded}
                  autoPlay={false}
                />
              </div>
            ) : (
              <div className="bg-white min-h-96">
                <div className="max-w-4xl mx-auto p-8">
                  <div
                    className="prose prose-lg max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: lesson.content
                        ?.replace(/\n/g, '<br/>')
                        .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
                        .replace(/^# (.*$)/gm, '<h1>$1</h1>')
                        .replace(/^## (.*$)/gm, '<h2>$1</h2>')
                        .replace(/^### (.*$)/gm, '<h3>$1</h3>')
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/`([^`]+)`/g, '<code>$1</code>')
                    }}
                  />
                  {!isLocked && user && (
                    <div className="mt-8 pt-6 border-t border-gray-100 flex justify-center">
                      {lessonProgress?.completed ? (
                        <button
                          disabled
                          className="flex items-center gap-2 px-8 py-3 bg-secondary-50 text-secondary-600 rounded-xl font-medium cursor-not-allowed"
                        >
                          <CheckCircle className="w-5 h-5" />
                          <span>已完成</span>
                        </button>
                      ) : (
                        <button
                          onClick={handleArticleComplete}
                          className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium hover:from-primary-600 hover:to-primary-700 transition-all shadow-lg hover:shadow-xl"
                        >
                          <CheckCircle className="w-5 h-5" />
                          <span>标记完成</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Lesson Navigation */}
          <div className="bg-white border-b border-gray-100">
            <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
              <button
                onClick={() => navigateLesson('prev')}
                disabled={!prevLesson}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-primary-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
                <span className="hidden sm:inline">上一课</span>
              </button>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>{currentIndex + 1}</span>
                <span>/</span>
                <span>{allLessons.length}</span>
              </div>

              <button
                onClick={() => navigateLesson('next')}
                disabled={!nextLesson}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-primary-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <span className="hidden sm:inline">下一课</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white border-b border-gray-100">
            <div className="max-w-5xl mx-auto px-4">
              <div className="flex gap-8">
                <button
                  onClick={() => setActiveTab('content')}
                  className={`flex items-center gap-2 py-4 border-b-2 font-medium transition-colors ${
                    activeTab === 'content'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  <span>课程内容</span>
                </button>
                <button
                  onClick={() => setActiveTab('discussion')}
                  className={`flex items-center gap-2 py-4 border-b-2 font-medium transition-colors ${
                    activeTab === 'discussion'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>讨论区</span>
                </button>
              </div>
            </div>
          </div>

          {/* Tab Content */}
          <div className="max-w-5xl mx-auto px-4 py-8">
            {activeTab === 'content' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">{lesson.title}</h2>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{formatDuration(lesson.duration)}</span>
                    </div>
                    {lessonProgress?.completed && (
                      <div className="flex items-center gap-1 text-secondary-600">
                        <CheckCircle className="w-4 h-4" />
                        <span>已完成</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 bg-slate-50 rounded-xl">
                  <h3 className="font-medium text-gray-900 mb-2">本节要点</h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                      <span>理解核心概念和基本用法</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                      <span>掌握实际应用场景和最佳实践</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                      <span>完成课后练习巩固所学</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'discussion' && (
              <div>
                {!isLocked ? (
                  <>
                    {/* Comment Input */}
                    <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                      <div className="flex gap-3">
                        <img
                          src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest'}
                          alt="avatar"
                          className="w-10 h-10 rounded-full"
                        />
                        <div className="flex-1">
                          <textarea
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="有问题或想法？和大家讨论一下..."
                            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none bg-white"
                            rows={3}
                          />
                          <div className="flex justify-end mt-2">
                            <button
                              onClick={() => handleSubmitComment(commentText)}
                              disabled={!commentText.trim()}
                              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                            >
                              <Send className="w-4 h-4" />
                              <span>发布</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Comment List */}
                    <CommentList
                      comments={comments}
                      onSubmit={handleSubmitComment}
                    />
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Lock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">购买课程后可参与讨论</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div
          className={`fixed lg:static inset-y-0 right-0 z-30 w-80 bg-white border-l border-gray-100 transform transition-transform duration-300 lg:translate-x-0 ${
            showSidebar ? 'translate-x-0' : 'translate-x-full'
          } lg:w-96`}
          style={{ top: '8rem', height: 'calc(100vh - 8rem)' }}
        >
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">课程目录</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <ChapterTree
                chapters={chapters}
                currentLessonId={lessonId}
                onLessonClick={handleLessonClick}
                isEnrolled={enrolled}
                freeLessonCount={course.freeLessonCount}
              />
            </div>
          </div>
        </div>

        {/* Mobile Sidebar Overlay */}
        {showSidebar && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setShowSidebar(false)}
          />
        )}
      </div>

      {/* Locked Modal */}
      {showLockedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">解锁完整课程</h3>
              <p className="text-gray-500">
                购买课程后即可观看全部 {allLessons.length} 课时，
                还可获得完课证书
              </p>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-secondary-500" />
                <span className="text-gray-700">{chapters.length} 章节完整内容</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-secondary-500" />
                <span className="text-gray-700">配套作业练习</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-secondary-500" />
                <span className="text-gray-700">专属结业证书</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowLockedModal(false)}
                className="flex-1 py-3 text-gray-600 font-medium border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                继续试学
              </button>
              <button
                onClick={handleEnroll}
                className="flex-1 py-3 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-medium rounded-xl hover:from-accent-600 hover:to-accent-700 transition-all"
              >
                ¥{course.price} 购买
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default CourseLearnPage;
