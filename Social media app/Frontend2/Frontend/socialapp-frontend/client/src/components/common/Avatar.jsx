import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || '';

const Avatar = ({ user, size = 40, style = {} }) => {
  const [imgError, setImgError] = useState(false);

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const getColor = (username) => {
    const colors = [
      'linear-gradient(135deg, #7c6af7, #f767a0)',
      'linear-gradient(135deg, #f767a0, #ff9a3c)',
      'linear-gradient(135deg, #22d4a0, #4fc3f7)',
      'linear-gradient(135deg, #f7b731, #f74f67)',
      'linear-gradient(135deg, #4fc3f7, #7c6af7)',
    ];
    if (!username) return colors[0];
    const idx = username.charCodeAt(0) % colors.length;
    return colors[idx];
  };

  const avatarSrc = user?.avatar
    ? (user.avatar.startsWith('http') ? user.avatar : `${API_URL}${user.avatar}`)
    : null;

  if (avatarSrc && !imgError) {
    return (
      <img
        src={avatarSrc}
        alt={user?.name || 'avatar'}
        className="avatar"
        width={size}
        height={size}
        style={{ width: size, height: size, objectFit: 'cover', borderRadius: '50%', flexShrink: 0, ...style }}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div
      className="avatar-placeholder"
      style={{
        width: size,
        height: size,
        background: getColor(user?.username),
        fontSize: size * 0.38,
        flexShrink: 0,
        ...style,
      }}
    >
      {getInitials(user?.name)}
    </div>
  );
};

export default Avatar;
