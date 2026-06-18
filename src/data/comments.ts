import type { Comment } from '@/types';

export const comments: Comment[] = [
  {
    id: 'comment-1',
    lessonId: 'lesson-1-1',
    userId: 'student-2',
    userName: '王小红',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohong',
    content: '老师讲得太棒了！之前看了很多教程都没搞懂JSX，这节课一下就明白了。',
    createdAt: '2024-05-15 10:30',
    likeCount: 23,
    isTeacher: false,
    replies: [
      {
        id: 'comment-1-reply-1',
        lessonId: 'lesson-1-1',
        userId: 'teacher-1',
        userName: '张明',
        userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher1',
        parentId: 'comment-1',
        content: '很高兴能帮到你！继续加油，有问题随时提问~',
        createdAt: '2024-05-15 11:00',
        likeCount: 8,
        isTeacher: true,
      },
    ],
  },
  {
    id: 'comment-2',
    lessonId: 'lesson-1-1',
    userId: 'student-3',
    userName: '张小华',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohua',
    content: '请问环境搭建的时候，node版本有要求吗？我用的是node 16，可以吗？',
    createdAt: '2024-05-18 14:20',
    likeCount: 5,
    isTeacher: false,
    replies: [
      {
        id: 'comment-2-reply-1',
        lessonId: 'lesson-1-1',
        userId: 'student-1',
        userName: '李小明',
        userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoming',
        parentId: 'comment-2',
        content: '我用的是node 18，16应该也可以的，建议至少用14以上的版本。',
        createdAt: '2024-05-18 15:00',
        likeCount: 3,
        isTeacher: false,
      },
      {
        id: 'comment-2-reply-2',
        lessonId: 'lesson-1-1',
        userId: 'teacher-1',
        userName: '张明',
        userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher1',
        parentId: 'comment-2',
        content: '建议使用 Node.js 18 及以上版本，以获得最佳的开发体验和性能。',
        createdAt: '2024-05-18 16:30',
        likeCount: 12,
        isTeacher: true,
      },
    ],
  },
  {
    id: 'comment-3',
    lessonId: 'lesson-1-2',
    userId: 'student-1',
    userName: '李小明',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoming',
    content: 'JSX的语法真是简洁优雅，写起来很舒服。',
    createdAt: '2024-06-01 09:15',
    likeCount: 15,
    isTeacher: false,
  },
  {
    id: 'comment-4',
    lessonId: 'lesson-2-1',
    userId: 'student-3',
    userName: '张小华',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohua',
    content: 'useEffect的依赖数组总是搞不清楚什么时候该加什么，老师能再讲一下吗？',
    createdAt: '2024-06-10 20:45',
    likeCount: 32,
    isTeacher: false,
  },
];

export const getCommentsByLessonId = (lessonId: string): Comment[] => {
  return comments
    .filter(c => c.lessonId === lessonId && !c.parentId)
    .map(c => ({
      ...c,
      replies: comments.filter(reply => reply.parentId === c.id),
    }));
};

export const addComment = (
  lessonId: string,
  userId: string,
  userName: string,
  userAvatar: string,
  content: string,
  parentId?: string
): Comment => {
  const newComment: Comment = {
    id: `comment-${Date.now()}`,
    lessonId,
    userId,
    userName,
    userAvatar,
    parentId,
    content,
    createdAt: new Date().toLocaleString('zh-CN'),
    likeCount: 0,
    isTeacher: userId.startsWith('teacher'),
  };
  comments.push(newComment);
  return newComment;
};
