import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  RiSearchLine, RiMenuLine, RiSunLine, RiMoonLine,
  RiSettings3Line, RiLogoutBoxLine, RiUser3Line
} from 'react-icons/ri';
import { logout } from '../../redux/slices/authSlice';
import { toggleTheme } from '../../redux/slices/themeSlice';
import { globalSearch, clearResults } from '../../redux/slices/searchSlice';
import Avatar from '../common/Avatar';
import NotificationBell from '../notifications/NotificationBell';

const Navbar = ({ onMenuToggle }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { mode } = useSelector((s) => s.theme);
  const { globalResults } = useSelector((s) => s.search);

  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);
  const searchTimeout = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (!searchRef.current?.contains(e.target)) setShowDropdown(false);
      if (!userMenuRef.current?.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    clearTimeout(searchTimeout.current);
    if (val.trim().length > 1) {
      searchTimeout.current = setTimeout(() => {
        dispatch(globalSearch(val.trim()));
        setShowDropdown(true);
      }, 400);
    } else {
      setShowDropdown(false);
      dispatch(clearResults());
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowDropdown(false);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const hasResults = globalResults.users?.length > 0 || globalResults.posts?.length > 0;

  return (
    <nav className="navbar-custom">
      <button className="btn-ghost hide-desktop" onClick={onMenuToggle} style={{ padding: '8px' }}>
        <RiMenuLine size={22} />
      </button>

      <Link to="/" className="navbar-brand">Pulse</Link>

      {/* Search */}
      <div className="navbar-search hide-mobile" ref={searchRef}>
        <RiSearchLine className="search-icon" />
        <form onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Search people, posts..."
            value={searchQuery}
            onChange={handleSearch}
            onFocus={() => searchQuery.length > 1 && hasResults && setShowDropdown(true)}
          />
        </form>

        {showDropdown && hasResults && (
          <div className="search-dropdown">
            {globalResults.users?.length > 0 && (
              <>
                <div style={{ padding: '8px 16px 4px', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>People</div>
                {globalResults.users.map(u => (
                  <Link key={u._id} to={`/profile/${u.username}`} className="search-dropdown-item" onClick={() => { setShowDropdown(false); setSearchQuery(''); }}>
                    <Avatar user={u} size={32} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{u.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>@{u.username}</div>
                    </div>
                  </Link>
                ))}
              </>
            )}
            {globalResults.posts?.length > 0 && (
              <>
                <div style={{ padding: '8px 16px 4px', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Posts</div>
                {globalResults.posts.map(p => (
                  <Link key={p._id} to={`/post/${p._id}`} className="search-dropdown-item" onClick={() => { setShowDropdown(false); setSearchQuery(''); }}>
                    <Avatar user={p.user} size={32} />
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>{p.content}</div>
                  </Link>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* Right actions */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button className="btn-ghost" onClick={() => dispatch(toggleTheme())} title="Toggle theme">
          {mode === 'dark' ? <RiSunLine size={20} /> : <RiMoonLine size={20} />}
        </button>

        <NotificationBell />

        <div style={{ position: 'relative' }} ref={userMenuRef}>
          <button onClick={() => setShowUserMenu(!showUserMenu)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', borderRadius: '50%', display: 'flex' }}>
            <Avatar user={user} size={36} />
          </button>

          {showUserMenu && (
            <div className="dropdown-custom" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', zIndex: 1200 }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{user?.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>@{user?.username}</div>
              </div>
              <Link to={`/profile/${user?.username}`} className="dropdown-item-custom" onClick={() => setShowUserMenu(false)}>
                <RiUser3Line /> My Profile
              </Link>
              <Link to="/settings" className="dropdown-item-custom" onClick={() => setShowUserMenu(false)}>
                <RiSettings3Line /> Settings
              </Link>
              <button className="dropdown-item-custom danger" onClick={handleLogout}>
                <RiLogoutBoxLine /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
