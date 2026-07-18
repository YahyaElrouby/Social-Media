import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../redux/slices/themeSlice';
import { logout } from '../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { RiSunLine, RiMoonLine, RiLogoutBoxLine, RiShieldLine, RiNotificationLine, RiUserLine } from 'react-icons/ri';
import Avatar from '../components/common/Avatar';

const SettingsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode } = useSelector((s) => s.theme);
  const { user } = useSelector((s) => s.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const Section = ({ title, children }) => (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 18, overflow: 'hidden', marginBottom: 16 }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
        {title}
      </div>
      {children}
    </div>
  );

  const SettingRow = ({ icon, label, description, action }) => (
    <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', gap: 14, borderBottom: '1px solid var(--border-color)' }}>
      <div style={{ color: 'var(--accent)', fontSize: '1.2rem', flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{label}</div>
        {description && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{description}</div>}
      </div>
      {action}
    </div>
  );

  return (
    <div>
      <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: 20 }}>Settings</h1>

      {/* Profile summary */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 18, padding: 20, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Avatar user={user} size={56} />
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1rem' }}>{user?.name}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>@{user?.username}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{user?.email}</div>
        </div>
        <button className="btn-outline-custom" style={{ marginLeft: 'auto' }} onClick={() => navigate(`/profile/${user?.username}`)}>
          <RiUserLine /> View Profile
        </button>
      </div>

      <Section title="Appearance">
        <SettingRow
          icon={mode === 'dark' ? <RiMoonLine /> : <RiSunLine />}
          label="Theme"
          description={`Currently using ${mode} mode`}
          action={
            <div
              onClick={() => dispatch(toggleTheme())}
              style={{
                width: 48, height: 26, borderRadius: 13,
                background: mode === 'dark' ? 'var(--accent)' : 'var(--border-color)',
                cursor: 'pointer', position: 'relative', transition: 'background 0.3s',
                flexShrink: 0,
              }}
            >
              <div style={{
                position: 'absolute', top: 3,
                left: mode === 'dark' ? 25 : 3,
                width: 20, height: 20, borderRadius: '50%',
                background: 'white', transition: 'left 0.3s',
                boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
              }} />
            </div>
          }
        />
      </Section>

      <Section title="Notifications">
        <SettingRow icon={<RiNotificationLine />} label="Push Notifications" description="Get notified about likes, comments, and follows" action={
          <div style={{ width: 48, height: 26, borderRadius: 13, background: 'var(--accent)', cursor: 'pointer', position: 'relative' }}>
            <div style={{ position: 'absolute', top: 3, left: 25, width: 20, height: 20, borderRadius: '50%', background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
          </div>
        } />
      </Section>

      <Section title="Privacy & Security">
        <SettingRow icon={<RiShieldLine />} label="Account Privacy" description="Your account is currently public" action={
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-input)', padding: '4px 10px', borderRadius: 8 }}>Public</span>
        } />
      </Section>

      <Section title="Account">
        <div style={{ borderBottom: 'none' }}>
          <SettingRow
            icon={<RiLogoutBoxLine style={{ color: 'var(--danger)' }} />}
            label={<span style={{ color: 'var(--danger)' }}>Sign Out</span>}
            description="Sign out of your Pulse account"
            action={
              <button className="btn-ghost" onClick={handleLogout} style={{ color: 'var(--danger)', border: '1px solid var(--danger)', borderRadius: 10, padding: '6px 14px', fontSize: '0.85rem' }}>
                Sign Out
              </button>
            }
          />
        </div>
      </Section>

      <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
        Pulse v1.0.0 · Made with ❤️
      </div>
    </div>
  );
};

export default SettingsPage;
