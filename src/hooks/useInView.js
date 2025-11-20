import { useEffect, useRef } from 'react';

// Custom hook to autoplay video when 100% in viewport
export const useInView = () => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting && entry.intersectionRatio === 1) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      {
        threshold: 1,
      }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return ref;
};
