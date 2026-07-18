import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../redux/slices/authSlice';
import { toast } from 'react-toastify';
import { RiEyeLine, RiEyeOffLine, RiMailLine, RiLockLine, RiUserLine, RiAtLine } from 'react-icons/ri';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);

  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (error) { toast.error(error); dispatch(clearError()); }
  }, [error]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.username.trim()) e.username = 'Username is required';
    else if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username)) e.username = '3-30 chars, letters/numbers/underscore only';
    if (!form.email.trim()) e.email = 'Email is required';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'At least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await dispatch(registerUser(form)).unwrap();
      toast.success('Welcome to Pulse!');
      navigate('/');
    } catch {}
  };

  const fields = [
    { name: 'name', label: 'Full Name', placeholder: 'John Doe', icon: <RiUserLine />, type: 'text' },
    { name: 'username', label: 'Username', placeholder: 'johndoe', icon: <RiAtLine />, type: 'text' },
    { name: 'email', label: 'Email', placeholder: 'your@email.com', icon: <RiMailLine />, type: 'email' },
  ];

  return (
    <div className="auth-container">
      <div className="auth-visual">
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '4rem', marginBottom: 16 }}>✦</div>
          <h1 className="auth-visual-title">Join Pulse</h1>
          <p className="auth-visual-subtitle">Your voice matters. Start sharing today.</p>
        </div>
      </div>

      <div className="auth-form-side">
        <div style={{ width: '100%' }}>
          <h1 className="auth-form-title">Create account ✨</h1>
          <p className="auth-form-subtitle">Join thousands of people on Pulse</p>

          <form onSubmit={handleSubmit}>
            {fields.map(({ name, label, placeholder, icon, type }) => (
              <div key={name} className="input-group-custom">
                <label className="input-label">{label}</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '1rem' }}>{icon}</span>
                  <input
                    name={name}
                    type={type}
                    className="input-custom"
                    placeholder={placeholder}
                    value={form[name]}
                    onChange={handleChange}
                    style={{ paddingLeft: 40, borderColor: errors[name] ? 'var(--danger)' : undefined }}
                    autoComplete={name}
                  />
                </div>
                {errors[name] && <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: 4 }}>{errors[name]}</p>}
              </div>
            ))}

            <div className="input-group-custom">
              <label className="input-label">Password</label>
              <div style={{ position: 'relative' }}>
                <RiLockLine style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '1rem' }} />
                <input
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  className="input-custom"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  style={{ paddingLeft: 40, paddingRight: 44, borderColor: errors.password ? 'var(--danger)' : undefined }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}>
                  {showPass ? <RiEyeOffLine /> : <RiEyeLine />}
                </button>
              </div>
              {errors.password && <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: 4 }}>{errors.password}</p>}
            </div>

            <button type="submit" className="btn-primary-custom" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: '1rem', marginTop: 8 }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
