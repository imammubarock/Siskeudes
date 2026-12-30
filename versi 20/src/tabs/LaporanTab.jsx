import React, { useState, useMemo, useEffect, Suspense, lazy } from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah } from '../utils/helpers';

const RpdReportView = lazy(() => import('../components/RpdReportView').then(m => ({ default: m.RpdReportView || m.default })));
const RabSiskeudesView = lazy(() => import('../components/RabSiskeudesView').then(m => ({ default: m.RabSiskeudesView || m.default })));
const RekapAnalitikReportView = lazy(() => import('../components/RekapAnalitikReportView').then(m => ({ default: m.RekapAnalitikReportView || m.default })));

const ReportLoadingFallback = () => (
  <div className="arch-card p-8 text-center text-xs text-slate-500 font-semibold">
    Memuat tampilan laporan...
  </div>
);

// Parser tanggal aman lintas format (YYYY-MM-DD, ISO UTC Google Sheets, DD/MM/YYYY) -> "YYYY-MM-DD"
function toYmdKey(raw) {
  if (!raw) return '';
  const str = String(raw).trim();
  if (!str) return '';

  // Format persis YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

  // Format DD/MM/YYYY atau DD-MM-YYYY
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }

  // Format ISO timestamp (mis. dari Google Sheets UTC -> konversi ke tanggal lokal browser WIB)
  const dt = new Date(str);
  if (!isNaN(dt.getTime())) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return '';
}

const BULAN_INDO = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

function formatYmdIndo(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return '-';
  const [y, m, d] = ymd.split('-');
  const idx = Number(m) - 1;
  return `${Number(d)} ${BULAN_INDO[idx] || m} ${y}`;
}

function formatYmdSlash(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return '-';
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}

function getTodayYmd() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const LaporanTab = React.memo(({
  profilDesa,
  sumberDanaList = [],
  anggaranMasukList = [],
  penyesuaianList = [],
  kasMasukSumberMap = {},
  totalTargetPendapatan = 0,
  totalKasMasuk = 0,
  bidangList = [],
  kodeRekeningList = [],
  kegiatanList = [],
  belanjaList = [],
  pelaksanaList = [],
  realisasiKegiatanMap = {},
  totalPaguBelanjaKegiatan = 0,
  totalKasKeluar = 0,
  sisaSaldoKas = 0,
  selectedYear
}) => {
  const activeYearStr = String(selectedYear || profilDesa?.tahun_anggaran || new Date().getFullYear());

  const [laporanMode, setLaporanMode] = useState('realisasi'); // 'realisasi' | 'rekap_analitik' | 'rab_siskeudes' | 'rpd'
  const [startDate, setStartDate] = useState(`${activeYearStr}-01-01`);
  const [endDate, setEndDate] = useState(`${activeYearStr}-12-31`);
  const [filterSumber, setFilterSumber] = useState('ALL');
  const [onlyRealized, setOnlyRealized] = useState(false);

  // Sinkronkan rentang tanggal default secara otomatis saat user berpindah Tahun Anggaran (mis. 2026 <-> 2027)
  useEffect(() => {
    setStartDate(`${activeYearStr}-01-01`);
    setEndDate(`${activeYearStr}-12-31`);
  }, [activeYearStr]);

  // Preset Periode Cepat 1-Klik
  const presets = useMemo(() => {
    const y = activeYearStr;
    const today = getTodayYmd();
    const todayInYear = today.startsWith(`${y}-`) ? today : `${y}-12-31`;
    return [
      { id: 'full', label: `1 Tahun (${y})`, start: `${y}-01-01`, end: `${y}-12-31` },
      { id: 'sem1', label: 'Semester I (Jan–Jun)', start: `${y}-01-01`, end: `${y}-06-30` },
      { id: 'sem2', label: 'Semester II (Jul–Des)', start: `${y}-07-01`, end: `${y}-12-31` },
      { id: 'tw1', label: 'TW I (Jan–Mar)', start: `${y}-01-01`, end: `${y}-03-31` },
      { id: 'tw2', label: 'TW II (Apr–Jun)', start: `${y}-04-01`, end: `${y}-06-30` },
      { id: 'tw3', label: 'TW III (Jul–Sep)', start: `${y}-07-01`, end: `${y}-09-30` },
      { id: 'tw4', label: 'TW IV (Okt–Des)', start: `${y}-10-01`, end: `${y}-12-31` },
      { id: 'ytd', label: 's.d. Hari Ini', start: `${y}-01-01`, end: todayInYear }
    ];
  }, [activeYearStr]);

  const activePreset = useMemo(() => {
    return presets.find((p) => p.start === startDate && p.end === endDate) || null;
  }, [presets, startDate, endDate]);

  const isDateRangeInvalid = Boolean(startDate && endDate && startDate > endDate);
  const effectiveStart = isDateRangeInvalid ? endDate : startDate;
  const effectiveEnd = isDateRangeInvalid ? startDate : endDate;

  const isFullYearDefault =
    effectiveStart === `${activeYearStr}-01-01` &&
    effectiveEnd === `${activeYearStr}-12-31` &&
    filterSumber === 'ALL';

  // Filter sumber dana & kegiatan sesuai dropdown filterSumber
  const filteredSumberList = useMemo(() => {
    if (filterSumber === 'ALL') return sumberDanaList;
    return sumberDanaList.filter((s) => String(s.code) === String(filterSumber));
  }, [sumberDanaList, filterSumber]);

  const filteredKegiatanList = useMemo(() => {
    if (filterSumber === 'ALL') return kegiatanList;
    return kegiatanList.filter((k) => String(k.sumberCode) === String(filterSumber));
  }, [kegiatanList, filterSumber]);

  // Hitung Realisasi Pendapatan, Realisasi Belanja, & Saldo Kas pada Rentang Tanggal Custom
  const periodStats = useMemo(() => {
    const allowedSumberSet = new Set(filteredSumberList.map((s) => String(s.code)));
    const allowedKegMap = new Map(filteredKegiatanList.map((k) => [String(k.id), k]));

    const inRange = (rawTgl) => {
      const ymd = toYmdKey(rawTgl);
      if (!ymd) return false;
      if (effectiveStart && ymd < effectiveStart) return false;
      if (effectiveEnd && ymd > effectiveEnd) return false;
      return true;
    };

    const upToEnd = (rawTgl) => {
      const ymd = toYmdKey(rawTgl);
      if (!ymd) return false;
      if (effectiveEnd && ymd > effectiveEnd) return false;
      return true;
    };

    const masukPerSumber = {};
    filteredSumberList.forEach((s) => {
      masukPerSumber[s.code] = 0;
    });

    let totalMasukPeriode = 0;
    let totalMasukKumulatif = 0;
    let countMasukPeriode = 0;

    anggaranMasukList.forEach((inm) => {
      const sc = String(inm.sumberCode || '');
      if (!allowedSumberSet.has(sc)) return;
      const amt = Number(inm.jumlah || 0);
      if (upToEnd(inm.tanggal)) totalMasukKumulatif += amt;
      if (inRange(inm.tanggal)) {
        masukPerSumber[sc] = (masukPerSumber[sc] || 0) + amt;
        totalMasukPeriode += amt;
        countMasukPeriode++;
      }
    });

    const realPerKeg = {};
    filteredKegiatanList.forEach((k) => {
      realPerKeg[k.id] = 0;
    });

    let totalKeluarPeriode = 0;
    let totalKeluarKumulatif = 0;
    let countBelanjaPeriode = 0;

    belanjaList.forEach((bel) => {
      const keg = allowedKegMap.get(String(bel.kegiatanId || ''));
      if (!keg) return;
      const amt = Number(bel.jumlah || 0);
      if (upToEnd(bel.tanggal)) totalKeluarKumulatif += amt;
      if (inRange(bel.tanggal)) {
        realPerKeg[keg.id] = (realPerKeg[keg.id] || 0) + amt;
        totalKeluarPeriode += amt;
        countBelanjaPeriode++;
      }
    });

    // Sertakan Penyesuaian ('masuk' & 'potong') sesuai kaidah akuntansi Siskeudes Digital
    penyesuaianList.forEach((p) => {
      const tipe = String(p.tipe || '').toLowerCase();
      const amt = Number(p.jumlah || 0);
      const sc = String(p.sumberCode || '');
      if (tipe === 'masuk') {
        if (!allowedSumberSet.has(sc)) return;
        if (upToEnd(p.tanggal)) totalMasukKumulatif += amt;
        if (inRange(p.tanggal)) {
          masukPerSumber[sc] = (masukPerSumber[sc] || 0) + amt;
          totalMasukPeriode += amt;
          countMasukPeriode++;
        }
      } else if (tipe === 'potong') {
        const keg = p.kegiatanId ? allowedKegMap.get(String(p.kegiatanId)) : null;
        const matchSumber = allowedSumberSet.has(sc);
        if (filterSumber !== 'ALL' && !keg && !matchSumber) return;
        if (upToEnd(p.tanggal)) totalKeluarKumulatif += amt;
        if (inRange(p.tanggal)) {
          if (keg) {
            realPerKeg[keg.id] = (realPerKeg[keg.id] || 0) + amt;
          }
          totalKeluarPeriode += amt;
          countBelanjaPeriode++;
        }
      }
    });

    const targetPendapatanFiltered = filteredSumberList.reduce((acc, s) => acc + Number(s.paguTarget || 0), 0);
    const paguBelanjaFiltered = filteredKegiatanList.reduce((acc, k) => acc + Number(k.pagu || 0), 0);

    // Jika full year & semua sumber dana dan tidak ada transaksi bertanggal aneh di luar tahun, pakai hasil hitung periode
    const useExactPropsFallback = isFullYearDefault && anggaranMasukList.length === 0 && belanjaList.length === 0;

    return {
      masukPerSumber: useExactPropsFallback ? kasMasukSumberMap : masukPerSumber,
      realPerKeg: useExactPropsFallback ? realisasiKegiatanMap : realPerKeg,
      targetPendapatan: useExactPropsFallback ? totalTargetPendapatan : targetPendapatanFiltered,
      totalMasuk: useExactPropsFallback ? totalKasMasuk : totalMasukPeriode,
      paguBelanja: useExactPropsFallback ? totalPaguBelanjaKegiatan : paguBelanjaFiltered,
      totalKeluar: useExactPropsFallback ? totalKasKeluar : totalKeluarPeriode,
      surplusDefisitPeriode: (useExactPropsFallback ? totalKasMasuk : totalMasukPeriode) - (useExactPropsFallback ? totalKasKeluar : totalKeluarPeriode),
      saldoKasAkhirPeriode: useExactPropsFallback ? sisaSaldoKas : (totalMasukKumulatif - totalKeluarKumulatif),
      countMasukPeriode,
      countBelanjaPeriode
    };
  }, [
    filteredSumberList,
    filteredKegiatanList,
    anggaranMasukList,
    belanjaList,
    penyesuaianList,
    effectiveStart,
    effectiveEnd,
    filterSumber,
    isFullYearDefault,
    kasMasukSumberMap,
    realisasiKegiatanMap,
    totalTargetPendapatan,
    totalKasMasuk,
    totalPaguBelanjaKegiatan,
    totalKasKeluar,
    sisaSaldoKas
  ]);

  const periodeLabelIndo = `${formatYmdIndo(effectiveStart)} s.d. ${formatYmdIndo(effectiveEnd)}`;
  const periodeLabelSlash = `${formatYmdSlash(effectiveStart)} s.d. ${formatYmdSlash(effectiveEnd)}`;

  // Export CSV (kompatibel langsung dibuka di Microsoft Excel dengan pemisah rapi & UTF-8 BOM)
  const handleExportCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [];
    rows.push(['LAPORAN REALISASI PELAKSANAAN APBDes']);
    rows.push([`Desa ${profilDesa?.nama_desa || ''}, Kec. ${profilDesa?.kecamatan || ''}, Kab. ${profilDesa?.kabupaten || ''}`]);
    rows.push([`Tahun Anggaran ${activeYearStr} | Periode: ${periodeLabelSlash}${filterSumber !== 'ALL' ? ` | Sumber Dana: ${filterSumber}` : ''}`]);
    rows.push([]);

    rows.push(['I. REALISASI PENDAPATAN DESA']);
    rows.push(['No', 'Kode Rekening', 'Kode Sumber', 'Uraian Pendapatan', 'Target Pagu APBDes', 'Realisasi Periode', 'Sisa Belum Cair', 'Persentase (%)']);
    filteredSumberList.forEach((s, idx) => {
      const cair = periodStats.masukPerSumber[s.code] || 0;
      const target = Number(s.paguTarget || 0);
      const sisa = target - cair;
      const pct = target > 0 ? ((cair / target) * 100).toFixed(2) : '0.00';
      rows.push([idx + 1, s.kodeRekening || '', s.code, s.nama, target, cair, sisa, pct]);
    });
    rows.push(['', '', '', 'TOTAL PENDAPATAN', periodStats.targetPendapatan, periodStats.totalMasuk, periodStats.targetPendapatan - periodStats.totalMasuk, ((periodStats.totalMasuk / (periodStats.targetPendapatan || 1)) * 100).toFixed(2)]);
    rows.push([]);

    rows.push(['II. REALISASI BELANJA DESA PER BIDANG & KEGIATAN']);
    rows.push(['Bidang', 'Kode Kegiatan', 'Uraian Kegiatan', 'Sumber Dana', 'Pagu Anggaran', 'Realisasi Periode (SPP)', 'Sisa Anggaran', 'Persentase (%)']);
    bidangList.forEach((bid) => {
      const kegsInBid = filteredKegiatanList.filter((k) => {
        if (k.bidangId !== bid.id) return false;
        if (onlyRealized && (periodStats.realPerKeg[k.id] || 0) <= 0) return false;
        return true;
      });
      if (kegsInBid.length === 0) return;
      let bidPagu = 0;
      let bidReal = 0;
      kegsInBid.forEach((k) => {
        const pagu = Number(k.pagu || 0);
        const real = periodStats.realPerKeg[k.id] || 0;
        bidPagu += pagu;
        bidReal += real;
        const pct = pagu > 0 ? ((real / pagu) * 100).toFixed(2) : '0.00';
        rows.push([`${bid.code} - ${bid.nama}`, k.code, k.nama, k.sumberCode, pagu, real, pagu - real, pct]);
      });
      rows.push([`JUMLAH BIDANG ${bid.code}`, '', '', '', bidPagu, bidReal, bidPagu - bidReal, (bidPagu > 0 ? (bidReal / bidPagu) * 100 : 0).toFixed(2)]);
    });
    rows.push(['TOTAL BELANJA', '', '', '', periodStats.paguBelanja, periodStats.totalKeluar, periodStats.paguBelanja - periodStats.totalKeluar, ((periodStats.totalKeluar / (periodStats.paguBelanja || 1)) * 100).toFixed(2)]);
    rows.push([]);
    rows.push(['III. RINGKASAN SALDO KAS']);
    rows.push(['Total Kas Masuk Periode', periodStats.totalMasuk]);
    rows.push(['Total Belanja Periode', periodStats.totalKeluar]);
    rows.push(['Surplus / (Defisit) Periode', periodStats.surplusDefisitPeriode]);
    rows.push([`Saldo Kas Akhir per ${formatYmdSlash(effectiveEnd)}`, periodStats.saldoKasAkhirPeriode]);

    const csvContent = '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Realisasi_APBDes_TA${activeYearStr}_${effectiveStart}_sd_${effectiveEnd}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const tpaPercent = periodStats.paguBelanja > 0
    ? (periodStats.totalKeluar / periodStats.paguBelanja) * 100
    : 0;
  const pendapatanPercent = periodStats.targetPendapatan > 0
    ? (periodStats.totalMasuk / periodStats.targetPendapatan) * 100
    : 0;

  return (
    <div className="space-y-5 animate-fadeIn text-xs md:text-sm">
      {/* Sub-Tab ArchitectUI: Laporan Realisasi vs Cetak RAB Siskeudes vs Laporan Penarikan Dana (SPP) */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-6 border-b border-slate-200/90 -mt-2 print:hidden">
        <button
          type="button"
          onClick={() => setLaporanMode('realisasi')}
          className={`pb-2.5 text-xs font-bold border-b-2 transition-colors ${
            laporanMode === 'realisasi'
              ? 'border-[#3f6ad8] text-[#3f6ad8]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📄 Laporan Realisasi APBDes
        </button>
        <button
          type="button"
          onClick={() => setLaporanMode('rekap_analitik')}
          className={`pb-2.5 text-xs font-bold border-b-2 transition-colors ${
            laporanMode === 'rekap_analitik'
              ? 'border-[#3f6ad8] text-[#3f6ad8]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📈 Rekap per Sumber / Bidang / PKA
        </button>
        <button
          type="button"
          onClick={() => setLaporanMode('rab_siskeudes')}
          className={`pb-2.5 text-xs font-bold border-b-2 transition-colors ${
            laporanMode === 'rab_siskeudes'
              ? 'border-[#3f6ad8] text-[#3f6ad8]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📋 Cetak RAB (Format Siskeudes)
        </button>
        <button
          type="button"
          onClick={() => setLaporanMode('rpd')}
          className={`pb-2.5 text-xs font-bold border-b-2 transition-colors ${
            laporanMode === 'rpd'
              ? 'border-[#3f6ad8] text-[#3f6ad8]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📊 Laporan Penarikan Dana (SPP)
        </button>
      </div>

      {laporanMode === 'rekap_analitik' ? (
        <Suspense fallback={<ReportLoadingFallback />}>
          <RekapAnalitikReportView
            profilDesa={profilDesa}
            sumberDanaList={sumberDanaList}
            anggaranMasukList={anggaranMasukList}
            penyesuaianList={penyesuaianList}
            bidangList={bidangList}
            kegiatanList={kegiatanList}
            belanjaList={belanjaList}
            pelaksanaList={pelaksanaList}
            selectedYear={selectedYear}
          />
        </Suspense>
      ) : laporanMode === 'rab_siskeudes' ? (
        <Suspense fallback={<ReportLoadingFallback />}>
          <RabSiskeudesView
            profilDesa={profilDesa}
            sumberDanaList={sumberDanaList}
            bidangList={bidangList}
            kodeRekeningList={kodeRekeningList}
            kegiatanList={kegiatanList}
            pelaksanaList={pelaksanaList}
            selectedYear={selectedYear}
          />
        </Suspense>
      ) : laporanMode === 'rpd' ? (
        <Suspense fallback={<ReportLoadingFallback />}>
          <RpdReportView
            profilDesa={profilDesa}
            sumberDanaList={sumberDanaList}
            bidangList={bidangList}
            kegiatanList={kegiatanList}
            belanjaList={belanjaList}
            pelaksanaList={pelaksanaList}
            selectedYear={selectedYear}
          />
        </Suspense>
      ) : (
      <div className="bg-white p-4 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 sm:space-y-8 text-xs print:p-0 print:border-none print:shadow-none">

        {/* Header Kontrol Print & Export */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4 print:hidden">
          <div>
            <h2 className="text-base md:text-xl font-black text-slate-800 flex items-center space-x-2">
              <span className="arch-title-icon !w-9 !h-9"><Icons.Laporan /></span>
              <span>Laporan Realisasi APBDes (Periode Custom)</span>
            </h2>
            <p className="text-[11px] md:text-xs text-slate-500 mt-0.5">
              Pilih rentang tanggal bebas (mis. 01/01/{activeYearStr} s.d. 30/06/{activeYearStr}) untuk mencetak laporan per periode.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex-1 sm:flex-none justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-2.5 rounded-xl flex items-center space-x-1.5 shadow-sm transition-colors"
            >
              <span>📥</span>
              <span>Export Excel</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 sm:flex-none justify-center theme-primary-btn font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center space-x-2"
            >
              <Icons.Print /> <span>Cetak / PDF</span>
            </button>
          </div>
        </div>

        {/* PANEL FILTER TANGGAL CUSTOM & PRESET PERIODE (TERSEMBUNYI SAAT CETAK) */}
        <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 space-y-3.5 print:hidden">
          {/* Baris Input Tanggal Custom + Filter Sumber Dana */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                Mulai Tanggal
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-mono text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                Sampai Tanggal
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-mono text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                Filter Sumber Dana
              </label>
              <select
                value={filterSumber}
                onChange={(e) => setFilterSumber(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]"
              >
                <option value="ALL">Semua Sumber Dana ({sumberDanaList.length})</option>
                {sumberDanaList.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} — {s.nama}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center h-9">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[11px] font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={onlyRealized}
                  onChange={(e) => setOnlyRealized(e.target.checked)}
                  className="w-4 h-4 rounded accent-[var(--theme-primary)]"
                />
                <span>Hanya kegiatan terealisasi</span>
              </label>
            </div>
          </div>

          {isDateRangeInvalid && (
            <div className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
              ⚠️ Tanggal mulai lebih besar dari tanggal akhir — otomatis diurutkan ke {periodeLabelSlash}.
            </div>
          )}

          {/* Tombol Preset Cepat Periode */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/70">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
              Pilih Cepat:
            </span>
            {presets.map((p) => {
              const isAct = activePreset?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setStartDate(p.start);
                    setEndDate(p.end);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all border ${
                    isAct
                      ? 'theme-primary-btn border-transparent'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Kartu Ringkasan Cepat Periode Custom */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
            <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
              <p className="text-[9.5px] font-bold uppercase text-slate-400">Kas Masuk Periode</p>
              <p className="text-xs sm:text-sm font-black font-mono text-emerald-700 mt-0.5 truncate">
                {formatRupiah(periodStats.totalMasuk)}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">{periodStats.countMasukPeriode} transaksi ({pendapatanPercent.toFixed(1)}%)</p>
            </div>
            <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
              <p className="text-[9.5px] font-bold uppercase text-slate-400">Belanja Periode (SPP)</p>
              <p className="text-xs sm:text-sm font-black font-mono text-rose-600 mt-0.5 truncate">
                {formatRupiah(periodStats.totalKeluar)}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">{periodStats.countBelanjaPeriode} SPP ({tpaPercent.toFixed(1)}%)</p>
            </div>
            <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
              <p className="text-[9.5px] font-bold uppercase text-slate-400">Surplus/(Defisit) Periode</p>
              <p className={`text-xs sm:text-sm font-black font-mono mt-0.5 truncate ${periodStats.surplusDefisitPeriode >= 0 ? 'text-blue-700' : 'text-rose-600'}`}>
                {formatRupiah(periodStats.surplusDefisitPeriode)}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5 truncate">{periodeLabelSlash}</p>
            </div>
            <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
              <p className="text-[9.5px] font-bold uppercase text-slate-400">Saldo Kas per {formatYmdSlash(effectiveEnd)}</p>
              <p className="text-xs sm:text-sm font-black font-mono theme-primary-text mt-0.5 truncate">
                {formatRupiah(periodStats.saldoKasAkhirPeriode)}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Kumulatif s.d. akhir periode</p>
            </div>
          </div>
        </div>

        {/* KOP SURAT FORMAL (DENGAN LOGO DESA OPSIONAL + PERIODE TANGGAL CUSTOM) */}
        <div className="flex items-center justify-center gap-4 border-b-4 border-double border-slate-900 pb-5 relative">
          {profilDesa.logo_desa && (
            <img
              src={profilDesa.logo_desa}
              alt="Logo Desa"
              className="w-14 h-14 sm:w-16 sm:h-16 object-contain shrink-0"
            />
          )}
          <div className="text-center space-y-1.5">
            <h3 className="text-sm font-black tracking-widest text-slate-900 uppercase">Pemerintah Kabupaten {profilDesa.kabupaten}</h3>
            <h2 className="text-base sm:text-lg font-black text-slate-900 uppercase">Kecamatan {profilDesa.kecamatan} &bull; Kantor Kepala Desa {profilDesa.nama_desa}</h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Laporan Realisasi Pelaksanaan Anggaran Pendapatan dan Belanja Desa (APBDes)
            </p>
            <p className="text-[11px] font-black text-slate-900 font-mono">
              Tahun Anggaran {activeYearStr} &bull; Periode: {periodeLabelIndo}
              {activePreset && activePreset.id !== 'full' ? ` (${activePreset.label.split(' ')[0]} ${activePreset.label.split(' ')[1] || ''})` : ''}
              {filterSumber !== 'ALL' ? ` • Sumber Dana: ${filterSumber}` : ''}
            </p>
            <p className="text-[9.5px] font-semibold text-slate-500 font-mono">
              Tanggal Cetak: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* 1. BAGIAN: LAPORAN PENDAPATAN */}
        <div className="space-y-3">
          <h4 className="text-xs font-black uppercase text-slate-900 border-b pb-1.5 flex items-center justify-between gap-2">
            <span>I. LAPORAN REALISASI PENDAPATAN DESA</span>
            <span className="text-[10px] text-slate-500 italic shrink-0">Periode: {periodeLabelSlash}</span>
          </h4>
          <div className="overflow-x-auto border rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b text-[10px]">
                <tr>
                  <th className="p-2.5 w-12 text-center">No</th>
                  <th className="p-2.5 w-32">Kode Rekening</th>
                  <th className="p-2.5">Sumber Anggaran / Pendapatan</th>
                  <th className="p-2.5 text-right w-36">Target Pagu APBDes</th>
                  <th className="p-2.5 text-right w-36">Realisasi Periode</th>
                  <th className="p-2.5 text-right w-36">Sisa Belum Cair</th>
                  <th className="p-2.5 text-center w-20">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                {filteredSumberList.map((s, idx) => {
                  const cair = periodStats.masukPerSumber[s.code] || 0;
                  const target = Number(s.paguTarget || 0);
                  const sisa = target - cair;
                  const persen = target > 0 ? (cair / target) * 100 : 0;
                  return (
                    <tr key={s.code} className="hover:bg-slate-50/40 text-[11px]">
                      <td className="p-2.5 text-center font-bold text-slate-400 bg-slate-50/20">{idx + 1}</td>
                      <td className="p-2.5 font-mono font-bold text-slate-500">{s.kodeRekening || '4.2.1.xx'}</td>
                      <td className="p-2.5 font-bold text-slate-900">
                        {s.nama} <span className="text-[10px] font-mono text-slate-400">({s.code})</span>
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold">{formatRupiah(target)}</td>
                      <td className="p-2.5 text-right font-mono text-emerald-700 font-black">{formatRupiah(cair)}</td>
                      <td className="p-2.5 text-right font-mono text-slate-500">{formatRupiah(sisa)}</td>
                      <td className="p-2.5 text-center font-mono font-black text-slate-900">{persen.toFixed(1)}%</td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-100 text-slate-900 font-black border-t-2">
                  <td colSpan="3" className="p-3 text-right uppercase tracking-wider text-[10px]">Total Pendapatan (Kas Masuk Periode)</td>
                  <td className="p-3 text-right font-mono text-xs">{formatRupiah(periodStats.targetPendapatan)}</td>
                  <td className="p-3 text-right font-mono text-xs text-emerald-800">{formatRupiah(periodStats.totalMasuk)}</td>
                  <td className="p-3 text-right font-mono text-xs">{formatRupiah(periodStats.targetPendapatan - periodStats.totalMasuk)}</td>
                  <td className="p-3 text-center font-mono text-xs">{pendapatanPercent.toFixed(1)}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. BAGIAN: LAPORAN REALISASI BELANJA DETAIL */}
        <div className="space-y-3">
          <h4 className="text-xs font-black uppercase text-slate-900 border-b pb-1.5 flex items-center justify-between gap-2">
            <span>II. LAPORAN REALISASI BELANJA DETAIL (PER PROGRAM KERJA)</span>
            <span className="text-[10px] text-slate-500 italic shrink-0">Periode: {periodeLabelSlash}</span>
          </h4>

          <div className="space-y-6">
            {bidangList.map((bid) => {
              const kegsInBid = filteredKegiatanList.filter((k) => {
                if (k.bidangId !== bid.id) return false;
                if (onlyRealized && (periodStats.realPerKeg[k.id] || 0) <= 0) return false;
                return true;
              });
              if (kegsInBid.length === 0) return null;

              const totalPaguBidang = kegsInBid.reduce((acc, k) => acc + Number(k.pagu || 0), 0);
              const totalRealBidang = kegsInBid.reduce((acc, k) => acc + (periodStats.realPerKeg[k.id] || 0), 0);
              const totalSisaBidang = totalPaguBidang - totalRealBidang;
              const persenBidang = totalPaguBidang > 0 ? (totalRealBidang / totalPaguBidang) * 100 : 0;

              return (
                <div key={bid.id} className="space-y-2">
                  {/* Header Bidang */}
                  <div className="bg-slate-900 text-white px-4 py-2 rounded-xl flex justify-between items-center text-[11px] font-black tracking-wider uppercase">
                    <span>Bidang {bid.code}: {bid.nama}</span>
                    <span className="font-mono">{persenBidang.toFixed(1)}% Realisasi</span>
                  </div>

                  {/* Tabel Kegiatan di Bawah Bidang */}
                  <div className="overflow-x-auto border rounded-xl shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b text-[10px]">
                        <tr>
                          <th className="p-2.5 w-12 text-center">No</th>
                          <th className="p-2.5 w-32">Kode Rekening</th>
                          <th className="p-2.5">Uraian / Rencana Kegiatan</th>
                          <th className="p-2.5 w-20 text-center">Sumber</th>
                          <th className="p-2.5 text-right w-36">Pagu Anggaran</th>
                          <th className="p-2.5 text-right w-36">Realisasi Periode</th>
                          <th className="p-2.5 text-right w-36">Sisa Anggaran</th>
                          <th className="p-2.5 text-center w-20">Persen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                        {kegsInBid.map((keg, kIdx) => {
                          const pagu = Number(keg.pagu || 0);
                          const realisasi = periodStats.realPerKeg[keg.id] || 0;
                          const sisa = pagu - realisasi;
                          const persen = pagu > 0 ? (realisasi / pagu) * 100 : 0;

                          return (
                            <tr key={keg.id} className="hover:bg-slate-50/40 text-[11px]">
                              <td className="p-2.5 text-center font-bold text-slate-400 bg-slate-50/20">{kIdx + 1}</td>
                              <td className="p-2.5 font-mono text-slate-500">{keg.code}</td>
                              <td className="p-2.5 font-bold text-slate-800 leading-relaxed">{keg.nama}</td>
                              <td className="p-2.5 text-center font-black text-slate-600">{keg.sumberCode}</td>
                              <td className="p-2.5 text-right font-mono">{formatRupiah(pagu)}</td>
                              <td className={`p-2.5 text-right font-mono font-black ${realisasi > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                {realisasi > 0 ? `-${formatRupiah(realisasi)}` : formatRupiah(0)}
                              </td>
                              <td className="p-2.5 text-right font-mono text-slate-800">{formatRupiah(sisa)}</td>
                              <td className="p-2.5 text-center font-mono font-black">{persen.toFixed(1)}%</td>
                            </tr>
                          );
                        })}
                        {/* Baris Total Bidang */}
                        <tr className="bg-slate-50 font-extrabold text-slate-900 border-t-2 text-[11px]">
                          <td colSpan="4" className="p-2.5 text-right uppercase text-[9px]">Jumlah Bidang {bid.code}</td>
                          <td className="p-2.5 text-right font-mono">{formatRupiah(totalPaguBidang)}</td>
                          <td className="p-2.5 text-right font-mono text-rose-600">-{formatRupiah(totalRealBidang)}</td>
                          <td className="p-2.5 text-right font-mono">{formatRupiah(totalSisaBidang)}</td>
                          <td className="p-2.5 text-center font-mono">{persenBidang.toFixed(1)}%</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>

          {onlyRealized && periodStats.countBelanjaPeriode === 0 && (
            <div className="p-6 text-center rounded-2xl border border-dashed border-slate-300 text-slate-500 font-semibold">
              Belum ada transaksi realisasi belanja (SPP) pada periode <strong>{periodeLabelSlash}</strong>.
            </div>
          )}

          {/* Baris Total Pengeluaran Seluruh Bidang */}
          <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center text-xs font-black font-mono border mt-4 gap-2">
            <span className="uppercase tracking-wider text-[10px]">
              Total Realisasi Belanja ({periodeLabelSlash})
            </span>
            <div className="flex flex-wrap justify-center sm:justify-end gap-x-6 gap-y-1 text-xs sm:text-sm">
              <div>Total Pagu: <span>{formatRupiah(periodStats.paguBelanja)}</span></div>
              <div className="text-rose-400">Realisasi: <span>-{formatRupiah(periodStats.totalKeluar)}</span></div>
              <div className="text-emerald-400">Sisa Pagu: <span>{formatRupiah(periodStats.paguBelanja - periodStats.totalKeluar)}</span></div>
            </div>
          </div>
        </div>

        {/* 3. BAGIAN: CaLK */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <h4 className="text-xs font-black uppercase text-slate-900 border-b pb-1.5">
            III. RINGKASAN &amp; ANALISIS KEUANGAN DESA (CaLK MANDIRI)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[11px] leading-relaxed text-slate-600 font-semibold text-justify">
            <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
              <p className="font-black uppercase tracking-wider text-[10px] text-emerald-800">1. Tingkat Penyerapan Anggaran (TPA)</p>
              <p>
                Pada periode <strong className="text-slate-900">{periodeLabelIndo}</strong>, dari total pagu belanja sebesar <strong className="text-slate-900">{formatRupiah(periodStats.paguBelanja)}</strong> telah terealisasi sebesar <strong className="text-slate-900">{formatRupiah(periodStats.totalKeluar)}</strong> ({periodStats.countBelanjaPeriode} SPP), dengan rasio penyerapan anggaran sebesar <strong className="text-emerald-700">{tpaPercent.toFixed(2)}%</strong>.
              </p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
              <p className="font-black uppercase tracking-wider text-[10px] text-amber-800">2. Status Likuiditas Kas Periode</p>
              <p>
                Kas masuk pada periode ini tercatat sebesar <strong className="text-slate-900">{formatRupiah(periodStats.totalMasuk)}</strong> ({periodStats.countMasukPeriode} transaksi) dan belanja riil <strong className="text-slate-900">{formatRupiah(periodStats.totalKeluar)}</strong>, sehingga posisi saldo kas kumulatif per <strong className="text-slate-900">{formatYmdIndo(effectiveEnd)}</strong> sebesar <strong className="text-slate-900">{formatRupiah(periodStats.saldoKasAkhirPeriode)}</strong>.
              </p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
              <p className="font-black uppercase tracking-wider text-[10px] text-blue-800">3. Rekomendasi Kebijakan Belanja</p>
              <p>
                Penyelenggara Kegiatan Anggaran (PKA) disarankan untuk terus menyelaraskan jadwal realisasi fisik dan administrasi kegiatan dengan target penyerapan per semester/triwulan. Sistem proteksi kas ganda menjaga agar belanja tidak melampaui saldo kas cair per sumber dana.
              </p>
            </div>
          </div>
        </div>

        {/* SIGNATURE SECTION */}
        <div className="pt-12 text-xs text-slate-900 font-bold grid grid-cols-3 gap-6 text-center">
          {/* Kaur Keuangan */}
          <div className="space-y-16">
            <div className="space-y-1">
              <p className="uppercase text-[10px] tracking-wider text-slate-400">Mengetahui/Menyetujui</p>
              <p className="uppercase font-black text-slate-800">Kaur Keuangan</p>
            </div>
            <div className="space-y-1">
              <p className="font-black underline uppercase text-slate-950">{profilDesa.nama_kaur_keuangan}</p>
              <p className="text-[10px] text-slate-500 font-mono font-medium">NIAP. {profilDesa.nip_kaur_keuangan}</p>
            </div>
          </div>

          {/* Sekdes */}
          <div className="space-y-16">
            <div className="space-y-1">
              <p className="uppercase text-[10px] tracking-wider text-slate-400">Telah Diverifikasi oleh</p>
              <p className="uppercase font-black text-slate-800">Sekretaris Desa</p>
            </div>
            <div className="space-y-1">
              <p className="font-black underline uppercase text-slate-950">{profilDesa.nama_sekdes}</p>
              <p className="text-[10px] text-slate-500 font-mono font-medium">NIAP. {profilDesa.nip_sekdes}</p>
            </div>
          </div>

          {/* Kades */}
          <div className="space-y-16">
            <div className="space-y-1">
              <p className="uppercase text-[10px] tracking-wider text-slate-400">
                {profilDesa.nama_desa}, {formatYmdIndo(effectiveEnd)}
              </p>
              <p className="uppercase font-black text-slate-800">Kepala Desa {profilDesa.nama_desa}</p>
            </div>
            <div className="space-y-1">
              <p className="font-black underline uppercase text-slate-950">{profilDesa.nama_kades}</p>
              <p className="text-[10px] text-slate-500 font-mono font-medium">NIAP. {profilDesa.nip_kades}</p>
            </div>
          </div>
        </div>

      </div>
      )}
    </div>
  );
});
export default LaporanTab;
