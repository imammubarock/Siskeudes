import React, { useEffect, useRef } from 'react';

// Selector elemen data yang akan muncul satu per satu saat di-scroll (kecuali di dalam form/modal/dropdown)
const REVEAL_SELECTOR = [
  'tbody > tr',
  '.grid > .arch-card',
  '.grid > .arch-card-hover',
  '.grid > div.rounded-2xl',
  '.md\\:hidden > div.rounded-xl',
  '.md\\:hidden.divide-y > div'
].join(', ');

function shouldSkipElement(el) {
  if (!el || el.nodeType !== 1) return true;
  if (el.dataset.srInit === '1') return true;
  if (el.closest('form, thead, .sr-skip, [role="dialog"], .fixed')) return true;
  const cls = typeof el.className === 'string' ? el.className : '';
  if (cls.includes('animate-card-')) return true;
  // Jangan terapkan pada elemen yang sedang tersembunyi (display: none)
  if (el.offsetParent === null && getComputedStyle(el).display === 'none') return true;
  return false;
}

/**
 * Container Staggered Scroll Reveal berbasis IntersectionObserver + MutationObserver.
 * Otomatis membuat baris tabel & kartu data muncul satu per satu dengan animasi lembut
 * saat masuk ke layar ketika di-scroll (tetap 60fps & otomatis menangani filter/paginasi).
 */
export const ScrollRevealContainer = ({ enabled = true, watchKey = '', children }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const rootEl = containerRef.current;
    if (!enabled || !rootEl) return;

    // Jika OS mengaktifkan reduced-motion atau browser tidak mendukung IntersectionObserver
    if (
      typeof IntersectionObserver === 'undefined' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const revealElement = (el, delayMs) => {
      if (!el || el.classList.contains('sr-visible')) return;
      el.style.transitionDelay = `${delayMs}ms`;
      // Double rAF memastikan browser sudah mem-paint state awal opacity:0 sebelum transisi
      requestAnimationFrame(() => {
        el.classList.add('sr-visible');
      });
      setTimeout(() => {
        if (el) {
          el.classList.add('sr-done');
          el.style.transitionDelay = '';
        }
      }, delayMs + 520);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIdx = 0;
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const el = entry.target;
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            const delay = entry.boundingClientRect.top < 0 ? 0 : Math.min(batchIdx * 48, 380);
            batchIdx++;
            revealElement(el, delay);
            observer.unobserve(el);
          }
        }
      },
      {
        root: null,
        rootMargin: '0px 0px -20px 0px',
        threshold: 0.04
      }
    );

    const scanAndObserve = () => {
      if (!containerRef.current) return;
      const candidates = containerRef.current.querySelectorAll(REVEAL_SELECTOR);
      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (shouldSkipElement(el)) continue;
        el.dataset.srInit = '1';
        el.classList.add('sr-item');
        observer.observe(el);
      }
    };

    // Scan awal setelah DOM tab selesai mount
    let rafScan = requestAnimationFrame(scanAndObserve);

    // Amati perubahan DOM dinamis (ganti halaman paginasi, filter, sub-tab Referensi, pencarian)
    let pendingMutationRaf = null;
    const mutationObserver = new MutationObserver(() => {
      if (pendingMutationRaf) return;
      pendingMutationRaf = requestAnimationFrame(() => {
        pendingMutationRaf = null;
        scanAndObserve();
      });
    });

    mutationObserver.observe(rootEl, {
      childList: true,
      subtree: true
    });

    // Re-scan saat ukuran layar berubah (misal rotasi HP landscape <-> portrait)
    const onResize = () => {
      scanAndObserve();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafScan);
      if (pendingMutationRaf) cancelAnimationFrame(pendingMutationRaf);
      window.removeEventListener('resize', onResize);
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [enabled, watchKey]);

  return (
    <div ref={containerRef} className={enabled ? 'sr-scope' : ''}>
      {children}
    </div>
  );
};

export default ScrollRevealContainer;
