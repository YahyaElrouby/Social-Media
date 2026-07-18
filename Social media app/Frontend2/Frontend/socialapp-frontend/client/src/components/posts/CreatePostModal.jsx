import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RiImageAddLine, RiCloseLine, RiSendPlaneFill, RiGlobalLine } from 'react-icons/ri';
import { createPost } from '../../redux/slices/postsSlice';
import { toast } from 'react-toastify';
import Avatar from '../common/Avatar';

const MAX_CHARS = 2000;

const CreatePostModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [visibility, setVisibility] = useState('public');
  const fileRef = useRef();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    fileRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !image) return;
    if (content.length > MAX_CHARS) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('content', content.trim());
    formData.append('visibility', visibility);
    if (image) formData.append('postImage', image);

    try {
      await dispatch(createPost(formData)).unwrap();
      toast.success('Post published!');
      onClose();
    } catch (err) {
      toast.error(err || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const charsLeft = MAX_CHARS - content.length;
  const charClass = charsLeft < 50 ? 'danger' : charsLeft < 200 ? 'warning' : '';

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'var(--bg-overlay)',
          zIndex: 1300,
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Modal */}
      <div style={{
        position: 'fixed',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '100%', maxWidth: 560,
        background: 'var(--bg-card)',
        borderRadius: '24px',
        border: '1px solid var(--border-color)',
        zIndex: 1400,
        padding: '24px',
        boxShadow: 'var(--shadow-lg)',
        maxHeight: '90vh',
        overflow: 'auto',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
            Create Post
          </h2>
          <button className="btn-ghost" onClick={onClose} style={{ padding: 6 }}>
            <RiCloseLine size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <Avatar user={user} size={44} />
            <div style={{ flex: 1 }}>
              {/* Visibility */}
              <div style={{ marginBottom: 8 }}>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '4px 10px',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    outline: 'none',
                  }}
                >
                  <option value="public">🌍 Public</option>
                  <option value="followers">👥 Followers</option>
                  <option value="private">🔒 Private</option>
                </select>
              </div>

              <textarea
                className="create-post-textarea"
                placeholder="What's on your mind?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                style={{ minHeight: 120 }}
                autoFocus
              />
            </div>
          </div>

          {/* Image preview */}
          {imagePreview && (
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <img
                src={imagePreview}
                alt="preview"
                style={{ width: '100%', borderRadius: 16, maxHeight: 300, objectFit: 'cover' }}
              />
              <button
                type="button"
                onClick={removeImage}
                style={{
                  position: 'absolute', top: 8, right: 8,
                  background: 'rgba(0,0,0,0.6)', color: 'white',
                  border: 'none', borderRadius: '50%',
                  width: 30, height: 30, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <RiCloseLine size={16} />
              </button>
            </div>
          )}

          {/* Footer actions */}
          <div className="create-post-actions">
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <input
                type="file"
                ref={fileRef}
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="btn-ghost"
                onClick={() => fileRef.current.click()}
                title="Add image"
              >
                <RiImageAddLine size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className={`char-counter ${charClass}`}>
                {charsLeft}
              </span>
              <button
                type="submit"
                className="btn-primary-custom"
                disabled={loading || (!content.trim() && !image) || content.length > MAX_CHARS}
                style={{ padding: '9px 20px' }}
              >
                {loading ? 'Publishing...' : (
                  <><RiSendPlaneFill /> Publish</>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default CreatePostModal;
