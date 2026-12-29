import React, { useEffect, useRef } from 'react';
import { formatRupiah } from '../utils/helpers';

// Easing smooth (cepat di awal, melambat elegan saat mendekati angka akhir)
function easeOutExpo(t) {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Komponen animasi angka berhitung maju 60fps tanpa memicu React re-render per frame
 * (menulis langsung ke DOM textContent via ref).
 */
export const AnimatedNumber = React.memo(({
  value = 0,
  format = 'rupiah', // 'rupiah' | 'percent' | 'number'
  decimals = 1,
  duration = 850,
  className = ''
}) => {
  const spanRef = useRef(null);
  const prevValueRef = useRef(0);
  const rafRef = useRef(null);

  const formatVal = (n) => {
    if (format === 'rupiah') return formatRupiah(n);
    if (format === 'percent') return `${Number(n || 0).toFixed(decimals)}%`;
    return Math.round(n || 0).toLocaleString('id-ID');
  };

  useEffect(() => {
    const target = Number(value) || 0;
    const from = prevValueRef.current;

    if (!spanRef.current) return;

    // Jika target sama dan sudah tampil, cukup pastikan teks tepat
    if (from === target && spanRef.current.textContent) {
      spanRef.current.textContent = formatVal(target);
      return;
    }

    // Jika pengguna mengaktifkan reduced-motion di OS, langsung tampilkan angka akhir
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      spanRef.current.textContent = formatVal(target);
      prevValueRef.current = target;
      return;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const startTime = performance.now();
    const diff = target - from;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeOutExpo(progress);
      const current = progress < 1 ? from + diff * eased : target;

      if (spanRef.current) {
        spanRef.current.textContent = formatVal(current);
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        prevValueRef.current = target;
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, format, decimals, duration]);

  return (
    <span ref={spanRef} className={className}>
      {formatVal(value)}
    </span>
  );
});

export default AnimatedNumber;
