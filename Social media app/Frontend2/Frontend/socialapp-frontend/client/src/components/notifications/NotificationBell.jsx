import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  RiNotificationLine, RiNotification3Fill,
  RiHeart3Fill, RiChat3Fill, RiUserFollowFill, RiMegaphoneFill,
  RiCheckDoubleLine,
} from 'react-icons/ri';
import { fetchNotifications, markAllAsRead } from '../../redux/slices/notificationsSlice';
import Avatar from '../common/Avatar';
import { formatDistanceToNow } from '../../utils/dateUtils';

const ICONS = {
  like: { icon: <RiHeart3Fill size={11} />, cls: 'like' },
  comment: { icon: <RiChat3Fill size={11} />, cls: 'comment' },
  follow: { icon: <RiUserFollowFill size={11} />, cls: 'follow' },
  mention: { icon: <RiMegaphoneFill size={11} />, cls: 'mention' },
};

const getText = (n) => {
  const name = n.sender?.name || 'Someone';
  switch (n.type) {
    case 'like': return `${name} liked your post`;
    case 'comment': return `${name} commented on your post`;
    case 'follow': return `${name} started following you`;
    default: return `${name} interacted with you`;
  }
};

const NotificationBell = () => {
  const dispatch = useDispatch();
  const { notifications, unreadCount } = useSelector((s) => s.notifications);
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const handler = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleOpen = () => {
    setOpen(!open);
    if (!open) dispatch(fetchNotifications());
  };

  return (
    <div style={{ position: 'relative' }} ref={ref}>
      <button className="btn-ghost" onClick={handleOpen} style={{ position: 'relative' }}>
        {unreadCount > 0
          ? <RiNotification3Fill size={20} style={{ color: 'var(--accent)' }} />
          : <RiNotificationLine size={20} />
        }
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            background: 'var(--danger)', color: 'white',
            borderRadius: '50%', width: 16, height: 16,
            fontSize: '0.6rem', fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--bg-card)',
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 'calc(100% + 8px)',
          width: 340, background: 'var(--bg-card)',
          border: '1px solid var(--border-color)', borderRadius: 18,
          boxShadow: 'var(--shadow-lg)', zIndex: 1200, overflow: 'hidden',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid var(--border-color)' }}>
            <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>Notifications</span>
            {unreadCount > 0 && (
              <button className="btn-ghost" style={{ fontSize: '0.78rem', padding: '4px 8px' }} onClick={() => dispatch(markAllAsRead())}>
                <RiCheckDoubleLine size={13} /> Mark all read
              </button>
            )}
          </div>

          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No notifications yet
              </div>
            ) : (
              notifications.slice(0, 10).map((n) => {
                const { icon, cls } = ICONS[n.type] || ICONS.mention;
                const linkTo = n.post ? `/post/${n.post._id || n.post}` : `/profile/${n.sender?.username}`;
                return (
                  <Link
                    key={n._id}
                    to={linkTo}
                    onClick={() => setOpen(false)}
                    className={`notification-item ${!n.read ? 'unread' : ''}`}
                    style={{ textDecoration: 'none', display: 'flex', padding: '12px 14px' }}
                  >
                    <div style={{ position: 'relative', flexShrink: 0, marginRight: 10 }}>
                      <Avatar user={n.sender} size={36} />
                      <span className={`notification-icon ${cls}`} style={{ position: 'absolute', bottom: -3, right: -3, width: 18, height: 18, fontSize: '0.6rem' }}>{icon}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="notification-text" style={{ fontSize: '0.83rem', margin: 0 }}>{getText(n)}</p>
                      <span className="notification-time">{formatDistanceToNow(n.createdAt)}</span>
                    </div>
                    {!n.read && <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 5 }} />}
                  </Link>
                );
              })
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            style={{ display: 'block', textAlign: 'center', padding: '12px', borderTop: '1px solid var(--border-color)', color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textDecoration: 'none' }}
          >
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
