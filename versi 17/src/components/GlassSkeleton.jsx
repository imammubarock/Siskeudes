import React from 'react';

export const GlassSkeleton = React.memo(({ message = 'Memuat data APBDes...', selectedYear = '2026' }) => {
  return (
    <div className="space-y-4 sm:space-y-5 animate-tab-enter">
      {/* Status Loading Pill */}
      <div className="arch-card px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full theme-primary-bar animate-pulse shrink-0" />
          <p className="text-xs font-bold text-slate-600 truncate">{message}</p>
        </div>
        <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full theme-badge-ta shrink-0">
          TA {selectedYear}
        </span>
      </div>

      {/* Greeting Skeleton */}
      <div className="arch-card p-4 sm:p-5 flex items-center justify-between gap-3">
        <div className="space-y-2 flex-1">
          <div className="skeleton-block h-4 w-48 sm:w-64" />
          <div className="skeleton-block h-3 w-36 sm:w-52" />
        </div>
        <div className="hidden sm:flex gap-2">
          <div className="skeleton-block h-8 w-24 rounded-xl" />
          <div className="skeleton-block h-8 w-24 rounded-xl" />
        </div>
      </div>

      {/* 4 KPI Cards Skeleton */}
      <div className="arch-card p-4 sm:p-5 space-y-4">
        <div className="space-y-1.5">
          <div className="skeleton-block h-4 w-40" />
          <div className="skeleton-block h-3 w-64" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white/60 rounded-2xl border border-slate-200/70 p-4 space-y-3">
              <div className="flex justify-between items-center gap-2">
                <div className="skeleton-block h-3.5 w-28" />
                <div className="skeleton-block h-8 w-8 rounded-full" />
              </div>
              <div className="skeleton-block h-6 w-44" />
              <div className="skeleton-block h-1.5 w-full rounded-full" />
              <div className="flex justify-between">
                <div className="skeleton-block h-3 w-32" />
                <div className="skeleton-block h-3 w-10" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Table / Schedule Skeleton */}
      <div className="arch-card p-4 sm:p-5 space-y-3">
        <div className="flex justify-between items-center gap-2">
          <div className="skeleton-block h-4 w-48" />
          <div className="skeleton-block h-7 w-40 rounded-lg" />
        </div>
        <div className="space-y-2.5 pt-1">
          {[1, 2, 3, 4].map((r) => (
            <div key={r} className="flex items-center justify-between gap-3 py-2 border-b border-slate-200/50 last:border-0">
              <div className="skeleton-block h-5 w-20 rounded-full shrink-0" />
              <div className="skeleton-block h-4 flex-1" />
              <div className="skeleton-block h-4 w-28 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default GlassSkeleton;
