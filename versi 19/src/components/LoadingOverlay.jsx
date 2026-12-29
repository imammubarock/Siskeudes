import React, { useState, useEffect } from 'react';

const DEFAULT_STAGES = [
  { min: 0, text: 'Menghubungkan ke server Google Apps Script...' },
  { min: 30, text: 'Mengambil profil desa & daftar tahun anggaran...' },
  { min: 55, text: 'Memuat data APBDes, kegiatan & kas masuk...' },
  { min: 78, text: 'Menyusun kalkulasi dasbor & proteksi kas...' },
  { min: 90, text: 'Hampir selesai, merapikan tampilan...' }
];

export const LoadingOverlay = React.memo(({ visible, message, selectedYear }) => {
  const [progress, setProgress] = useState(14);
  const [stageText, setStageText] = useState(message || DEFAULT_STAGES[0].text);

  useEffect(() => {
    setStageText(message || DEFAULT_STAGES[0].text);
  }, [message]);

  useEffect(() => {
    if (!visible) {
      setProgress(14);
      return;
    }

    setProgress(18);
    const isGenericMsg =
      !message ||
      message.startsWith('Menghubungkan') ||
      message.startsWith('Memuat data');

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 94) return prev;
        const step = prev < 40 ? 12 : prev < 70 ? 7 : prev < 85 ? 4 : 1.5;
        const next = Math.min(94, Math.round((prev + step) * 10) / 10);
        if (isGenericMsg) {
          for (let i = DEFAULT_STAGES.length - 1; i >= 0; i--) {
            if (next >= DEFAULT_STAGES[i].min) {
              setStageText(DEFAULT_STAGES[i].text);
              break;
            }
          }
        }
        return next;
      });
    }, 300);

    return () => clearInterval(interval);
  }, [visible, message]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/45 flex justify-center items-center z-[100] p-4">
      <div className="bg-white p-5 rounded-2xl shadow-xl border border-slate-200 w-full max-w-sm space-y-3.5">
        <div className="flex items-center space-x-3">
          <div className="theme-modal-header p-2.5 rounded-xl shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Siskeudes Digital v5.0</p>
            <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">{stageText}</p>
          </div>
          <span className="text-sm font-black font-mono theme-primary-text shrink-0">
            {Math.round(progress)}%
          </span>
        </div>

        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200 relative">
          <div
            className="h-full theme-primary-bar rounded-full transition-all duration-300 ease-out relative overflow-hidden"
            style={{ width: `${Math.max(8, Math.min(100, progress))}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-progress-shimmer" />
          </div>
        </div>

        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
          <span>Sinkronisasi Database Google Sheets</span>
          <span className="font-mono theme-primary-text">TA {selectedYear}</span>
        </div>
      </div>
    </div>
  );
});

export default LoadingOverlay;
