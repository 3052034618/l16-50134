import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Clock,
  CheckCircle,
  Clock4,
  Send,
  Edit,
  MessageSquare,
  BookOpen,
  ChevronRight,
} from 'lucide-react';
import Layout from '@/components/Layout/Layout';
import { getCourseById } from '@/data/courses';
import { getHomeworksByCourseId, getSubmissionsByHomeworkId, getSubmissionById } from '@/data/homework';
import { formatDate, formatDateShort } from '@/utils/format';
import { useAuthStore } from '@/store/authStore';

const HomeworkListPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');

  const course = id ? getCourseById(id) : undefined;
  const homeworks = id ? getHomeworksByCourseId(id) : [];

  const getStatus = (homeworkId: string) => {
    if (!user) return 'pending';
    const submissions = getSubmissionsByHomeworkId(homeworkId, user.id);
    if (submissions.length === 0) return 'pending';
    const submission = submissions[0];
    return submission.status;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
          <Clock4 className="w-3 h-3" />
          待提交
        </span>
      );
      case 'submitted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-accent-100 text-accent-600 text-xs font-medium rounded-full">
          <Send className="w-3 h-3" />
          待批改
        </span>
      );
      case 'graded':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-secondary-100 text-secondary-600 text-xs font-medium rounded-full">
          <CheckCircle className="w-3 h-3" />
          已批改
        </span>
      );
      default:
        return null;
    }
  };

  const filteredHomeworks = homeworks.filter((hw) => {
    if (filter === 'all') return true;
    return getStatus(hw.id) === filter;
  });

  if (!course) {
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

  return (
    <Layout>
      <div className="bg-gradient-to-br from-primary-800 to-secondary-800 text-white">
        <div className="container mx-auto px-4 py-8">
        <Link
          to={`/course/${course.id}`}
          className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回课程</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">课程作业</h1>
            <p className="text-white/60">{course.title}</p>
          </div>
        </div>
      </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { key: 'all', label: '全部' },
            { key: 'pending', label: '待提交' },
            { key: 'submitted', label: '待批改' },
            { key: 'graded', label: '已批改' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                filter === item.key
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Homework List */}
        {filteredHomeworks.length > 0 ? (
          <div className="space-y-4">
            {filteredHomeworks.map((homework) => {
              const status = getStatus(homework.id);
              const submission = user
                ? getSubmissionsByHomeworkId(homework.id, user.id)[0]
                : null;

              return (
                <div
                  key={homework.id}
                  className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigate(`/course/${course.id}/homework/${homework.id}`)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-6 h-6 text-primary-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-gray-900 truncate">
                            {homework.title}
                          </h3>
                          {getStatusBadge(status)}
                        </div>
                        <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                          {homework.description.substring(0, 100)}...
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>截止：{formatDateShort(homework.deadline)}</span>
                          </div>
                          {submission?.score !== undefined && (
                            <div className="flex items-center gap-1 text-secondary-600">
                              <CheckCircle className="w-4 h-4" />
                              <span>得分：{submission.score}分</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-300 flex-shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
          <FileText className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无作业</h3>
            <p className="text-gray-500">该分类下没有作业</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default HomeworkListPage;
