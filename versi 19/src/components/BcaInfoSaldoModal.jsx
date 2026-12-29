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
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="modal-surface animate-modal-in bg-white w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-blue-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Biru Klasik m-Info BCA */}
        <div
          className="px-4 py-3 text-white flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg, #003571 0%, #0058a8 65%, #0072ce 100%)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="bca-indicator-shell shrink-0">
              <span className="bca-indicator-dot is-green" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-100">m-Info Saldo Kas</p>
              <p className="text-xs font-extrabold truncate">Desa {profilDesa?.nama_desa || 'Digital'} • TA {selectedYear}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center text-xs font-bold"
            aria-label="Tutup"
          >
            ✕
          </button>
        </div>

        {/* Body Info Saldo */}
        <div className="p-4 space-y-3.5 max-h-[74vh] overflow-y-auto">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 border-b border-slate-100 pb-2">
            <span>{timestamp}</span>
            <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">RKD • TA {selectedYear}</span>
          </div>

          {/* Total Saldo Kas Riil */}
          <div className="rounded-xl p-3.5 bg-gradient-to-br from-blue-50 to-sky-50/70 border border-blue-200/70">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-800/80">Total Saldo Kas Riil (Siap Belanja)</p>
            <p className="text-xl font-black font-mono text-[#004488] mt-0.5 tracking-tight">
              {formatRupiah(sisaSaldoKas)}
            </p>
            <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-blue-200/60 text-[10px]">
              <div>
                <span className="block text-slate-500 font-semibold">Target</span>
                <span className="font-mono font-bold text-slate-700 block truncate">{formatRupiah(totalTargetPendapatan)}</span>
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
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 overflow-hidden bg-white">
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

        {/* Footer Tombol OK khas BCA mobile */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200/80 flex items-center gap-2">
          {onGoProteksi && (
            <button
              type="button"
              onClick={() => { onClose(); onGoProteksi(); }}
              className="flex-1 py-2.5 px-3 rounded-xl border border-blue-200 bg-white text-[#0055a5] font-bold text-xs active:scale-95 transition-transform"
            >
              Detail Proteksi
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl text-white font-extrabold text-xs shadow-sm active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(135deg, #0058a8 0%, #003d7a 100%)' }}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
});

export default BcaInfoSaldoModal;
