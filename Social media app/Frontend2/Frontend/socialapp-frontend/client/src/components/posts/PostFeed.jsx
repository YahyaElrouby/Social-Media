import { useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPosts } from '../../redux/slices/postsSlice';
import PostCard from './PostCard';
import { FeedSkeleton } from '../common/PostSkeleton';
import EmptyState from '../common/EmptyState';
import Spinner from '../common/Spinner';
import { RiFileTextLine } from 'react-icons/ri';

const PostFeed = ({ feed = false }) => {
  const dispatch = useDispatch();
  const { posts, loading, hasMore, currentPage } = useSelector((s) => s.posts);
  const observer = useRef();

  useEffect(() => {
    dispatch(fetchPosts({ page: 1, feed }));
  }, [feed]);

  // Infinite scroll sentinel
  const lastPostRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          dispatch(fetchPosts({ page: currentPage + 1, feed }));
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore, currentPage, feed]
  );

  if (loading && posts.length === 0) return <FeedSkeleton count={4} />;

  if (!loading && posts.length === 0) {
    return (
      <EmptyState
        icon={<RiFileTextLine />}
        title="No posts yet"
        subtitle={feed ? "Follow some people to see their posts here." : "Be the first to share something!"}
      />
    );
  }

  return (
    <div>
      {posts.map((post, i) => {
        const isLast = i === posts.length - 1;
        return (
          <div key={post._id} ref={isLast ? lastPostRef : null}>
            <PostCard post={post} />
          </div>
        );
      })}

      {loading && posts.length > 0 && <Spinner center />}

      {!hasMore && posts.length > 0 && (
        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          You've reached the end ✨
        </div>
      )}
    </div>
  );
};

export default PostFeed;
