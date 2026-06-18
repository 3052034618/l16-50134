import { useState, useEffect, useMemo } from 'react';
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
  Users,
  BookOpen,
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
  const { submissions, addSubmission, updateSubmission, getSubmissions, gradeSubmission } = useProgressStore();

  const [submissionContent, setSubmissionContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [allSubmissions, setAllSubmissions] = useState<HomeworkSubmission[]>([]);
  const [gradingStates, setGradingStates] = useState<Record<string, { score: string; comment: string }>>({});
  const [gradingErrors, setGradingErrors] = useState<Record<string, string>>({});
  const [submissionRefreshKey, setSubmissionRefreshKey] = useState(0);

  const isTeacher = user?.role === 'teacher' || user?.id.startsWith('teacher-');

  const course = id ? getCourseById(id) : undefined;
  const homework = homeworkId ? getHomeworkById(homeworkId) : undefined;

  const submission = useMemo(() => {
    if (!user || !homeworkId || isTeacher) return null;
    const subs = submissions.filter(s => s.homeworkId === homeworkId && s.userId === user.id);
    return subs.length > 0 ? subs[0] : null;
  }, [user, homeworkId, isTeacher, submissions, submissionRefreshKey]);

  useEffect(() => {
    if (submission && !isEditing) {
      setSubmissionContent(submission.content);
    }
  }, [submission, isEditing]);

  useEffect(() => {
    if (user && homeworkId && isTeacher) {
      const subs = getSubmissions(homeworkId);
      setAllSubmissions(subs);
    }
  }, [homeworkId, user, getSubmissions, isTeacher, submissions]);

  const handleGradeSubmit = (submissionId: string) => {
    if (!user || !homework) return;
    const state = gradingStates[submissionId];
    
    setGradingErrors(prev => {
      const next = { ...prev };
      delete next[submissionId];
      return next;
    });

    if (!state) {
      setGradingErrors(prev => ({ ...prev, [submissionId]: '请输入分数和评语' }));
      return;
    }

    const score = parseFloat(state.score);
    
    if (!state.score.trim()) {
      setGradingErrors(prev => ({ ...prev, [submissionId]: '请输入分数' }));
      return;
    }
    
    if (isNaN(score)) {
      setGradingErrors(prev => ({ ...prev, [submissionId]: '分数必须是有效数字' }));
      return;
    }
    
    if (score < 0) {
      setGradingErrors(prev => ({ ...prev, [submissionId]: '分数不能小于0' }));
      return;
    }
    
    if (score > homework.totalScore) {
      setGradingErrors(prev => ({ ...prev, [submissionId]: `分数不能大于满分 ${homework.totalScore} 分` }));
      return;
    }
    
    if (!state.comment.trim()) {
      setGradingErrors(prev => ({ ...prev, [submissionId]: '请输入批改评语' }));
      return;
    }

    const updated = gradeSubmission(submissionId, score, state.comment, user.id);
    setAllSubmissions(prev => prev.map(s => s.id === submissionId ? updated : s));
    setGradingStates(prev => {
      const next = { ...prev };
      delete next[submissionId];
      return next;
    });
  };

  const updateGradingState = (submissionId: string, field: 'score' | 'comment', value: string) => {
    setGradingStates(prev => ({
      ...prev,
      [submissionId]: {
        score: prev[submissionId]?.score || '',
        comment: prev[submissionId]?.comment || '',
        [field]: value,
      },
    }));
  };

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
      updateSubmission(submission.id, {
        content: submissionContent,
        submittedAt: new Date().toISOString(),
        status: 'submitted',
      });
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
    }

    setIsEditing(false);
    setSubmissionRefreshKey(prev => prev + 1);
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

            {isTeacher ? (
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">学生作业提交</h2>
                      <p className="text-sm text-gray-500">共 {allSubmissions.length} 份提交</p>
                    </div>
                  </div>
                </div>

                {allSubmissions.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <BookOpen className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500">暂无学生提交作业</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {allSubmissions.map((sub) => {
                      const isSubGraded = sub.status === 'graded';
                      const gradingState = gradingStates[sub.id];
                      const scoreVal = gradingState?.score ?? '';
                      const commentVal = gradingState?.comment ?? '';
                      const scoreNum = parseFloat(scoreVal);
                      const canGrade = !isNaN(scoreNum) && scoreNum >= 0 && scoreNum <= homework.totalScore && commentVal.trim() !== '';

                      return (
                        <div key={sub.id} className="border border-gray-200 rounded-xl overflow-hidden">
                          <div className="bg-gray-50 px-5 py-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <img
                                src={sub.userAvatar}
                                alt={sub.userName}
                                className="w-10 h-10 rounded-full"
                              />
                              <div>
                                <p className="font-medium text-gray-900">{sub.userName}</p>
                                <p className="text-xs text-gray-500">
                                  提交时间：{sub.submittedAt ? formatDate(sub.submittedAt) : '未知'}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`px-3 py-1 text-xs font-medium rounded-full ${
                                isSubGraded
                                  ? 'bg-secondary-100 text-secondary-600'
                                  : 'bg-accent-100 text-accent-600'
                              }`}
                            >
                              {isSubGraded ? '已批改' : '待批改'}
                            </span>
                          </div>

                          <div className="p-5 space-y-4">
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
                                {sub.content}
                              </pre>
                            </div>

                            {isSubGraded ? (
                              <div className="bg-gradient-to-br from-secondary-50 to-primary-50 rounded-lg border border-secondary-200 p-4">
                                <div className="flex items-baseline gap-2 mb-3">
                                  <span className="text-2xl font-bold text-secondary-600">
                                    {sub.score}
                                  </span>
                                  <span className="text-gray-500">/ {homework.totalScore}分</span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                                  <div
                                    className="h-full bg-gradient-to-r from-secondary-500 to-primary-500 rounded-full"
                                    style={{ width: `${((sub.score || 0) / homework.totalScore) * 100}%` }}
                                  />
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500 mb-1">
                                    批改时间：{sub.gradedAt ? formatDate(sub.gradedAt) : '未知'}
                                  </p>
                                  <p className="text-sm text-gray-700 leading-relaxed">
                                    <span className="font-medium">评语：</span>{sub.comment || '暂无评语'}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-3 border-t border-gray-100 pt-4">
                                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                                  <Award className="w-4 h-4 text-primary-600" />
                                  批改作业
                                </h4>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    分数（0 - {homework.totalScore}）
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    max={homework.totalScore}
                                    value={gradingStates[sub.id]?.score ?? ''}
                                    onChange={(e) => updateGradingState(sub.id, 'score', e.target.value)}
                                    placeholder={`请输入分数，满分 ${homework.totalScore} 分`}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    评语
                                  </label>
                                  <textarea
                                    value={gradingStates[sub.id]?.comment ?? ''}
                                    onChange={(e) => updateGradingState(sub.id, 'comment', e.target.value)}
                                    placeholder="请输入批改评语..."
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none text-sm"
                                    rows={4}
                                  />
                                </div>
                                {gradingErrors[sub.id] && (
                                  <div className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">
                                    {gradingErrors[sub.id]}
                                  </div>
                                )}
                                <div className="flex justify-end">
                                  <button
                                    onClick={() => handleGradeSubmit(sub.id)}
                                    disabled={!canGrade}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <Send className="w-4 h-4" />
                                    提交批改
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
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
              </>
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
              <h3 className="font-semibold text-gray-900 mb-4">
                {isTeacher ? '批改概览' : '提交状态'}
              </h3>
              {isTeacher ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary-100">
                      <Users className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        共 {allSubmissions.length} 份提交
                      </p>
                      <p className="text-sm text-gray-500">
                        已批改 {allSubmissions.filter(s => s.status === 'graded').length} 份
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-accent-100">
                      <Clock className="w-5 h-5 text-accent-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        待批改 {allSubmissions.filter(s => s.status === 'submitted').length} 份
                      </p>
                      <p className="text-sm text-gray-500">
                        {allSubmissions.filter(s => s.status === 'submitted').length > 0 ? '请及时批改' : '暂无待批改作业'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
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
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default HomeworkDetailPage;
