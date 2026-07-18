import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  RiVerifiedBadgeFill, RiMapPinLine, RiLink,
  RiCalendarLine, RiEditLine, RiFileTextLine
} from 'react-icons/ri';
import { fetchUser, fetchUserPosts, followUser } from '../redux/slices/usersSlice';
import { updateFollowStatus } from '../redux/slices/authSlice';
import { toast } from 'react-toastify';
import Avatar from '../components/common/Avatar';
import PostCard from '../components/posts/PostCard';
import Spinner from '../components/common/Spinner';
import EmptyState from '../components/common/EmptyState';
import EditProfileModal from '../components/profile/EditProfileModal';
import FollowersModal from '../components/profile/FollowersModal';
import { formatDate } from '../utils/dateUtils';
import { buildMediaUrl } from '../utils/formatUtils';

const ProfilePage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { profile, loading, userPosts, postsLoading, userPostsHasMore, userPostsPage } = useSelector((s) => s.users);
  const { user: currentUser } = useSelector((s) => s.auth);

  const [showEdit, setShowEdit] = useState(false);
  const [followersModal, setFollowersModal] = useState(null);

  const isOwner = currentUser?._id === profile?._id;
  const isFollowing = profile?.followers?.some(
    (f) => f._id === currentUser?._id || f === currentUser?._id
  );

  useEffect(() => {
    dispatch(fetchUser(id));
    dispatch(fetchUserPosts({ id, page: 1 }));
  }, [id]);

  const handleFollow = async () => {
    try {
      const result = await dispatch(followUser(profile._id)).unwrap();
      dispatch(updateFollowStatus({ userId: profile._id, following: result.following }));
      toast.success(result.following ? `Following @${profile.username}` : `Unfollowed @${profile.username}`);
    } catch {
      toast.error('Something went wrong');
    }
  };

  const loadMorePosts = () => {
    if (!postsLoading && userPostsHasMore) {
      dispatch(fetchUserPosts({ id, page: userPostsPage + 1 }));
    }
  };

  if (loading && !profile) return <Spinner center />;

  if (!profile) return (
    <EmptyState title="User not found" subtitle="This account may have been removed." />
  );

  const coverSrc = buildMediaUrl(profile.coverImage);

  return (
    <div>
      {/* Cover */}
      <div style={{ borderRadius: '20px 20px 0 0', overflow: 'hidden', border: '1px solid var(--border-color)', borderBottom: 'none' }}>
        <div style={{ height: 180, background: coverSrc ? 'none' : 'var(--accent-gradient)' }}>
          {coverSrc && <img src={coverSrc} alt="cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
        </div>
      </div>

      {/* Profile info card */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderTop: 'none', borderRadius: '0 0 20px 20px', padding: '0 24px 24px', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 }}>
          <div style={{ marginTop: -42 }}>
            <div style={{ border: '4px solid var(--bg-card)', borderRadius: '50%', display: 'inline-block' }}>
              <Avatar user={profile} size={84} />
            </div>
          </div>
          <div style={{ paddingTop: 16 }}>
            {isOwner ? (
              <button className="btn-outline-custom" onClick={() => setShowEdit(true)}>
                <RiEditLine /> Edit Profile
              </button>
            ) : (
              <button className={`btn-follow ${isFollowing ? 'btn-following' : ''}`} onClick={handleFollow}>
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 2 }}>
            <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.3rem', color: 'var(--text-primary)', margin: 0 }}>{profile.name}</h1>
            {profile.isVerified && <RiVerifiedBadgeFill style={{ color: 'var(--accent)', fontSize: '1.1rem' }} />}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>@{profile.username}</p>
        </div>

        {profile.bio && <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 14 }}>{profile.bio}</p>}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 20px', color: 'var(--text-muted)', fontSize: '0.84rem', marginBottom: 18 }}>
          {profile.location && <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><RiMapPinLine />{profile.location}</span>}
          {profile.website && (
            <a href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--accent)' }}>
              <RiLink />{profile.website.replace(/https?:\/\//, '')}
            </a>
          )}
          {profile.createdAt && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><RiCalendarLine />Joined {formatDate(profile.createdAt)}</span>
          )}
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 24 }}>
          {[
            { label: 'Posts', value: userPosts.length, onClick: null },
            { label: 'Followers', value: profile.followers?.length || 0, onClick: () => setFollowersModal('followers') },
            { label: 'Following', value: profile.following?.length || 0, onClick: () => setFollowersModal('following') },
          ].map(({ label, value, onClick }) => (
            <button
              key={label}
              onClick={onClick}
              style={{ background: 'none', border: 'none', cursor: onClick ? 'pointer' : 'default', textAlign: 'center', padding: 0 }}
            >
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Posts */}
      {postsLoading && userPosts.length === 0 ? (
        <Spinner center />
      ) : userPosts.length === 0 ? (
        <EmptyState icon={<RiFileTextLine />} title="No posts yet" subtitle={isOwner ? 'Share your first post!' : `${profile.name} hasn't posted yet.`} />
      ) : (
        <>
          {userPosts.map((post) => <PostCard key={post._id} post={post} />)}
          {userPostsHasMore && (
            <div style={{ textAlign: 'center', padding: 16 }}>
              <button className="btn-outline-custom" onClick={loadMorePosts} disabled={postsLoading}>
                {postsLoading ? 'Loading...' : 'Load more posts'}
              </button>
            </div>
          )}
        </>
      )}

      {showEdit && <EditProfileModal onClose={() => setShowEdit(false)} />}
      <FollowersModal isOpen={followersModal === 'followers'} onClose={() => setFollowersModal(null)} users={profile.followers || []} title={`Followers (${profile.followers?.length || 0})`} />
      <FollowersModal isOpen={followersModal === 'following'} onClose={() => setFollowersModal(null)} users={profile.following || []} title={`Following (${profile.following?.length || 0})`} />
    </div>
  );
};

export default ProfilePage;
