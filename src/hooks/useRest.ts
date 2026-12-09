import { useEffect } from 'react';

/** Marks sections that are off screen with data-away, so their looping animations stop costing anything. */
export function useRest(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !('IntersectionObserver' in window)) return;
    const sections = document.querySelectorAll<HTMLElement>('main > section');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute('data-away', !e.isIntersecting)),
      { rootMargin: '120px 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [enabled]);
}
