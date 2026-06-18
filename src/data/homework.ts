import type { Homework, HomeworkSubmission } from '@/types';

export const homeworks: Homework[] = [
  {
    id: 'hw-1',
    courseId: 'course-1',
    chapterId: 'chap-1',
    chapterTitle: '第一章：React 基础入门',
    title: '第一章作业：创建你的第一个 React 组件',
    description: `## 作业要求

请完成以下任务：

1. 创建一个名为 \`Welcome\` 的 React 函数组件
2. 组件接收 \`name\` 和 \`age\` 两个 props
3. 在组件中显示 "欢迎，{name}！你今年 {age} 岁了。"
4. 给组件添加一些基本样式
5. 在 App 组件中使用这个 Welcome 组件

## 提交要求

- 提交你的组件代码
- 附上运行截图
- 简要说明实现思路

## 评分标准

- 代码正确性（40分）
- 代码规范（20分）
- 样式美观（20分）
- 创意加分（20分）`,
    deadline: '2024-07-01',
    createdAt: '2024-05-01',
    totalScore: 100,
  },
  {
    id: 'hw-2',
    courseId: 'course-1',
    chapterId: 'chap-2',
    chapterTitle: '第二章：React Hooks 深入',
    title: '第二章作业：实现一个计数器组件',
    description: `## 作业要求

使用 React Hooks 实现一个计数器组件，要求：

1. 使用 useState 管理计数状态
2. 实现增加、减少、重置三个按钮
3. 使用 useEffect 在计数变化时输出日志
4. 自定义一个 useCounter Hook 来封装逻辑
5. 添加计数的上下限（0 到 100）

## 进阶挑战

- 添加计数历史记录功能
- 实现撤销/重做功能
- 添加动画效果

## 提交要求

- 完整的组件代码
- 自定义 Hook 代码
- 功能演示说明`,
    deadline: '2024-07-15',
    createdAt: '2024-05-15',
    totalScore: 100,
  },
  {
    id: 'hw-3',
    courseId: 'course-1',
    chapterId: 'chap-3',
    chapterTitle: '第三章：路由与状态管理',
    title: '第三章作业：实现一个简单的 Todo 应用',
    description: `## 作业要求

使用 React Router 和状态管理实现一个 Todo 应用：

1. 使用 React Router 实现路由导航
2. 首页显示待办列表
3. 支持添加、删除、标记完成
4. 使用 Zustand 或 Context 管理状态
5. 添加筛选功能（全部/进行中/已完成）

## 提交要求

- 完整的项目代码
- 路由设计说明
- 状态管理方案说明`,
    deadline: '2024-08-01',
    createdAt: '2024-06-01',
    totalScore: 100,
  },
];

export const homeworkSubmissions: HomeworkSubmission[] = [
  {
    id: 'submission-1',
    homeworkId: 'hw-1',
    userId: 'student-1',
    userName: '李小明',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoming',
    content: `### 我的作业提交

这是我完成的第一个 React 组件作业：

\`\`\`jsx
function Welcome({ name, age }) {
  return (
    <div style={{ padding: '20px', background: '#f0f9ff', borderRadius: '8px' }}>
      <h2>欢迎，{name}！</h2>
      <p>你今年 {age} 岁了。</p>
    </div>
  );
}

function App() {
  return (
    <div>
      <Welcome name="李小明" age={25} />
    </div>
  );
}
\`\`\`

实现思路：使用函数组件和 props 来接收参数，然后在 JSX 中展示。加了一点简单的样式让它更好看。`,
    status: 'graded',
    score: 92,
    comment: '完成得很好！代码规范，思路清晰。建议可以进一步学习 PropTypes 或 TypeScript 来做类型检查。继续加油！',
    submittedAt: '2024-06-10 14:30',
    gradedAt: '2024-06-12 09:15',
    gradedBy: 'teacher-1',
  },
  {
    id: 'submission-2',
    homeworkId: 'hw-2',
    userId: 'student-1',
    userName: '李小明',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoming',
    content: `### 计数器作业提交

\`\`\`jsx
import { useState, useEffect } from 'react';

function useCounter(initialValue = 0, min = 0, max = 100) {
  const [count, setCount] = useState(initialValue);

  useEffect(() => {
    console.log(\`计数变化: \${count}\`);
  }, [count]);

  const increment = () => setCount(c => Math.min(c + 1, max));
  const decrement = () => setCount(c => Math.max(c - 1, min));
  const reset = () => setCount(initialValue);

  return { count, increment, decrement, reset };
}

function Counter() {
  const { count, increment, decrement, reset } = useCounter(0, 0, 100);

  return (
    <div className="counter">
      <h2>{count}</h2>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>重置</button>
      <button onClick={increment}>+</button>
    </div>
  );
}
\`\`\`

完成了基本要求，还做了自定义 Hook 的封装。`,
    status: 'submitted',
    submittedAt: '2024-06-20 16:45',
  },
];

export const getHomeworksByCourseId = (courseId: string): Homework[] => {
  return homeworks.filter(h => h.courseId === courseId);
};

export const getHomeworkById = (id: string): Homework | undefined => {
  return homeworks.find(h => h.id === id);
};

export const getSubmissionsByHomeworkId = (homeworkId: string, userId?: string): HomeworkSubmission[] => {
  let submissions = homeworkSubmissions.filter(s => s.homeworkId === homeworkId);
  if (userId) {
    submissions = submissions.filter(s => s.userId === userId);
  }
  return submissions;
};

export const getSubmissionById = (id: string): HomeworkSubmission | undefined => {
  return homeworkSubmissions.find(s => s.id === id);
};

export const gradeSubmission = (
  submissionId: string,
  score: number,
  comment: string,
  teacherId: string
): HomeworkSubmission => {
  const index = homeworkSubmissions.findIndex(s => s.id === submissionId);
  if (index === -1) {
    throw new Error(`Submission with id ${submissionId} not found`);
  }

  const updated: HomeworkSubmission = {
    ...homeworkSubmissions[index],
    status: 'graded',
    score,
    comment,
    gradedAt: new Date().toISOString(),
    gradedBy: teacherId,
  };

  homeworkSubmissions[index] = updated;
  return updated;
};
