import type { Rating } from '@/types';

export const ratings: Rating[] = [
  {
    id: 'rating-1',
    courseId: 'course-1',
    userId: 'student-2',
    userName: '王小红',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohong',
    score: 5,
    comment: '课程内容非常详细，讲解清晰易懂，跟着学下来收获很大！老师讲的例子都很实用，强烈推荐给想学React的同学。',
    createdAt: '2024-05-20',
  },
  {
    id: 'rating-2',
    courseId: 'course-1',
    userId: 'student-3',
    userName: '张小华',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohua',
    score: 4,
    comment: '整体课程质量很高，特别是Hooks部分讲得很深入。希望能多一些实战项目的内容就更完美了。',
    createdAt: '2024-06-10',
  },
  {
    id: 'rating-3',
    courseId: 'course-1',
    userId: 'student-1',
    userName: '李小明',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoming',
    score: 5,
    comment: '作为一个前端新手，这门课帮我快速入门了React。老师的讲解很有耐心，课程节奏也很合适。',
    createdAt: '2024-04-15',
  },
  {
    id: 'rating-4',
    courseId: 'course-1',
    userId: 'student-2',
    userName: '王小红',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohong2',
    score: 5,
    comment: '学完这门课已经能独立做项目了，感谢老师！状态管理那部分讲得特别好，以前一直搞不懂的东西现在清晰了。',
    createdAt: '2024-05-25',
  },
  {
    id: 'rating-5',
    courseId: 'course-1',
    userId: 'student-3',
    userName: '陈小伟',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaowei',
    score: 4,
    comment: '课程质量不错，价格也很实惠。建议增加一些性能优化方面的内容。',
    createdAt: '2024-06-05',
  },
];

export const getRatingsByCourseId = (courseId: string): Rating[] => {
  return ratings.filter(r => r.courseId === courseId);
};

export const calculateAverageRating = (ratingList: Rating[]): number => {
  if (ratingList.length === 0) return 0;
  const sum = ratingList.reduce((acc, r) => acc + r.score, 0);
  return Math.round((sum / ratingList.length) * 10) / 10;
};

export const getAverageRating = (courseId: string): number => {
  const courseRatings = getRatingsByCourseId(courseId);
  return calculateAverageRating(courseRatings);
};

export const calculateRatingDistribution = (ratingList: Rating[]): number[] => {
  const distribution = [0, 0, 0, 0, 0];
  ratingList.forEach(r => {
    if (r.score >= 1 && r.score <= 5) {
      distribution[r.score - 1]++;
    }
  });
  return distribution;
};

export const getRatingDistribution = (courseId: string): number[] => {
  const courseRatings = getRatingsByCourseId(courseId);
  return calculateRatingDistribution(courseRatings);
};
