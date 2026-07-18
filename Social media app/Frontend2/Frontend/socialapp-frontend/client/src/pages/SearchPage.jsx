import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { searchUsers, searchPosts, setQuery } from '../redux/slices/searchSlice';
import { RiSearchLine, RiVerifiedBadgeFill } from 'react-icons/ri';
import Avatar from '../components/common/Avatar';
import PostCard from '../components/posts/PostCard';
import Spinner from '../components/common/Spinner';
import EmptyState from '../components/common/EmptyState';

const TABS = ['All', 'People', 'Posts'];

const SearchPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { userResults, postResults, loading, query } = useSelector((s) => s.search);

  const [activeTab, setActiveTab] = useState('All');
  const [inputVal, setInputVal] = useState(searchParams.get('q') || '');
  const tag = searchParams.get('tag');

  useEffect(() => {
    const q = searchParams.get('q');
    const t = searchParams.get('tag');
    if (q) {
      dispatch(setQuery(q));
      dispatch(searchUsers({ q }));
      dispatch(searchPosts({ q }));
    } else if (t) {
      dispatch(searchPosts({ q: t }));
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    setSearchParams({ q: inputVal.trim() });
  };

  const searchTerm = searchParams.get('q') || (tag ? `#${tag}` : '');
  const hasResults = userResults.length > 0 || postResults.length > 0;

  return (
    <div>
      <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: 16 }}>Search</h1>

      {/* Search bar */}
      <form onSubmit={handleSearch} style={{ marginBottom: 20 }}>
        <div style={{ position: 'relative' }}>
          <RiSearchLine style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '1.1rem' }} />
          <input
            type="text"
            className="input-custom"
            placeholder="Search people, posts, tags..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            style={{ paddingLeft: 44, borderRadius: 24, fontSize: '1rem' }}
            autoFocus
          />
        </div>
      </form>

      {/* Tabs */}
      {searchTerm && (
        <div className="tabs-container" style={{ marginBottom: 16 }}>
          {TABS.map(t => (
            <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t}</button>
          ))}
        </div>
      )}

      {loading && <Spinner center />}

      {!loading && searchTerm && !hasResults && (
        <EmptyState icon={<RiSearchLine />} title={`No results for "${searchTerm}"`} subtitle="Try different keywords or check the spelling." />
      )}

      {!loading && searchTerm && (
        <>
          {/* People */}
          {(activeTab === 'All' || activeTab === 'People') && userResults.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              {activeTab === 'All' && <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 12 }}>People</h2>}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 18, overflow: 'hidden' }}>
                {userResults.map(u => (
                  <Link key={u._id} to={`/profile/${u.username}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', textDecoration: 'none', borderBottom: '1px solid var(--border-color)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Avatar user={u} size={46} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{u.name}</span>
                        {u.isVerified && <RiVerifiedBadgeFill size={13} style={{ color: 'var(--accent)' }} />}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>@{u.username}</div>
                      {u.bio && <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: 2 }} className="truncate">{u.bio}</div>}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', flexShrink: 0 }}>{u.followers?.length || 0} followers</div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Posts */}
          {(activeTab === 'All' || activeTab === 'Posts') && postResults.length > 0 && (
            <div>
              {activeTab === 'All' && <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 12 }}>Posts</h2>}
              {postResults.map(p => <PostCard key={p._id} post={p} />)}
            </div>
          )}
        </>
      )}

      {/* Default state */}
      {!searchTerm && !loading && (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🔍</div>
          <h2 style={{ fontFamily: 'Sora, sans-serif', color: 'var(--text-secondary)', marginBottom: 8 }}>Discover content</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Search for people, posts, and trending topics</p>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
