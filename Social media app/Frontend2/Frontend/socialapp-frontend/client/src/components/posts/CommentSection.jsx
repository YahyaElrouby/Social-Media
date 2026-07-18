import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RiSendPlaneFill, RiDeleteBinLine } from 'react-icons/ri';
import { addComment } from '../../redux/slices/postsSlice';
import { toast } from 'react-toastify';
import Avatar from '../common/Avatar';
import { formatDistanceToNow } from '../../utils/dateUtils';
import { postsAPI } from '../../services/api';

const CommentSection = ({ post }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      await dispatch(addComment({ postId: post._id, text })).unwrap();
      setText('');
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await postsAPI.deleteComment(post._id, commentId);
      toast.success('Comment deleted');
      // Re-fetch or optimistic remove — for now show toast
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
      {/* Input */}
      {user && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <Avatar user={user} size={34} />
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              type="text"
              className="input-custom"
              placeholder="Add a comment..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              style={{ paddingRight: '44px', borderRadius: '24px', padding: '9px 44px 9px 16px' }}
              maxLength={500}
            />
            <button
              type="submit"
              disabled={!text.trim() || loading}
              style={{
                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer',
                color: text.trim() ? 'var(--accent)' : 'var(--text-muted)',
                padding: '4px',
              }}
            >
              <RiSendPlaneFill size={18} />
            </button>
          </div>
        </form>
      )}

      {/* Comments list */}
      <div>
        {post.comments?.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '12px' }}>
            No comments yet. Be the first!
          </p>
        )}
        {post.comments?.map(comment => (
          <div key={comment._id} className="comment-item">
            <Link to={`/profile/${comment.user?.username}`}>
              <Avatar user={comment.user} size={32} />
            </Link>
            <div className="comment-content" style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <Link to={`/profile/${comment.user?.username}`} className="comment-author">
                    {comment.user?.name}
                  </Link>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginLeft: 8 }}>
                    @{comment.user?.username}
                  </span>
                </div>
                {(comment.user?._id === user?._id || post.user?._id === user?._id) && (
                  <button
                    onClick={() => handleDeleteComment(comment._id)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px 4px' }}
                  >
                    <RiDeleteBinLine size={13} />
                  </button>
                )}
              </div>
              <p className="comment-text">{comment.text}</p>
              <span className="comment-time">{formatDistanceToNow(comment.createdAt)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentSection;
