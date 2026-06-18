import type { Course, Chapter, Lesson } from '@/types';

export const categories = [
  { id: 'all', name: '全部课程', icon: 'GraduationCap', count: 128 },
  { id: 'programming', name: '编程开发', icon: 'Code', count: 45 },
  { id: 'design', name: '设计创意', icon: 'Palette', count: 32 },
  { id: 'business', name: '商业管理', icon: 'Briefcase', count: 28 },
  { id: 'language', name: '语言学习', icon: 'Languages', count: 23 },
];

export const courses: Course[] = [
  {
    id: 'course-1',
    title: 'React 18 完整开发指南',
    description: '从零开始学习 React 18，掌握 Hooks、状态管理、性能优化等核心技能，成为专业前端工程师。课程涵盖实际项目案例，帮助你快速上手企业级开发。',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20web%20development%20course%20cover%20with%20React%20logo%20and%20code%20on%20dark%20blue%20background&image_size=landscape_16_9',
    teacherId: 'teacher-1',
    teacherName: '张明',
    teacherAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher1',
    teacherTitle: '高级前端架构师',
    category: 'programming',
    price: 299,
    isFree: false,
    freeLessonCount: 3,
    rating: 4.8,
    ratingCount: 2356,
    studentCount: 12580,
    duration: 3600,
    level: 'intermediate',
    createdAt: '2024-01-15',
  },
  {
    id: 'course-2',
    title: 'UI/UX 设计实战训练营',
    description: '系统学习用户界面与用户体验设计，从基础理论到项目实战，掌握 Figma 工具和设计方法论。',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=UI%20UX%20design%20course%20cover%20with%20colorful%20design%20elements%20and%20Figma%20interface&image_size=landscape_16_9',
    teacherId: 'teacher-2',
    teacherName: '李雪',
    teacherAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher2',
    teacherTitle: '资深产品设计师',
    category: 'design',
    price: 399,
    isFree: false,
    freeLessonCount: 2,
    rating: 4.9,
    ratingCount: 1823,
    studentCount: 8950,
    duration: 2880,
    level: 'beginner',
    createdAt: '2024-02-20',
  },
  {
    id: 'course-3',
    title: 'Python 数据分析入门到精通',
    description: '使用 Python 进行数据处理与分析，学习 Pandas、NumPy、Matplotlib 等库，掌握数据可视化技能。',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Python%20data%20analysis%20course%20cover%20with%20charts%20graphs%20and%20Python%20logo&image_size=landscape_16_9',
    teacherId: 'teacher-3',
    teacherName: '王强',
    teacherAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher3',
    teacherTitle: '数据科学家',
    category: 'programming',
    price: 259,
    isFree: false,
    freeLessonCount: 4,
    rating: 4.7,
    ratingCount: 3102,
    studentCount: 15680,
    duration: 4200,
    level: 'beginner',
    createdAt: '2024-03-10',
  },
  {
    id: 'course-4',
    title: '商业英语沟通技巧',
    description: '提升职场英语沟通能力，涵盖商务会议、邮件写作、演讲展示等场景，助你在职场脱颖而出。',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=business%20english%20course%20cover%20professional%20office%20setting%20with%20english%20words&image_size=landscape_16_9',
    teacherId: 'teacher-4',
    teacherName: 'Emily Chen',
    teacherAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher4',
    teacherTitle: '商务英语讲师',
    category: 'language',
    price: 199,
    isFree: true,
    freeLessonCount: 999,
    rating: 4.6,
    ratingCount: 4521,
    studentCount: 28900,
    duration: 1800,
    level: 'intermediate',
    createdAt: '2024-01-25',
  },
  {
    id: 'course-5',
    title: '产品经理核心能力培养',
    description: '系统学习产品经理必备技能，包括需求分析、产品设计、项目管理、数据分析等核心能力。',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=product%20manager%20course%20cover%20with%20roadmap%20charts%20and%20business%20icons&image_size=landscape_16_9',
    teacherId: 'teacher-5',
    teacherName: '陈磊',
    teacherAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher5',
    teacherTitle: '资深产品总监',
    category: 'business',
    price: 499,
    isFree: false,
    freeLessonCount: 2,
    rating: 4.8,
    ratingCount: 1567,
    studentCount: 6780,
    duration: 3240,
    level: 'intermediate',
    createdAt: '2024-04-05',
  },
  {
    id: 'course-6',
    title: 'TypeScript 高级编程',
    description: '深入理解 TypeScript 类型系统，掌握高级类型技巧，提升代码质量和开发效率。',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=TypeScript%20programming%20course%20cover%20with%20typescript%20logo%20and%20code%20snippets&image_size=landscape_16_9',
    teacherId: 'teacher-1',
    teacherName: '张明',
    teacherAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher1',
    teacherTitle: '高级前端架构师',
    category: 'programming',
    price: 199,
    isFree: false,
    freeLessonCount: 3,
    rating: 4.7,
    ratingCount: 987,
    studentCount: 5420,
    duration: 2160,
    level: 'advanced',
    createdAt: '2024-05-12',
  },
];

export const chapters: Chapter[] = [
  {
    id: 'chap-1',
    courseId: 'course-1',
    title: '第一章：React 基础入门',
    sortOrder: 1,
    lessons: [
      {
        id: 'lesson-1-1',
        chapterId: 'chap-1',
        title: '1.1 React 介绍与环境搭建',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 1200,
        sortOrder: 1,
        isFree: true,
      },
      {
        id: 'lesson-1-2',
        chapterId: 'chap-1',
        title: '1.2 JSX 语法详解',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 1800,
        sortOrder: 2,
        isFree: true,
      },
      {
        id: 'lesson-1-3',
        chapterId: 'chap-1',
        title: '1.3 组件与 Props',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 2100,
        sortOrder: 3,
        isFree: true,
      },
      {
        id: 'lesson-1-4',
        chapterId: 'chap-1',
        title: '1.4 State 状态管理',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 2400,
        sortOrder: 4,
        isFree: false,
      },
    ],
  },
  {
    id: 'chap-2',
    courseId: 'course-1',
    title: '第二章：React Hooks 深入',
    sortOrder: 2,
    lessons: [
      {
        id: 'lesson-2-1',
        chapterId: 'chap-2',
        title: '2.1 useState 与 useEffect',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 2700,
        sortOrder: 1,
        isFree: false,
      },
      {
        id: 'lesson-2-2',
        chapterId: 'chap-2',
        title: '2.2 自定义 Hooks',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 1900,
        sortOrder: 2,
        isFree: false,
      },
      {
        id: 'lesson-2-3',
        chapterId: 'chap-2',
        title: '2.3 useContext 与 useReducer',
        type: 'article',
        content: `# useContext 与 useReducer 详解

## useContext

useContext 是 React 提供的一个 Hook，用于在函数组件中订阅 Context。它可以让你在组件树的任何层级访问 Context 的值，而不需要通过每一层传递 props。

### 基本用法

\`\`\`typescript
const ThemeContext = createContext('light');

function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Toolbar />
    </ThemeContext.Provider>
  );
}

function Toolbar() {
  const theme = useContext(ThemeContext);
  return <div style={{ background: theme === 'dark' ? '#333' : '#fff' }}>...</div>;
}
\`\`\`

## useReducer

useReducer 是 useState 的替代方案，用于管理复杂的状态逻辑。当状态逻辑涉及多个子值或下一个状态依赖于之前的状态时，useReducer 通常比 useState 更合适。

### 基本用法

\`\`\`typescript
const initialState = { count: 0 };

function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { count: state.count + 1 };
    case 'decrement':
      return { count: state.count - 1 };
    default:
      throw new Error();
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <>
      Count: {state.count}
      <button onClick={() => dispatch({ type: 'decrement' })}>-</button>
      <button onClick={() => dispatch({ type: 'increment' })}>+</button>
    </>
  );
}
\`\`\`

## 结合使用

useContext 和 useReducer 可以结合使用，实现简单的状态管理方案，类似于 Redux 的功能但更轻量。

### 最佳实践

1. 将 Context 拆分到不同的文件中
2. 使用 useMemo 优化 Provider 的 value
3. 合理拆分 reducer，避免过于复杂
        `,
        duration: 1500,
        sortOrder: 3,
        isFree: false,
      },
    ],
  },
  {
    id: 'chap-3',
    courseId: 'course-1',
    title: '第三章：路由与状态管理',
    sortOrder: 3,
    lessons: [
      {
        id: 'lesson-3-1',
        chapterId: 'chap-3',
        title: '3.1 React Router v6 入门',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 2200,
        sortOrder: 1,
        isFree: false,
      },
      {
        id: 'lesson-3-2',
        chapterId: 'chap-3',
        title: '3.2 Redux Toolkit 实战',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 3600,
        sortOrder: 2,
        isFree: false,
      },
      {
        id: 'lesson-3-3',
        chapterId: 'chap-3',
        title: '3.3 Zustand 轻量级状态管理',
        type: 'article',
        content: `# Zustand 轻量级状态管理

Zustand 是一个轻量级的状态管理库，它简单、快速，并且拥有很小的包体积。

## 安装

\`\`\`bash
npm install zustand
\`\`\`

## 基本用法

\`\`\`typescript
import { create } from 'zustand';

interface BearState {
  bears: number;
  increase: () => void;
  decrease: () => void;
}

const useBearStore = create<BearState>((set) => ({
  bears: 0,
  increase: () => set((state) => ({ bears: state.bears + 1 })),
  decrease: () => set((state) => ({ bears: state.bears - 1 })),
}));

function BearCounter() {
  const bears = useBearStore((state) => state.bears);
  return <h1>{bears} around here...</h1>;
}

function Controls() {
  const increase = useBearStore((state) => state.increase);
  return <button onClick={increase}>one up</button>;
}
\`\`\`

## 为什么选择 Zustand

- 极简的 API
- 强大的中间件支持
- 出色的 TypeScript 支持
- 小巧的包体积
- 无需 Provider 包裹

## 最佳实践

1. 按功能模块拆分 store
2. 使用选择器避免不必要的重渲染
3. 合理使用中间件（persist, devtools 等）
        `,
        duration: 1200,
        sortOrder: 3,
        isFree: false,
      },
    ],
  },
  {
    id: 'chap-4',
    courseId: 'course-1',
    title: '第四章：性能优化与实战',
    sortOrder: 4,
    lessons: [
      {
        id: 'lesson-4-1',
        chapterId: 'chap-4',
        title: '4.1 React 性能优化技巧',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 2800,
        sortOrder: 1,
        isFree: false,
      },
      {
        id: 'lesson-4-2',
        chapterId: 'chap-4',
        title: '4.2 项目实战：Todo 应用',
        type: 'video',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        duration: 4200,
        sortOrder: 2,
        isFree: false,
      },
      {
        id: 'lesson-4-3',
        chapterId: 'chap-4',
        title: '4.3 课程总结与学习路径',
        type: 'article',
        content: `# 课程总结与学习路径

## 课程总结

恭喜你完成了 React 18 完整开发指南的学习！在本课程中，我们系统地学习了：

### 核心知识点

1. **React 基础**：JSX、组件、Props、State
2. **Hooks 深入**：useState、useEffect、自定义 Hooks、useContext、useReducer
3. **路由管理**：React Router v6 的使用
4. **状态管理**：Redux Toolkit 和 Zustand
5. **性能优化**：各种优化技巧和最佳实践

## 后续学习路径

### 进阶方向

1. **深入源码**：阅读 React 源码，理解底层原理
2. **服务端渲染**：学习 Next.js，掌握 SSR/SSG
3. **移动端开发**：学习 React Native
4. **测试**：掌握 Jest、React Testing Library

### 项目实践

建议通过以下项目来巩固所学知识：

- 个人博客系统
- 电商网站
- 社交应用
- 管理后台

## 学习资源推荐

- React 官方文档
- React 官方博客
- GitHub 优秀开源项目
- 技术社区文章

继续加油，在 React 的世界里不断探索！
        `,
        duration: 600,
        sortOrder: 3,
        isFree: false,
      },
    ],
  },
];

export const getCourseById = (id: string): Course | undefined => {
  return courses.find(c => c.id === id);
};

export const getChaptersByCourseId = (courseId: string): Chapter[] => {
  return chapters.filter(c => c.courseId === courseId);
};

export const getLessonById = (lessonId: string): Lesson | undefined => {
  for (const chapter of chapters) {
    const lesson = chapter.lessons.find(l => l.id === lessonId);
    if (lesson) return lesson;
  }
  return undefined;
};

export const getChapterByLessonId = (lessonId: string): Chapter | undefined => {
  for (const chapter of chapters) {
    if (chapter.lessons.some(l => l.id === lessonId)) {
      return chapter;
    }
  }
  return undefined;
};

export const getTotalLessonsByCourseId = (courseId: string): number => {
  const courseChapters = getChaptersByCourseId(courseId);
  return courseChapters.reduce((total, chapter) => total + chapter.lessons.length, 0);
};

export const getFirstLessonByCourseId = (courseId: string): Lesson | undefined => {
  const courseChapters = getChaptersByCourseId(courseId);
  if (courseChapters.length > 0 && courseChapters[0].lessons.length > 0) {
    return courseChapters[0].lessons[0];
  }
  return undefined;
};
