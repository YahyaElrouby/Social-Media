import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RiArrowLeftLine } from 'react-icons/ri';
import { postsAPI } from '../services/api';
import PostCard from '../components/posts/PostCard';
import Spinner from '../components/common/Spinner';
import EmptyState from '../components/common/EmptyState';

const PostDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { posts } = useSelector((s) => s.posts);
  const [post, setPost] = useState(posts.find(p => p._id === id) || null);
  const [loading, setLoading] = useState(!post);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!post) {
      setLoading(true);
      postsAPI.getById(id)
        .then(({ data }) => setPost(data))
        .catch(() => setError('Post not found'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) return <Spinner center />;
  if (error || !post) return <EmptyState title="Post not found" subtitle="This post may have been deleted." />;

  return (
    <div>
      <button
        className="btn-ghost"
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16, gap: 8 }}
      >
        <RiArrowLeftLine /> Back
      </button>

      <PostCard post={post} showComments={true} />
    </div>
  );
};

export default PostDetailPage;
