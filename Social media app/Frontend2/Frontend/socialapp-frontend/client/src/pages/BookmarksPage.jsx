import { useEffect, useState } from 'react';
import { RiBookmarkLine } from 'react-icons/ri';
import { usersAPI } from '../services/api';
import PostCard from '../components/posts/PostCard';
import Spinner from '../components/common/Spinner';
import EmptyState from '../components/common/EmptyState';

const BookmarksPage = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersAPI.getBookmarks()
      .then(({ data }) => setBookmarks(data.bookmarks || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner center />;

  return (
    <div>
      <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: 20 }}>
        Bookmarks
      </h1>

      {bookmarks.length === 0 ? (
        <EmptyState
          icon={<RiBookmarkLine />}
          title="No bookmarks yet"
          subtitle="Save posts to read them later. Tap the bookmark icon on any post."
        />
      ) : (
        bookmarks.map(post => <PostCard key={post._id} post={post} />)
      )}
    </div>
  );
};

export default BookmarksPage;
