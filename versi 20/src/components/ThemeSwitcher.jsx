import React, { useState, useEffect, useRef } from 'react';

export const COLOR_PRESETS = [
  { name: 'Biru', hex: '#2563eb' },
  { name: 'Zamrud', hex: '#059669' },
  { name: 'Ungu', hex: '#7c3aed' },
  { name: 'Rose', hex: '#e11d48' },
  { name: 'Emas', hex: '#d97706' },
  { name: 'Arang', hex: '#334155' }
];

export const MESH_PRESETS = [
  { id: 'aurora', name: 'Aurora', preview: 'linear-gradient(135deg, #c4b5fd, #93c5fd, #f472b6)' },
  { id: 'mint', name: 'Mint', preview: 'linear-gradient(135deg, #6ee7b7, #7dd3fc, #fef08a)' },
  { id: 'sunset', name: 'Sunset', preview: 'linear-gradient(135deg, #fda4af, #fdba74, #d8b4fe)' },
  { id: 'ocean', name: 'Ocean', preview: 'linear-gradient(135deg, #60a5fa, #67e8f9, #a5b4fc)' },
  { id: 'clean', name: 'Minimal', preview: 'linear-gradient(135deg, #cbd5e1, #e2e8f0, #dbeafe)' }
];

const LS_PRIMARY_HEX = 'siskeudes_theme_hex_v2';
const LS_GLASS_MODE = 'siskeudes_theme_glass_v2';
const LS_GLASS_ALPHA = 'siskeudes_theme_alpha_v2';
const LS_MESH_BG = 'siskeudes_theme_mesh_v2';
const LS_DARK_MODE = 'siskeudes_theme_dark_v2';
const LS_BG_IMAGE = 'siskeudes_theme_bg_image_v2';
const LS_BG_DIM = 'siskeudes_theme_bg_dim_v2';
const LS_SYNCED_AT = 'siskeudes_theme_synced_at_v2';

// Batas aman ukuran karakter agar muat dalam 1 sel Google Sheets (limit 50.000 karakter)
const MAX_BG_DATAURL_CHARS = 44000;

function hexToRgb(hex) {
  const clean = String(hex || '#2563eb').replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 37, g: 99, b: 235 };
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16)
  };
}

function hexToRgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Hitung Relative Luminance (W3C WCAG 2.1) agar teks di atas warna tema SELALU kontras tinggi
function getRelativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function mixHex(hexA, hexB, weightA) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightA));
  const r = Math.round(a.r * w + b.r * (1 - w));
  const g = Math.round(a.g * w + b.g * (1 - w));
  const bl = Math.round(a.b * w + b.b * (1 - w));
  return '#' + [r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('');
}

function getContrastRatio(hexA, hexB) {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function computeAdaptiveThemeColors(hex, darkMode) {
  // Pilih teks paling kontras di atas tombol/badge berwarna solid primary (WCAG AA+)
  const contrastWhite = getContrastRatio(hex, '#ffffff');
  const contrastDark = getContrastRatio(hex, '#0f172a');
  const useDarkOnPrimary = contrastWhite < 3.5 && contrastDark > contrastWhite;
  const onPrimary = useDarkOnPrimary ? '#0f172a' : '#ffffff';
  const onPrimaryMuted = useDarkOnPrimary ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.88)';

  // Hitung warna teks aksen yang DIJAMIN tajam (WCAG AA >= 5.0:1) baik di Mode Terang Glass maupun Mode Gelap Glass
  let readablePrimary = hex;
  if (darkMode) {
    const bgRef = '#0f172a';
    const minRatio = 5.6;
    if (getContrastRatio(readablePrimary, bgRef) < minRatio) {
      for (let step = 1; step <= 16; step++) {
        const candidate = mixHex(hex, '#ffffff', Math.max(0.08, 1 - step * 0.058));
        readablePrimary = candidate;
        if (getContrastRatio(candidate, bgRef) >= minRatio) break;
      }
    }
  } else {
    const bgRef = '#ffffff';
    const minRatio = 5.2;
    if (getContrastRatio(readablePrimary, bgRef) < minRatio) {
      for (let step = 1; step <= 16; step++) {
        const candidate = mixHex(hex, '#0f172a', Math.max(0.08, 1 - step * 0.058));
        readablePrimary = candidate;
        if (getContrastRatio(candidate, bgRef) >= minRatio) break;
      }
    }
  }

  return { onPrimary, onPrimaryMuted, readablePrimary };
}

// Kompres gambar background agar tetap tajam namun ringan & aman disimpan di Google Sheets
function compressBackgroundImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const attempts = [
          { maxW: 1280, q: 0.72, mime: 'image/webp' },
          { maxW: 1024, q: 0.65, mime: 'image/webp' },
          { maxW: 900, q: 0.58, mime: 'image/webp' },
          { maxW: 800, q: 0.52, mime: 'image/jpeg' },
          { maxW: 640, q: 0.45, mime: 'image/jpeg' },
          { maxW: 520, q: 0.38, mime: 'image/jpeg' }
        ];

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia di browser ini.'));
          return;
        }

        let bestDataUrl = '';
        for (let i = 0; i < attempts.length; i++) {
          const { maxW, q, mime } = attempts[i];
          const scale = img.width > maxW ? maxW / img.width : 1;
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          canvas.width = w;
          canvas.height = h;
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          let out = canvas.toDataURL(mime, q);
          // Beberapa browser lama fallback ke PNG jika WebP tidak didukung; paksa JPEG jika terlalu besar
          if (out.startsWith('data:image/png')) {
            out = canvas.toDataURL('image/jpeg', q);
          }
          bestDataUrl = out;
          if (out.length <= MAX_BG_DATAURL_CHARS) {
            resolve(out);
            return;
          }
        }
        resolve(bestDataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function applyGlassTheme({ primaryHex, glassMode, opacityPct, meshId, darkMode, bgImage = '', bgDim = 25 }) {
  const root = document.documentElement;
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(primaryHex) ? primaryHex : '#2563eb';
  const clampedPct = Math.max(25, Math.min(95, Number(opacityPct) || 62));

  const hasCustomBg = Boolean(bgImage && (String(bgImage).startsWith('data:image/') || /^https?:\/\//i.test(String(bgImage))));
  const clampedDim = Math.max(0, Math.min(75, Number(bgDim) || 0));
  const dimAlpha = (clampedDim / 100).toFixed(2);

  // Terapkan tingkat transparansi kaca secara nyata & halus mengikuti slider (25%..95% pekat)
  const rawAlpha = clampedPct / 100;
  const alpha = Math.min(0.96, Math.max(0.24, rawAlpha)).toFixed(2);
  const cardAlpha = Math.min(0.97, Math.max(0.28, rawAlpha + 0.06)).toFixed(2);
  const pillAlpha = Math.min(0.95, Math.max(0.45, rawAlpha + 0.14)).toFixed(2);
  const blurPx = Math.round(10 + ((100 - clampedPct) / 70) * 16);

  // Halo teks tipis otomatis saat kaca makin bening agar tulisan tetap tajam di atas foto/mesh
  const transparencyFactor = Math.max(0, Math.min(1, (82 - clampedPct) / 57));
  const haloStrength = glassMode ? Number((transparencyFactor * (hasCustomBg ? 0.92 : 0.65)).toFixed(2)) : 0;
  const textShadow = haloStrength > 0.08
    ? (darkMode
        ? `0 1px 2px rgba(2, 6, 23, ${Math.min(0.95, haloStrength + 0.12).toFixed(2)}), 0 0 8px rgba(2, 6, 23, ${(haloStrength * 0.72).toFixed(2)})`
        : `0 1px 1px rgba(255, 255, 255, ${Math.min(0.95, haloStrength + 0.12).toFixed(2)}), 0 0 7px rgba(255, 255, 255, ${(haloStrength * 0.78).toFixed(2)})`)
    : 'none';

  const { onPrimary, onPrimaryMuted, readablePrimary } = computeAdaptiveThemeColors(safeHex, Boolean(darkMode));

  root.setAttribute('data-glass', glassMode ? 'true' : 'false');
  root.setAttribute('data-mesh', meshId || 'aurora');
  root.setAttribute('data-dark', darkMode ? 'true' : 'false');
  root.setAttribute('data-custom-bg', hasCustomBg ? 'true' : 'false');

  root.style.setProperty('--theme-primary', safeHex);
  root.style.setProperty('--theme-on-primary', onPrimary);
  root.style.setProperty('--theme-on-primary-muted', onPrimaryMuted);
  root.style.setProperty('--theme-primary-readable', readablePrimary);
  root.style.setProperty('--theme-primary-soft', hexToRgba(readablePrimary, darkMode ? 0.25 : 0.14));
  root.style.setProperty('--theme-primary-border', hexToRgba(readablePrimary, darkMode ? 0.48 : 0.36));
  root.style.setProperty('--glass-alpha', alpha);
  root.style.setProperty('--glass-card-alpha', cardAlpha);
  root.style.setProperty('--glass-pill-alpha', pillAlpha);
  root.style.setProperty('--glass-blur', `${blurPx}px`);
  root.style.setProperty('--glass-text-shadow', textShadow);

  if (hasCustomBg) {
    const safeUrl = String(bgImage).replace(/"/g, '\\"');
    const overlayColor = darkMode
      ? `rgba(9, 13, 22, ${Math.min(0.85, Number(dimAlpha) + 0.22).toFixed(2)})`
      : `rgba(15, 23, 42, ${dimAlpha})`;
    root.style.setProperty('--custom-bg-image', `url("${safeUrl}")`);
    root.style.setProperty('--custom-bg-overlay', `linear-gradient(${overlayColor}, ${overlayColor})`);
  } else {
    root.style.removeProperty('--custom-bg-image');
    root.style.removeProperty('--custom-bg-overlay');
  }

  const metaTag = document.querySelector('meta[name="theme-color"]');
  if (metaTag) {
    metaTag.setAttribute('content', darkMode ? '#090d16' : glassMode ? '#eef1f7' : safeHex);
  }
}

export const ThemeSwitcher = React.memo(({
  isAdmin = false,
  profilDesa = null,
  onSaveGlobalTheme = null,
  isSavingTheme = false,
  darkMode: externalDarkMode,
  setDarkMode: externalSetDarkMode
}) => {
  const [open, setOpen] = useState(false);
  const [isProcessingBg, setIsProcessingBg] = useState(false);
  const [bgError, setBgError] = useState('');

  const [primaryHex, setPrimaryHex] = useState(() => {
    try { return localStorage.getItem(LS_PRIMARY_HEX) || '#2563eb'; } catch { return '#2563eb'; }
  });
  const [glassMode, setGlassMode] = useState(() => {
    try {
      const saved = localStorage.getItem(LS_GLASS_MODE);
      return saved === null ? true : saved === 'true';
    } catch { return true; }
  });
  const [opacityPct, setOpacityPct] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(LS_GLASS_ALPHA));
      return saved >= 25 && saved <= 95 ? saved : 62;
    } catch { return 62; }
  });
  const [meshId, setMeshId] = useState(() => {
    try { return localStorage.getItem(LS_MESH_BG) || 'aurora'; } catch { return 'aurora'; }
  });
  const [bgImage, setBgImage] = useState(() => {
    try { return localStorage.getItem(LS_BG_IMAGE) || ''; } catch { return ''; }
  });
  const [bgDim, setBgDim] = useState(() => {
    try {
      const saved = localStorage.getItem(LS_BG_DIM);
      if (saved === null) return 22;
      const num = Number(saved);
      return !isNaN(num) && num >= 0 && num <= 75 ? num : 22;
    } catch { return 22; }
  });
  const [internalDark, setInternalDark] = useState(() => {
    try { return localStorage.getItem(LS_DARK_MODE) === 'true'; } catch { return false; }
  });

  const darkMode = typeof externalDarkMode === 'boolean' ? externalDarkMode : internalDark;
  const setDarkMode = externalSetDarkMode || setInternalDark;

  const panelRef = useRef(null);
  const fileInputRef = useRef(null);

  // Tutup panel jika admin logout
  useEffect(() => {
    if (!isAdmin && open) setOpen(false);
  }, [isAdmin, open]);

  // Sinkronisasi otomatis tema resmi yang disimpan Admin di Database (profil_desa)
  // Tetap berjalan meskipun belum login agar pengunjung & halaman login mengikuti tema resmi!
  useEffect(() => {
    if (!profilDesa) return;
    const hasServerTheme = Boolean(profilDesa.theme_hex || profilDesa.theme_bg_image !== undefined || profilDesa.theme_updated_at);
    if (!hasServerTheme) return;

    const serverUpdatedAt = String(profilDesa.theme_updated_at || '1');
    let localSyncedAt = '';
    try { localSyncedAt = localStorage.getItem(LS_SYNCED_AT) || ''; } catch { }

    // Jika belum login, selalu ikuti tema resmi database; jika admin, sinkron saat timestamp berubah
    if (!isAdmin || serverUpdatedAt !== localSyncedAt) {
      if (profilDesa.theme_hex) {
        const nextHex = /^#[0-9a-fA-F]{6}$/.test(profilDesa.theme_hex) ? profilDesa.theme_hex : '#2563eb';
        setPrimaryHex(nextHex);
      }
      if (profilDesa.theme_glass !== undefined) {
        setGlassMode(String(profilDesa.theme_glass) === 'true');
      }
      if (profilDesa.theme_alpha !== undefined) {
        const nextAlphaNum = Number(profilDesa.theme_alpha);
        setOpacityPct(nextAlphaNum >= 25 && nextAlphaNum <= 95 ? nextAlphaNum : 62);
      }
      if (profilDesa.theme_mesh) {
        setMeshId(profilDesa.theme_mesh);
      }
      if (profilDesa.theme_dark !== undefined) {
        setDarkMode(String(profilDesa.theme_dark) === 'true');
      }
      if (profilDesa.theme_bg_image !== undefined) {
        setBgImage(String(profilDesa.theme_bg_image || ''));
      }
      if (profilDesa.theme_bg_dim !== undefined) {
        const nextDim = Number(profilDesa.theme_bg_dim);
        setBgDim(!isNaN(nextDim) && nextDim >= 0 && nextDim <= 75 ? nextDim : 22);
      }

      try { localStorage.setItem(LS_SYNCED_AT, serverUpdatedAt); } catch { }
    }
  }, [
    isAdmin,
    profilDesa?.theme_hex,
    profilDesa?.theme_glass,
    profilDesa?.theme_alpha,
    profilDesa?.theme_mesh,
    profilDesa?.theme_dark,
    profilDesa?.theme_bg_image,
    profilDesa?.theme_bg_dim,
    profilDesa?.theme_updated_at
  ]);

  useEffect(() => {
    applyGlassTheme({ primaryHex, glassMode, opacityPct, meshId, darkMode, bgImage, bgDim });
    try {
      localStorage.setItem(LS_PRIMARY_HEX, primaryHex);
      localStorage.setItem(LS_GLASS_MODE, glassMode ? 'true' : 'false');
      localStorage.setItem(LS_GLASS_ALPHA, String(opacityPct));
      localStorage.setItem(LS_MESH_BG, meshId);
      localStorage.setItem(LS_DARK_MODE, darkMode ? 'true' : 'false');
      localStorage.setItem(LS_BG_IMAGE, bgImage || '');
      localStorage.setItem(LS_BG_DIM, String(bgDim));
    } catch { }
  }, [primaryHex, glassMode, opacityPct, meshId, darkMode, bgImage, bgDim]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const handleUploadBgChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBgError('');
    if (!file.type.startsWith('image/')) {
      setBgError('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    setIsProcessingBg(true);
    try {
      const compressed = await compressBackgroundImage(file);
      setBgImage(compressed);
    } catch (err) {
      setBgError(err?.message || 'Gagal memproses gambar.');
    } finally {
      setIsProcessingBg(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveBgImage = () => {
    setBgImage('');
    setBgError('');
  };

  const handleReset = () => {
    setPrimaryHex('#2563eb');
    setGlassMode(true);
    setOpacityPct(62);
    setMeshId('aurora');
    setDarkMode(false);
    setBgImage('');
    setBgDim(22);
    setBgError('');
  };

  const handleSavePermanent = () => {
    if (!onSaveGlobalTheme) return;
    const updatedAt = String(Date.now());
    try { localStorage.setItem(LS_SYNCED_AT, updatedAt); } catch { }
    onSaveGlobalTheme({
      theme_hex: primaryHex,
      theme_glass: glassMode ? 'true' : 'false',
      theme_alpha: String(opacityPct),
      theme_mesh: meshId,
      theme_dark: darkMode ? 'true' : 'false',
      theme_bg_image: bgImage || '',
      theme_bg_dim: String(bgDim),
      theme_updated_at: updatedAt
    });
  };

  // Sembunyikan seluruh tombol & panel ganti tema ketika belum login (Mode Publik)
  if (!isAdmin) return null;

  return (
    <div ref={panelRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="theme-switcher-trigger w-7 h-7 lg:w-auto lg:h-auto flex items-center justify-center lg:gap-1.5 lg:px-3 lg:py-1.5 rounded-lg lg:rounded-xl text-xs font-bold transition-all"
        title="Customize Tema Glass, Dark Mode, Warna, Transparansi & Background Gambar"
        aria-label="Customize Tema"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 lg:h-4 lg:w-4 theme-primary-text" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        <span className="hidden lg:inline">Customize</span>
      </button>

      {open && (
        <div className={`animate-popover absolute right-0 mt-2 w-[295px] sm:w-[325px] max-h-[82vh] overflow-y-auto rounded-2xl shadow-2xl border p-4 z-50 space-y-3.5 backdrop-blur-xl ${
          darkMode
            ? 'bg-slate-900/95 text-slate-100 border-white/15 ring-1 ring-white/10'
            : 'bg-white/95 text-slate-800 border-white/80 ring-1 ring-slate-200/80'
        }`}>
          {/* Header */}
          <div className={`flex items-center justify-between border-b pb-2.5 ${darkMode ? 'border-white/10' : 'border-slate-100'}`}>
            <div>
              <p className="text-xs font-extrabold">Kustomisasi Tema &amp; Latar</p>
              <p className="text-[10px] text-slate-400">Atur mode gelap, warna, kaca &amp; gambar latar</p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className={`text-[10px] font-bold px-2 py-1 rounded-lg transition-colors ${
                darkMode ? 'bg-white/10 text-slate-200 hover:bg-white/20' : 'bg-slate-100 text-slate-500 hover:text-slate-800'
              }`}
            >
              Reset
            </button>
          </div>

          {/* 0. Toggle Dark Mode Cepat */}
          <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
            darkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200/70'
          }`}>
            <div className="flex items-center gap-2">
              <span className="text-sm">{darkMode ? '🌙' : '☀️'}</span>
              <span className="text-xs font-bold">{darkMode ? 'Dark Glass Aktif' : 'Mode Terang'}</span>
            </div>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              role="switch"
              aria-checked={darkMode}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                darkMode ? 'theme-primary-bar justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          {/* 1. Mode Glass vs Solid */}
          <div className="space-y-1.5">
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Mode Permukaan
            </span>
            <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl ${darkMode ? 'bg-white/10' : 'bg-slate-100'}`}>
              <button
                type="button"
                onClick={() => setGlassMode(true)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all ${
                  glassMode ? 'theme-primary-btn' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ✨ Frosted Glass
              </button>
              <button
                type="button"
                onClick={() => setGlassMode(false)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all ${
                  !glassMode ? (darkMode ? 'bg-slate-700 text-white shadow-xs' : 'bg-white text-slate-800 shadow-xs') : 'text-slate-400'
                }`}
              >
                Solid Bersih
              </button>
            </div>
          </div>

          {/* 2. Slider Transparansi Kaca */}
          {glassMode && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Transparansi Kaca
                </span>
                <span className="text-[11px] font-mono font-extrabold theme-primary-text">
                  {100 - opacityPct}% Bening
                </span>
              </div>
              <input
                type="range"
                min={25}
                max={95}
                step={1}
                value={120 - opacityPct}
                onChange={(e) => setOpacityPct(120 - Number(e.target.value))}
                className="w-full h-1.5 bg-slate-300/60 rounded-lg appearance-none cursor-pointer accent-[var(--theme-primary)]"
              />
              <div className="flex justify-between text-[9.5px] font-semibold text-slate-400">
                <span>Lebih Pekat</span>
                <span>Lebih Transparan</span>
              </div>
            </div>
          )}

          {/* 3. Pilihan Warna Utama + Custom Color Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Warna Tema
              </span>
              <label className={`inline-flex items-center gap-1.5 text-[10px] font-bold cursor-pointer px-2 py-0.5 rounded-lg ${
                darkMode ? 'bg-white/10 text-slate-200 hover:bg-white/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}>
                <span>Pilih Bebas</span>
                <input
                  type="color"
                  value={primaryHex}
                  onChange={(e) => setPrimaryHex(e.target.value)}
                  className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {COLOR_PRESETS.map((preset) => {
                const active = primaryHex.toLowerCase() === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setPrimaryHex(preset.hex)}
                    title={preset.name}
                    className={`flex flex-col items-center gap-1 p-1 rounded-xl border transition-all ${
                      active ? (darkMode ? 'border-white bg-white/10' : 'border-slate-800 bg-slate-50 shadow-xs') : 'border-transparent hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-sm ring-1 ring-slate-200/50"
                      style={{ backgroundColor: preset.hex }}
                    >
                      {active && (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Upload Gambar Background Kustom */}
          <div className={`space-y-2 p-2.5 rounded-xl border ${
            darkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50/90 border-slate-200/80'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Gambar Background Kustom
              </span>
              {bgImage && (
                <button
                  type="button"
                  onClick={handleRemoveBgImage}
                  className="text-[10px] font-bold text-rose-500 hover:text-rose-600 hover:underline"
                >
                  Hapus Gambar
                </button>
              )}
            </div>

            {bgImage && (
              <div className="relative h-20 rounded-xl overflow-hidden border border-white/40 shadow-xs">
                <img src={bgImage} alt="Preview Background" className="w-full h-full object-cover" />
                <div
                  className="absolute inset-0 flex items-end p-1.5"
                  style={{ background: `rgba(15, 23, 42, ${(bgDim / 100).toFixed(2)})` }}
                >
                  <span className="text-[9.5px] font-bold text-white bg-black/45 px-2 py-0.5 rounded-md backdrop-blur-xs">
                    Latar Aktif
                  </span>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadBgChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={isProcessingBg}
              onClick={() => fileInputRef.current?.click()}
              className={`w-full py-2 px-3 rounded-xl border border-dashed text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                darkMode
                  ? 'border-white/25 hover:border-white/50 bg-white/5 hover:bg-white/10 text-slate-200'
                  : 'border-slate-300 hover:border-[var(--theme-primary)] bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <span>🖼️</span>
              <span>{isProcessingBg ? 'Memproses & mengompres gambar...' : bgImage ? 'Ganti Gambar Background' : 'Upload Gambar Background'}</span>
            </button>

            {bgError && <p className="text-[10px] font-bold text-rose-500">{bgError}</p>}

            {bgImage && (
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400">Redupkan Gambar (Agar Teks Jelas)</span>
                  <span className="text-[10px] font-mono font-extrabold theme-primary-text">{bgDim}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={70}
                  step={1}
                  value={bgDim}
                  onChange={(e) => setBgDim(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-300/60 rounded-lg appearance-none cursor-pointer accent-[var(--theme-primary)]"
                />
              </div>
            )}
          </div>

          {/* 5. Latar Mesh Pastel (Saat Mode Glass & Tidak Pakai Gambar Kustom) */}
          {glassMode && !bgImage && (
            <div className="space-y-1.5">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Nuansa Latar Kaca
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {MESH_PRESETS.map((m) => {
                  const active = meshId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMeshId(m.id)}
                      className={`flex flex-col items-center gap-1 p-1 rounded-xl border transition-all ${
                        active ? (darkMode ? 'border-white bg-white/10' : 'border-slate-800 bg-slate-50 shadow-xs') : 'border-transparent hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="w-8 h-5 rounded-md border border-white/80 shadow-xs"
                        style={{ background: m.preview }}
                      />
                      <span className="text-[9px] font-bold">{m.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. Simpan Permanen ke Database */}
          <div className={`pt-2.5 border-t space-y-1.5 ${darkMode ? 'border-white/10' : 'border-slate-100'}`}>
            <button
              type="button"
              disabled={isSavingTheme || isProcessingBg}
              onClick={handleSavePermanent}
              className="w-full theme-primary-btn py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <span>{isSavingTheme ? 'Menyimpan...' : '💾 Simpan Permanen (Semua Perangkat)'}</span>
            </button>
            <p className="text-[9.5px] text-slate-400 text-center leading-tight">
              Tema &amp; gambar latar disimpan ke Database Google Sheets agar semua HP, PC &amp; halaman login memakai tampilan ini.
            </p>
          </div>
        </div>
      )}
    </div>
  );
});

export default ThemeSwitcher;
