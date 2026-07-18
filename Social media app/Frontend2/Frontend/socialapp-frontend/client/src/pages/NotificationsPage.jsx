import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  RiHeart3Fill, RiChat3Fill, RiUserFollowFill,
  RiMegaphoneFill, RiCheckDoubleLine, RiDeleteBinLine,
} from 'react-icons/ri';
import {
  fetchNotifications,
  markAsRead,
  markAllAsRead,
} from '../redux/slices/notificationsSlice';
import { notificationsAPI } from '../services/api';
import { toast } from 'react-toastify';
import Avatar from '../components/common/Avatar';
import Spinner from '../components/common/Spinner';
import EmptyState from '../components/common/EmptyState';
import { formatDistanceToNow } from '../utils/dateUtils';
import { useSelector as useAppSelector, useDispatch as useAppDispatch } from 'react-redux';

const ICONS = {
  like:    { icon: <RiHeart3Fill />,      cls: 'like' },
  comment: { icon: <RiChat3Fill />,       cls: 'comment' },
  follow:  { icon: <RiUserFollowFill />,  cls: 'follow' },
  mention: { icon: <RiMegaphoneFill />,   cls: 'mention' },
  repost:  { icon: <RiMegaphoneFill />,   cls: 'mention' },
};

const getText = (n) => {
  const name = n.sender?.name || 'Someone';
  switch (n.type) {
    case 'like':    return `${name} liked your post`;
    case 'comment': return `${name} commented on your post`;
    case 'follow':  return `${name} started following you`;
    case 'mention': return `${name} mentioned you in a post`;
    case 'repost':  return `${name} reposted your post`;
    default:        return `${name} interacted with you`;
  }
};

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { notifications, loading, unreadCount } = useSelector((s) => s.notifications);

  useEffect(() => { dispatch(fetchNotifications()); }, []);

  const handleRead = (id, read) => {
    if (!read) dispatch(markAsRead(id));
  };

  const handleDelete = async (e, id) => {
    e.preventDefault();   // don't follow Link
    e.stopPropagation();
    try {
      await notificationsAPI.delete(id);
      // Re-fetch to sync state cleanly
      dispatch(fetchNotifications());
      toast.success('Notification deleted');
    } catch {
      toast.error('Failed to delete notification');
    }
  };

  if (loading) return <Spinner center />;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.3rem', color: 'var(--text-primary)', margin: 0 }}>
          Notifications
          {unreadCount > 0 && (
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 400, marginLeft: 8 }}>
              ({unreadCount} unread)
            </span>
          )}
        </h1>

        {unreadCount > 0 && (
          <button
            className="btn-ghost"
            onClick={() => dispatch(markAllAsRead())}
            style={{ fontSize: '0.85rem', gap: 6 }}
          >
            <RiCheckDoubleLine /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon="🔔"
          title="No notifications yet"
          subtitle="When people like, comment, or follow you, it'll show here."
        />
      ) : (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 20, overflow: 'hidden' }}>
          {notifications.map((n) => {
            const { icon, cls } = ICONS[n.type] || ICONS.mention;
            const linkTo = n.post
              ? `/post/${n.post._id || n.post}`
              : `/profile/${n.sender?.username}`;

            return (
              <Link
                key={n._id}
                to={linkTo}
                className={`notification-item ${!n.read ? 'unread' : ''}`}
                style={{ display: 'flex', textDecoration: 'none', alignItems: 'flex-start' }}
                onClick={() => handleRead(n._id, n.read)}
              >
                {/* Avatar + type badge */}
                <div style={{ position: 'relative', flexShrink: 0, marginRight: 12 }}>
                  <Avatar user={n.sender} size={44} />
                  <span
                    className={`notification-icon ${cls}`}
                    style={{ position: 'absolute', bottom: -3, right: -3, width: 20, height: 20, fontSize: '0.7rem' }}
                  >
                    {icon}
                  </span>
                </div>

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="notification-text" style={{ margin: '0 0 2px' }}>{getText(n)}</p>
                  {n.post?.content && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0 0 2px' }} className="truncate">
                      "{n.post.content}"
                    </p>
                  )}
                  <span className="notification-time">{formatDistanceToNow(n.createdAt)}</span>
                </div>

                {/* Right side: unread dot + delete */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, paddingLeft: 8 }}>
                  {!n.read && (
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
                  )}
                  <button
                    onClick={(e) => handleDelete(e, n._id)}
                    title="Delete notification"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'var(--text-muted)', padding: '4px',
                      borderRadius: 8, display: 'flex', alignItems: 'center',
                      opacity: 0.6, transition: 'opacity 0.15s, color 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.opacity = 1; e.currentTarget.style.color = 'var(--danger)'; }}
                    onMouseLeave={e => { e.currentTarget.style.opacity = 0.6; e.currentTarget.style.color = 'var(--text-muted)'; }}
                  >
                    <RiDeleteBinLine size={15} />
                  </button>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
