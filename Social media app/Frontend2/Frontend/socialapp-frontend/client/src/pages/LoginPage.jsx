import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../redux/slices/authSlice';
import { toast } from 'react-toastify';
import { RiEyeLine, RiEyeOffLine, RiMailLine, RiLockLine } from 'react-icons/ri';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (error) { toast.error(error); dispatch(clearError()); }
  }, [error]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill all fields'); return; }
    try {
      await dispatch(loginUser(form)).unwrap();
      navigate('/');
    } catch {}
  };

  return (
    <div className="auth-container container-fluid">
      {/* Visual side */}
      <div className="auth-visual">
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '4rem', marginBottom: 16 }}>✦</div>
          <h1 className="auth-visual-title">Pulse</h1>
          <p className="auth-visual-subtitle">Connect. Share. Inspire.</p>
          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {['🌍 Share your thoughts globally', '❤️ Connect with people you love', '🔔 Stay updated in real-time'].map(t => (
              <div key={t} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '12px 20px', color: 'white', fontSize: '0.95rem', backdropFilter: 'blur(8px)' }}>
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="auth-form-side">
        <div style={{ width: '100%' }}>
          <h1 className="auth-form-title">Welcome back 👋</h1>
          <p className="auth-form-subtitle">Sign in to your Pulse account</p>

          <form onSubmit={handleSubmit}>
            <div className="input-group-custom">
              <label className="input-label">Email</label>
              <div style={{ position: 'relative' }}>
                <RiMailLine style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '1rem' }} />
                <input
                  name="email"
                  type="email"
                  className="input-custom"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={handleChange}
                  style={{ paddingLeft: 40 }}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="input-group-custom">
              <label className="input-label">Password</label>
              <div style={{ position: 'relative' }}>
                <RiLockLine style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '1rem' }} />
                <input
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  className="input-custom"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  style={{ paddingLeft: 40, paddingRight: 44 }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
                >
                  {showPass ? <RiEyeOffLine /> : <RiEyeLine />}
                </button>
              </div>
            </div>

            <div style={{ textAlign: 'right', marginBottom: 24 }}>
              <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--accent)' }}>Forgot password?</Link>
            </div>

            <button type="submit" className="btn-primary-custom" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: '1rem' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
