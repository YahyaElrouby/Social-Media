import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RiCloseLine, RiCameraLine } from 'react-icons/ri';
import { updateProfile } from '../../redux/slices/authSlice';
import { toast } from 'react-toastify';
import Avatar from '../common/Avatar';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || '';

const EditProfileModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);

  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    website: user?.website || '',
    location: user?.location || '',
  });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  const avatarRef = useRef();
  const coverRef = useRef();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) { setAvatar(file); setAvatarPreview(URL.createObjectURL(file)); }
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) { setCoverImage(file); setCoverPreview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (avatar) fd.append('avatar', avatar);
    if (coverImage) fd.append('coverImage', coverImage);

    try {
      await dispatch(updateProfile({ id: user._id, formData: fd })).unwrap();
      toast.success('Profile updated!');
      onClose();
    } catch (err) {
      toast.error(err || 'Update failed');
    }
  };

  const coverSrc = coverPreview || (user?.coverImage ? `${API_URL}${user.coverImage}` : null);

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'var(--bg-overlay)', zIndex: 1300, backdropFilter: 'blur(4px)' }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        width: '100%', maxWidth: 520,
        background: 'var(--bg-card)', borderRadius: 24,
        border: '1px solid var(--border-color)',
        zIndex: 1400, boxShadow: 'var(--shadow-lg)',
        maxHeight: '90vh', overflow: 'auto',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.1rem', color: 'var(--text-primary)' }}>Edit Profile</h2>
          <button className="btn-ghost" onClick={onClose}><RiCloseLine size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 24 }}>
          {/* Cover image */}
          <div
            style={{ height: 140, borderRadius: 16, background: coverSrc ? 'none' : 'var(--accent-gradient)', marginBottom: 50, position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
            onClick={() => coverRef.current.click()}
          >
            {coverSrc && <img src={coverSrc} alt="cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
              <RiCameraLine size={24} color="white" />
            </div>
            <input ref={coverRef} type="file" accept="image/*" onChange={handleCoverChange} style={{ display: 'none' }} />

            {/* Avatar over cover */}
            <div
              style={{ position: 'absolute', bottom: -40, left: 20, cursor: 'pointer' }}
              onClick={(e) => { e.stopPropagation(); avatarRef.current.click(); }}
            >
              <div style={{ position: 'relative' }}>
                {avatarPreview
                  ? <img src={avatarPreview} alt="avatar" style={{ width: 76, height: 76, borderRadius: '50%', objectFit: 'cover', border: '4px solid var(--bg-card)' }} />
                  : <Avatar user={user} size={76} style={{ border: '4px solid var(--bg-card)' }} />
                }
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <RiCameraLine size={18} color="white" />
                </div>
              </div>
              <input ref={avatarRef} type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
            </div>
          </div>

          {/* Form fields */}
          {[
            { name: 'name', label: 'Name', placeholder: 'Your full name', maxLength: 50 },
            { name: 'bio', label: 'Bio', placeholder: 'Tell the world about yourself', maxLength: 200 },
            { name: 'website', label: 'Website', placeholder: 'https://yoursite.com', maxLength: 100 },
            { name: 'location', label: 'Location', placeholder: 'City, Country', maxLength: 60 },
          ].map(({ name, label, placeholder, maxLength }) => (
            <div key={name} className="input-group-custom">
              <label className="input-label">{label}</label>
              {name === 'bio' ? (
                <textarea
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  maxLength={maxLength}
                  className="input-custom"
                  rows={3}
                  style={{ resize: 'vertical' }}
                />
              ) : (
                <input
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  maxLength={maxLength}
                  className="input-custom"
                />
              )}
              <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {form[name].length}/{maxLength}
              </div>
            </div>
          ))}

          <button type="submit" className="btn-primary-custom" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </>
  );
};

export default EditProfileModal;
