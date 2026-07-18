import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RiImageAddLine, RiCloseLine, RiSendPlaneFill } from 'react-icons/ri';
import { createPost } from '../../redux/slices/postsSlice';
import { toast } from 'react-toastify';
import Avatar from '../common/Avatar';

const MAX_CHARS = 2000;

const CreatePostInline = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const fileRef = useRef();

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Max 5MB'); return; }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !image) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('content', content.trim());
    if (image) fd.append('postImage', image);
    try {
      await dispatch(createPost(fd)).unwrap();
      setContent(''); setImage(null); setImagePreview(null); setFocused(false);
      toast.success('Posted!');
    } catch (err) {
      toast.error(err || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const charsLeft = MAX_CHARS - content.length;

  return (
    <div className="create-post-card" style={{ marginBottom: 16 }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', gap: 12 }}>
          <Avatar user={user} size={42} />
          <div style={{ flex: 1 }}>
            <textarea
              className="create-post-textarea"
              placeholder="Share something with the world..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={() => setFocused(true)}
              style={{ minHeight: focused ? 100 : 52, transition: 'min-height 0.2s' }}
            />
          </div>
        </div>

        {imagePreview && (
          <div style={{ position: 'relative', marginTop: 12, marginLeft: 54 }}>
            <img src={imagePreview} alt="preview" style={{ width: '100%', borderRadius: 14, maxHeight: 240, objectFit: 'cover' }} />
            <button
              type="button"
              onClick={() => { setImage(null); setImagePreview(null); fileRef.current.value = ''; }}
              style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', borderRadius: '50%', width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <RiCloseLine size={14} />
            </button>
          </div>
        )}

        {(focused || content || image) && (
          <div className="create-post-actions">
            <div style={{ display: 'flex', gap: 4 }}>
              <input type="file" ref={fileRef} accept="image/*" onChange={handleImage} style={{ display: 'none' }} />
              <button type="button" className="btn-ghost" onClick={() => fileRef.current.click()}>
                <RiImageAddLine size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className={`char-counter ${charsLeft < 50 ? 'danger' : charsLeft < 200 ? 'warning' : ''}`}>
                {charsLeft}
              </span>
              <button
                type="submit"
                className="btn-primary-custom"
                disabled={loading || (!content.trim() && !image) || content.length > MAX_CHARS}
                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
              >
                {loading ? '...' : <><RiSendPlaneFill size={15} /> Post</>}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default CreatePostInline;
