import React from 'react';
import { Icons } from '../components/Icons';
import { getWarnaBg } from '../utils/helpers';
import AnimatedNumber from '../components/AnimatedNumber';
import EmptyState from '../components/EmptyState';

export const ProteksiKasTab = React.memo(({
  sumberDanaList,
  kasCairPerSumberMap
}) => {
  return (
    <div className="space-y-4 md:space-y-6 animate-fadeIn text-xs md:text-sm">
      <div className="arch-card p-4 md:p-6 space-y-4 md:space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center space-x-3">
            <div className="arch-title-icon">
              <Icons.Proteksi />
            </div>
            <div>
              <h2 className="font-extrabold text-base md:text-lg text-slate-800">
                Sistem Proteksi Kas Cair Per Sumber Dana Aktif
              </h2>
              <p className="text-[11px] md:text-xs text-slate-500">
                Mencegah pembuatan SPP atau pencairan dana yang melampaui nilai kas masuk nyata per jenis anggaran.
              </p>
            </div>
          </div>
          <span className="theme-primary-btn font-mono font-extrabold text-[11px] px-3 py-1.5 rounded-xl uppercase tracking-wider shrink-0">
            🛡️ Perlindungan Aktif
          </span>
        </div>

        {/* KARTU MONITORING KAS CAIR */}
        {sumberDanaList.length === 0 ? (
          <EmptyState
            icon="wallet"
            title="Belum ada Sumber Dana"
            subtitle="Tambahkan Sumber Dana di menu Referensi untuk memantau proteksi kas."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
            {sumberDanaList.map((s) => {
              const statusKas = kasCairPerSumberMap[s.code] || { cair: 0, realisasi: 0, sisa: 0, persen: 0 };
              const isKritis = statusKas.persen >= 90;

              return (
                <div
                  key={s.code}
                  className={`arch-card-hover p-4 rounded-2xl bg-white border transition-colors ${
                    isKritis ? 'border-rose-300 ring-1 ring-rose-100' : 'border-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-center gap-2 mb-3">
                    <span className="font-extrabold text-xs text-slate-800 truncate" title={s.nama}>
                      {s.nama}
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded uppercase shrink-0 ${
                        isKritis ? 'bg-rose-100 text-rose-800' : 'theme-badge-ta'
                      }`}
                    >
                      {s.code}
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-500 font-bold mb-1">
                        <span>Rasio Penyerapan Kas</span>
                        <span className={isKritis ? 'text-rose-600 font-black font-mono' : 'text-slate-800 font-mono'}>
                          <AnimatedNumber value={statusKas.persen} format="percent" duration={750} />
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/80">
                        <div
                          className={`h-full rounded-full animate-bar-grow ${isKritis ? 'bg-rose-600' : getWarnaBg(s.warna)}`}
                          style={{ width: `${Math.min(statusKas.persen, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 text-[11px] font-bold space-y-1 text-slate-500">
                      <div className="flex justify-between gap-2">
                        <span>Kas Masuk Riil</span>
                        <span className="text-slate-800 font-mono"><AnimatedNumber value={statusKas.cair} duration={800} /></span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Belanja Riil</span>
                        <span className="text-rose-600 font-mono">-<AnimatedNumber value={statusKas.realisasi} duration={800} /></span>
                      </div>
                      <div className="flex justify-between gap-2 pt-1.5 border-t border-slate-100 text-xs font-black">
                        <span className="text-slate-700">Sisa Kas Aman</span>
                        <span className={statusKas.sisa <= 0 ? 'text-rose-600 font-mono' : 'text-emerald-700 font-mono'}>
                          <AnimatedNumber value={statusKas.sisa} duration={850} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

export default ProteksiKasTab;
