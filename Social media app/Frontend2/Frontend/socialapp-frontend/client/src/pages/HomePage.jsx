import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { clearPosts } from '../redux/slices/postsSlice';
import CreatePostInline from '../components/posts/CreatePostInline';
import PostFeed from '../components/posts/PostFeed';

const TABS = [
  { id: 'all', label: 'For You' },
  { id: 'feed', label: 'Following' },
];

const HomePage = () => {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('all');

  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    dispatch(clearPosts());
  };

  return (
    <div>
      {/* Tabs */}
      <div className="tabs-container" style={{ position: 'sticky', top: 'var(--navbar-height)', background: 'var(--bg-primary)', zIndex: 10, marginBottom: 0 }}>
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => handleTabChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ paddingTop: 16 }}>
        <CreatePostInline />
        <PostFeed key={activeTab} feed={activeTab === 'feed'} />
      </div>
    </div>
  );
};

export default HomePage;
