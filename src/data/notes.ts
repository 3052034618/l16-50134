import type { Note } from '@/types';

export const notes: Note[] = [
  {
    id: 'note-1',
    userId: 'student-1',
    courseId: 'course-1',
    lessonId: 'lesson-1-1',
    lessonTitle: '1.1 React 介绍与环境搭建',
    content: 'React 是一个用于构建用户界面的 JavaScript 库，由 Facebook 开发。\n\n关键点：\n- 声明式编程\n- 组件化开发\n- 虚拟 DOM\n- 单向数据流',
    timestamp: 120,
    createdAt: '2024-05-02 10:30',
    updatedAt: '2024-05-02 10:30',
  },
  {
    id: 'note-2',
    userId: 'student-1',
    courseId: 'course-1',
    lessonId: 'lesson-1-2',
    lessonTitle: '1.2 JSX 语法详解',
    content: 'JSX 看起来像 HTML，但最终会被编译成 JavaScript 函数调用。\n\n注意事项：\n- class 要写成 className\n- 事件绑定用 camelCase，如 onClick\n- 表达式用 {} 包裹\n- 返回的 JSX 必须有一个根元素',
    createdAt: '2024-05-03 14:20',
    updatedAt: '2024-05-03 15:00',
  },
];

export const getNotesByUserId = (userId: string): Note[] => {
  return notes.filter(n => n.userId === userId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getNotesByCourseId = (userId: string, courseId: string): Note[] => {
  return notes.filter(n => n.userId === userId && n.courseId === courseId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getNotesByLessonId = (userId: string, lessonId: string): Note[] => {
  return notes.filter(n => n.userId === userId && n.lessonId === lessonId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const addNote = (
  userId: string,
  courseId: string,
  lessonId: string,
  lessonTitle: string,
  content: string,
  timestamp?: number
): Note => {
  const now = new Date().toLocaleString('zh-CN');
  const newNote: Note = {
    id: `note-${Date.now()}`,
    userId,
    courseId,
    lessonId,
    lessonTitle,
    content,
    timestamp,
    createdAt: now,
    updatedAt: now,
  };
  notes.push(newNote);
  return newNote;
};

export const updateNote = (
  noteId: string,
  content: string
): Note | undefined => {
  const note = notes.find(n => n.id === noteId);
  if (note) {
    note.content = content;
    note.updatedAt = new Date().toLocaleString('zh-CN');
  }
  return note;
};

export const deleteNote = (noteId: string): boolean => {
  const index = notes.findIndex(n => n.id === noteId);
  if (index > -1) {
    notes.splice(index, 1);
    return true;
  }
  return false;
};
