import React, { useState, useMemo } from 'react';
import { formatRupiah } from '../utils/helpers';
import AnimatedNumber from './AnimatedNumber';
import EmptyState from './EmptyState';
import { Icons, renderTabIcon } from './Icons';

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

  const { greeting, dateText } = useMemo(() => getMobileGreeting(), []);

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

  // Grid Ikon Khas Beranda BCA mobile (12 Menu Utama 1-Tap)
  const menuItems = [
    {
      id: 'info_saldo',
      label: 'm-Info Saldo',
      action: 'info_saldo',
      tone: '',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      )
    },
    {
      id: 'pagu_sumber',
      label: 'Kas Masuk',
      tabId: 'pagu_sumber',
      tone: 'tone-teal',
      icon: renderTabIcon('pagu_sumber')
    },
    {
      id: 'kegiatan',
      label: 'Kegiatan',
      tabId: 'kegiatan',
      tone: 'tone-sky',
      icon: renderTabIcon('kegiatan')
    },
    {
      id: 'transaksi',
      label: 'SPP Belanja',
      tabId: 'transaksi',
      tone: 'tone-indigo',
      icon: renderTabIcon('transaksi')
    },
    {
      id: 'proteksi_kas',
      label: 'Proteksi Kas',
      tabId: 'proteksi_kas',
      tone: '',
      icon: renderTabIcon('proteksi_kas')
    },
    {
      id: 'penyesuaian',
      label: 'Penyesuaian',
      tabId: 'penyesuaian',
      tone: 'tone-sky',
      adminOnly: true,
      icon: renderTabIcon('penyesuaian')
    },
    {
      id: 'simulasi',
      label: 'Sandbox',
      tabId: 'simulasi',
      tone: 'tone-indigo',
      icon: renderTabIcon('simulasi')
    },
    {
      id: 'laporan',
      label: 'Laporan',
      tabId: 'laporan',
      tone: 'tone-teal',
      icon: renderTabIcon('laporan')
    },
    {
      id: 'referensi',
      label: 'Referensi',
      tabId: 'referensi',
      tone: 'tone-amber',
      icon: renderTabIcon('referensi')
    },
    {
      id: 'arus_kas',
      label: 'Arus Kas',
      tabId: 'arus_kas',
      tone: '',
      adminOnly: true,
      icon: renderTabIcon('arus_kas')
    },
    {
      id: 'tahun',
      label: 'Tahun TA',
      action: 'tahun_modal',
      tone: 'tone-sky',
      adminOnly: true,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      id: 'profil',
      label: 'Profil Desa',
      action: 'profil_modal',
      tone: 'tone-indigo',
      adminOnly: true,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      )
    }
  ];

  const persenSerapan = totalTargetPendapatan > 0 ? (totalKasKeluar / totalTargetPendapatan) * 100 : 0;

  return (
    <div className="space-y-3.5 text-xs">
      {/* 1. HERO CARD BIRU KHAS BCA MOBILE (SAPAAN + KARTU SALDO RKD) */}
      <div className="bca-hero-banner p-4 space-y-3.5">
        {/* Baris Sapaan */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {profilDesa?.logo_desa ? (
              <div className="w-10 h-10 rounded-xl bg-white/95 p-1 flex items-center justify-center shrink-0 shadow-sm">
                <img src={profilDesa.logo_desa} alt="Logo Desa" className="w-full h-full object-contain" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-white font-black text-sm shrink-0">
                {isAdmin ? 'AD' : 'DS'}
              </div>
            )}
            <div className="min-w-0 leading-tight">
              <p className="text-[11px] text-blue-100/90 font-medium">{greeting},</p>
              <h3 className="text-sm font-extrabold text-white truncate">
                Desa {profilDesa?.nama_desa || 'Digital'}
              </h3>
              <p className="text-[10px] text-blue-100/80 mt-0.5 truncate">
                {dateText} • {isAdmin ? 'Administrator' : 'Mode Publik'}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
              statusKeseimbangan === 'BALANCED'
                ? 'bg-emerald-400/20 text-emerald-100 border-emerald-300/40'
                : statusKeseimbangan === 'DEFICIT'
                ? 'bg-rose-500/30 text-rose-100 border-rose-300/40'
                : 'bg-amber-400/25 text-amber-100 border-amber-300/40'
            }`}
          >
            {statusKeseimbangan === 'BALANCED' ? '● Berimbang' : statusKeseimbangan === 'DEFICIT' ? '● Defisit' : '● Surplus'}
          </span>
        </div>

        {/* Kartu Saldo Kas Riil (Dengan Tombol Mata Sembunyikan Saldo) */}
        <div className="relative z-10 rounded-2xl bg-white/12 border border-white/20 p-3.5 backdrop-blur-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-blue-100/90">
              Saldo Kas Riil (RKD) • TA {selectedYear}
            </span>
            <button
              type="button"
              onClick={() => setHideSaldo((v) => !v)}
              className="px-2 py-0.5 rounded-lg bg-white/15 hover:bg-white/25 text-[10px] font-bold text-white flex items-center gap-1 active:scale-95 transition-transform"
              aria-label={hideSaldo ? 'Tampilkan Saldo' : 'Sembunyikan Saldo'}
            >
              <span>{hideSaldo ? '👁️ Tampil' : '🙈 Tutup'}</span>
            </button>
          </div>

          <div className="mt-1 flex items-baseline justify-between gap-2">
            <p className="text-[22px] leading-tight font-black font-mono tracking-tight text-white truncate">
              {hideSaldo ? 'Rp •••••••••' : <AnimatedNumber value={sisaSaldoKas} duration={900} />}
            </p>
            <button
              type="button"
              onClick={onOpenInfoSaldo}
              className="shrink-0 text-[10px] font-bold text-sky-200 underline underline-offset-2"
            >
              Rincian &rsaquo;
            </button>
          </div>

          {/* Mini Progress Serapan */}
          <div className="mt-2.5 space-y-1">
            <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-300 to-emerald-300 rounded-full animate-bar-grow"
                style={{ width: `${Math.min(persenSerapan, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-blue-100/85 font-semibold">
              <span>{kegiatanList.length} Kegiatan APBDes</span>
              <span className="font-mono">Serapan {persenSerapan.toFixed(1)}%</span>
            </div>
          </div>

          {/* 3 Ringkasan Cepat (Bisa Di-Tap Langsung) */}
          <div className="grid grid-cols-3 gap-1.5 mt-3 pt-2.5 border-t border-white/15">
            <button
              type="button"
              onClick={() => onSelectTab?.('kegiatan')}
              className="text-left rounded-xl bg-white/10 px-2 py-1.5 active:scale-95 transition-transform min-w-0"
            >
              <span className="block text-[9px] text-blue-100/80 font-semibold uppercase truncate">Target APBDes</span>
              <span className="block text-[11px] font-extrabold font-mono text-white truncate mt-0.5">
                {hideSaldo ? '••••••' : formatRupiah(totalTargetPendapatan)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab?.('pagu_sumber')}
              className="text-left rounded-xl bg-white/10 px-2 py-1.5 active:scale-95 transition-transform min-w-0"
            >
              <span className="block text-[9px] text-blue-100/80 font-semibold uppercase truncate">Kas Masuk</span>
              <span className="block text-[11px] font-extrabold font-mono text-emerald-200 truncate mt-0.5">
                {hideSaldo ? '••••••' : formatRupiah(totalKasMasuk)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab?.('transaksi')}
              className="text-left rounded-xl bg-white/10 px-2 py-1.5 active:scale-95 transition-transform min-w-0"
            >
              <span className="block text-[9px] text-blue-100/80 font-semibold uppercase truncate">Belanja Riil</span>
              <span className="block text-[11px] font-extrabold font-mono text-amber-200 truncate mt-0.5">
                {hideSaldo ? '••••••' : formatRupiah(totalKasKeluar)}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. TOMBOL AKSI CEPAT ADMIN (KHUSUS SAAT LOGIN ADMIN AKTIF) */}
      {canEdit && onQuickAction && (
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onQuickAction('spp')}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-white font-extrabold text-xs shadow-sm active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(135deg, #006bc8 0%, #004488 100%)' }}
          >
            <Icons.Plus />
            <span>Catat SPP Baru</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('kas_masuk')}
            className="arch-card flex items-center justify-center gap-1.5 py-2.5 px-3 !rounded-xl text-[#0055a5] font-extrabold text-xs active:scale-95 transition-transform"
          >
            <Icons.Plus />
            <span>Input Kas Masuk</span>
          </button>
        </div>
      )}

      {/* 3. PERINGATAN APBDES (HANYA JIKA BELUM BERIMBANG) */}
      {statusKeseimbangan !== 'BALANCED' && (
        <div
          className={`rounded-2xl border px-3.5 py-2.5 ${
            statusKeseimbangan === 'DEFICIT'
              ? 'bg-rose-50/95 border-rose-200 text-rose-900'
              : 'bg-amber-50/95 border-amber-200 text-amber-900'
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
                <div key={u.code} className="flex justify-between text-[10.5px] bg-white/90 px-2 py-1 rounded-lg">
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

      {/* 4. GRID MENU UTAMA ALA BCA MOBILE (4 KOLOM SQUIRCLE ICONS) */}
      <div className="arch-card p-3.5 sm:p-4">
        <div className="flex items-center justify-between mb-3 px-0.5">
          <div>
            <h4 className="text-xs font-extrabold text-[#003d7a] dark:text-sky-300 tracking-tight uppercase">
              Menu m-Siskeudes
            </h4>
            <p className="text-[10.5px] text-slate-500">Pilih layanan keuangan desa 1 sentuhan</p>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0055a5] border border-blue-200/70">
            12 Menu
          </span>
        </div>

        <div className="grid grid-cols-4 gap-y-3 gap-x-1.5">
          {menuItems.map((item) => {
            const locked = item.adminOnly && !isAdmin;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleMenuTap(item)}
                className="bca-menu-tile"
              >
                <div className={`bca-menu-icon-box ${item.tone} ${locked ? 'opacity-75' : ''}`}>
                  <span className="scale-105">{item.icon}</span>
                  {locked && (
                    <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-amber-400 text-slate-900 text-[9px] flex items-center justify-center shadow-sm border border-white font-black">
                      🔒
                    </span>
                  )}
                </div>
                <span className="bca-menu-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. JADWAL & REMINDER KEGIATAN (GAYA DAFTAR AKTIVITAS / MUTASI m-BCA) */}
      <div className="arch-card overflow-hidden">
        <div className="px-3.5 py-3 border-b border-slate-200/60 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-extrabold text-[#003d7a] dark:text-sky-300 uppercase tracking-tight">
                Jadwal &amp; Reminder
              </h4>
              <p className="text-[10.5px] text-slate-500">
                {notifikasiJadwal.namaBulanIni} &amp; persiapan {notifikasiJadwal.namaBulanDepan}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab?.('kegiatan')}
              className="text-[10.5px] font-bold text-[#0055a5] shrink-0"
            >
              Semua &rsaquo;
            </button>
          </div>

          <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-0.5 text-[10.5px] font-semibold">
            <button
              type="button"
              onClick={() => setScheduleFilter('bulan_ini')}
              className={`py-1.5 px-1.5 rounded-lg truncate transition-colors ${
                scheduleFilter === 'bulan_ini'
                  ? 'bg-[#0055a5] text-white font-bold shadow-xs'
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
                  ? 'bg-[#0055a5] text-white font-bold shadow-xs'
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
                  ? 'bg-[#0055a5] text-white font-bold shadow-xs'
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
              <div key={`bca-j-${k.statusLabel}-${k.id}`} className="px-3.5 py-3 flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${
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
                <span className="font-mono text-[11px] font-extrabold text-[#0055a5] shrink-0">
                  {formatRupiah(k.pagu)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

export default BcaMobileHome;
