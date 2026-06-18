import { Star, Clock, Users, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Course } from '@/types';
import { formatNumber, getLevelText } from '@/utils/format';
import { useAuthStore } from '@/store/authStore';
import { useProgressStore } from '@/store/progressStore';

interface CourseCardProps {
  course: Course;
}

export const CourseCard = ({ course }: CourseCardProps) => {
  const { user } = useAuthStore();
  const { isEnrolled, calculateProgress } = useProgressStore();
  const { chapters } = course;

  const enrolled = user ? isEnrolled(user.id, course.id) : false;
  const progress = user && chapters ? calculateProgress(user.id, course.id, chapters) : 0;

  return (
    <Link to={`/course/${course.id}`} className="group block">
      <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
        <div className="relative aspect-video overflow-hidden">
          <img
            src={course.cover}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <div className="absolute top-3 left-3 flex gap-2">
            {course.isFree && (
              <span className="px-2 py-1 bg-secondary-500 text-white text-xs font-medium rounded-full">
                免费
              </span>
            )}
            {!course.isFree && course.freeLessonCount > 0 && (
              <span className="px-2 py-1 bg-accent-500 text-white text-xs font-medium rounded-full">
                试学{course.freeLessonCount}节
              </span>
            )}
          </div>

          <div className="absolute top-3 right-3">
            <span className="px-2 py-1 bg-white/90 text-gray-700 text-xs font-medium rounded-full">
              {getLevelText(course.level)}
            </span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <div className="flex items-center justify-center gap-2 py-2 bg-primary-600 text-white rounded-lg font-medium">
              <Play className="w-4 h-4" />
              <span>开始学习</span>
            </div>
          </div>
        </div>

        <div className="p-4">
          <h3 className="text-base font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {course.title}
          </h3>

          <div className="flex items-center gap-2 mb-3">
            <img
              src={course.teacherAvatar}
              alt={course.teacherName}
              className="w-6 h-6 rounded-full"
            />
            <span className="text-sm text-gray-600">{course.teacherName}</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-accent-500 fill-accent-500" />
              <span className="font-medium text-gray-700">{course.rating}</span>
              <span>({formatNumber(course.ratingCount)})</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              <span>{formatNumber(course.studentCount)}人学习</span>
            </div>
          </div>

          {enrolled && (
            <div className="mb-3">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-600">学习进度</span>
                <span className="text-primary-600 font-medium">{progress}%</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1">
              {course.isFree ? (
                <span className="text-lg font-bold text-secondary-600">免费</span>
              ) : (
                <>
                  <span className="text-lg font-bold text-primary-600">¥{course.price}</span>
                  <span className="text-xs text-gray-400 line-through">¥{Math.round(course.price * 1.5)}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Clock className="w-3.5 h-3.5" />
              <span>{Math.round(course.duration / 60)}课时</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
