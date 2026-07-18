import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px', background: 'var(--bg-primary)' }}>
    <div style={{ fontSize: '5rem', marginBottom: 16 }}>✦</div>
    <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '4rem', fontWeight: 800, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', marginBottom: 8 }}>404</h1>
    <h2 style={{ fontFamily: 'Sora, sans-serif', color: 'var(--text-primary)', marginBottom: 12 }}>Page not found</h2>
    <p style={{ color: 'var(--text-muted)', marginBottom: 32, maxWidth: 360 }}>
      The page you're looking for doesn't exist or has been moved.
    </p>
    <Link to="/" className="btn-primary-custom">Go Home</Link>
  </div>
);

export default NotFoundPage;
