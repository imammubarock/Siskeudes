import React, { useMemo } from 'react';
import { formatRupiah } from '../utils/helpers';

export const BcaInfoSaldoModal = React.memo(({
  show,
  onClose,
  selectedYear,
  profilDesa,
  sisaSaldoKas,
  totalTargetPendapatan,
  totalKasMasuk,
  totalKasKeluar,
  sumberDanaList = [],
  kasCairPerSumberMap = {},
  onGoProteksi
}) => {
  const timestamp = useMemo(() => {
    if (!show) return '';
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }, [show]);

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="modal-surface keu-mobile-sheet animate-modal-in bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl border border-slate-200/90"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Gradient Adaptif Warna Tema */}
        <div className="keu-bca-banner px-4 py-3.5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0 relative z-10">
            <span className="keu-status-lamp shrink-0" />
            <div className="min-w-0 leading-tight">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-white/85">Info Saldo Kas</p>
              <p className="text-xs font-extrabold truncate">Desa {profilDesa?.nama_desa || 'Digital'} • TA {selectedYear}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="relative z-10 w-7 h-7 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center text-xs font-bold"
            aria-label="Tutup"
          >
            ✕
          </button>
        </div>

        {/* Body Info Saldo */}
        <div className="p-4 space-y-3.5 max-h-[72vh] overflow-y-auto">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 border-b border-slate-100 pb-2">
            <span>{timestamp}</span>
            <span className="font-bold theme-badge-ta px-2 py-0.5 rounded-md">RKD • TA {selectedYear}</span>
          </div>

          {/* Total Saldo Kas Riil */}
          <div className="rounded-2xl p-3.5 keu-bca-soft-btn border">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Total Saldo Kas Riil (Siap Belanja)</p>
            <p className="text-xl font-black font-mono theme-primary-text mt-0.5 tracking-tight">
              {formatRupiah(sisaSaldoKas)}
            </p>
            <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-black/10 text-[10px]">
              <div>
                <span className="block text-slate-500 font-semibold">Target</span>
                <span className="font-mono font-bold text-slate-800 block truncate">{formatRupiah(totalTargetPendapatan)}</span>
              </div>
              <div>
                <span className="block text-slate-500 font-semibold">Kas Masuk</span>
                <span className="font-mono font-bold text-emerald-700 block truncate">{formatRupiah(totalKasMasuk)}</span>
              </div>
              <div>
                <span className="block text-slate-500 font-semibold">Belanja</span>
                <span className="font-mono font-bold text-rose-600 block truncate">{formatRupiah(totalKasKeluar)}</span>
              </div>
            </div>
          </div>

          {/* Rincian Saldo per Sumber Dana */}
          <div>
            <p className="text-[11px] font-extrabold text-slate-700 mb-2 flex items-center justify-between">
              <span>Rincian Sisa Kas per Sumber Dana</span>
              <span className="text-[10px] font-semibold text-slate-400">{sumberDanaList.length} Rekening</span>
            </p>
            {sumberDanaList.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">Belum ada data sumber dana.</p>
            ) : (
              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 overflow-hidden bg-white">
                {sumberDanaList.map((s) => {
                  const st = kasCairPerSumberMap[s.code] || { cair: 0, realisasi: 0, sisa: 0, persen: 0 };
                  const isKritis = st.persen >= 90 || st.sisa <= 0;
                  return (
                    <div key={s.code} className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${isKritis ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 truncate">{s.code}</p>
                          <p className="text-[10px] text-slate-400 truncate">{s.nama}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`font-mono font-extrabold ${st.sisa <= 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                          {formatRupiah(st.sisa)}
                        </p>
                        <p className="text-[9.5px] font-mono text-slate-400">
                          Serap {Math.min(Math.round(st.persen || 0), 100)}%
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Tombol Aksi */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200/80 flex items-center gap-2">
          {onGoProteksi && (
            <button
              type="button"
              onClick={() => { onClose(); onGoProteksi(); }}
              className="flex-1 py-2.5 px-3 rounded-xl keu-bca-soft-btn font-bold text-xs active:scale-95 transition-transform"
            >
              Detail Proteksi
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl theme-primary-btn font-extrabold text-xs shadow-sm active:scale-95 transition-transform"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
});

export default BcaInfoSaldoModal;
