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
  Pencil,
  Trash2,
  Bookmark,
  BookmarkPlus,
  Edit3,
  X,
} from 'lucide-react';
import Layout from '@/components/Layout/Layout';
import VideoPlayer, { VideoPlayerRef } from '@/components/VideoPlayer/VideoPlayer';
import ChapterTree from '@/components/ChapterTree/ChapterTree';
import CommentList from '@/components/CommentList/CommentList';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import { getCourseById, getChaptersByCourseId, getLessonById, getChapterByLessonId, getFirstLessonByCourseId } from '@/data/courses';
import { formatDuration, formatDate, formatVideoTime } from '@/utils/format';
import { useAuthStore } from '@/store/authStore';
import { useProgressStore } from '@/store/progressStore';
import type { Note, Bookmark as BookmarkType } from '@/types';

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
    getNotes,
    addNote,
    updateNote,
    deleteNote,
    getBookmarks,
    addBookmark,
    deleteBookmark,
  } = useProgressStore();

  const [activeTab, setActiveTab] = useState<'content' | 'discussion' | 'notes' | 'bookmarks'>('content');
  const [showSidebar, setShowSidebar] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [commentRefreshKey, setCommentRefreshKey] = useState(0);
  const [noteRefreshKey, setNoteRefreshKey] = useState(0);
  const [bookmarkRefreshKey, setBookmarkRefreshKey] = useState(0);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editNoteContent, setEditNoteContent] = useState('');
  const [showBookmarkModal, setShowBookmarkModal] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');
  const [currentVideoTime, setCurrentVideoTime] = useState(0);

  const videoRef = useRef<VideoPlayerRef>(null);
  const [completionRefreshKey, setCompletionRefreshKey] = useState(0);
  
  const course = id ? getCourseById(id) : undefined;
  const chapters = id ? getChaptersByCourseId(id) : [];
  const lesson = lessonId ? getLessonById(lessonId) : undefined;
  const chapter = lessonId ? getChapterByLessonId(lessonId) : undefined;
  
  const enrolled = user && course ? isEnrolled(user.id, course.id) : false;
  
  const progress = useMemo(() => {
    return user && course ? calculateProgress(user.id, course.id, chapters) : 0;
  }, [user, course, chapters, calculateProgress, completionRefreshKey]);
  
  const lessonProgress = useMemo(() => {
    return user && lesson ? getLessonProgress(user.id, lesson.id) : null;
  }, [user, lesson, getLessonProgress, completionRefreshKey]);
  
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const comments = useMemo(() => {
    return lessonId ? getComments(lessonId) : [];
  }, [lessonId, commentRefreshKey, getComments]);

  const notes = useMemo(() => {
    return user && course && lesson ? getNotes(user.id, course.id, lesson.id) : [];
  }, [user, course, lesson, noteRefreshKey, getNotes]);

  const bookmarks = useMemo(() => {
    return user && course && lesson ? getBookmarks(user.id, course.id, lesson.id) : [];
  }, [user, course, lesson, bookmarkRefreshKey, getBookmarks]);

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
    
    setCurrentVideoTime(time);
    
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    
    saveTimerRef.current = setTimeout(() => {
      updateLessonProgress(user.id, lesson.id, Math.round(progressPercent), time);
    }, 5000);
  };

  const handleAddNote = () => {
    if (!user || !course || !lesson || !newNoteContent.trim()) return;
    
    const timestamp = lesson.type === 'video' ? currentVideoTime : undefined;
    addNote(
      user.id,
      course.id,
      lesson.id,
      lesson.title,
      newNoteContent.trim(),
      timestamp
    );
    setNewNoteContent('');
    setNoteRefreshKey(prev => prev + 1);
  };

  const handleUpdateNote = () => {
    if (!editingNote || !editNoteContent.trim()) return;
    updateNote(editingNote.id, editNoteContent.trim());
    setEditingNote(null);
    setEditNoteContent('');
    setNoteRefreshKey(prev => prev + 1);
  };

  const handleDeleteNote = (noteId: string) => {
    if (confirm('确定要删除这条笔记吗？')) {
      deleteNote(noteId);
      setNoteRefreshKey(prev => prev + 1);
    }
  };

  const handleStartEditNote = (note: Note) => {
    setEditingNote(note);
    setEditNoteContent(note.content);
  };

  const handleCancelEditNote = () => {
    setEditingNote(null);
    setEditNoteContent('');
  };

  const handleSeekToTimestamp = (timestamp: number) => {
    if (lesson.type === 'video') {
      videoRef.current?.seekTo(timestamp);
    }
  };

  const handleOpenBookmarkModal = () => {
    setBookmarkNote('');
    setShowBookmarkModal(true);
  };

  const handleAddBookmark = () => {
    if (!user || !course || !lesson) return;
    
    const timestamp = lesson.type === 'video' ? currentVideoTime : undefined;
    addBookmark(
      user.id,
      course.id,
      lesson.id,
      lesson.title,
      timestamp,
      bookmarkNote.trim() || undefined
    );
    setShowBookmarkModal(false);
    setBookmarkNote('');
    setBookmarkRefreshKey(prev => prev + 1);
  };

  const handleDeleteBookmark = (bookmarkId: string) => {
    if (confirm('确定要删除这个书签吗？')) {
      deleteBookmark(bookmarkId);
      setBookmarkRefreshKey(prev => prev + 1);
    }
  };

  const handleVideoEnded = () => {
    if (!user || isLocked) return;
    updateLessonProgress(user.id, lesson.id, 100, lesson.duration);
    setCompletionRefreshKey(prev => prev + 1);
  };

  const handleArticleComplete = () => {
    if (!user || isLocked) return;
    updateLessonProgress(user.id, lesson.id, 100, lesson.duration);
    setCompletionRefreshKey(prev => prev + 1);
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
                  ref={videoRef}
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
              <div className="flex gap-8 overflow-x-auto">
                <button
                  onClick={() => setActiveTab('content')}
                  className={`flex items-center gap-2 py-4 border-b-2 font-medium transition-colors whitespace-nowrap ${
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
                  className={`flex items-center gap-2 py-4 border-b-2 font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'discussion'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>讨论区</span>
                </button>
                <button
                  onClick={() => setActiveTab('notes')}
                  className={`flex items-center gap-2 py-4 border-b-2 font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'notes'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Pencil className="w-5 h-5" />
                  <span>笔记</span>
                  {notes.length > 0 && (
                    <span className="px-1.5 py-0.5 text-xs bg-primary-100 text-primary-600 rounded-full">
                      {notes.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('bookmarks')}
                  className={`flex items-center gap-2 py-4 border-b-2 font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'bookmarks'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Bookmark className="w-5 h-5" />
                  <span>书签</span>
                  {bookmarks.length > 0 && (
                    <span className="px-1.5 py-0.5 text-xs bg-primary-100 text-primary-600 rounded-full">
                      {bookmarks.length}
                    </span>
                  )}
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

            {activeTab === 'notes' && (
              <div>
                {!isLocked ? (
                  <>
                    {editingNote ? (
                      <div className="mb-6 p-4 bg-primary-50 rounded-xl border border-primary-200">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-primary-700">编辑笔记</span>
                          <button
                            onClick={handleCancelEditNote}
                            className="p-1 hover:bg-primary-100 rounded transition-colors"
                          >
                            <X className="w-4 h-4 text-primary-600" />
                          </button>
                        </div>
                        <textarea
                          value={editNoteContent}
                          onChange={(e) => setEditNoteContent(e.target.value)}
                          placeholder="编辑你的笔记..."
                          className="w-full px-4 py-3 border border-primary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none bg-white"
                          rows={4}
                        />
                        {editingNote.timestamp !== undefined && (
                          <div className="mt-2 text-sm text-primary-600">
                            <Clock className="w-4 h-4 inline mr-1" />
                            视频位置: {formatVideoTime(editingNote.timestamp)}
                          </div>
                        )}
                        <div className="flex justify-end mt-3 gap-2">
                          <button
                            onClick={handleCancelEditNote}
                            className="px-4 py-2 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                          >
                            取消
                          </button>
                          <button
                            onClick={handleUpdateNote}
                            disabled={!editNoteContent.trim()}
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                          >
                            保存
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                        <div className="flex gap-3">
                          <img
                            src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=guest'}
                            alt="avatar"
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="flex-1">
                            <textarea
                              value={newNoteContent}
                              onChange={(e) => setNewNoteContent(e.target.value)}
                              placeholder={lesson.type === 'video' ? '记录你的学习笔记，将自动记录当前视频位置...' : '记录你的学习笔记...'}
                              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none bg-white"
                              rows={3}
                            />
                            {lesson.type === 'video' && (
                              <div className="mt-2 text-sm text-gray-500">
                                <Clock className="w-4 h-4 inline mr-1" />
                                当前视频位置: {formatVideoTime(currentVideoTime)}
                              </div>
                            )}
                            <div className="flex justify-end mt-3">
                              <button
                                onClick={handleAddNote}
                                disabled={!newNoteContent.trim()}
                                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                              >
                                <Send className="w-4 h-4" />
                                <span>添加笔记</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {notes.length === 0 ? (
                      <div className="text-center py-12">
                        <Pencil className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">暂无笔记，快来记录你的学习心得吧</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {notes.map((note) => (
                          <div key={note.id} className="p-4 bg-white border border-gray-100 rounded-xl hover:shadow-sm transition-shadow">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                {note.timestamp !== undefined && (
                                  <button
                                    onClick={() => handleSeekToTimestamp(note.timestamp!)}
                                    className="flex items-center gap-1 text-primary-600 hover:text-primary-700 hover:underline"
                                  >
                                    <Play className="w-3.5 h-3.5" />
                                    <span>{formatVideoTime(note.timestamp)}</span>
                                  </button>
                                )}
                                <span>·</span>
                                <span>{formatDate(note.updatedAt)}</span>
                                {note.createdAt !== note.updatedAt && (
                                  <>
                                    <span>·</span>
                                    <span className="text-gray-400">已编辑</span>
                                  </>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleStartEditNote(note)}
                                  className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-gray-50 rounded transition-colors"
                                  title="编辑"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteNote(note.id)}
                                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-50 rounded transition-colors"
                                  title="删除"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            <p className="text-gray-700 whitespace-pre-wrap">{note.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Lock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">购买课程后可使用笔记功能</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'bookmarks' && (
              <div>
                {!isLocked ? (
                  <>
                    <div className="mb-6">
                      <button
                        onClick={handleOpenBookmarkModal}
                        className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-accent-500 to-accent-600 text-white rounded-xl font-medium hover:from-accent-600 hover:to-accent-700 transition-all shadow-md hover:shadow-lg"
                      >
                        <BookmarkPlus className="w-5 h-5" />
                        <span>
                          {lesson.type === 'video'
                            ? `在 ${formatVideoTime(currentVideoTime)} 处添加书签`
                            : '为当前课时添加书签'}
                        </span>
                      </button>
                    </div>

                    {bookmarks.length === 0 ? (
                      <div className="text-center py-12">
                        <Bookmark className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">暂无书签，点击上方按钮添加</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {bookmarks.map((bookmark) => (
                          <div key={bookmark.id} className="p-4 bg-white border border-gray-100 rounded-xl hover:shadow-sm transition-shadow">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  {bookmark.timestamp !== undefined ? (
                                    <button
                                      onClick={() => handleSeekToTimestamp(bookmark.timestamp!)}
                                      className="flex items-center gap-1.5 px-3 py-1 bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 transition-colors text-sm font-medium"
                                    >
                                      <Play className="w-3.5 h-3.5" />
                                      <span>{formatVideoTime(bookmark.timestamp)}</span>
                                    </button>
                                  ) : (
                                    <span className="px-3 py-1 bg-secondary-100 text-secondary-700 rounded-lg text-sm font-medium">
                                      本课时
                                    </span>
                                  )}
                                  <span className="text-sm text-gray-400">
                                    {formatDate(bookmark.createdAt)}
                                  </span>
                                </div>
                                {bookmark.note && (
                                  <p className="text-gray-700">{bookmark.note}</p>
                                )}
                              </div>
                              <button
                                onClick={() => handleDeleteBookmark(bookmark.id)}
                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-50 rounded transition-colors"
                                title="删除"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Lock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">购买课程后可使用书签功能</p>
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
                key={completionRefreshKey}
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

      {/* Bookmark Modal */}
      {showBookmarkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900">添加书签</h3>
              <button
                onClick={() => setShowBookmarkModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-500 mb-1">课时</div>
              <div className="font-medium text-gray-900">{lesson?.title}</div>
              {lesson?.type === 'video' && (
                <div className="mt-2 text-sm text-primary-600">
                  <Clock className="w-4 h-4 inline mr-1" />
                  视频位置: {formatVideoTime(currentVideoTime)}
                </div>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                备注（可选）
              </label>
              <textarea
                value={bookmarkNote}
                onChange={(e) => setBookmarkNote(e.target.value)}
                placeholder="添加书签备注..."
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowBookmarkModal(false)}
                className="flex-1 py-3 text-gray-600 font-medium border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddBookmark}
                className="flex-1 py-3 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-medium rounded-xl hover:from-accent-600 hover:to-accent-700 transition-all"
              >
                添加书签
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default CourseLearnPage;
