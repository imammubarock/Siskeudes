import React, { useEffect, useRef } from 'react';

// Selector elemen data yang akan muncul satu per satu saat di-scroll (kecuali di dalam form/modal/dropdown)
const REVEAL_SELECTOR = [
  'tbody > tr',
  '.grid > .arch-card',
  '.grid > .arch-card-hover',
  '.grid > div.rounded-2xl',
  '.md\\:hidden > div.rounded-xl',
  '.md\\:hidden.divide-y > div',
  '.divide-y.divide-slate-100 > div'
].join(', ');

function shouldSkipElement(el) {
  if (!el || el.nodeType !== 1) return true;
  if (el.dataset.srInit === '1') return true;
  if (el.closest('form, thead, .sr-skip, [role="dialog"], .fixed, .bca-hero-banner')) return true;
  const cls = typeof el.className === 'string' ? el.className : '';
  if (cls.includes('animate-card-')) return true;
  return false;
}

/**
 * Container Staggered Scroll Reveal super-ringan (zero layout thrashing):
 * - Tanpa forced reflow (tidak memanggil offsetParent/getComputedStyle per-elemen)
 * - Delay stagger singkat (24ms/item, maks 120ms) & transisi cepat 240ms
 * - rootMargin positif (+48px) sehingga elemen mulai muncul tepat sebelum masuk layar
 * - Debounce MutationObserver 120ms agar tidak menembak berulang saat mengetik/animasi
 */
export const ScrollRevealContainer = ({ enabled = true, watchKey = '', children }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const rootEl = containerRef.current;
    if (!enabled || !rootEl) return;

    if (
      typeof IntersectionObserver === 'undefined' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const revealElement = (el, delayMs) => {
      if (!el || el.dataset.srShown === '1') return;
      el.dataset.srShown = '1';
      if (delayMs > 0) {
        el.style.transitionDelay = `${delayMs}ms`;
      }
      el.classList.add('sr-visible');
      setTimeout(() => {
        if (el) {
          el.classList.add('sr-done');
          if (el.style.transitionDelay) el.style.transitionDelay = '';
        }
      }, delayMs + 280);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIdx = 0;
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const el = entry.target;
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            const delay = entry.boundingClientRect.top < 0 ? 0 : Math.min(batchIdx * 24, 120);
            batchIdx++;
            revealElement(el, delay);
            observer.unobserve(el);
          }
        }
      },
      {
        root: null,
        rootMargin: '48px 0px 48px 0px',
        threshold: 0.01
      }
    );

    const scanAndObserve = () => {
      const scope = containerRef.current;
      if (!scope) return;
      const candidates = scope.querySelectorAll(REVEAL_SELECTOR);
      const vh = window.innerHeight || 800;

      // PASS 1 (READ ONLY): Baca posisi semua elemen sekaligus tanpa menulis ke DOM (bebas layout thrashing)
      const inViewNow = [];
      const toObserve = [];
      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (shouldSkipElement(el)) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        if (rect.top < vh + 24 && rect.bottom > 0) {
          inViewNow.push(el);
        } else {
          toObserve.push(el);
        }
      }

      // PASS 2 (WRITE ONLY): Pasang kelas awal & daftarkan ke IntersectionObserver
      for (let i = 0; i < inViewNow.length; i++) {
        const el = inViewNow[i];
        el.dataset.srInit = '1';
        el.classList.add('sr-item');
      }
      for (let i = 0; i < toObserve.length; i++) {
        const el = toObserve[i];
        el.dataset.srInit = '1';
        el.classList.add('sr-item');
        observer.observe(el);
      }

      if (inViewNow.length > 0) {
        requestAnimationFrame(() => {
          for (let i = 0; i < inViewNow.length; i++) {
            revealElement(inViewNow[i], Math.min(i * 22, 110));
          }
        });
      }
    };

    const rafScan = requestAnimationFrame(scanAndObserve);

    // Debounce MutationObserver 120ms agar tidak membebani scroll/animasi angka
    let mutationTimer = null;
    const mutationObserver = new MutationObserver(() => {
      if (mutationTimer) return;
      mutationTimer = setTimeout(() => {
        mutationTimer = null;
        scanAndObserve();
      }, 120);
    });

    mutationObserver.observe(rootEl, {
      childList: true,
      subtree: true
    });

    let resizeTimer = null;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(scanAndObserve, 180);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafScan);
      if (mutationTimer) clearTimeout(mutationTimer);
      if (resizeTimer) clearTimeout(resizeTimer);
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
