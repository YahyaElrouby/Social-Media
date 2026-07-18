const PostSkeleton = () => (
  <div className="post-card" style={{ marginBottom: 16 }}>
    <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
      <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%', flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 12, width: '25%' }} />
      </div>
    </div>
    <div className="skeleton" style={{ height: 14, marginBottom: 8 }} />
    <div className="skeleton" style={{ height: 14, width: '80%', marginBottom: 8 }} />
    <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 16 }} />
    <div style={{ display: 'flex', gap: 16 }}>
      <div className="skeleton" style={{ height: 32, width: 64, borderRadius: 8 }} />
      <div className="skeleton" style={{ height: 32, width: 64, borderRadius: 8 }} />
      <div className="skeleton" style={{ height: 32, width: 64, borderRadius: 8 }} />
    </div>
  </div>
);

export const FeedSkeleton = ({ count = 3 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => <PostSkeleton key={i} />)}
  </>
);

export default PostSkeleton;
