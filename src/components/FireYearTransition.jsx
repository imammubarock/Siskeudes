import React, { useEffect, useRef } from 'react';

export const FireYearTransition = ({ show, fromYear, toYear, phase = 'burning' }) => {
  const canvasRef = useRef(null);
  const phaseRef = useRef(phase);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if (!show) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const flames = [];
    const embers = [];
    const MAX_FLAMES = 140;
    const MAX_EMBERS = 95;

    const spawnFlame = (burst = false) => {
      const spreadX = Math.random() * width;
      const baseRadius = burst ? 26 + Math.random() * 44 : 22 + Math.random() * 38;
      flames.push({
        x: spreadX,
        y: height + baseRadius * 0.4,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(2.6 + Math.random() * 4.4),
        radius: baseRadius,
        life: 0,
        maxLife: 42 + Math.random() * 45,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.06 + Math.random() * 0.08
      });
    };

    const spawnEmber = (fromCenter = false) => {
      const startX = fromCenter
        ? width * 0.5 + (Math.random() - 0.5) * width * 0.45
        : Math.random() * width;
      const startY = fromCenter
        ? height * 0.5 + (Math.random() - 0.5) * 120
        : height - Math.random() * (height * 0.25);

      embers.push({
        x: startX,
        y: startY,
        vx: (Math.random() - 0.5) * (fromCenter ? 5.5 : 2.2),
        vy: -(2.2 + Math.random() * (fromCenter ? 5.5 : 3.8)),
        size: 1.5 + Math.random() * 3.2,
        life: 0,
        maxLife: 65 + Math.random() * 75,
        hue: 22 + Math.random() * 32
      });
    };

    // Pre-seed initial flames & embers so the effect ignites immediately
    for (let i = 0; i < 65; i++) {
      spawnFlame(true);
      flames[flames.length - 1].y -= Math.random() * (height * 0.35);
    }
    for (let i = 0; i < 45; i++) {
      spawnEmber(false);
    }

    let burstDone = false;

    const render = () => {
      const currentPhase = phaseRef.current;

      // Trigger extra golden spark burst when switching to 'ignited'
      if (currentPhase === 'ignited' && !burstDone) {
        burstDone = true;
        for (let i = 0; i < 60; i++) {
          spawnEmber(true);
        }
      }

      // Dark translucent clear for smooth fire trails
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = currentPhase === 'fading' ? 'rgba(10, 4, 2, 0.38)' : 'rgba(12, 4, 2, 0.28)';
      ctx.fillRect(0, 0, width, height);

      // Ambient fiery glow from bottom edge
      const bottomGlow = ctx.createLinearGradient(0, height, 0, height * 0.22);
      bottomGlow.addColorStop(0, 'rgba(234, 88, 12, 0.42)');
      bottomGlow.addColorStop(0.35, 'rgba(220, 38, 38, 0.18)');
      bottomGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bottomGlow;
      ctx.fillRect(0, 0, width, height);

      // Spawn new particles
      const flameSpawnRate = currentPhase === 'fading' ? 2 : 6;
      for (let i = 0; i < flameSpawnRate; i++) {
        if (flames.length < MAX_FLAMES) spawnFlame(false);
      }
      const emberSpawnRate = currentPhase === 'fading' ? 1 : 3;
      for (let i = 0; i < emberSpawnRate; i++) {
        if (embers.length < MAX_EMBERS) spawnEmber(false);
      }

      // Additive blending for luminous fire
      ctx.globalCompositeOperation = 'lighter';

      // Update & draw flames
      for (let i = flames.length - 1; i >= 0; i--) {
        const f = flames[i];
        f.life += 1;
        f.wobble += f.wobbleSpeed;
        f.x += f.vx + Math.sin(f.wobble) * 1.15;
        f.y += f.vy;
        f.vy *= 0.992;

        const progress = f.life / f.maxLife;
        if (progress >= 1) {
          flames.splice(i, 1);
          continue;
        }

        const currentRadius = f.radius * (1 - progress * 0.68);
        const alpha = Math.sin(progress * Math.PI) * 0.65;

        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, currentRadius);
        if (progress < 0.3) {
          grad.addColorStop(0, `rgba(255, 252, 210, ${alpha})`);
          grad.addColorStop(0.35, `rgba(251, 191, 36, ${alpha * 0.9})`);
          grad.addColorStop(0.7, `rgba(234, 88, 12, ${alpha * 0.55})`);
          grad.addColorStop(1, 'rgba(185, 28, 28, 0)');
        } else {
          grad.addColorStop(0, `rgba(251, 146, 60, ${alpha * 0.9})`);
          grad.addColorStop(0.45, `rgba(220, 38, 38, ${alpha * 0.6})`);
          grad.addColorStop(1, 'rgba(127, 29, 29, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & draw glowing embers/sparks
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.life += 1;
        e.x += e.vx + Math.sin(e.life * 0.12) * 0.8;
        e.y += e.vy;
        e.vx *= 0.99;

        const progress = e.life / e.maxLife;
        if (progress >= 1) {
          embers.splice(i, 1);
          continue;
        }

        const flicker = 0.65 + Math.random() * 0.35;
        const alpha = (1 - progress) * flicker;
        ctx.fillStyle = `hsla(${e.hue}, 100%, 68%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size * (1 - progress * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [show]);

  if (!show) return null;

  const isIgnited = phase === 'ignited';
  const isFading = phase === 'fading';

  return (
    <div
      className={`fixed inset-0 z-[999] flex items-center justify-center overflow-hidden transition-opacity duration-700 ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 85%, rgba(124, 45, 18, 0.92) 0%, rgba(28, 10, 5, 0.96) 55%, rgba(9, 4, 2, 0.98) 100%)'
      }}
    >
      {/* Real-time Fire & Ember Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Burning Edge Vignette */}
      <div
        className="absolute inset-0 pointer-events-none animate-fire-pulse"
        style={{
          boxShadow: 'inset 0 0 110px 28px rgba(234, 88, 12, 0.45), inset 0 -90px 120px rgba(220, 38, 38, 0.55)'
        }}
      />

      {/* Centerpiece Card */}
      <div className="relative z-10 max-w-md w-full mx-4 text-center px-6 py-8 rounded-3xl border border-orange-500/40 bg-black/55 backdrop-blur-md shadow-[0_0_80px_rgba(249,115,22,0.45)] space-y-5">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 shadow-[0_0_35px_rgba(249,115,22,0.85)] animate-fire-flicker">
          <span className="text-3xl leading-none">{isIgnited ? '✨' : '🔥'}</span>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-black uppercase tracking-[0.25em] text-amber-300/90">
            {isIgnited ? 'Tahun Anggaran Baru Aktif' : 'Proses Tutup Buku & Pergantian Tahun'}
          </p>

          <div className="flex items-center justify-center gap-3 pt-1">
            <span
              className={`font-mono text-2xl sm:text-3xl font-black transition-all duration-700 ${
                isIgnited
                  ? 'text-orange-400/40 line-through scale-90 blur-[0.5px]'
                  : 'text-orange-300 animate-burn-text'
              }`}
            >
              TA {fromYear}
            </span>
            <span className="text-xl text-amber-400 animate-pulse">🔥</span>
            <span
              className={`font-mono text-3xl sm:text-4xl font-black transition-all duration-700 ${
                isIgnited
                  ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-emerald-300 scale-110 drop-shadow-[0_0_24px_rgba(251,191,36,0.95)]'
                  : 'text-amber-100 drop-shadow-[0_0_18px_rgba(249,115,22,0.85)]'
              }`}
            >
              TA {toYear}
            </span>
          </div>
        </div>

        <p className="text-xs font-semibold text-orange-100/90 leading-relaxed">
          {isIgnited
            ? `Tahun Anggaran ${toYear} resmi dibuka & disinkronkan ke Website Desa!`
            : `Mengarsipkan TA ${fromYear}, menggabungkan SiLPA, dan menyalakan Tahun Anggaran ${toYear}...`}
        </p>

        {/* Glowing Magma Progress Bar */}
        <div className="w-full h-2.5 bg-orange-950/90 rounded-full overflow-hidden border border-orange-500/40 p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              isIgnited
                ? 'w-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 shadow-[0_0_18px_rgba(251,191,36,0.9)]'
                : 'w-2/3 bg-gradient-to-r from-red-600 via-orange-500 to-amber-300 animate-progress-shimmer'
            }`}
          />
        </div>
      </div>
    </div>
  );
};

export default FireYearTransition;
