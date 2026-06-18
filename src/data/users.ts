import type { User } from '@/types';

export const users: User[] = [
  {
    id: 'student-1',
    name: '李小明',
    email: 'xiaoming@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoming',
    role: 'student',
    createdAt: '2024-01-10',
  },
  {
    id: 'student-2',
    name: '王小红',
    email: 'xiaohong@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohong',
    role: 'student',
    createdAt: '2024-02-15',
  },
  {
    id: 'student-3',
    name: '张小华',
    email: 'xiaohua@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohua',
    role: 'student',
    createdAt: '2024-03-20',
  },
  {
    id: 'teacher-1',
    name: '张明',
    email: 'zhangming@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher1',
    role: 'teacher',
    createdAt: '2023-06-01',
  },
  {
    id: 'teacher-2',
    name: '李雪',
    email: 'lixue@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher2',
    role: 'teacher',
    createdAt: '2023-08-15',
  },
];

export const getDefaultUser = (): User => {
  return users[0];
};

export const getUserById = (id: string): User | undefined => {
  return users.find(u => u.id === id);
};
