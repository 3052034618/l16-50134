import { useState } from 'react';
import { MessageCircle, ThumbsUp, Reply, ChevronDown, ChevronUp } from 'lucide-react';
import type { Comment } from '@/types';
import { useAuthStore } from '@/store/authStore';

interface CommentListProps {
  comments: Comment[];
  onReply?: (parentId: string, content: string) => void;
  onLike?: (commentId: string) => void;
  onSubmit?: (content: string, parentId?: string) => void;
}

export const CommentList = ({ comments, onSubmit, onReply, onLike }: CommentListProps) => {
  const { user } = useAuthStore();
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [expandedReplies, setExpandedReplies] = useState<string[]>([]);

  const toggleReplies = (commentId: string) => {
    setExpandedReplies(prev =>
      prev.includes(commentId)
        ? prev.filter(id => id !== commentId)
        : [...prev, commentId]
    );
  };

  const handleReplyClick = (commentId: string) => {
    setReplyingTo(replyingTo === commentId ? null : commentId);
    setReplyContent('');
  };

  const handleSubmitReply = (parentId: string) => {
    if (!replyContent.trim() || !user) return;
    onSubmit?.(replyContent, parentId);
    setReplyContent('');
    setReplyingTo(null);
    setExpandedReplies(prev => 
      prev.includes(parentId) ? prev : [...prev, parentId]
    );
  };

  const CommentItem = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => {
    const hasReplies = comment.replies && comment.replies.length > 0;
    const areRepliesExpanded = expandedReplies.includes(comment.id);

    return (
      <div className={`${isReply ? 'ml-12 mt-4' : ''}`}>
        <div className="flex gap-3">
          <img
            src={comment.userAvatar}
            alt={comment.userName}
            className="w-10 h-10 rounded-full flex-shrink-0"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-gray-900">{comment.userName}</span>
              {comment.isTeacher && (
                <span className="px-1.5 py-0.5 bg-secondary-100 text-secondary-600 text-xs font-medium rounded">
                  讲师
                </span>
              )}
              <span className="text-xs text-gray-400">{comment.createdAt}</span>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">{comment.content}</p>
            <div className="flex items-center gap-4 mt-2">
              <button
                onClick={() => onLike?.(comment.id)}
                className="flex items-center gap-1 text-gray-400 hover:text-primary-500 transition-colors text-sm"
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{comment.likeCount || 0}</span>
              </button>
              {!isReply && (
                <button
                  onClick={() => handleReplyClick(comment.id)}
                  className="flex items-center gap-1 text-gray-400 hover:text-primary-500 transition-colors text-sm"
                >
                  <Reply className="w-4 h-4" />
                  <span>回复</span>
                </button>
              )}
            </div>

            {replyingTo === comment.id && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="写下你的回复..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  rows={2}
                />
                <div className="flex justify-end gap-2 mt-2">
                  <button
                    onClick={() => setReplyingTo(null)}
                    className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => handleSubmitReply(comment.id)}
                    disabled={!replyContent.trim()}
                    className="px-3 py-1.5 text-sm text-white bg-primary-500 hover:bg-primary-600 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    回复
                  </button>
                </div>
              </div>
            )}

            {hasReplies && (
              <>
                <button
                  onClick={() => toggleReplies(comment.id)}
                  className="flex items-center gap-1 mt-3 text-primary-600 text-sm font-medium hover:text-primary-700"
                >
                  {areRepliesExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                  {comment.replies!.length} 条回复
                </button>

                {areRepliesExpanded && (
                  <div className="mt-2">
                    {comment.replies!.map((reply) => (
                      <CommentItem key={reply.id} comment={reply} isReply />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (comments.length === 0) {
    return (
      <div className="py-12 text-center">
        <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-400">暂无讨论，来说点什么吧</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </div>
  );
};

export default CommentList;
