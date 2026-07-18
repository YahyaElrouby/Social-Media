import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  RiHeart3Line, RiHeart3Fill, RiChat3Line, RiBookmarkLine,
  RiBookmarkFill, RiMoreLine, RiDeleteBinLine, RiEditLine,
  RiShareLine, RiVerifiedBadgeFill
} from 'react-icons/ri';
import { likePost, deletePost, bookmarkPost } from '../../redux/slices/postsSlice';
import { toast } from 'react-toastify';
import Avatar from '../common/Avatar';
import CommentSection from './CommentSection';
import { formatDistanceToNow } from '../../utils/dateUtils';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || '';

const PostCard = ({ post, showComments = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);

  const [showMenu, setShowMenu] = useState(false);
  const [openComments, setOpenComments] = useState(showComments);
  const [isLiking, setIsLiking] = useState(false);

  const isLiked = post.likes?.includes(user?._id);
  const isBookmarked = post.isBookmarked || post.bookmarkedBy?.includes(user?._id);
  const isOwner = post.user?._id === user?._id;

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) return navigate('/login');
    if (isLiking) return;
    setIsLiking(true);
    try {
      await dispatch(likePost(post._id)).unwrap();
    } catch {
      toast.error('Failed to like post');
    } finally {
      setIsLiking(false);
    }
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!user) return navigate('/login');
    try {
      await dispatch(bookmarkPost(post._id)).unwrap();
      toast.success(isBookmarked ? 'Removed from bookmarks' : 'Saved to bookmarks');
    } catch {
      toast.error('Failed to bookmark');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await dispatch(deletePost(post._id)).unwrap();
      toast.success('Post deleted');
    } catch {
      toast.error('Failed to delete post');
    }
    setShowMenu(false);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${post._id}`);
    toast.success('Link copied!');
    setShowMenu(false);
  };

  // Render content with highlighted hashtags
  const renderContent = (text) => {
    const parts = text.split(/(#\w+)/g);
    return parts.map((part, i) =>
      part.startsWith('#') ? (
        <Link
          key={i}
          to={`/search?tag=${part.slice(1)}`}
          className="hashtag"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </Link>
      ) : (
        part
      )
    );
  };

  const imageSrc = post.image
    ? (post.image.startsWith('http') ? post.image : `${API_URL}${post.image}`)
    : null;

  return (
    <div className="post-card" style={{ marginBottom: 16 }}>
      {/* Header */}
      <div className="post-card-header">
        <Link to={`/profile/${post.user?.username}`}>
          <Avatar user={post.user} size={44} />
        </Link>

        <div className="post-user-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <Link to={`/profile/${post.user?.username}`} className="post-username">
              {post.user?.name}
            </Link>
            {post.user?.isVerified && (
              <RiVerifiedBadgeFill size={14} style={{ color: 'var(--accent)' }} />
            )}
            <span className="post-handle">@{post.user?.username}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="post-time">{formatDistanceToNow(post.createdAt)}</span>
            {post.isEdited && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>· edited</span>}
          </div>
        </div>

        {/* Menu */}
        <div style={{ position: 'relative', marginLeft: 'auto' }}>
          <button
            className="btn-ghost"
            style={{ padding: '6px' }}
            onClick={() => setShowMenu(!showMenu)}
          >
            <RiMoreLine size={18} />
          </button>

          {showMenu && (
            <>
              <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setShowMenu(false)} />
              <div className="dropdown-custom" style={{ position: 'absolute', right: 0, top: '100%', zIndex: 100 }}>
                <button className="dropdown-item-custom" onClick={handleShare}>
                  <RiShareLine /> Copy link
                </button>
                {isOwner && (
                  <>
                    <button className="dropdown-item-custom" onClick={() => { navigate(`/post/${post._id}`); setShowMenu(false); }}>
                      <RiEditLine /> Edit post
                    </button>
                    <button className="dropdown-item-custom danger" onClick={handleDelete}>
                      <RiDeleteBinLine /> Delete
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Content - clickable to post detail */}
      <div
        className="post-content"
        onClick={() => navigate(`/post/${post._id}`)}
        style={{ cursor: 'pointer' }}
      >
        {renderContent(post.content)}
      </div>

      {/* Image */}
      {imageSrc && (
        <img
          src={imageSrc}
          alt="post"
          className="post-image"
          onClick={() => navigate(`/post/${post._id}`)}
          style={{ cursor: 'pointer' }}
        />
      )}

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
          {post.tags.map(tag => (
            <Link
              key={tag}
              to={`/search?tag=${tag}`}
              style={{
                fontSize: '0.78rem',
                color: 'var(--accent)',
                background: 'var(--accent-light)',
                padding: '3px 10px',
                borderRadius: '12px',
                fontWeight: 600,
              }}
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="post-actions">
        <button
          className={`post-action-btn ${isLiked ? 'liked' : ''}`}
          onClick={handleLike}
          disabled={isLiking}
        >
          {isLiked ? <RiHeart3Fill /> : <RiHeart3Line />}
          {post.likes?.length > 0 && <span>{post.likes.length}</span>}
        </button>

        <button
          className="post-action-btn"
          onClick={() => setOpenComments(!openComments)}
        >
          <RiChat3Line />
          {post.comments?.length > 0 && <span>{post.comments.length}</span>}
        </button>

        <button
          className={`post-action-btn ${isBookmarked ? 'bookmarked' : ''}`}
          onClick={handleBookmark}
          style={{ marginLeft: 'auto' }}
        >
          {isBookmarked ? <RiBookmarkFill /> : <RiBookmarkLine />}
        </button>
      </div>

      {/* Comments */}
      {openComments && <CommentSection post={post} />}
    </div>
  );
};

export default PostCard;
