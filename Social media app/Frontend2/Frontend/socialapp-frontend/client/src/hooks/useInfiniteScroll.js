import { useEffect, useRef, useCallback } from 'react';

/**
 * Infinite scroll hook using IntersectionObserver.
 * Returns a ref to attach to the last element in a list.
 */
const useInfiniteScroll = (callback, { enabled = true, threshold = 0.1 } = {}) => {
  const observer = useRef(null);

  const lastElementRef = useCallback(
    (node) => {
      if (!enabled) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            callback();
          }
        },
        { threshold }
      );

      if (node) observer.current.observe(node);
    },
    [callback, enabled, threshold]
  );

  useEffect(() => {
    return () => {
      if (observer.current) observer.current.disconnect();
    };
  }, []);

  return lastElementRef;
};

export default useInfiniteScroll;
