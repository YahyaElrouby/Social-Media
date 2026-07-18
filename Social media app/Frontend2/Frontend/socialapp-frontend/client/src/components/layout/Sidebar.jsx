import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  RiHomeLine, RiHomeFill, RiCompassLine, RiCompassFill,
  RiNotificationLine, RiNotification3Fill, RiBookmarkLine, RiBookmarkFill,
  RiSearchLine, RiSettings3Line, RiUser3Line, RiLogoutBoxLine, RiQuillPenLine
} from 'react-icons/ri';
import { logout } from '../../redux/slices/authSlice';
import Avatar from '../common/Avatar';
import CreatePostModal from '../posts/CreatePostModal';
import { useState } from 'react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: <RiHomeLine />, activeIcon: <RiHomeFill /> },
  { to: '/explore', label: 'Explore', icon: <RiCompassLine />, activeIcon: <RiCompassFill /> },
  { to: '/search', label: 'Search', icon: <RiSearchLine />, activeIcon: <RiSearchLine /> },
  { to: '/notifications', label: 'Notifications', icon: <RiNotificationLine />, activeIcon: <RiNotification3Fill />, badge: true },
  { to: '/bookmarks', label: 'Bookmarks', icon: <RiBookmarkLine />, activeIcon: <RiBookmarkFill /> },
  { to: '/settings', label: 'Settings', icon: <RiSettings3Line />, activeIcon: <RiSettings3Line /> },
];

const Sidebar = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { unreadCount } = useSelector((s) => s.notifications);
  const [showCreatePost, setShowCreatePost] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <>
      <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`}>
        {/* User profile mini */}
        <NavLink
          to={`/profile/${user?.username}`}
          className="user-card"
          style={{ textDecoration: 'none', marginBottom: '8px', borderRadius: '14px' }}
          onClick={onClose}
        >
          <Avatar user={user} size={40} />
          <div className="user-card-info">
            <div className="user-card-name truncate">{user?.name}</div>
            <div className="user-card-handle">@{user?.username}</div>
          </div>
        </NavLink>

        <hr className="divider" style={{ margin: '8px 0 12px' }} />

        {/* Nav items */}
        {NAV_ITEMS.map(({ to, label, icon, activeIcon, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            {({ isActive }) => (
              <>
                {isActive ? activeIcon : icon}
                {label}
                {badge && unreadCount > 0 && (
                  <span className="badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
                )}
              </>
            )}
          </NavLink>
        ))}

        <NavLink
          to={`/profile/${user?.username}`}
          className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <RiUser3Line /> Profile
        </NavLink>

        <div style={{ flex: 1 }} />

        {/* Create post button */}
        <button
          className="btn-primary-custom"
          style={{ width: '100%', justifyContent: 'center', marginTop: '12px', borderRadius: '14px' }}
          onClick={() => setShowCreatePost(true)}
        >
          <RiQuillPenLine /> New Post
        </button>

        {/* Logout */}
        <button className="sidebar-item" onClick={handleLogout} style={{ marginTop: '8px', color: 'var(--danger)' }}>
          <RiLogoutBoxLine /> Logout
        </button>
      </aside>

      {showCreatePost && <CreatePostModal onClose={() => setShowCreatePost(false)} />}
    </>
  );
};

export default Sidebar;
