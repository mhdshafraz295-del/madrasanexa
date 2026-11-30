import { useEffect } from 'react';

/**
 * useScrollReveal — High performance IntersectionObserver-driven scroll animation hook.
 * Choreographs smooth scroll-reveal on headings, subheadings, pill badges, and section cards.
 * Inspired by modern scroll-driven presentation layer animations.
 *
 * Automatically respects `prefers-reduced-motion: reduce`.
 */
export function useScrollReveal(dependencies: any[] = []): void {
  useEffect(() => {
    // If reduced motion is requested, immediately reveal everything without animation
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revealAllImmediately = () => {
      const elements = document.querySelectorAll<HTMLElement>('[class*="scroll-reveal-"]');
      elements.forEach((el) => {
        el.classList.add('is-revealed');
      });
    };

    if (prefersReducedMotion || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      revealAllImmediately();
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.classList.add('is-revealed');
            obs.unobserve(target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -30px 0px',
        threshold: 0.05,
      }
    );

    const observeElements = () => {
      const elements = document.querySelectorAll<HTMLElement>(
        '[class*="scroll-reveal-"]:not(.is-revealed)'
      );
      elements.forEach((el) => {
        // If element is already within initial viewport, reveal it smoothly
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add('is-revealed');
        } else {
          observer.observe(el);
        }
      });
    };

    // Initial check
    observeElements();

    // Re-check after layout stabilization (e.g. font load / image load / data rendering)
    const timer1 = setTimeout(observeElements, 100);
    const timer2 = setTimeout(observeElements, 400);

    // MutationObserver to observe newly rendered cards (e.g. notices, events, faculty)
    const mutationObserver = new MutationObserver(() => {
      observeElements();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, dependencies);
}
