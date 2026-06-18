import type { Bookmark } from '@/types';

export const bookmarks: Bookmark[] = [
  {
    id: 'bookmark-1',
    userId: 'student-1',
    courseId: 'course-1',
    lessonId: 'lesson-1-1',
    lessonTitle: '1.1 React 介绍与环境搭建',
    timestamp: 240,
    note: '这里讲了 React 的核心概念，需要复习',
    createdAt: '2024-05-02 10:45',
  },
  {
    id: 'bookmark-2',
    userId: 'student-1',
    courseId: 'course-1',
    lessonId: 'lesson-1-3',
    lessonTitle: '1.3 组件与 Props',
    note: 'Props 是只读的，这个很重要',
    createdAt: '2024-05-05 09:15',
  },
];

export const getBookmarksByUserId = (userId: string): Bookmark[] => {
  return bookmarks.filter(b => b.userId === userId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getBookmarksByCourseId = (userId: string, courseId: string): Bookmark[] => {
  return bookmarks.filter(b => b.userId === userId && b.courseId === courseId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getBookmarksByLessonId = (userId: string, lessonId: string): Bookmark[] => {
  return bookmarks.filter(b => b.userId === userId && b.lessonId === lessonId).sort((a, b) => 
    (a.timestamp || 0) - (b.timestamp || 0)
  );
};

export const addBookmark = (
  userId: string,
  courseId: string,
  lessonId: string,
  lessonTitle: string,
  timestamp?: number,
  note?: string
): Bookmark => {
  const newBookmark: Bookmark = {
    id: `bookmark-${Date.now()}`,
    userId,
    courseId,
    lessonId,
    lessonTitle,
    timestamp,
    note,
    createdAt: new Date().toLocaleString('zh-CN'),
  };
  bookmarks.push(newBookmark);
  return newBookmark;
};

export const deleteBookmark = (bookmarkId: string): boolean => {
  const index = bookmarks.findIndex(b => b.id === bookmarkId);
  if (index > -1) {
    bookmarks.splice(index, 1);
    return true;
  }
  return false;
};

export const updateBookmarkNote = (bookmarkId: string, note: string): Bookmark | undefined => {
  const bookmark = bookmarks.find(b => b.id === bookmarkId);
  if (bookmark) {
    bookmark.note = note;
  }
  return bookmark;
};
