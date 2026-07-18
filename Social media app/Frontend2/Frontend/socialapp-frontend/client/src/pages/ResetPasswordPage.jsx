import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authAPI } from '../services/api';
import { loginUser } from '../redux/slices/authSlice';
import { toast } from 'react-toastify';
import { RiLockLine, RiEyeLine, RiEyeOffLine } from 'react-icons/ri';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (password !== confirm) { toast.error('Passwords do not match'); return; }

    setLoading(true);
    try {
      const { data } = await authAPI.resetPassword(token, password);
      toast.success('Password reset! Logging you in...');
      // Store the returned token and redirect
      localStorage.setItem('user', JSON.stringify(data));
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset link is invalid or expired');
    } finally {
      setLoading(false);
    }
  };

  const strength = password.length === 0 ? 0
    : password.length < 6 ? 1
    : password.length < 10 ? 2
    : 3;

  const strengthColors = ['', '#f74f67', '#f7b731', '#22d4a0'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Strong'];

  return (
    <div className="auth-container">
      <div className="auth-visual">
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '4rem', marginBottom: 16 }}>🔑</div>
          <h1 className="auth-visual-title">New Password</h1>
          <p className="auth-visual-subtitle">Choose a strong password to protect your account.</p>
        </div>
      </div>

      <div className="auth-form-side">
        <div style={{ width: '100%' }}>
          <h1 className="auth-form-title">Set new password</h1>
          <p className="auth-form-subtitle">Must be at least 6 characters</p>

          <form onSubmit={handleSubmit}>
            <div className="input-group-custom">
              <label className="input-label">New Password</label>
              <div style={{ position: 'relative' }}>
                <RiLockLine style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-custom"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: 40, paddingRight: 44 }}
                  autoFocus
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  {showPass ? <RiEyeOffLine /> : <RiEyeLine />}
                </button>
              </div>
              {/* Strength bar */}
              {password.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                    {[1, 2, 3].map(i => (
                      <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= strength ? strengthColors[strength] : 'var(--border-color)', transition: 'background 0.3s' }} />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: strengthColors[strength] }}>{strengthLabels[strength]}</span>
                </div>
              )}
            </div>

            <div className="input-group-custom">
              <label className="input-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <RiLockLine style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-custom"
                  placeholder="Repeat your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  style={{
                    paddingLeft: 40,
                    borderColor: confirm && confirm !== password ? 'var(--danger)' : confirm && confirm === password ? 'var(--success)' : undefined,
                    
                  }}
                />
              </div>
              {confirm && confirm !== password && (
                <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: 4 }}>Passwords do not match</p>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary-custom"
              disabled={loading || !password || !confirm}
              style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: '1rem' }}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Remember it now? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
