import { useState } from 'react';
import { ChevronDown, Play, FileText, Lock, CheckCircle, Circle } from 'lucide-react';
import type { Chapter, Lesson } from '@/types';
import { formatDuration } from '@/utils/format';
import { useAuthStore } from '@/store/authStore';
import { useProgressStore } from '@/store/progressStore';

interface ChapterTreeProps {
  chapters: Chapter[];
  currentLessonId?: string;
  onLessonClick: (lessonId: string, isLocked: boolean) => void;
  isEnrolled?: boolean;
  freeLessonCount?: number;
}

export const ChapterTree = ({
  chapters,
  currentLessonId,
  onLessonClick,
  isEnrolled = false,
  freeLessonCount = 0,
}: ChapterTreeProps) => {
  const [expandedChapters, setExpandedChapters] = useState<string[]>(
    chapters.map(c => c.id)
  );
  const { user } = useAuthStore();
  const { getLessonProgress } = useProgressStore();

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters(prev =>
      prev.includes(chapterId)
        ? prev.filter(id => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const isLessonFree = (chapterIndex: number, lessonIndex: number): boolean => {
    let count = 0;
    for (let i = 0; i < chapterIndex; i++) {
      count += chapters[i].lessons.length;
    }
    count += lessonIndex + 1;
    return count <= freeLessonCount;
  };

  const getCompletedCount = (chapter: Chapter): number => {
    if (!user) return 0;
    return chapter.lessons.filter(lesson => {
      const progress = getLessonProgress(user.id, lesson.id);
      return progress?.completed;
    }).length;
  };

  const getLessonProgressPercent = (lessonId: string): number => {
    if (!user) return 0;
    const progress = getLessonProgress(user.id, lessonId);
    return progress?.progress || 0;
  };

  return (
    <div className="space-y-2">
      {chapters.map((chapter, chapterIndex) => {
        const isExpanded = expandedChapters.includes(chapter.id);
        const completedCount = getCompletedCount(chapter);
        const totalLessons = chapter.lessons.length;

        return (
          <div
            key={chapter.id}
            className="bg-white rounded-lg border border-gray-100 overflow-hidden"
          >
            <button
              onClick={() => toggleChapter(chapter.id)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <ChevronDown
                  className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
                    isExpanded ? '' : '-rotate-90'
                  }`}
                />
                <div className="text-left">
                  <h3 className="font-medium text-gray-900">{chapter.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {completedCount}/{totalLessons} 课时完成
                  </p>
                </div>
              </div>
              {completedCount === totalLessons && totalLessons > 0 && (
                <CheckCircle className="w-5 h-5 text-secondary-500" />
              )}
            </button>

            {isExpanded && (
              <div className="border-t border-gray-100">
                {chapter.lessons.map((lesson, lessonIndex) => {
                  const isFree = isLessonFree(chapterIndex, lessonIndex) || lesson.isFree;
                  const isLocked = !isEnrolled && !isFree;
                  const isCurrent = lesson.id === currentLessonId;
                  const progress = getLessonProgressPercent(lesson.id);
                  const isCompleted = progress >= 90;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => onLessonClick(lesson.id, isLocked)}
                      className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${
                        isCurrent
                          ? 'bg-primary-50 border-l-4 border-primary-500'
                          : 'hover:bg-gray-50 border-l-4 border-transparent'
                      }`}
                    >
                      <div className="flex-shrink-0">
                        {isLocked ? (
                          <Lock className="w-4 h-4 text-gray-300" />
                        ) : isCompleted ? (
                          <CheckCircle className="w-4 h-4 text-secondary-500" />
                        ) : lesson.type === 'video' ? (
                          <Play className={`w-4 h-4 ${isCurrent ? 'text-primary-500' : 'text-gray-400'}`} />
                        ) : (
                          <FileText className={`w-4 h-4 ${isCurrent ? 'text-primary-500' : 'text-gray-400'}`} />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm truncate ${
                            isLocked
                              ? 'text-gray-300'
                              : isCurrent
                              ? 'text-primary-700 font-medium'
                              : 'text-gray-700'
                          }`}
                        >
                          {lesson.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {!isLocked && progress > 0 && !isCompleted && (
                            <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden max-w-20">
                              <div
                                className="h-full bg-primary-400 rounded-full"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          )}
                          <span className="text-xs text-gray-400">
                            {formatDuration(lesson.duration)}
                          </span>
                        </div>
                      </div>

                      {!isEnrolled && isFree && (
                        <span className="flex-shrink-0 px-2 py-0.5 bg-accent-100 text-accent-600 text-xs font-medium rounded-full">
                          免费
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ChapterTree;
