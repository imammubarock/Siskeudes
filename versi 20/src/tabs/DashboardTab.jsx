import React, { useState, useMemo } from 'react';
import { formatRupiah } from '../utils/helpers';
import AnimatedNumber from '../components/AnimatedNumber';
import EmptyState from '../components/EmptyState';

function getGreetingInfo() {
  const now = new Date();
  const h = now.getHours();
  let greeting = 'Selamat Malam';
  let emoji = '🌙';
  if (h >= 4 && h < 11) {
    greeting = 'Selamat Pagi';
    emoji = '🌤️';
  } else if (h >= 11 && h < 15) {
    greeting = 'Selamat Siang';
    emoji = '☀️';
  } else if (h >= 15 && h < 18) {
    greeting = 'Selamat Sore';
    emoji = '🌇';
  }
  const dateText = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  return { greeting, emoji, dateText };
}

const RadialRing = React.memo(({ percent = 0, color = 'var(--theme-primary)' }) => {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const r = 11.5;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" className="shrink-0 -rotate-90">
      <circle
        cx="14"
        cy="14"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        className="text-slate-200/70"
      />
      <circle
        cx="14"
        cy="14"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
    </svg>
  );
});

export const DashboardTab = React.memo(({
  statusKeseimbangan,
  totalTargetPendapatan,
  totalKasMasuk,
  totalKasKeluar,
  sisaSaldoKas,
  totalPaguBelanjaKegiatan,
  selisihKeseimbangan,
  unmatchedSumberDana,
  kegiatanList,
  pelaksanaList,
  notifikasiJadwal,
  profilDesa,
  canEdit,
  onQuickAction
}) => {
  const [scheduleFilter, setScheduleFilter] = useState('bulan_ini'); // 'bulan_ini' | 'bulan_depan' | 'all'
  const [showUnmatchedDetail, setShowUnmatchedDetail] = useState(statusKeseimbangan === 'DEFICIT');

  const { greeting, emoji, dateText } = useMemo(() => getGreetingInfo(), []);

  const persenKasMasuk = totalTargetPendapatan > 0 ? (totalKasMasuk / totalTargetPendapatan) * 100 : 0;
  const persenAlokasi = totalTargetPendapatan > 0 ? (totalPaguBelanjaKegiatan / totalTargetPendapatan) * 100 : 0;
  const persenSerapan = totalPaguBelanjaKegiatan > 0 ? (totalKasKeluar / totalPaguBelanjaKegiatan) * 100 : 0;
  const persenSaldo = totalKasMasuk > 0 ? (sisaSaldoKas / totalKasMasuk) * 100 : 0;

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

  return (
    <div className="space-y-4 sm:space-y-5 text-xs md:text-sm">
      {/* 0. SAPAAN WAKTU DINAMIS + LOGO DESA + QUICK ACTIONS */}
      <div className="arch-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {profilDesa?.logo_desa ? (
            <div className="w-11 h-11 rounded-2xl bg-white/80 border border-slate-200/80 p-1 flex items-center justify-center shrink-0 shadow-xs">
              <img src={profilDesa.logo_desa} alt="Logo Desa" className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-lg shrink-0" style={{ background: 'var(--theme-primary-soft)', border: '1px solid var(--theme-primary-border)' }}>
              {emoji}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-800 truncate animate-text-reveal">
              {greeting}, Desa {profilDesa?.nama_desa || 'Digital'}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate animate-text-reveal-delay">
              {dateText} &bull; Kecamatan {profilDesa?.kecamatan || '-'}
            </p>
          </div>
        </div>

        {/* Tombol Akses Cepat */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          {canEdit && onQuickAction && (
            <>
              <button
                type="button"
                onClick={() => onQuickAction('spp')}
                className="theme-primary-btn text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1"
              >
                <span>+</span> <span>Catat SPP</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickAction('kas_masuk')}
                className="bg-white/80 hover:bg-white text-slate-700 border border-slate-200/90 text-[11px] font-bold px-3 py-1.5 rounded-xl transition-colors"
              >
                + Kas Masuk
              </button>
            </>
          )}
          {onQuickAction && (
            <button
              type="button"
              onClick={() => onQuickAction('laporan')}
              className="bg-white/80 hover:bg-white text-slate-700 border border-slate-200/90 text-[11px] font-bold px-3 py-1.5 rounded-xl transition-colors"
            >
              📄 Laporan
            </button>
          )}
        </div>
      </div>

      {/* PERINGATAN HANYA MUNCUL JIKA APBDES BELUM BERIMBANG (SURPLUS / DEFICIT) */}
      {statusKeseimbangan !== 'BALANCED' && (
        <div
          className={`rounded-2xl border px-3.5 sm:px-4 py-3 ${
            statusKeseimbangan === 'DEFICIT'
              ? 'bg-rose-50/90 border-rose-200 text-rose-900'
              : 'bg-amber-50/90 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 sm:mt-0 ${
                  statusKeseimbangan === 'DEFICIT' ? 'bg-rose-500' : 'bg-amber-500'
                }`}
              />
              <div className="space-y-0.5">
                <p className="text-xs font-medium leading-relaxed">
                  <strong className="font-bold">
                    {statusKeseimbangan === 'DEFICIT' ? 'Peringatan: Anggaran Belum Berimbang (Ada Sumber Defisit)' : 'APBDes Belum Berimbang (Alokasi Sumber Dana Belum Tuntas)'}
                  </strong>{' '}
                  {Math.abs(selisihKeseimbangan) >= 0.01 ? (
                    <>
                      — Selisih total <strong className="font-mono">{formatRupiah(Math.abs(selisihKeseimbangan))}</strong>{' '}
                      {statusKeseimbangan === 'DEFICIT' ? 'melampaui target pendapatan.' : 'belum dialokasikan ke kegiatan.'}
                    </>
                  ) : (
                    <>— Total keseluruhan sama, namun masih ada <strong>{unmatchedSumberDana.length} sumber dana</strong> yang belum seimbang.</>
                  )}
                </p>
                <p className="text-[11px] opacity-90 leading-snug">
                  💡 <strong>Klu:</strong> APBDes dikatakan <strong>Berimbang</strong> apabila Target APBDes per Sumber Dana sama persis dengan total anggaran semua kegiatan dari sumber dana tersebut (contoh: jika DD memiliki pagu Rp 700.000.000, maka total semua kegiatan dari DD juga harus tepat Rp 700.000.000).
                </p>
              </div>
            </div>
            {relevantUnmatched.length > 0 && (
              <button
                type="button"
                onClick={() => setShowUnmatchedDetail((v) => !v)}
                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border bg-white transition-colors ${
                  statusKeseimbangan === 'DEFICIT'
                    ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                    : 'border-amber-200 text-amber-800 hover:bg-amber-50'
                }`}
              >
                {showUnmatchedDetail ? 'Sembunyikan' : `Rincian (${relevantUnmatched.length})`}
              </button>
            )}
          </div>

          {showUnmatchedDetail && relevantUnmatched.length > 0 && (
            <div className="mt-2.5 pt-2.5 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {relevantUnmatched.map((u) => (
                <div
                  key={u.code}
                  className="bg-white/95 px-2.5 py-1.5 rounded-lg border border-slate-200/80 flex items-center justify-between gap-2 text-[11px]"
                >
                  <span className="font-semibold text-slate-700 truncate">
                    {u.code} · {u.nama}
                  </span>
                  <span
                    className={`font-mono font-bold shrink-0 ${
                      u.status === 'DEFICIT' ? 'text-rose-600' : 'text-amber-700'
                    }`}
                  >
                    {u.status === 'DEFICIT' ? `-${formatRupiah(Math.abs(u.selisih))}` : `+${formatRupiah(u.selisih)}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 1. BAGIAN ATAS: TARGET KINERJA APBDES (4 KARTU SEJAJAR RINGKAS) */}
      <div className="arch-card p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 animate-text-reveal">Target Kinerja APBDes</h3>
            <p className="text-[11px] text-slate-500 mt-0.5 animate-text-reveal-delay">
              Ringkasan indikator utama anggaran &amp; kas desa tahun berjalan
            </p>
          </div>
          {statusKeseimbangan === 'BALANCED' && (
            <span
              title="Target APBDes pada setiap Sumber Dana sudah sama persis dengan total pagu semua kegiatan dari masing-masing Sumber Dana."
              className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-700 bg-emerald-50/90 border border-emerald-200 px-2.5 py-0.5 rounded-full animate-text-reveal cursor-help"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              APBDes Berimbang (Per Sumber Dana)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* KPI 1: Target APBDes */}
          <div className="animate-card-1 arch-card-hover bg-white p-3 rounded-xl border border-slate-200/90 space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] shrink-0" style={{ background: 'var(--theme-primary-soft)', color: 'var(--theme-primary)' }}>
                  📊
                </span>
                <span className="text-[11px] font-bold text-slate-500 truncate">Target APBDes</span>
              </div>
              <RadialRing percent={persenAlokasi} color="var(--theme-primary)" />
            </div>
            <p className="text-[13px] xl:text-[14.5px] font-extrabold theme-primary-text font-mono leading-tight truncate" title={formatRupiah(totalTargetPendapatan)}>
              <AnimatedNumber value={totalTargetPendapatan} duration={900} />
            </p>
            <div className="w-full h-1 bg-slate-200/70 rounded-full overflow-hidden">
              <div
                className="h-full theme-primary-bar rounded-full animate-bar-grow"
                style={{ width: `${Math.min(persenAlokasi, 100)}%` }}
              />
            </div>
            <div className="flex justify-between gap-1.5 text-[10px] text-slate-500 font-semibold">
              <span className="truncate">Teralokasi ({kegiatanList.length} Keg)</span>
              <span className="font-mono theme-primary-text font-bold shrink-0">
                <AnimatedNumber value={persenAlokasi} format="percent" duration={800} />
              </span>
            </div>
          </div>

          {/* KPI 2: Kas Masuk */}
          <div className="animate-card-2 arch-card-hover bg-white p-3 rounded-xl border border-slate-200/90 space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-5 h-5 rounded-md bg-emerald-500/15 text-emerald-600 flex items-center justify-center text-[10px] shrink-0">
                  💰
                </span>
                <span className="text-[11px] font-bold text-slate-500 truncate">Kas Masuk</span>
              </div>
              <RadialRing percent={persenKasMasuk} color="#10b981" />
            </div>
            <p className="text-[13px] xl:text-[14.5px] font-extrabold text-emerald-600 font-mono leading-tight truncate" title={formatRupiah(totalKasMasuk)}>
              <AnimatedNumber value={totalKasMasuk} duration={950} />
            </p>
            <div className="w-full h-1 bg-slate-200/70 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full animate-bar-grow"
                style={{ width: `${Math.min(persenKasMasuk, 100)}%` }}
              />
            </div>
            <div className="flex justify-between gap-1.5 text-[10px] text-slate-500 font-semibold">
              <span className="truncate">Realisasi Penerimaan</span>
              <span className="font-mono text-emerald-600 font-bold shrink-0">
                <AnimatedNumber value={persenKasMasuk} format="percent" duration={850} />
              </span>
            </div>
          </div>

          {/* KPI 3: Pagu Terencana */}
          <div className="animate-card-3 arch-card-hover bg-white p-3 rounded-xl border border-slate-200/90 space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-5 h-5 rounded-md bg-amber-500/15 text-amber-600 flex items-center justify-center text-[10px] shrink-0">
                  📋
                </span>
                <span className="text-[11px] font-bold text-slate-500 truncate">Pagu Terencana</span>
              </div>
              <RadialRing percent={persenSerapan} color={statusKeseimbangan === 'DEFICIT' ? '#e11d48' : '#f59e0b'} />
            </div>
            <p
              className={`text-[13px] xl:text-[14.5px] font-extrabold font-mono leading-tight truncate ${
                statusKeseimbangan === 'DEFICIT' ? 'text-rose-600' : 'text-slate-800'
              }`}
              title={formatRupiah(totalPaguBelanjaKegiatan)}
            >
              <AnimatedNumber value={totalPaguBelanjaKegiatan} duration={950} />
            </p>
            <div className="w-full h-1 bg-slate-200/70 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full animate-bar-grow ${
                  statusKeseimbangan === 'DEFICIT' ? 'bg-rose-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(persenSerapan, 100)}%` }}
              />
            </div>
            <div className="flex justify-between gap-1.5 text-[10px] text-slate-500 font-semibold">
              <span className="truncate" title={`Realisasi: ${formatRupiah(totalKasKeluar)}`}>
                Serap <span className="font-mono text-slate-700"><AnimatedNumber value={totalKasKeluar} duration={900} /></span>
              </span>
              <span className="font-mono text-amber-600 font-bold shrink-0">
                <AnimatedNumber value={persenSerapan} format="percent" duration={850} />
              </span>
            </div>
          </div>

          {/* KPI 4: Saldo Kas Riil */}
          <div className="animate-card-4 arch-card-hover bg-white p-3 rounded-xl border border-emerald-300/80 space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-5 h-5 rounded-md bg-emerald-500/15 text-emerald-600 flex items-center justify-center text-[10px] shrink-0">
                  🛡️
                </span>
                <span className="text-[11px] font-bold text-emerald-700 truncate">Saldo Kas Riil</span>
              </div>
              <RadialRing percent={persenSaldo} color="#059669" />
            </div>
            <p className="text-[13px] xl:text-[14.5px] font-extrabold text-emerald-600 font-mono leading-tight truncate" title={formatRupiah(sisaSaldoKas)}>
              <AnimatedNumber value={sisaSaldoKas} duration={1000} />
            </p>
            <div className="w-full h-1 bg-emerald-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full animate-bar-grow"
                style={{ width: `${Math.min(Math.max(persenSaldo, 0), 100)}%` }}
              />
            </div>
            <div className="flex justify-between gap-1.5 text-[10px] text-emerald-600 font-semibold">
              <span className="truncate">Siap dibelanjakan</span>
              <span className="font-mono font-bold shrink-0">
                <AnimatedNumber value={persenSaldo} format="percent" duration={900} />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. BAGIAN BAWAH: JADWAL / REMINDER KEGIATAN */}
      <div className="arch-card overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 animate-text-reveal">Jadwal &amp; Reminder Kegiatan</h3>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 animate-text-reveal-delay">
              Pengingat pelaksanaan {notifikasiJadwal.namaBulanIni} &amp; persiapan {notifikasiJadwal.namaBulanDepan}
            </p>
          </div>
          <div className="grid grid-cols-3 sm:inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-semibold w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setScheduleFilter('bulan_ini')}
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg transition-colors truncate ${
                scheduleFilter === 'bulan_ini'
                  ? 'theme-primary-btn font-bold'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              {notifikasiJadwal.namaBulanIni} ({notifikasiJadwal.bulanIni.length})
            </button>
            <button
              type="button"
              onClick={() => setScheduleFilter('bulan_depan')}
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg transition-colors truncate ${
                scheduleFilter === 'bulan_depan'
                  ? 'theme-primary-btn font-bold'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              {notifikasiJadwal.namaBulanDepan} ({notifikasiJadwal.bulanDepan.length})
            </button>
            <button
              type="button"
              onClick={() => setScheduleFilter('all')}
              className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg transition-colors truncate ${
                scheduleFilter === 'all'
                  ? 'theme-primary-btn font-bold'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Semua ({notifikasiJadwal.bulanIni.length + notifikasiJadwal.bulanDepan.length})
            </button>
          </div>
        </div>

        {jadwalRows.length === 0 ? (
          <EmptyState
            icon="calendar"
            title="Semua jadwal bulan ini tuntas!"
            subtitle="Tidak ada jadwal kegiatan yang perlu diingatkan pada filter bulan yang dipilih."
          />
        ) : (
          <>
            {/* TAMPILAN KHUSUS HP (CARD LIST TANPA SCROLL SAMPING) */}
            <div className="md:hidden divide-y divide-slate-100">
              {jadwalRows.map((k) => (
                <div key={`m-${k.statusLabel}-${k.id}`} className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        k.isCurrent
                          ? 'bg-emerald-500/15 text-emerald-700 border border-emerald-300/60'
                          : 'bg-amber-500/15 text-amber-700 border border-amber-300/60'
                      }`}
                    >
                      {k.statusLabel}
                    </span>
                    <span className="font-mono text-xs font-extrabold theme-primary-text">
                      {formatRupiah(k.pagu)}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 leading-snug">{k.nama}</p>
                  <p className="text-[11px] text-slate-500">
                    PKA: <span className="font-semibold text-slate-700">{pelaksanaById[k.pelaksanaId] || 'Belum diset'}</span>
                  </p>
                </div>
              ))}
            </div>

            {/* TAMPILAN DESKTOP / TABLET (TABEL BERSIH) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2.5 px-5 w-12">#</th>
                    <th className="py-2.5 px-4 w-32">Jadwal</th>
                    <th className="py-2.5 px-4">Kegiatan</th>
                    <th className="py-2.5 px-4 w-48">Pelaksana (PKA)</th>
                    <th className="py-2.5 px-5 text-right w-40">Pagu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jadwalRows.map((k, idx) => (
                    <tr key={`${k.statusLabel}-${k.id}`} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5 font-mono text-slate-400 font-semibold">{idx + 1}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            k.isCurrent
                              ? 'bg-emerald-500/15 text-emerald-700 border border-emerald-300/60'
                              : 'bg-amber-500/15 text-amber-700 border border-amber-300/60'
                          }`}
                        >
                          {k.statusLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{k.nama}</td>
                      <td className="py-3 px-4 text-slate-500">
                        {pelaksanaById[k.pelaksanaId] || 'Belum diset'}
                      </td>
                      <td className="py-3 px-5 text-right font-mono font-bold theme-primary-text">
                        {formatRupiah(k.pagu)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
});

export default DashboardTab;
