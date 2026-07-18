import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPosts, clearPosts } from '../redux/slices/postsSlice';
import PostCard from '../components/posts/PostCard';
import { FeedSkeleton } from '../components/common/PostSkeleton';
import EmptyState from '../components/common/EmptyState';
import Spinner from '../components/common/Spinner';
import { RiCompassLine } from 'react-icons/ri';

const TRENDING_TAGS = ['webdev', 'javascript', 'react', 'nodejs', 'design', 'ai', 'tech', 'startup'];

const ExplorePage = () => {
  const dispatch = useDispatch();
  const { posts, loading, hasMore, currentPage } = useSelector((s) => s.posts);

  useEffect(() => {
    dispatch(clearPosts());
    dispatch(fetchPosts({ page: 1, feed: false }));
  }, []);

  const loadMore = () => {
    if (!loading && hasMore) {
      dispatch(fetchPosts({ page: currentPage + 1 }));
    }
  };

  return (
    <div>
      <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: 16 }}>
        Explore
      </h1>

      {/* Trending tags row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: 20 }}>
        {TRENDING_TAGS.map(tag => (
          <a
            key={tag}
            href={`/search?tag=${tag}`}
            style={{
              background: 'var(--accent-light)',
              color: 'var(--accent)',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '0.85rem',
              fontWeight: 600,
              textDecoration: 'none',
              border: '1px solid rgba(124, 106, 247, 0.2)',
            }}
          >
            #{tag}
          </a>
        ))}
      </div>

      {loading && posts.length === 0 ? (
        <FeedSkeleton count={4} />
      ) : posts.length === 0 ? (
        <EmptyState icon={<RiCompassLine />} title="Nothing to explore yet" subtitle="Check back soon for trending posts." />
      ) : (
        <>
          {posts.map(post => <PostCard key={post._id} post={post} />)}
          {hasMore && (
            <div style={{ textAlign: 'center', padding: 16 }}>
              <button className="btn-outline-custom" onClick={loadMore} disabled={loading}>
                {loading ? <Spinner size={18} /> : 'Load more'}
              </button>
            </div>
          )}
          {!hasMore && <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize: '0.85rem' }}>You've seen it all ✨</div>}
        </>
      )}
    </div>
  );
};

export default ExplorePage;
