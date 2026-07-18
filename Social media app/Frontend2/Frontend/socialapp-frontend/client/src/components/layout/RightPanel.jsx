import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSuggestions, followUser } from '../../redux/slices/usersSlice';
import { updateFollowStatus } from '../../redux/slices/authSlice';
import { toast } from 'react-toastify';
import Avatar from '../common/Avatar';
import { RiVerifiedBadgeFill } from 'react-icons/ri';

const RightPanel = () => {
  const dispatch = useDispatch();
  const { suggestions } = useSelector((s) => s.users);
  const { user: currentUser } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchSuggestions());
  }, []);

  const handleFollow = async (userId) => {
    try {
      const result = await dispatch(followUser(userId)).unwrap();
      dispatch(updateFollowStatus({ userId, following: result.following }));
      toast.success(result.following ? 'Followed!' : 'Unfollowed');
    } catch {
      toast.error('Something went wrong');
    }
  };

  const isFollowing = (userId) => {
    return currentUser?.following?.some(f => f === userId || f?._id === userId);
  };

  return (
    <aside className="right-panel">
      {/* Who to follow */}
      {suggestions.length > 0 && (
        <div className="right-panel-card">
          <div className="right-panel-title">Who to follow</div>
          {suggestions.map(user => (
            <div key={user._id} className="user-card" style={{ padding: '10px 0' }}>
              <Link to={`/profile/${user.username}`} style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, textDecoration: 'none', minWidth: 0 }}>
                <Avatar user={user} size={38} />
                <div className="user-card-info">
                  <div className="user-card-name truncate" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {user.name}
                    {user.isVerified && <RiVerifiedBadgeFill size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />}
                  </div>
                  <div className="user-card-handle">@{user.username}</div>
                </div>
              </Link>
              <button
                className={`btn-follow ${isFollowing(user._id) ? 'btn-following' : ''}`}
                onClick={() => handleFollow(user._id)}
              >
                {isFollowing(user._id) ? 'Following' : 'Follow'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Trending tags placeholder */}
      <div className="right-panel-card">
        <div className="right-panel-title">Trending Tags</div>
        {['#webdev', '#react', '#javascript', '#nodejs', '#design'].map(tag => (
          <Link
            key={tag}
            to={`/search?tag=${tag.slice(1)}`}
            style={{
              display: 'block',
              padding: '8px 0',
              color: 'var(--accent)',
              fontWeight: 600,
              fontSize: '0.9rem',
              textDecoration: 'none',
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            {tag}
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.8 }}>
        © 2024 Pulse · <Link to="/about" style={{ color: 'var(--text-muted)' }}>About</Link> · <Link to="/privacy" style={{ color: 'var(--text-muted)' }}>Privacy</Link>
      </div>
    </aside>
  );
};

export default RightPanel;
