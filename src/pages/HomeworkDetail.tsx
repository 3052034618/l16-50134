import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  Send,
  Edit,
  MessageSquare,
  User,
  FileText,
  Award,
} from 'lucide-react';
import Layout from '@/components/Layout/Layout';
import { getCourseById } from '@/data/courses';
import { getHomeworkById, getSubmissionsByHomeworkId } from '@/data/homework';
import { formatDate, formatDateShort } from '@/utils/format';
import { useAuthStore } from '@/store/authStore';
import { useProgressStore } from '@/store/progressStore';
import type { HomeworkSubmission } from '@/types';

const HomeworkDetailPage = () => {
  const { id, homeworkId } = useParams<{ id: string; homeworkId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { addSubmission, getSubmissions } = useProgressStore();

  const [submissionContent, setSubmissionContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [submission, setSubmission] = useState<HomeworkSubmission | null>(null);

  const course = id ? getCourseById(id) : undefined;
  const homework = homeworkId ? getHomeworkById(homeworkId) : undefined;

  useEffect(() => {
    if (user && homeworkId) {
      const subs = getSubmissions(homeworkId, user.id);
      if (subs.length > 0) {
        setSubmission(subs[0]);
        setSubmissionContent(subs[0].content);
      }
    }
  }, [homeworkId, user, getSubmissions]);

  if (!course || !homework) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">作业不存在</h2>
          <Link to={`/course/${id}/homework`} className="text-primary-600 hover:text-primary-700">
            ← 返回作业列表
          </Link>
        </div>
      </Layout>
    );
  }

  const handleSubmit = () => {
    if (!user || !submissionContent.trim()) return;

    if (submission) {
      const updated = {
        ...submission,
        content: submissionContent,
        submittedAt: new Date().toISOString(),
        status: 'submitted' as const,
      };
      setSubmission(updated);
    } else {
      const newSubmission: HomeworkSubmission = {
        id: `submission-${Date.now()}`,
        homeworkId: homework.id,
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        content: submissionContent,
        status: 'submitted',
        submittedAt: new Date().toISOString(),
      };
      addSubmission(newSubmission);
      setSubmission(newSubmission);
    }

    setIsEditing(false);
  };

  const isSubmitted = submission?.status === 'submitted' || submission?.status === 'graded';
  const isGraded = submission?.status === 'graded';

  return (
    <Layout>
      <div className="bg-gradient-to-br from-primary-800 to-secondary-800 text-white">
        <div className="container mx-auto px-4 py-8">
          <Link
            to={`/course/${course.id}/homework`}
            className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回作业列表</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{homework.title}</h1>
              <p className="text-white/60 text-sm">{homework.chapterTitle}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Homework Description */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">作业要求</h2>
              <div
                className="prose prose-sm max-w-none text-gray-700"
                dangerouslySetInnerHTML={{
                  __html: homework.description
                    .replace(/\n/g, '<br/>')
                    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
                    .replace(/^## (.*$)/gm, '<h3>$1</h3>')
                    .replace(/^### (.*$)/gm, '<h4>$1</h4>')
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/`([^`]+)`/g, '<code>$1</code>'),
                }}
              />
            </div>

            {/* Submission Area */}
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">我的作业</h2>
                {submission && (
                  <span
                    className={`px-3 py-1 text-xs font-medium rounded-full ${
                      isGraded
                        ? 'bg-secondary-100 text-secondary-600'
                        : 'bg-accent-100 text-accent-600'
                    }`}
                  >
                    {isGraded ? '已批改' : '已提交'}
                  </span>
                )}
              </div>

              {isSubmitted && !isEditing ? (
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
                      {submission?.content}
                    </pre>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      提交时间：{submission?.submittedAt ? formatDate(submission.submittedAt) : '未知'}
                    </span>
                    {!isGraded && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        <Edit className="w-4 h-4" />
                        修改作业
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <textarea
                    value={submissionContent}
                    onChange={(e) => setSubmissionContent(e.target.value)}
                    placeholder="在这里输入你的作业内容..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none font-mono text-sm"
                    rows={12}
                  />
                  <div className="flex justify-end gap-3">
                    {submission && (
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setSubmissionContent(submission?.content || '');
                        }}
                        className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        取消
                      </button>
                    )}
                    <button
                      onClick={handleSubmit}
                      disabled={!submissionContent.trim()}
                      className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                      提交作业
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Grading Result */}
            {isGraded && (
              <div className="bg-gradient-to-br from-secondary-50 to-primary-50 rounded-xl border border-secondary-200 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-secondary-500 rounded-xl flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">批改结果</h3>
                    <p className="text-sm text-gray-500">
                      批改时间：{submission?.gradedAt ? formatDate(submission.gradedAt) : '未知'}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 mb-4">
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-bold text-secondary-600">
                      {submission?.score}
                    </span>
                    <span className="text-gray-500">/ {homework.totalScore}分</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-secondary-500 to-primary-500 rounded-full"
                      style={{ width: `${((submission?.score || 0) / homework.totalScore) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    教师评语
                  </h4>
                  <p className="text-gray-700 bg-white rounded-lg p-4 text-sm leading-relaxed">
                    {submission?.comment || '暂无评语'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">作业信息</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-gray-500">截止时间</p>
                    <p className="font-medium text-gray-900">{formatDate(homework.deadline)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Award className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-gray-500">满分</p>
                    <p className="font-medium text-gray-900">{homework.totalScore}分</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">提交状态</h3>
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isSubmitted
                    ? 'bg-secondary-100'
                    : 'bg-gray-100'
                }`}
                >
                  {isSubmitted ? (
                    <CheckCircle className="w-5 h-5 text-secondary-500" />
                  ) : (
                    <Clock className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {isSubmitted ? '已提交' : '未提交'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {isSubmitted ? '等待老师批改' : '请按时完成作业'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default HomeworkDetailPage;
