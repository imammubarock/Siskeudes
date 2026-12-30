import React from 'react';

export const EmptyState = React.memo(({
  title = 'Belum ada data',
  subtitle = 'Data belum tersedia atau tidak cocok dengan filter pencarian.',
  icon = 'folder' // 'folder' | 'calendar' | 'search' | 'wallet'
}) => {
  const renderSvg = () => {
    if (icon === 'calendar') {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 theme-primary-text" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    }
    if (icon === 'search') {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 theme-primary-text" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      );
    }
    if (icon === 'wallet') {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 theme-primary-text" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      );
    }
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 theme-primary-text" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
      </svg>
    );
  };

  return (
    <div className="py-10 px-4 flex flex-col items-center justify-center text-center animate-tab-enter">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3" style={{ background: 'var(--theme-primary-soft)', border: '1px solid var(--theme-primary-border)' }}>
        {renderSvg()}
      </div>
      <p className="text-xs sm:text-sm font-extrabold text-slate-700">{title}</p>
      <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">{subtitle}</p>
    </div>
  );
});

export default EmptyState;
