/**
 * Format a number with K/M suffix (e.g. 1200 -> 1.2K)
 */
export const formatCount = (num) => {
  if (!num && num !== 0) return '0';
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
};

/**
 * Truncate text to maxLength, appending '...'
 */
export const truncate = (text, maxLength = 100) => {
  if (!text) return '';
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
};

/**
 * Extract hashtags from post content
 */
export const extractHashtags = (text) => {
  if (!text) return [];
  const matches = text.match(/#(\w+)/g) || [];
  return matches.map((t) => t.slice(1).toLowerCase());
};

/**
 * Build a full URL from a relative path (for uploads)
 */
export const buildMediaUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || '';
  return `${base}${path}`;
};

/**
 * Generate avatar initials from a name
 */
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

/**
 * Validate an email address
 */
export const isValidEmail = (email) =>
  /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email);

/**
 * Validate a username
 */
export const isValidUsername = (username) =>
  /^[a-zA-Z0-9_]{3,30}$/.test(username);
