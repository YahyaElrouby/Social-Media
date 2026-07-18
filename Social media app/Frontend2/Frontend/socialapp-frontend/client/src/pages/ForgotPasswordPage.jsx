import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';
import { RiMailLine, RiArrowLeftLine } from 'react-icons/ri';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) { toast.error('Please enter your email'); return; }
    setLoading(true);
    try {
      await authAPI.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-visual">
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '4rem', marginBottom: 16 }}>🔐</div>
          <h1 className="auth-visual-title">Forgot Password?</h1>
          <p className="auth-visual-subtitle">No worries — we'll send you reset instructions.</p>
        </div>
      </div>

      <div className="auth-form-side">
        <div style={{ width: '100%' }}>
          {sent ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>📧</div>
              <h2 style={{ fontFamily: 'Sora, sans-serif', color: 'var(--text-primary)', marginBottom: 12 }}>Check your email</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 32, lineHeight: 1.6 }}>
                We sent a password reset link to <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>.
                Check your inbox (and spam folder).
              </p>
              <Link to="/login" className="btn-primary-custom" style={{ justifyContent: 'center', width: '100%' }}>
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost" style={{ marginBottom: 24, padding: 0, color: 'var(--text-muted)' }}>
                <RiArrowLeftLine /> Back to login
              </Link>
              <h1 className="auth-form-title">Reset password</h1>
              <p className="auth-form-subtitle">Enter the email linked to your account</p>

              <form onSubmit={handleSubmit}>
                <div className="input-group-custom">
                  <label className="input-label">Email address</label>
                  <div style={{ position: 'relative' }}>
                    <RiMailLine style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="email"
                      className="input-custom"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ paddingLeft: 40 }}
                      autoFocus
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary-custom"
                  disabled={loading}
                  style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: '1rem' }}
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
