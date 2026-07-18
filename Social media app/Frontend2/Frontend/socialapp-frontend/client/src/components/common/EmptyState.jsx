const EmptyState = ({ icon, title, subtitle, action }) => (
  <div className="empty-state">
    {icon && <div style={{ fontSize: '3.5rem', marginBottom: 16, opacity: 0.35 }}>{icon}</div>}
    <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
      {title}
    </h3>
    {subtitle && (
      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: 320, textAlign: 'center' }}>
        {subtitle}
      </p>
    )}
    {action && <div style={{ marginTop: 20 }}>{action}</div>}
  </div>
);

export default EmptyState;
