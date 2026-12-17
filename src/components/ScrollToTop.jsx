import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const behavior = prefersReduced ? 'auto' : 'smooth';

    if (hash && !hash.startsWith('#/')) {
      const targetId = decodeURIComponent(hash.slice(1));
      const scrollToTarget = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior, block: 'start' });
          return true;
        }
        return false;
      };

      if (!scrollToTarget()) {
        const raf = requestAnimationFrame(() => {
          if (!scrollToTarget()) {
            setTimeout(scrollToTarget, 120);
          }
        });
        return () => cancelAnimationFrame(raf);
      }
      return undefined;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return undefined;
  }, [pathname, hash]);

  return null;
}
