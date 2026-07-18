import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RiVerifiedBadgeFill } from 'react-icons/ri';
import { followUser } from '../../redux/slices/usersSlice';
import { updateFollowStatus } from '../../redux/slices/authSlice';
import { toast } from 'react-toastify';
import Avatar from './Avatar';

const UserCard = ({ user, showBio = false, showFollowBtn = true }) => {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((s) => s.auth);

  const isOwner = currentUser?._id === user?._id;
  const isFollowing = currentUser?.following?.some(
    (f) => f === user?._id || f?._id === user?._id
  );

  const handleFollow = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const result = await dispatch(followUser(user._id)).unwrap();
      dispatch(updateFollowStatus({ userId: user._id, following: result.following }));
    } catch {
      toast.error('Something went wrong');
    }
  };

  return (
    <div className="user-card">
      <Link
        to={`/profile/${user.username}`}
        style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, textDecoration: 'none', minWidth: 0 }}
      >
        <Avatar user={user} size={44} />
        <div className="user-card-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="user-card-name truncate">{user.name}</span>
            {user.isVerified && (
              <RiVerifiedBadgeFill size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
            )}
          </div>
          <div className="user-card-handle">@{user.username}</div>
          {showBio && user.bio && (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }} className="line-clamp-2">
              {user.bio}
            </div>
          )}
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {user.followers?.length || 0} followers
          </div>
        </div>
      </Link>

      {showFollowBtn && !isOwner && (
        <button
          onClick={handleFollow}
          className={`btn-follow ${isFollowing ? 'btn-following' : ''}`}
        >
          {isFollowing ? 'Following' : 'Follow'}
        </button>
      )}
    </div>
  );
};

export default UserCard;
