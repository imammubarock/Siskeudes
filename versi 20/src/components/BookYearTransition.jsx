import React from 'react';

export const BookYearTransition = ({ show, fromYear, toYear, phase = 'turning', subtitle }) => {
  if (!show) return null;

  const isOpened = phase === 'opened';
  const isFading = phase === 'fading';

  return (
    <div
      className={`fixed inset-0 z-[999] flex items-center justify-center overflow-hidden transition-opacity duration-350 ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 42%, rgba(30, 58, 95, 0.88) 0%, rgba(15, 23, 42, 0.94) 65%, rgba(9, 13, 24, 0.97) 100%)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)'
      }}
    >
      <style>{`
        .sk-book-stage {
          perspective: 1200px;
          width: 196px;
          height: 132px;
          margin: 0 auto;
          position: relative;
        }
        .sk-book {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transform: rotateX(16deg);
          transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .sk-book.is-opened {
          transform: rotateX(8deg) scale(1.04);
        }
        .sk-book-cover {
          position: absolute;
          inset: -6px -8px -7px -8px;
          border-radius: 12px;
          background: linear-gradient(135deg, #065f46 0%, #0f3d2e 48%, #0c2d23 100%);
          border: 1.5px solid rgba(251, 191, 36, 0.45);
          box-shadow:
            0 18px 40px rgba(0, 0, 0, 0.5),
            inset 0 1px 0 rgba(255, 255, 255, 0.16);
        }
        .sk-book-spine {
          position: absolute;
          top: -6px;
          bottom: -7px;
          left: 50%;
          width: 14px;
          transform: translateX(-50%);
          background: linear-gradient(90deg, rgba(0,0,0,0.45) 0%, rgba(251,191,36,0.32) 50%, rgba(0,0,0,0.45) 100%);
          border-radius: 4px;
          z-index: 2;
        }
        .sk-page-base {
          position: absolute;
          top: 2px;
          bottom: 2px;
          width: calc(50% - 2px);
          background: linear-gradient(180deg, #fffdf7 0%, #f8f4e8 100%);
          box-shadow: inset 0 0 14px rgba(120, 90, 40, 0.12);
          padding: 12px 11px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
        }
        .sk-page-left {
          left: 2px;
          border-radius: 6px 2px 2px 6px;
          border-right: 1px solid rgba(148, 163, 184, 0.4);
          box-shadow: inset -12px 0 16px -10px rgba(15, 23, 42, 0.2);
        }
        .sk-page-right {
          right: 2px;
          border-radius: 2px 6px 6px 2px;
          border-left: 1px solid rgba(148, 163, 184, 0.35);
          box-shadow: inset 12px 0 16px -10px rgba(15, 23, 42, 0.18);
        }
        .sk-ledger-lines {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 6px;
        }
        .sk-ledger-line {
          height: 3px;
          border-radius: 99px;
          background: rgba(148, 163, 184, 0.35);
        }
        .sk-flip-page {
          position: absolute;
          top: 2px;
          bottom: 2px;
          left: 50%;
          width: calc(50% - 2px);
          transform-origin: left center;
          transform-style: preserve-3d;
          border-radius: 2px 6px 6px 2px;
          background: linear-gradient(90deg, #f3eedf 0%, #fffdf7 18%, #f8f3e3 100%);
          border: 1px solid rgba(148, 163, 184, 0.35);
          box-shadow: 2px 0 12px rgba(15, 23, 42, 0.18);
          padding: 12px 11px;
          animation: skBookFlip 1.65s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
          backface-visibility: visible;
        }
        .sk-flip-page-2 {
          animation-delay: 0.55s;
        }
        .sk-flip-page-3 {
          animation-delay: 1.1s;
        }
        .sk-book.is-opened .sk-flip-page {
          animation: none;
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        @keyframes skBookFlip {
          0% {
            transform: rotateY(0deg);
            filter: brightness(1);
            z-index: 6;
          }
          45% {
            transform: rotateY(-90deg);
            filter: brightness(0.92);
            z-index: 10;
          }
          82% {
            transform: rotateY(-180deg);
            filter: brightness(0.96);
            z-index: 4;
          }
          100% {
            transform: rotateY(-180deg);
            opacity: 0;
            z-index: 2;
          }
        }
        @keyframes skBookProgress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(260%); }
        }
        .sk-book-progress-runner {
          animation: skBookProgress 1.35s ease-in-out infinite;
        }
      `}</style>

      {/* Centerpiece Card */}
      <div className="relative z-10 max-w-md w-full mx-4 text-center px-6 py-7 rounded-3xl border border-emerald-400/25 bg-slate-900/75 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.55)] space-y-5">
        {/* 3D Animated Ledger Book */}
        <div className="pt-1 pb-1 relative">
          <div className="sk-book-stage">
            <div className={`sk-book ${isOpened ? 'is-opened' : ''}`}>
              <div className="sk-book-cover" />
              <div className="sk-book-spine" />

              {/* Halaman Kiri (Tahun Sebelumnya) */}
              <div className="sk-page-base sk-page-left">
                <div>
                  <div className="text-[8px] font-black uppercase tracking-widest text-slate-400 text-left">
                    Arsip
                  </div>
                  <div className="font-mono text-sm font-black text-slate-500 text-left leading-tight">
                    TA {fromYear || '-'}
                  </div>
                  <div className="sk-ledger-lines">
                    <span className="sk-ledger-line w-full" />
                    <span className="sk-ledger-line w-4/5" />
                    <span className="sk-ledger-line w-11/12" />
                    <span className="sk-ledger-line w-3/5" />
                  </div>
                </div>
                <div className="h-1.5 w-10 rounded-full bg-slate-200" />
              </div>

              {/* Halaman Kanan (Tahun Baru) */}
              <div className="sk-page-base sk-page-right">
                <div>
                  <div className="text-[8px] font-black uppercase tracking-widest text-emerald-600 text-right">
                    Buku Baru
                  </div>
                  <div className="font-mono text-sm font-black text-emerald-700 text-right leading-tight">
                    TA {toYear || '-'}
                  </div>
                  <div className="sk-ledger-lines">
                    <span className="sk-ledger-line w-full !bg-emerald-500/30" />
                    <span className="sk-ledger-line w-5/6 ml-auto !bg-emerald-500/25" />
                    <span className="sk-ledger-line w-11/12 ml-auto !bg-amber-500/30" />
                    <span className="sk-ledger-line w-2/3 ml-auto !bg-emerald-500/25" />
                  </div>
                </div>
                <div className="flex justify-end">
                  <span className="text-[9px] font-black text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                    {isOpened ? '✓ AKTIF' : 'APBDes'}
                  </span>
                </div>
              </div>

              {/* 3 Lembar Halaman yang Membalik Halus 3D */}
              <div className="sk-flip-page">
                <div className="sk-ledger-lines mt-4">
                  <span className="sk-ledger-line w-full" />
                  <span className="sk-ledger-line w-4/5" />
                  <span className="sk-ledger-line w-5/6" />
                  <span className="sk-ledger-line w-2/3" />
                </div>
              </div>
              <div className="sk-flip-page sk-flip-page-2">
                <div className="sk-ledger-lines mt-4">
                  <span className="sk-ledger-line w-5/6" />
                  <span className="sk-ledger-line w-full" />
                  <span className="sk-ledger-line w-3/4" />
                  <span className="sk-ledger-line w-4/5" />
                </div>
              </div>
              <div className="sk-flip-page sk-flip-page-3">
                <div className="sk-ledger-lines mt-4">
                  <span className="sk-ledger-line w-4/5" />
                  <span className="sk-ledger-line w-11/12" />
                  <span className="sk-ledger-line w-2/3" />
                  <span className="sk-ledger-line w-5/6" />
                </div>
              </div>
            </div>
          </div>

          {isOpened && (
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-extrabold animate-bounce">
              <span>✓</span>
              <span>Buku Kas TA {toYear} Resmi Dibuka</span>
            </div>
          )}
        </div>

        {/* Judul & Indikator Tahun */}
        <div className="space-y-1.5">
          <p className="text-[10.5px] font-black uppercase tracking-[0.22em] text-emerald-300/90">
            {isOpened ? 'Tahun Anggaran Baru Aktif' : 'Membuka Buku Tahun Anggaran'}
          </p>

          <div className="flex items-center justify-center gap-3 pt-0.5">
            <span
              className={`font-mono text-xl sm:text-2xl font-black transition-all duration-400 ${
                isOpened ? 'text-slate-500 line-through scale-90' : 'text-slate-300'
              }`}
            >
              TA {fromYear}
            </span>
            <span className="text-lg text-amber-300">📖</span>
            <span
              className={`font-mono text-2xl sm:text-3xl font-black transition-all duration-400 ${
                isOpened
                  ? 'text-emerald-300 scale-105'
                  : 'text-amber-200'
              }`}
            >
              TA {toYear}
            </span>
          </div>
        </div>

        <p className="text-xs font-medium text-slate-200/90 leading-relaxed">
          {isOpened
            ? `Data Buku Kas & APBDes TA ${toYear} siap digunakan.`
            : (subtitle || `Menyimpan arsip TA ${fromYear}, menggabungkan SiLPA, dan membuka buku TA ${toYear}...`)}
        </p>

        {/* Progress Bar Halus */}
        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/80 relative">
          {isOpened ? (
            <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 transition-all duration-400" />
          ) : (
            <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-300 to-amber-300 sk-book-progress-runner" />
          )}
        </div>
      </div>
    </div>
  );
};

export default BookYearTransition;
