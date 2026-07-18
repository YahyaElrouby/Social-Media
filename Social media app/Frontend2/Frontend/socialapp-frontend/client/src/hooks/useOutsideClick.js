import { useEffect, useRef } from 'react';

/**
 * Fires callback when a click occurs outside the returned ref element
 */
const useOutsideClick = (callback) => {
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        callback();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [callback]);

  return ref;
};

export default useOutsideClick;
