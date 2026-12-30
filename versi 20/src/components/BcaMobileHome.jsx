import React, { useState, useMemo } from 'react';
import { formatRupiah } from '../utils/helpers';
import AnimatedNumber from './AnimatedNumber';
import EmptyState from './EmptyState';
import { renderTabIcon } from './Icons';

function getMobileGreeting() {
  const now = new Date();
  const h = now.getHours();
  let greeting = 'Selamat Malam';
  if (h >= 4 && h < 11) greeting = 'Selamat Pagi';
  else if (h >= 11 && h < 15) greeting = 'Selamat Siang';
  else if (h >= 15 && h < 18) greeting = 'Selamat Sore';
  const dateText = now.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  return { greeting, dateText };
}

export const BcaMobileHome = React.memo(({
  statusKeseimbangan,
  totalTargetPendapatan,
  totalKasMasuk,
  totalKasKeluar,
  sisaSaldoKas,
  selisihKeseimbangan,
  unmatchedSumberDana,
  kegiatanList,
  pelaksanaList,
  notifikasiJadwal,
  profilDesa,
  selectedYear,
  isAdmin,
  canEdit,
  onSelectTab,
  onQuickAction,
  onOpenInfoSaldo,
  onOpenTahunModal,
  onOpenProfilModal,
  onOpenLoginModal
}) => {
  const [hideSaldo, setHideSaldo] = useState(false);
  const [scheduleFilter, setScheduleFilter] = useState('bulan_ini');
  const [showUnmatchedDetail, setShowUnmatchedDetail] = useState(statusKeseimbangan === 'DEFICIT');

  const { greeting } = useMemo(() => getMobileGreeting(), []);

  const pelaksanaById = useMemo(() => {
    const map = {};
    for (let i = 0; i < pelaksanaList.length; i++) {
      map[pelaksanaList[i].id] = pelaksanaList[i].nama;
    }
    return map;
  }, [pelaksanaList]);

  const jadwalRows = useMemo(() => {
    const bulanIni = notifikasiJadwal?.bulanIni || [];
    const bulanDepan = notifikasiJadwal?.bulanDepan || [];
    const list = [];
    if (scheduleFilter === 'bulan_ini' || scheduleFilter === 'all') {
      for (let i = 0; i < bulanIni.length; i++) {
        list.push({ ...bulanIni[i], statusLabel: 'Bulan Ini', isCurrent: true });
      }
    }
    if (scheduleFilter === 'bulan_depan' || scheduleFilter === 'all') {
      for (let i = 0; i < bulanDepan.length; i++) {
        list.push({ ...bulanDepan[i], statusLabel: 'Bulan Depan', isCurrent: false });
      }
    }
    return list;
  }, [notifikasiJadwal, scheduleFilter]);

  const relevantUnmatched = useMemo(() => {
    if (statusKeseimbangan === 'SURPLUS') {
      return (unmatchedSumberDana || []).filter((u) => u.status === 'SURPLUS');
    }
    return unmatchedSumberDana || [];
  }, [statusKeseimbangan, unmatchedSumberDana]);

  const handleMenuTap = (item) => {
    if (item.adminOnly && !isAdmin) {
      onOpenLoginModal?.();
      return;
    }
    if (item.action === 'info_saldo') {
      onOpenInfoSaldo?.();
    } else if (item.action === 'tahun_modal') {
      onOpenTahunModal?.();
    } else if (item.action === 'profil_modal') {
      onOpenProfilModal?.();
    } else if (item.tabId) {
      onSelectTab?.(item.tabId);
    }
  };

  // Grid 8 Ikon Squircle 4x2 (Persis Proyek Keuangan / UPJA Mobile)
  const menuItems = [
    {
      id: 'pagu_sumber',
      label: 'Kas Masuk',
      tabId: 'pagu_sumber',
      icon: renderTabIcon('pagu_sumber')
    },
    {
      id: 'kegiatan',
      label: 'Kegiatan',
      tabId: 'kegiatan',
      icon: renderTabIcon('kegiatan')
    },
    {
      id: 'transaksi',
      label: 'SPP Belanja',
      tabId: 'transaksi',
      icon: renderTabIcon('transaksi')
    },
    {
      id: 'proteksi_kas',
      label: 'Proteksi Kas',
      tabId: 'proteksi_kas',
      icon: renderTabIcon('proteksi_kas')
    },
    {
      id: 'penyesuaian',
      label: 'Penyesuaian',
      tabId: 'penyesuaian',
      adminOnly: true,
      icon: renderTabIcon('penyesuaian')
    },
    {
      id: 'simulasi',
      label: 'Sandbox',
      tabId: 'simulasi',
      icon: renderTabIcon('simulasi')
    },
    {
      id: 'laporan',
      label: 'Laporan',
      tabId: 'laporan',
      icon: renderTabIcon('laporan')
    },
    {
      id: 'referensi',
      label: 'Referensi',
      tabId: 'referensi',
      icon: renderTabIcon('referensi')
    }
  ];

  const persenSerapan = totalTargetPendapatan > 0 ? (totalKasKeluar / totalTargetPendapatan) * 100 : 0;

  return (
    <div className="space-y-4 text-xs pb-2">
      {/* 1. SAPAAN PENGGUNA + ROLE PILL (CLEAN WHITE PERSIS PROYEK KEUANGAN MOBILE) */}
      <div className="pt-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl keu-bca-soft-btn font-extrabold text-xs flex items-center justify-center shrink-0">
            {isAdmin ? 'AD' : 'DS'}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500 leading-tight">{greeting},</p>
            <p className="text-[14px] font-extrabold text-slate-900 uppercase tracking-tight truncate">
              Desa {profilDesa?.nama_desa || 'Digital'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
              isAdmin
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            {isAdmin ? 'Admin' : 'Publik'}
          </span>
        </div>
      </div>

      {/* 2. BANNER SALDO KAS GRADIENT (PERSIS BANNER KEUDES / UPJA MOBILE) */}
      <div className="keu-bca-banner rounded-2xl p-3.5 text-white">
        <div className="flex items-center justify-between gap-3 relative z-10">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/85">
                Total Saldo Kas Riil
              </span>
              <button
                type="button"
                onClick={() => setHideSaldo((v) => !v)}
                className="text-white/90 hover:text-white active:scale-90 p-0.5 transition-transform"
                title={hideSaldo ? 'Tampilkan Saldo' : 'Sembunyikan Saldo'}
                aria-label={hideSaldo ? 'Tampilkan Saldo' : 'Sembunyikan Saldo'}
              >
                {hideSaldo ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            <div className="text-[22px] font-extrabold tracking-tight font-mono mt-0.5 truncate leading-tight">
              {hideSaldo ? 'Rp •••••••••' : <AnimatedNumber value={sisaSaldoKas} duration={900} />}
            </div>
            <button
              type="button"
              onClick={onOpenInfoSaldo}
              className="mt-1 text-[10.5px] font-bold text-amber-200 hover:text-white inline-flex items-center gap-1 active:opacity-80"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <span className="truncate">
                Target APBDes: <span className="font-mono">{hideSaldo ? '••••••' : formatRupiah(totalTargetPendapatan)}</span>
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenInfoSaldo}
            className="shrink-0 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/25 px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all"
          >
            <span>Rincian</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Kas Masuk & Belanja Riil (2 Kolom Persis KEUDES Mobile) */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/15 relative z-10">
          <button
            type="button"
            onClick={() => onSelectTab?.('pagu_sumber')}
            className="flex items-center gap-1.5 min-w-0 text-left active:opacity-80"
          >
            <span className="w-6 h-6 rounded-lg bg-emerald-400/20 text-emerald-200 flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[10px] text-white/85 uppercase font-bold tracking-wide">Kas Masuk</p>
              <p className="text-[13.5px] sm:text-[15px] font-extrabold font-mono tracking-tight truncate leading-tight mt-0.5">
                {hideSaldo ? '••••••' : formatRupiah(totalKasMasuk)}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab?.('transaksi')}
            className="flex items-center gap-1.5 min-w-0 text-left active:opacity-80"
          >
            <span className="w-6 h-6 rounded-lg bg-rose-400/20 text-rose-200 flex items-center justify-center shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[10px] text-white/85 uppercase font-bold tracking-wide">Belanja Riil</p>
              <p className="text-[13.5px] sm:text-[15px] font-extrabold font-mono tracking-tight truncate leading-tight mt-0.5">
                {hideSaldo ? '••••••' : formatRupiah(totalKasKeluar)}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* 3. PERINGATAN APBDES (HANYA JIKA BELUM BERIMBANG) */}
      {statusKeseimbangan !== 'BALANCED' && (
        <div
          className={`rounded-2xl border px-3.5 py-2.5 ${
            statusKeseimbangan === 'DEFICIT'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold leading-snug">
              <strong>{statusKeseimbangan === 'DEFICIT' ? 'Defisit:' : 'Belum Teralokasi:'}</strong>{' '}
              <span className="font-mono font-bold">{formatRupiah(Math.abs(selisihKeseimbangan))}</span>
            </p>
            {relevantUnmatched.length > 0 && (
              <button
                type="button"
                onClick={() => setShowUnmatchedDetail((v) => !v)}
                className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white border border-black/10 shrink-0"
              >
                {showUnmatchedDetail ? 'Tutup' : `Cek (${relevantUnmatched.length})`}
              </button>
            )}
          </div>
          {showUnmatchedDetail && relevantUnmatched.length > 0 && (
            <div className="mt-2 pt-2 border-t border-black/10 space-y-1">
              {relevantUnmatched.map((u) => (
                <div key={u.code} className="flex justify-between text-[10.5px] bg-white px-2 py-1 rounded-lg">
                  <span className="font-semibold truncate">{u.code} · {u.nama}</span>
                  <span className={`font-mono font-bold shrink-0 ${u.status === 'DEFICIT' ? 'text-rose-600' : 'text-amber-700'}`}>
                    {u.status === 'DEFICIT' ? `-${formatRupiah(Math.abs(u.selisih))}` : `+${formatRupiah(u.selisih)}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. GRID 8 IKON SQUIRCLE 4x2 (PERSIS PROYEK KEUANGAN / UPJA MOBILE) */}
      <div className="grid grid-cols-4 gap-y-3.5 gap-x-2 pt-0.5">
        {menuItems.map((item) => {
          const locked = item.adminOnly && !isAdmin;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMenuTap(item)}
              className="keu-bca-tile"
            >
              <div className={`keu-bca-squircle ${locked ? 'opacity-80' : ''}`}>
                <span className="scale-110">{item.icon}</span>
                {locked && (
                  <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-amber-400 text-slate-900 text-[9px] flex items-center justify-center shadow-sm border border-white font-black">
                    🔒
                  </span>
                )}
              </div>
              <span className="keu-bca-label">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 5. RINGKASAN POS APBDES CLEAN WHITE 2x2 (PERSIS "SALDO PER MODUL" PROYEK KEUANGAN) */}
      <div className="pt-1">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
            Ringkasan APBDes
          </h3>
          {canEdit && onQuickAction ? (
            <button
              type="button"
              onClick={() => onQuickAction('spp')}
              className="text-[11px] font-bold px-3 py-1 rounded-full keu-bca-soft-btn flex items-center gap-1"
            >
              <span>+</span>
              <span>Catat SPP</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenInfoSaldo}
              className="text-[11px] font-bold px-3 py-1 rounded-full keu-bca-soft-btn flex items-center gap-1"
            >
              <span>Info Saldo ›</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pb-1">
          <button type="button" onClick={() => onSelectTab?.('kegiatan')} className="keu-mini-card text-left">
            <p className="text-[10px] font-bold uppercase text-slate-400 truncate">Target APBDes</p>
            <p className="text-sm font-extrabold font-mono text-slate-900 mt-1 truncate">
              {hideSaldo ? '••••••' : formatRupiah(totalTargetPendapatan)}
            </p>
          </button>
          <button type="button" onClick={() => onSelectTab?.('kegiatan')} className="keu-mini-card text-left">
            <p className="text-[10px] font-bold uppercase text-slate-400 truncate">Serapan ({kegiatanList.length} Keg)</p>
            <p className="text-sm font-extrabold font-mono text-slate-900 mt-1 truncate">
              {persenSerapan.toFixed(1)}%
            </p>
          </button>
          <button type="button" onClick={onOpenInfoSaldo} className="keu-mini-card text-left">
            <p className="text-[10px] font-bold uppercase text-slate-400 truncate">Status APBDes</p>
            <p className={`text-sm font-extrabold mt-1 truncate ${
              statusKeseimbangan === 'BALANCED'
                ? 'text-emerald-600'
                : statusKeseimbangan === 'DEFICIT'
                ? 'text-rose-600'
                : 'text-amber-600'
            }`}>
              {statusKeseimbangan === 'BALANCED' ? '● Berimbang' : statusKeseimbangan === 'DEFICIT' ? '● Defisit' : '● Surplus'}
            </p>
          </button>
          <button
            type="button"
            onClick={() => (isAdmin ? onOpenTahunModal?.() : onSelectTab?.('proteksi_kas'))}
            className="keu-mini-card text-left"
          >
            <p className="text-[10px] font-bold uppercase text-slate-400 truncate">
              {isAdmin ? 'Tahun Anggaran' : 'Proteksi Kas'}
            </p>
            <p className="text-sm font-extrabold font-mono text-slate-900 mt-1 truncate">
              {isAdmin ? `TA ${selectedYear} ›` : 'Cek Saldo ›'}
            </p>
          </button>
        </div>

        {/* Tombol Cepat Khusus Admin (Input Kas Masuk & Profil Desa) */}
        {isAdmin && (
          <div className="grid grid-cols-2 gap-2 mt-2">
            <button
              type="button"
              onClick={() => onQuickAction?.('kas_masuk')}
              className="py-2 px-3 rounded-xl keu-bca-soft-btn text-[11px] font-extrabold flex items-center justify-center gap-1.5"
            >
              <span>+</span>
              <span>Input Kas Masuk</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenProfilModal?.()}
              className="py-2 px-3 rounded-xl keu-bca-soft-btn text-[11px] font-extrabold flex items-center justify-center gap-1.5"
            >
              <span>⚙️</span>
              <span>Profil Desa</span>
            </button>
          </div>
        )}
      </div>

      {/* 6. PEMISAH & JADWAL REMINDER KEGIATAN CLEAN WHITE */}
      <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
            Jadwal &amp; Reminder
          </span>
          <button
            type="button"
            onClick={() => onSelectTab?.('kegiatan')}
            className="text-[10.5px] font-bold theme-primary-text shrink-0"
          >
            Lihat semua &rsaquo;
          </button>
        </div>

        <div className="keu-mobile-card overflow-hidden">
          <div className="p-2.5 border-b border-slate-100">
            <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-0.5 text-[10.5px] font-semibold">
              <button
                type="button"
                onClick={() => setScheduleFilter('bulan_ini')}
                className={`py-1.5 px-1.5 rounded-lg truncate transition-colors ${
                  scheduleFilter === 'bulan_ini'
                    ? 'theme-primary-btn font-bold'
                    : 'text-slate-600'
                }`}
              >
                {notifikasiJadwal.namaBulanIni} ({notifikasiJadwal.bulanIni.length})
              </button>
              <button
                type="button"
                onClick={() => setScheduleFilter('bulan_depan')}
                className={`py-1.5 px-1.5 rounded-lg truncate transition-colors ${
                  scheduleFilter === 'bulan_depan'
                    ? 'theme-primary-btn font-bold'
                    : 'text-slate-600'
                }`}
              >
                {notifikasiJadwal.namaBulanDepan} ({notifikasiJadwal.bulanDepan.length})
              </button>
              <button
                type="button"
                onClick={() => setScheduleFilter('all')}
                className={`py-1.5 px-1.5 rounded-lg truncate transition-colors ${
                  scheduleFilter === 'all'
                    ? 'theme-primary-btn font-bold'
                    : 'text-slate-600'
                }`}
              >
                Semua ({notifikasiJadwal.bulanIni.length + notifikasiJadwal.bulanDepan.length})
              </button>
            </div>
          </div>

          {jadwalRows.length === 0 ? (
            <EmptyState
              icon="calendar"
              title="Jadwal bulan ini tuntas!"
              subtitle="Tidak ada reminder kegiatan pada filter bulan yang dipilih."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {jadwalRows.map((k) => (
                <div key={`bca-j-${k.statusLabel}-${k.id}`} className="px-3 py-2.5 flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2 min-w-0">
                    <span
                      className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                        k.isCurrent ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 leading-snug">{k.nama}</p>
                      <p className="text-[10.5px] text-slate-500 mt-0.5 truncate">
                        {k.statusLabel} • PKA: <span className="font-semibold text-slate-700">{pelaksanaById[k.pelaksanaId] || 'Belum diset'}</span>
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] font-extrabold theme-primary-text shrink-0">
                    {formatRupiah(k.pagu)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default BcaMobileHome;
