import React, { useState, useMemo, useEffect } from 'react';
import { Icons } from './Icons';
import { formatRupiah } from '../utils/helpers';

const BULAN_INDO = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

function toYmdKey(raw) {
  if (!raw) return '';
  const str = String(raw).trim();
  if (!str) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  const dt = new Date(str);
  if (!isNaN(dt.getTime())) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return '';
}

function formatYmdIndo(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return '-';
  const [y, m, d] = ymd.split('-');
  return `${Number(d)} ${BULAN_INDO[Number(m) - 1] || m} ${y}`;
}

function formatYmdSlash(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return '-';
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}

function getTodayYmd() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

const GROUP_TABS = [
  { id: 'sumber', label: 'Per Sumber Dana', icon: '💰' },
  { id: 'bidang', label: 'Per Bidang', icon: '🏛️' },
  { id: 'pka', label: 'Per PKA', icon: '👤' },
  { id: 'bulan', label: 'Per Bulan', icon: '📅' },
  { id: 'all', label: 'Semua Rekap', icon: '📚' }
];

export const RekapAnalitikReportView = React.memo(({
  profilDesa = {},
  sumberDanaList = [],
  anggaranMasukList = [],
  penyesuaianList = [],
  bidangList = [],
  kegiatanList = [],
  belanjaList = [],
  pelaksanaList = [],
  selectedYear
}) => {
  const activeYearStr = String(selectedYear || profilDesa?.tahun_anggaran || new Date().getFullYear());

  const [groupMode, setGroupMode] = useState('sumber'); // 'sumber' | 'bidang' | 'pka' | 'bulan' | 'all'
  const [startDate, setStartDate] = useState(`${activeYearStr}-01-01`);
  const [endDate, setEndDate] = useState(`${activeYearStr}-12-31`);
  const [filterSumber, setFilterSumber] = useState('ALL');
  const [filterPka, setFilterPka] = useState('ALL');
  const [expandedKey, setExpandedKey] = useState(null);

  useEffect(() => {
    setStartDate(`${activeYearStr}-01-01`);
    setEndDate(`${activeYearStr}-12-31`);
    setExpandedKey(null);
  }, [activeYearStr]);

  useEffect(() => {
    setExpandedKey(null);
  }, [groupMode, filterSumber, filterPka]);

  const presets = useMemo(() => {
    const y = activeYearStr;
    const today = getTodayYmd();
    const todayInYear = today.startsWith(`${y}-`) ? today : `${y}-12-31`;
    return [
      { id: 'full', label: `1 Tahun (${y})`, start: `${y}-01-01`, end: `${y}-12-31` },
      { id: 'sem1', label: 'Semester I', start: `${y}-01-01`, end: `${y}-06-30` },
      { id: 'sem2', label: 'Semester II', start: `${y}-07-01`, end: `${y}-12-31` },
      { id: 'tw1', label: 'TW I', start: `${y}-01-01`, end: `${y}-03-31` },
      { id: 'tw2', label: 'TW II', start: `${y}-04-01`, end: `${y}-06-30` },
      { id: 'tw3', label: 'TW III', start: `${y}-07-01`, end: `${y}-09-30` },
      { id: 'tw4', label: 'TW IV', start: `${y}-10-01`, end: `${y}-12-31` },
      { id: 'ytd', label: 's.d. Hari Ini', start: `${y}-01-01`, end: todayInYear }
    ];
  }, [activeYearStr]);

  const activePreset = useMemo(
    () => presets.find((p) => p.start === startDate && p.end === endDate) || null,
    [presets, startDate, endDate]
  );

  const isDateRangeInvalid = Boolean(startDate && endDate && startDate > endDate);
  const effectiveStart = isDateRangeInvalid ? endDate : startDate;
  const effectiveEnd = isDateRangeInvalid ? startDate : endDate;

  const periodeLabelIndo = `${formatYmdIndo(effectiveStart)} s.d. ${formatYmdIndo(effectiveEnd)}`;
  const periodeLabelSlash = `${formatYmdSlash(effectiveStart)} s.d. ${formatYmdSlash(effectiveEnd)}`;

  const pelaksanaMap = useMemo(() => {
    const m = new Map();
    pelaksanaList.forEach((p) => m.set(String(p.id), p));
    return m;
  }, [pelaksanaList]);

  const bidangMap = useMemo(() => {
    const m = new Map();
    bidangList.forEach((b) => m.set(String(b.id), b));
    return m;
  }, [bidangList]);

  // Hitung seluruh metrik analitik lintas Sumber Dana, Bidang, PKA, dan Bulan dalam satu pass yang sinkron
  const analytics = useMemo(() => {
    const inRange = (rawTgl) => {
      const ymd = toYmdKey(rawTgl);
      if (!ymd) return false;
      if (effectiveStart && ymd < effectiveStart) return false;
      if (effectiveEnd && ymd > effectiveEnd) return false;
      return true;
    };

    // Filter kegiatan sesuai filterSumber & filterPka
    const filteredKegs = kegiatanList.filter((k) => {
      if (filterSumber !== 'ALL' && String(k.sumberCode) !== String(filterSumber)) return false;
      if (filterPka !== 'ALL') {
        const pid = String(k.pelaksanaId || '__NONE__');
        if (pid !== String(filterPka)) return false;
      }
      return true;
    });
    const kegMap = new Map(filteredKegs.map((k) => [String(k.id), k]));

    // Filter daftar sumber dana sesuai filterSumber
    const filteredSumbers = filterSumber === 'ALL'
      ? sumberDanaList
      : sumberDanaList.filter((s) => String(s.code) === String(filterSumber));
    const allowedSumberSet = new Set(filteredSumbers.map((s) => String(s.code)));

    // Realisasi & jumlah transaksi per kegiatan
    const realByKeg = {};
    const sppCountByKeg = {};
    filteredKegs.forEach((k) => {
      realByKeg[k.id] = 0;
      sppCountByKeg[k.id] = 0;
    });

    // Dana masuk per sumber & per bulan
    const masukBySumber = {};
    const masukCountBySumber = {};
    filteredSumbers.forEach((s) => {
      masukBySumber[s.code] = 0;
      masukCountBySumber[s.code] = 0;
    });

    // Potongan penyesuaian tanpa kegiatanId (tetap per sumber)
    const unlinkedPotongBySumber = {};
    const unlinkedPotongCountBySumber = {};

    // Rekap bulanan (0..11)
    const monthly = BULAN_INDO.map((nama, idx) => ({
      bulanIdx: idx,
      bulanNama: nama,
      danaMasuk: 0,
      realisasi: 0,
      trxMasuk: 0,
      trxSpp: 0
    }));

    const getMonthIdxInYear = (rawTgl) => {
      const ymd = toYmdKey(rawTgl);
      if (!ymd || !ymd.startsWith(`${activeYearStr}-`)) return -1;
      const m = Number(ymd.slice(5, 7)) - 1;
      return m >= 0 && m <= 11 ? m : -1;
    };

    // 1. Proses Anggaran Masuk RKD
    anggaranMasukList.forEach((inm) => {
      const sc = String(inm.sumberCode || '');
      if (!allowedSumberSet.has(sc)) return;
      if (!inRange(inm.tanggal)) return;
      const amt = Number(inm.jumlah || 0);
      masukBySumber[sc] = (masukBySumber[sc] || 0) + amt;
      masukCountBySumber[sc] = (masukCountBySumber[sc] || 0) + 1;
      const mi = getMonthIdxInYear(inm.tanggal);
      if (mi >= 0) {
        monthly[mi].danaMasuk += amt;
        monthly[mi].trxMasuk += 1;
      }
    });

    // 2. Proses Belanja SPP
    belanjaList.forEach((bel) => {
      const keg = kegMap.get(String(bel.kegiatanId || ''));
      if (!keg) return;
      if (!inRange(bel.tanggal)) return;
      const amt = Number(bel.jumlah || 0);
      realByKeg[keg.id] = (realByKeg[keg.id] || 0) + amt;
      sppCountByKeg[keg.id] = (sppCountByKeg[keg.id] || 0) + 1;
      const mi = getMonthIdxInYear(bel.tanggal);
      if (mi >= 0) {
        monthly[mi].realisasi += amt;
        monthly[mi].trxSpp += 1;
      }
    });

    // 3. Proses Penyesuaian (masuk & potong)
    penyesuaianList.forEach((p) => {
      if (!inRange(p.tanggal)) return;
      const tipe = String(p.tipe || '').toLowerCase();
      const amt = Number(p.jumlah || 0);
      const sc = String(p.sumberCode || '');
      const mi = getMonthIdxInYear(p.tanggal);

      if (tipe === 'masuk') {
        if (!allowedSumberSet.has(sc)) return;
        masukBySumber[sc] = (masukBySumber[sc] || 0) + amt;
        masukCountBySumber[sc] = (masukCountBySumber[sc] || 0) + 1;
        if (mi >= 0) {
          monthly[mi].danaMasuk += amt;
          monthly[mi].trxMasuk += 1;
        }
      } else if (tipe === 'potong') {
        const keg = p.kegiatanId ? kegMap.get(String(p.kegiatanId)) : null;
        if (keg) {
          realByKeg[keg.id] = (realByKeg[keg.id] || 0) + amt;
          sppCountByKeg[keg.id] = (sppCountByKeg[keg.id] || 0) + 1;
          if (mi >= 0) {
            monthly[mi].realisasi += amt;
            monthly[mi].trxSpp += 1;
          }
        } else if (filterPka === 'ALL' && allowedSumberSet.has(sc)) {
          unlinkedPotongBySumber[sc] = (unlinkedPotongBySumber[sc] || 0) + amt;
          unlinkedPotongCountBySumber[sc] = (unlinkedPotongCountBySumber[sc] || 0) + 1;
          if (mi >= 0) {
            monthly[mi].realisasi += amt;
            monthly[mi].trxSpp += 1;
          }
        }
      }
    });

    // Enrich kegiatan items for drill-down
    const enrichedKegs = filteredKegs.map((k) => {
      const pagu = Number(k.pagu || 0);
      const realisasi = realByKeg[k.id] || 0;
      const sppCount = sppCountByKeg[k.id] || 0;
      const pkaObj = pelaksanaMap.get(String(k.pelaksanaId || ''));
      const bidObj = bidangMap.get(String(k.bidangId || ''));
      return {
        ...k,
        paguNum: pagu,
        realisasi,
        sisa: pagu - realisasi,
        persen: pagu > 0 ? (realisasi / pagu) * 100 : 0,
        sppCount,
        pkaNama: pkaObj ? pkaObj.nama : 'Belum Ditentukan',
        bidangNama: bidObj ? `${bidObj.code} ${bidObj.nama}` : '-'
      };
    });

    // A. REKAP PER SUMBER DANA
    const bySumber = filteredSumbers.map((s) => {
      const items = enrichedKegs.filter((k) => String(k.sumberCode) === String(s.code));
      const targetPagu = Number(s.paguTarget || 0);
      const paguKegiatan = items.reduce((a, k) => a + k.paguNum, 0);
      const danaMasuk = masukBySumber[s.code] || 0;
      const realisasi = items.reduce((a, k) => a + k.realisasi, 0) + (unlinkedPotongBySumber[s.code] || 0);
      const sppCount = items.reduce((a, k) => a + k.sppCount, 0) + (unlinkedPotongCountBySumber[s.code] || 0);
      const kegRealized = items.filter((k) => k.realisasi > 0).length;
      const sisaKasRkd = danaMasuk - realisasi;
      const basePagu = filterPka === 'ALL' ? targetPagu : paguKegiatan;
      const sisaPagu = basePagu - realisasi;
      const persenSerap = basePagu > 0 ? (realisasi / basePagu) * 100 : 0;
      const persenMasuk = targetPagu > 0 ? (danaMasuk / targetPagu) * 100 : 0;

      return {
        key: `sumber:${s.code}`,
        code: s.code,
        nama: s.nama,
        kodeRekening: s.kodeRekening || '',
        targetPagu: basePagu,
        targetApbdes: targetPagu,
        paguKegiatan,
        danaMasuk,
        trxMasuk: masukCountBySumber[s.code] || 0,
        realisasi,
        sisaKasRkd,
        sisaPagu,
        persenSerap,
        persenMasuk,
        jumlahKegiatan: items.length,
        kegiatanTerealisasi: kegRealized,
        jumlahSpp: sppCount,
        items
      };
    });

    const totalSumber = {
      targetPagu: bySumber.reduce((a, r) => a + r.targetPagu, 0),
      paguKegiatan: bySumber.reduce((a, r) => a + r.paguKegiatan, 0),
      danaMasuk: bySumber.reduce((a, r) => a + r.danaMasuk, 0),
      realisasi: bySumber.reduce((a, r) => a + r.realisasi, 0),
      sisaKasRkd: bySumber.reduce((a, r) => a + r.sisaKasRkd, 0),
      sisaPagu: bySumber.reduce((a, r) => a + r.sisaPagu, 0),
      jumlahKegiatan: bySumber.reduce((a, r) => a + r.jumlahKegiatan, 0),
      kegiatanTerealisasi: bySumber.reduce((a, r) => a + r.kegiatanTerealisasi, 0),
      jumlahSpp: bySumber.reduce((a, r) => a + r.jumlahSpp, 0)
    };
    totalSumber.persenSerap = totalSumber.targetPagu > 0 ? (totalSumber.realisasi / totalSumber.targetPagu) * 100 : 0;

    // B. REKAP PER BIDANG
    const byBidang = bidangList.map((b) => {
      const items = enrichedKegs.filter((k) => String(k.bidangId) === String(b.id));
      const pagu = items.reduce((a, k) => a + k.paguNum, 0);
      const realisasi = items.reduce((a, k) => a + k.realisasi, 0);
      const sppCount = items.reduce((a, k) => a + k.sppCount, 0);
      const kegRealized = items.filter((k) => k.realisasi > 0).length;
      return {
        key: `bidang:${b.id}`,
        code: b.code,
        nama: b.nama,
        pagu,
        realisasi,
        sisa: pagu - realisasi,
        persenSerap: pagu > 0 ? (realisasi / pagu) * 100 : 0,
        jumlahKegiatan: items.length,
        kegiatanTerealisasi: kegRealized,
        jumlahSpp: sppCount,
        items
      };
    });

    const totalBidang = {
      pagu: byBidang.reduce((a, r) => a + r.pagu, 0),
      realisasi: byBidang.reduce((a, r) => a + r.realisasi, 0),
      sisa: byBidang.reduce((a, r) => a + r.sisa, 0),
      jumlahKegiatan: byBidang.reduce((a, r) => a + r.jumlahKegiatan, 0),
      kegiatanTerealisasi: byBidang.reduce((a, r) => a + r.kegiatanTerealisasi, 0),
      jumlahSpp: byBidang.reduce((a, r) => a + r.jumlahSpp, 0)
    };
    totalBidang.persenSerap = totalBidang.pagu > 0 ? (totalBidang.realisasi / totalBidang.pagu) * 100 : 0;

    // C. REKAP PER PELAKSANA KEGIATAN (PKA)
    const pkaBuckets = pelaksanaList.map((p) => ({
      id: String(p.id),
      nama: p.nama,
      jabatan: p.jabatan || 'Pelaksana Kegiatan'
    }));
    const knownPkaIds = new Set(pkaBuckets.map((p) => p.id));
    const unassignedKegs = enrichedKegs.filter((k) => !k.pelaksanaId || !knownPkaIds.has(String(k.pelaksanaId)));
    if (unassignedKegs.length > 0 && (filterPka === 'ALL' || filterPka === '__NONE__')) {
      pkaBuckets.push({ id: '__NONE__', nama: 'Belum Ditentukan', jabatan: 'Belum ada PKA' });
    }

    const byPka = pkaBuckets
      .filter((p) => filterPka === 'ALL' || p.id === String(filterPka))
      .map((p) => {
        const items = p.id === '__NONE__'
          ? unassignedKegs
          : enrichedKegs.filter((k) => String(k.pelaksanaId) === p.id);
        const pagu = items.reduce((a, k) => a + k.paguNum, 0);
        const realisasi = items.reduce((a, k) => a + k.realisasi, 0);
        const sppCount = items.reduce((a, k) => a + k.sppCount, 0);
        const kegRealized = items.filter((k) => k.realisasi > 0).length;
        return {
          key: `pka:${p.id}`,
          id: p.id,
          nama: p.nama,
          jabatan: p.jabatan,
          pagu,
          realisasi,
          sisa: pagu - realisasi,
          persenSerap: pagu > 0 ? (realisasi / pagu) * 100 : 0,
          jumlahKegiatan: items.length,
          kegiatanTerealisasi: kegRealized,
          jumlahSpp: sppCount,
          items
        };
      });

    const totalPka = {
      pagu: byPka.reduce((a, r) => a + r.pagu, 0),
      realisasi: byPka.reduce((a, r) => a + r.realisasi, 0),
      sisa: byPka.reduce((a, r) => a + r.sisa, 0),
      jumlahKegiatan: byPka.reduce((a, r) => a + r.jumlahKegiatan, 0),
      kegiatanTerealisasi: byPka.reduce((a, r) => a + r.kegiatanTerealisasi, 0),
      jumlahSpp: byPka.reduce((a, r) => a + r.jumlahSpp, 0)
    };
    totalPka.persenSerap = totalPka.pagu > 0 ? (totalPka.realisasi / totalPka.pagu) * 100 : 0;

    // D. REKAP BULANAN (Jan–Des dengan Saldo Kumulatif)
    let runningSaldo = 0;
    const byBulan = monthly.map((m) => {
      const surplus = m.danaMasuk - m.realisasi;
      runningSaldo += surplus;
      return {
        ...m,
        surplus,
        saldoKumulatif: runningSaldo
      };
    });

    const totalBulan = {
      danaMasuk: byBulan.reduce((a, m) => a + m.danaMasuk, 0),
      realisasi: byBulan.reduce((a, m) => a + m.realisasi, 0),
      surplus: byBulan.reduce((a, m) => a + m.surplus, 0),
      trxMasuk: byBulan.reduce((a, m) => a + m.trxMasuk, 0),
      trxSpp: byBulan.reduce((a, m) => a + m.trxSpp, 0)
    };

    return {
      bySumber,
      totalSumber,
      byBidang,
      totalBidang,
      byPka,
      totalPka,
      byBulan,
      totalBulan
    };
  }, [
    sumberDanaList,
    anggaranMasukList,
    penyesuaianList,
    bidangList,
    kegiatanList,
    belanjaList,
    pelaksanaList,
    pelaksanaMap,
    bidangMap,
    effectiveStart,
    effectiveEnd,
    filterSumber,
    filterPka,
    activeYearStr
  ]);

  const activeFilterSummary = useMemo(() => {
    const parts = [];
    if (filterSumber !== 'ALL') parts.push(`Sumber Dana: ${filterSumber}`);
    if (filterPka !== 'ALL') {
      const pkaName = filterPka === '__NONE__' ? 'Belum Ditentukan' : (pelaksanaMap.get(String(filterPka))?.nama || filterPka);
      parts.push(`PKA: ${pkaName}`);
    }
    return parts.join(' • ');
  }, [filterSumber, filterPka, pelaksanaMap]);

  const activeGroupLabel = useMemo(() => {
    const found = GROUP_TABS.find((t) => t.id === groupMode);
    return found ? found.label : 'Rekap Analitik';
  }, [groupMode]);

  // Export CSV (UTF-8 BOM, siap buka di Microsoft Excel)
  const handleExportCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [];
    rows.push([`LAPORAN REKAP REALISASI APBDes — ${activeGroupLabel.toUpperCase()}`]);
    rows.push([`Desa ${profilDesa?.nama_desa || ''}, Kec. ${profilDesa?.kecamatan || ''}, Kab. ${profilDesa?.kabupaten || ''}`]);
    rows.push([`Tahun Anggaran ${activeYearStr} | Periode: ${periodeLabelSlash}${activeFilterSummary ? ` | ${activeFilterSummary}` : ''}`]);
    rows.push([]);

    const includeAll = groupMode === 'all';

    if (includeAll || groupMode === 'sumber') {
      rows.push(['REKAP REALISASI APBDes PER SUMBER DANA']);
      rows.push(['No', 'Kode', 'Nama Sumber Dana', 'Target Pagu', 'Dana Masuk RKD', 'Jumlah Realisasi (SPP)', 'Sisa Kas RKD', 'Sisa Pagu', 'Serapan (%)', 'Kegiatan Terealisasi', 'Total Kegiatan', 'Jumlah SPP']);
      analytics.bySumber.forEach((r, i) => {
        rows.push([i + 1, r.code, r.nama, r.targetPagu, r.danaMasuk, r.realisasi, r.sisaKasRkd, r.sisaPagu, r.persenSerap.toFixed(2), r.kegiatanTerealisasi, r.jumlahKegiatan, r.jumlahSpp]);
      });
      const t = analytics.totalSumber;
      rows.push(['', '', 'TOTAL', t.targetPagu, t.danaMasuk, t.realisasi, t.sisaKasRkd, t.sisaPagu, t.persenSerap.toFixed(2), t.kegiatanTerealisasi, t.jumlahKegiatan, t.jumlahSpp]);
      rows.push([]);
    }

    if (includeAll || groupMode === 'bidang') {
      rows.push(['REKAP REALISASI APBDes PER BIDANG']);
      rows.push(['No', 'Kode Bidang', 'Nama Bidang', 'Target Pagu Kegiatan', 'Jumlah Realisasi (SPP)', 'Sisa Pagu', 'Serapan (%)', 'Kegiatan Terealisasi', 'Total Kegiatan', 'Jumlah SPP']);
      analytics.byBidang.forEach((r, i) => {
        rows.push([i + 1, r.code, r.nama, r.pagu, r.realisasi, r.sisa, r.persenSerap.toFixed(2), r.kegiatanTerealisasi, r.jumlahKegiatan, r.jumlahSpp]);
      });
      const t = analytics.totalBidang;
      rows.push(['', '', 'TOTAL', t.pagu, t.realisasi, t.sisa, t.persenSerap.toFixed(2), t.kegiatanTerealisasi, t.jumlahKegiatan, t.jumlahSpp]);
      rows.push([]);
    }

    if (includeAll || groupMode === 'pka') {
      rows.push(['REKAP REALISASI APBDes PER PELAKSANA KEGIATAN (PKA)']);
      rows.push(['No', 'Nama Pelaksana (PKA)', 'Jabatan', 'Target Pagu Kegiatan', 'Jumlah Realisasi (SPP)', 'Sisa Pagu', 'Serapan (%)', 'Kegiatan Terealisasi', 'Total Kegiatan', 'Jumlah SPP']);
      analytics.byPka.forEach((r, i) => {
        rows.push([i + 1, r.nama, r.jabatan, r.pagu, r.realisasi, r.sisa, r.persenSerap.toFixed(2), r.kegiatanTerealisasi, r.jumlahKegiatan, r.jumlahSpp]);
      });
      const t = analytics.totalPka;
      rows.push(['', 'TOTAL', '', t.pagu, t.realisasi, t.sisa, t.persenSerap.toFixed(2), t.kegiatanTerealisasi, t.jumlahKegiatan, t.jumlahSpp]);
      rows.push([]);
    }

    if (includeAll || groupMode === 'bulan') {
      rows.push([`REKAP ARUS KAS & REALISASI BULANAN TA ${activeYearStr}`]);
      rows.push(['No', 'Bulan', 'Dana Masuk RKD', 'Jumlah Realisasi (SPP)', 'Surplus / (Defisit)', 'Saldo Kumulatif', 'Trx Masuk', 'Trx SPP']);
      analytics.byBulan.forEach((m, i) => {
        rows.push([i + 1, m.bulanNama, m.danaMasuk, m.realisasi, m.surplus, m.saldoKumulatif, m.trxMasuk, m.trxSpp]);
      });
      const t = analytics.totalBulan;
      rows.push(['', 'TOTAL', t.danaMasuk, t.realisasi, t.surplus, t.surplus, t.trxMasuk, t.trxSpp]);
    }

    const csvContent = '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_APBDes_${groupMode}_TA${activeYearStr}_${effectiveStart}_sd_${effectiveEnd}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleExpand = (key) => {
    setExpandedKey((prev) => (prev === key ? null : key));
  };

  const renderDrillDownRows = (items, colSpan, extraColMode) => (
    <tr className="bg-slate-50/90 print:hidden">
      <td colSpan={colSpan} className="p-3">
        {items.length === 0 ? (
          <p className="text-[11px] text-slate-400 italic text-center py-2">
            Tidak ada rincian kegiatan pada kelompok ini.
          </p>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-100/80 text-slate-600 uppercase text-[9.5px] font-extrabold border-b">
                <tr>
                  <th className="py-2 px-3 w-24">Kode</th>
                  <th className="py-2 px-3">Nama Kegiatan</th>
                  <th className="py-2 px-3 w-32">{extraColMode === 'sumber' ? 'Pelaksana (PKA)' : 'Sumber Dana'}</th>
                  <th className="py-2 px-3 text-right w-32">Pagu</th>
                  <th className="py-2 px-3 text-right w-32">Realisasi</th>
                  <th className="py-2 px-3 text-right w-32">Sisa Pagu</th>
                  <th className="py-2 px-3 text-center w-16">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((k) => (
                  <tr key={k.id} className="hover:bg-slate-50/60">
                    <td className="py-1.5 px-3 font-mono text-slate-500">{k.code}</td>
                    <td className="py-1.5 px-3 font-semibold text-slate-800">{k.nama}</td>
                    <td className="py-1.5 px-3 text-slate-600 font-semibold">
                      {extraColMode === 'sumber' ? k.pkaNama : k.sumberCode}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono">{formatRupiah(k.paguNum)}</td>
                    <td className={`py-1.5 px-3 text-right font-mono font-bold ${k.realisasi > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                      {formatRupiah(k.realisasi)}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono text-slate-700">{formatRupiah(k.sisa)}</td>
                    <td className="py-1.5 px-3 text-center font-mono font-bold text-slate-700">{k.persen.toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </td>
    </tr>
  );

  const showSumber = groupMode === 'sumber' || groupMode === 'all';
  const showBidang = groupMode === 'bidang' || groupMode === 'all';
  const showPka = groupMode === 'pka' || groupMode === 'all';
  const showBulan = groupMode === 'bulan' || groupMode === 'all';

  return (
    <div className="bg-white p-4 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 text-xs print:p-0 print:border-none print:shadow-none">
      {/* Header Kontrol & Export */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4 print:hidden">
        <div>
          <h2 className="text-base md:text-xl font-black text-slate-800 flex items-center space-x-2">
            <span className="arch-title-icon !w-9 !h-9"><Icons.Laporan /></span>
            <span>Rekap Realisasi APBDes (Sumber Dana / Bidang / PKA / Bulan)</span>
          </h2>
          <p className="text-[11px] md:text-xs text-slate-500 mt-0.5">
            Klik baris tabel untuk melihat rincian kegiatan di dalamnya, atau cetak / export ke Excel.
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

      {/* Pemilih Dimensi Rekap (Pill Switcher) */}
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {GROUP_TABS.map((t) => {
          const isAct = groupMode === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setGroupMode(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all border flex items-center gap-1.5 ${
                isAct
                  ? 'theme-primary-btn border-transparent shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white hover:border-slate-400'
              }`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panel Filter Tanggal Custom + Cross-Filter Sumber Dana & PKA */}
      <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 space-y-3 print:hidden">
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
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
              Filter Pelaksana (PKA)
            </label>
            <select
              value={filterPka}
              onChange={(e) => setFilterPka(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]"
            >
              <option value="ALL">Semua Pelaksana ({pelaksanaList.length})</option>
              {pelaksanaList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama}{p.jabatan ? ` (${p.jabatan})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Preset Periode Cepat */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/70">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
            Periode Cepat:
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
          {(filterSumber !== 'ALL' || filterPka !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setFilterSumber('ALL');
                setFilterPka('ALL');
              }}
              className="ml-auto px-2.5 py-1 rounded-lg text-[10.5px] font-bold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100"
            >
              ✕ Reset Filter
            </button>
          )}
        </div>

        {/* 4 Kartu Ringkasan KPI */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
          <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
            <p className="text-[9.5px] font-bold uppercase text-slate-400">Target Pagu</p>
            <p className="text-xs sm:text-sm font-black font-mono text-slate-800 mt-0.5 truncate">
              {formatRupiah(filterPka === 'ALL' ? analytics.totalSumber.targetPagu : analytics.totalPka.pagu)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {analytics.totalBidang.kegiatanTerealisasi} / {analytics.totalBidang.jumlahKegiatan} kegiatan jalan
            </p>
          </div>
          <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
            <p className="text-[9.5px] font-bold uppercase text-slate-400">Dana Masuk RKD</p>
            <p className="text-xs sm:text-sm font-black font-mono text-emerald-700 mt-0.5 truncate">
              {formatRupiah(analytics.totalSumber.danaMasuk)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {analytics.totalBulan.trxMasuk} transaksi masuk
            </p>
          </div>
          <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
            <p className="text-[9.5px] font-bold uppercase text-slate-400">Jumlah Realisasi (SPP)</p>
            <p className="text-xs sm:text-sm font-black font-mono text-rose-600 mt-0.5 truncate">
              {formatRupiah(analytics.totalSumber.realisasi)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {analytics.totalSumber.jumlahSpp} SPP ({analytics.totalSumber.persenSerap.toFixed(1)}%)
            </p>
          </div>
          <div className="bg-white rounded-xl p-2.5 border border-slate-200/80">
            <p className="text-[9.5px] font-bold uppercase text-slate-400">Sisa Kas RKD Periode</p>
            <p className={`text-xs sm:text-sm font-black font-mono mt-0.5 truncate ${analytics.totalSumber.sisaKasRkd >= 0 ? 'theme-primary-text' : 'text-rose-600'}`}>
              {formatRupiah(analytics.totalSumber.sisaKasRkd)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">Masuk RKD − Realisasi</p>
          </div>
        </div>
      </div>

      {/* KOP SURAT FORMAL */}
      <div className="flex items-center justify-center gap-4 border-b-4 border-double border-slate-900 pb-4">
        {profilDesa?.logo_desa && (
          <img
            src={profilDesa.logo_desa}
            alt="Logo Desa"
            className="w-14 h-14 sm:w-16 sm:h-16 object-contain shrink-0"
          />
        )}
        <div className="text-center space-y-1">
          <h3 className="text-xs sm:text-sm font-black tracking-widest text-slate-900 uppercase">
            Pemerintah Kabupaten {profilDesa?.kabupaten || '-'}
          </h3>
          <h2 className="text-sm sm:text-lg font-black text-slate-900 uppercase">
            Kecamatan {profilDesa?.kecamatan || '-'} &bull; Pemerintah Desa {profilDesa?.nama_desa || '-'}
          </h2>
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
            Rekapitulasi Realisasi APBDes — {activeGroupLabel}
          </p>
          <p className="text-[11px] font-black text-slate-900 font-mono">
            Tahun Anggaran {activeYearStr} &bull; Periode: {periodeLabelIndo}
            {activeFilterSummary ? ` • ${activeFilterSummary}` : ''}
          </p>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 1. REKAP PER SUMBER DANA                                              */}
      {/* ===================================================================== */}
      {showSumber && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 border-b pb-1.5">
            <h4 className="text-xs font-black uppercase text-slate-900">
              {groupMode === 'all' ? 'I. ' : ''}REKAP REALISASI APBDes PER SUMBER DANA
            </h4>
            <span className="text-[10px] text-slate-500 font-semibold">
              {analytics.bySumber.length} Sumber Dana • {periodeLabelSlash}
            </span>
          </div>

          {/* Mobile Cards (< md, tidak dicetak) */}
          <div className="md:hidden print:hidden space-y-2.5">
            {analytics.bySumber.map((r) => {
              const isOpen = expandedKey === r.key;
              return (
                <div key={r.key} className="border border-slate-200 rounded-2xl p-3 bg-white space-y-2">
                  <button
                    type="button"
                    onClick={() => toggleExpand(r.key)}
                    className="w-full text-left flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-black px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono mr-1.5">
                        {r.code}
                      </span>
                      <span className="font-extrabold text-xs text-slate-900">{r.nama}</span>
                    </div>
                    <span className="text-[10px] font-black text-slate-500 shrink-0">
                      {r.kegiatanTerealisasi}/{r.jumlahKegiatan} Keg {isOpen ? '▾' : '▸'}
                    </span>
                  </button>
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-100">
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Target Pagu</span>
                      <span className="font-mono font-bold text-slate-800">{formatRupiah(r.targetPagu)}</span>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Dana Masuk RKD</span>
                      <span className="font-mono font-bold text-emerald-700">{formatRupiah(r.danaMasuk)}</span>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Realisasi ({r.persenSerap.toFixed(1)}%)</span>
                      <span className="font-mono font-bold text-rose-600">{formatRupiah(r.realisasi)}</span>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Sisa Kas RKD</span>
                      <span className={`font-mono font-bold ${r.sisaKasRkd >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                        {formatRupiah(r.sisaKasRkd)}
                      </span>
                    </div>
                  </div>
                  {isOpen && r.items.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      {r.items.map((k) => (
                        <div key={k.id} className="bg-slate-50 rounded-xl p-2 text-[10.5px]">
                          <div className="flex justify-between gap-2 font-bold text-slate-800">
                            <span className="truncate">{k.code} · {k.nama}</span>
                            <span className="font-mono shrink-0">{k.persen.toFixed(0)}%</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-slate-500 mt-0.5 font-mono">
                            <span>Pagu: {formatRupiah(k.paguNum)}</span>
                            <span className="text-rose-600">Real: {formatRupiah(k.realisasi)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop & Print Table */}
          <div className="hidden md:block print:block overflow-x-auto border rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b text-[10px]">
                <tr>
                  <th className="p-2.5 w-10 text-center">No</th>
                  <th className="p-2.5">Sumber Dana</th>
                  <th className="p-2.5 text-right w-32">Target Pagu</th>
                  <th className="p-2.5 text-right w-32">Dana Masuk RKD</th>
                  <th className="p-2.5 text-right w-32">Jumlah Realisasi</th>
                  <th className="p-2.5 text-right w-32">Sisa Kas RKD</th>
                  <th className="p-2.5 text-center w-20">% Serap</th>
                  <th className="p-2.5 text-center w-28">Jml Kegiatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                {analytics.bySumber.map((r, idx) => {
                  const isOpen = expandedKey === r.key;
                  return (
                    <React.Fragment key={r.key}>
                      <tr
                        onClick={() => toggleExpand(r.key)}
                        className="hover:bg-slate-50/80 cursor-pointer transition-colors text-[11px]"
                        title="Klik untuk lihat daftar kegiatan sumber dana ini"
                      >
                        <td className="p-2.5 text-center font-bold text-slate-400">{idx + 1}</td>
                        <td className="p-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-400 print:hidden">{isOpen ? '▾' : '▸'}</span>
                            <span className="font-mono text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                              {r.code}
                            </span>
                            <span className="font-bold text-slate-900">{r.nama}</span>
                          </div>
                        </td>
                        <td className="p-2.5 text-right font-mono font-bold text-slate-800">{formatRupiah(r.targetPagu)}</td>
                        <td className="p-2.5 text-right font-mono font-bold text-emerald-700">{formatRupiah(r.danaMasuk)}</td>
                        <td className={`p-2.5 text-right font-mono font-black ${r.realisasi > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                          {formatRupiah(r.realisasi)}
                        </td>
                        <td className={`p-2.5 text-right font-mono font-bold ${r.sisaKasRkd < 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                          {formatRupiah(r.sisaKasRkd)}
                        </td>
                        <td className="p-2.5 text-center font-mono font-black text-slate-900">
                          {r.persenSerap.toFixed(1)}%
                        </td>
                        <td className="p-2.5 text-center font-mono">
                          <span className="font-black text-slate-900">{r.jumlahKegiatan}</span>
                          <span className="text-[10px] text-slate-500 block">({r.kegiatanTerealisasi} cair)</span>
                        </td>
                      </tr>
                      {isOpen && renderDrillDownRows(r.items, 8, 'sumber')}
                    </React.Fragment>
                  );
                })}
                <tr className="bg-slate-100 text-slate-900 font-black border-t-2 text-[11px]">
                  <td colSpan="2" className="p-3 text-right uppercase tracking-wider text-[10px]">
                    Total Keseluruhan Sumber Dana
                  </td>
                  <td className="p-3 text-right font-mono">{formatRupiah(analytics.totalSumber.targetPagu)}</td>
                  <td className="p-3 text-right font-mono text-emerald-800">{formatRupiah(analytics.totalSumber.danaMasuk)}</td>
                  <td className="p-3 text-right font-mono text-rose-700">{formatRupiah(analytics.totalSumber.realisasi)}</td>
                  <td className="p-3 text-right font-mono">{formatRupiah(analytics.totalSumber.sisaKasRkd)}</td>
                  <td className="p-3 text-center font-mono">{analytics.totalSumber.persenSerap.toFixed(1)}%</td>
                  <td className="p-3 text-center font-mono">
                    {analytics.totalSumber.jumlahKegiatan}
                    <span className="text-[10px] text-slate-600 block font-semibold">
                      ({analytics.totalSumber.kegiatanTerealisasi} cair)
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. REKAP PER BIDANG                                                   */}
      {/* ===================================================================== */}
      {showBidang && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 border-b pb-1.5">
            <h4 className="text-xs font-black uppercase text-slate-900">
              {groupMode === 'all' ? 'II. ' : ''}REKAP REALISASI APBDes PER BIDANG
            </h4>
            <span className="text-[10px] text-slate-500 font-semibold">
              {analytics.byBidang.length} Bidang • {periodeLabelSlash}
            </span>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden print:hidden space-y-2.5">
            {analytics.byBidang.map((r) => {
              const isOpen = expandedKey === r.key;
              return (
                <div key={r.key} className="border border-slate-200 rounded-2xl p-3 bg-white space-y-2">
                  <button type="button" onClick={() => toggleExpand(r.key)} className="w-full text-left flex justify-between gap-2">
                    <span className="font-extrabold text-xs text-slate-900">Bidang {r.code} — {r.nama}</span>
                    <span className="text-[10px] font-black text-slate-500 shrink-0">{r.kegiatanTerealisasi}/{r.jumlahKegiatan} Keg {isOpen ? '▾' : '▸'}</span>
                  </button>
                  <div className="grid grid-cols-3 gap-2 text-[10.5px] pt-1 border-t border-slate-100">
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Pagu</span>
                      <span className="font-mono font-bold">{formatRupiah(r.pagu)}</span>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Realisasi</span>
                      <span className="font-mono font-bold text-rose-600">{formatRupiah(r.realisasi)}</span>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Serap</span>
                      <span className="font-mono font-black text-slate-900">{r.persenSerap.toFixed(1)}%</span>
                    </div>
                  </div>
                  {isOpen && r.items.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      {r.items.map((k) => (
                        <div key={k.id} className="bg-slate-50 rounded-xl p-2 text-[10.5px]">
                          <div className="flex justify-between gap-2 font-bold text-slate-800">
                            <span className="truncate">{k.code} · {k.nama}</span>
                            <span className="font-mono shrink-0">{k.persen.toFixed(0)}%</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-slate-500 mt-0.5 font-mono">
                            <span>{k.sumberCode} · Pagu: {formatRupiah(k.paguNum)}</span>
                            <span className="text-rose-600">Real: {formatRupiah(k.realisasi)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop & Print Table */}
          <div className="hidden md:block print:block overflow-x-auto border rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b text-[10px]">
                <tr>
                  <th className="p-2.5 w-14 text-center">Kode</th>
                  <th className="p-2.5">Uraian Bidang</th>
                  <th className="p-2.5 text-right w-36">Target Pagu</th>
                  <th className="p-2.5 text-right w-36">Jumlah Realisasi</th>
                  <th className="p-2.5 text-right w-36">Sisa Pagu</th>
                  <th className="p-2.5 text-center w-20">% Serap</th>
                  <th className="p-2.5 text-center w-20">Jml SPP</th>
                  <th className="p-2.5 text-center w-28">Jml Kegiatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                {analytics.byBidang.map((r) => {
                  const isOpen = expandedKey === r.key;
                  return (
                    <React.Fragment key={r.key}>
                      <tr
                        onClick={() => toggleExpand(r.key)}
                        className="hover:bg-slate-50/80 cursor-pointer transition-colors text-[11px]"
                        title="Klik untuk lihat daftar kegiatan di bidang ini"
                      >
                        <td className="p-2.5 text-center font-mono font-black text-slate-600">{r.code}</td>
                        <td className="p-2.5 font-bold text-slate-900">
                          <span className="text-[10px] text-slate-400 mr-1.5 print:hidden">{isOpen ? '▾' : '▸'}</span>
                          {r.nama}
                        </td>
                        <td className="p-2.5 text-right font-mono font-bold text-slate-800">{formatRupiah(r.pagu)}</td>
                        <td className={`p-2.5 text-right font-mono font-black ${r.realisasi > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                          {formatRupiah(r.realisasi)}
                        </td>
                        <td className="p-2.5 text-right font-mono text-slate-800">{formatRupiah(r.sisa)}</td>
                        <td className="p-2.5 text-center font-mono font-black text-slate-900">{r.persenSerap.toFixed(1)}%</td>
                        <td className="p-2.5 text-center font-mono text-slate-600">{r.jumlahSpp}</td>
                        <td className="p-2.5 text-center font-mono">
                          <span className="font-black text-slate-900">{r.jumlahKegiatan}</span>
                          <span className="text-[10px] text-slate-500 block">({r.kegiatanTerealisasi} cair)</span>
                        </td>
                      </tr>
                      {isOpen && renderDrillDownRows(r.items, 8, 'bidang')}
                    </React.Fragment>
                  );
                })}
                <tr className="bg-slate-100 text-slate-900 font-black border-t-2 text-[11px]">
                  <td colSpan="2" className="p-3 text-right uppercase tracking-wider text-[10px]">Total Seluruh Bidang</td>
                  <td className="p-3 text-right font-mono">{formatRupiah(analytics.totalBidang.pagu)}</td>
                  <td className="p-3 text-right font-mono text-rose-700">{formatRupiah(analytics.totalBidang.realisasi)}</td>
                  <td className="p-3 text-right font-mono">{formatRupiah(analytics.totalBidang.sisa)}</td>
                  <td className="p-3 text-center font-mono">{analytics.totalBidang.persenSerap.toFixed(1)}%</td>
                  <td className="p-3 text-center font-mono">{analytics.totalBidang.jumlahSpp}</td>
                  <td className="p-3 text-center font-mono">
                    {analytics.totalBidang.jumlahKegiatan}
                    <span className="text-[10px] text-slate-600 block font-semibold">({analytics.totalBidang.kegiatanTerealisasi} cair)</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. REKAP PER PELAKSANA KEGIATAN (PKA)                                 */}
      {/* ===================================================================== */}
      {showPka && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 border-b pb-1.5">
            <h4 className="text-xs font-black uppercase text-slate-900">
              {groupMode === 'all' ? 'III. ' : ''}REKAP REALISASI APBDes PER PELAKSANA KEGIATAN (PKA)
            </h4>
            <span className="text-[10px] text-slate-500 font-semibold">
              {analytics.byPka.length} Pelaksana • {periodeLabelSlash}
            </span>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden print:hidden space-y-2.5">
            {analytics.byPka.map((r) => {
              const isOpen = expandedKey === r.key;
              return (
                <div key={r.key} className="border border-slate-200 rounded-2xl p-3 bg-white space-y-2">
                  <button type="button" onClick={() => toggleExpand(r.key)} className="w-full text-left flex justify-between gap-2">
                    <div>
                      <span className="font-extrabold text-xs text-slate-900 block">{r.nama}</span>
                      <span className="text-[10px] text-slate-500">{r.jabatan}</span>
                    </div>
                    <span className="text-[10px] font-black text-slate-500 shrink-0">{r.kegiatanTerealisasi}/{r.jumlahKegiatan} Keg {isOpen ? '▾' : '▸'}</span>
                  </button>
                  <div className="grid grid-cols-3 gap-2 text-[10.5px] pt-1 border-t border-slate-100">
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Pagu</span>
                      <span className="font-mono font-bold">{formatRupiah(r.pagu)}</span>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Realisasi</span>
                      <span className="font-mono font-bold text-rose-600">{formatRupiah(r.realisasi)}</span>
                    </div>
                    <div>
                      <span className="text-[9.5px] text-slate-400 block">Serap</span>
                      <span className="font-mono font-black text-slate-900">{r.persenSerap.toFixed(1)}%</span>
                    </div>
                  </div>
                  {isOpen && r.items.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      {r.items.map((k) => (
                        <div key={k.id} className="bg-slate-50 rounded-xl p-2 text-[10.5px]">
                          <div className="flex justify-between gap-2 font-bold text-slate-800">
                            <span className="truncate">{k.code} · {k.nama}</span>
                            <span className="font-mono shrink-0">{k.persen.toFixed(0)}%</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-slate-500 mt-0.5 font-mono">
                            <span>{k.sumberCode} · Pagu: {formatRupiah(k.paguNum)}</span>
                            <span className="text-rose-600">Real: {formatRupiah(k.realisasi)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop & Print Table */}
          <div className="hidden md:block print:block overflow-x-auto border rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b text-[10px]">
                <tr>
                  <th className="p-2.5 w-10 text-center">No</th>
                  <th className="p-2.5">Nama Pelaksana Kegiatan (PKA)</th>
                  <th className="p-2.5 w-44">Jabatan</th>
                  <th className="p-2.5 text-right w-36">Target Pagu</th>
                  <th className="p-2.5 text-right w-36">Jumlah Realisasi</th>
                  <th className="p-2.5 text-right w-36">Sisa Pagu</th>
                  <th className="p-2.5 text-center w-20">% Serap</th>
                  <th className="p-2.5 text-center w-28">Jml Kegiatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                {analytics.byPka.map((r, idx) => {
                  const isOpen = expandedKey === r.key;
                  return (
                    <React.Fragment key={r.key}>
                      <tr
                        onClick={() => toggleExpand(r.key)}
                        className="hover:bg-slate-50/80 cursor-pointer transition-colors text-[11px]"
                        title="Klik untuk lihat daftar kegiatan milik PKA ini"
                      >
                        <td className="p-2.5 text-center font-bold text-slate-400">{idx + 1}</td>
                        <td className="p-2.5 font-bold text-slate-900">
                          <span className="text-[10px] text-slate-400 mr-1.5 print:hidden">{isOpen ? '▾' : '▸'}</span>
                          {r.nama}
                        </td>
                        <td className="p-2.5 text-slate-500">{r.jabatan}</td>
                        <td className="p-2.5 text-right font-mono font-bold text-slate-800">{formatRupiah(r.pagu)}</td>
                        <td className={`p-2.5 text-right font-mono font-black ${r.realisasi > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                          {formatRupiah(r.realisasi)}
                        </td>
                        <td className="p-2.5 text-right font-mono text-slate-800">{formatRupiah(r.sisa)}</td>
                        <td className="p-2.5 text-center font-mono font-black text-slate-900">{r.persenSerap.toFixed(1)}%</td>
                        <td className="p-2.5 text-center font-mono">
                          <span className="font-black text-slate-900">{r.jumlahKegiatan}</span>
                          <span className="text-[10px] text-slate-500 block">({r.kegiatanTerealisasi} cair)</span>
                        </td>
                      </tr>
                      {isOpen && renderDrillDownRows(r.items, 8, 'pka')}
                    </React.Fragment>
                  );
                })}
                <tr className="bg-slate-100 text-slate-900 font-black border-t-2 text-[11px]">
                  <td colSpan="3" className="p-3 text-right uppercase tracking-wider text-[10px]">Total Seluruh Pelaksana (PKA)</td>
                  <td className="p-3 text-right font-mono">{formatRupiah(analytics.totalPka.pagu)}</td>
                  <td className="p-3 text-right font-mono text-rose-700">{formatRupiah(analytics.totalPka.realisasi)}</td>
                  <td className="p-3 text-right font-mono">{formatRupiah(analytics.totalPka.sisa)}</td>
                  <td className="p-3 text-center font-mono">{analytics.totalPka.persenSerap.toFixed(1)}%</td>
                  <td className="p-3 text-center font-mono">
                    {analytics.totalPka.jumlahKegiatan}
                    <span className="text-[10px] text-slate-600 block font-semibold">({analytics.totalPka.kegiatanTerealisasi} cair)</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 4. REKAP PER BULAN (ARUS KAS & REALISASI BULANAN)                     */}
      {/* ===================================================================== */}
      {showBulan && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 border-b pb-1.5">
            <h4 className="text-xs font-black uppercase text-slate-900">
              {groupMode === 'all' ? 'IV. ' : ''}REKAP ARUS KAS &amp; REALISASI BULANAN TA {activeYearStr}
            </h4>
            <span className="text-[10px] text-slate-500 font-semibold">{periodeLabelSlash}</span>
          </div>

          <div className="overflow-x-auto border rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b text-[10px]">
                <tr>
                  <th className="p-2.5 w-10 text-center">No</th>
                  <th className="p-2.5">Bulan</th>
                  <th className="p-2.5 text-right w-36">Dana Masuk RKD</th>
                  <th className="p-2.5 text-right w-36">Realisasi (SPP)</th>
                  <th className="p-2.5 text-right w-36">Surplus / (Defisit)</th>
                  <th className="p-2.5 text-right w-36">Saldo Kumulatif</th>
                  <th className="p-2.5 text-center w-28">Trx (Masuk / SPP)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                {analytics.byBulan.map((m, idx) => (
                  <tr key={m.bulanIdx} className="hover:bg-slate-50/50 text-[11px]">
                    <td className="p-2.5 text-center font-bold text-slate-400">{idx + 1}</td>
                    <td className="p-2.5 font-bold text-slate-900">{m.bulanNama} {activeYearStr}</td>
                    <td className={`p-2.5 text-right font-mono font-bold ${m.danaMasuk > 0 ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {formatRupiah(m.danaMasuk)}
                    </td>
                    <td className={`p-2.5 text-right font-mono font-bold ${m.realisasi > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                      {formatRupiah(m.realisasi)}
                    </td>
                    <td className={`p-2.5 text-right font-mono font-bold ${m.surplus >= 0 ? 'text-blue-700' : 'text-rose-600'}`}>
                      {formatRupiah(m.surplus)}
                    </td>
                    <td className="p-2.5 text-right font-mono font-black text-slate-900">{formatRupiah(m.saldoKumulatif)}</td>
                    <td className="p-2.5 text-center font-mono text-slate-600">
                      {m.trxMasuk} / {m.trxSpp}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-100 text-slate-900 font-black border-t-2 text-[11px]">
                  <td colSpan="2" className="p-3 text-right uppercase tracking-wider text-[10px]">Total Periode</td>
                  <td className="p-3 text-right font-mono text-emerald-800">{formatRupiah(analytics.totalBulan.danaMasuk)}</td>
                  <td className="p-3 text-right font-mono text-rose-700">{formatRupiah(analytics.totalBulan.realisasi)}</td>
                  <td className="p-3 text-right font-mono">{formatRupiah(analytics.totalBulan.surplus)}</td>
                  <td className="p-3 text-right font-mono">{formatRupiah(analytics.totalBulan.surplus)}</td>
                  <td className="p-3 text-center font-mono">{analytics.totalBulan.trxMasuk} / {analytics.totalBulan.trxSpp}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TANDA TANGAN FORMAL */}
      <div className="pt-10 text-xs text-slate-900 font-bold grid grid-cols-3 gap-6 text-center">
        <div className="space-y-14">
          <div className="space-y-1">
            <p className="uppercase text-[10px] tracking-wider text-slate-400">Mengetahui/Menyetujui</p>
            <p className="uppercase font-black text-slate-800">Kaur Keuangan</p>
          </div>
          <div className="space-y-1">
            <p className="font-black underline uppercase text-slate-950">{profilDesa?.nama_kaur_keuangan || '-'}</p>
            <p className="text-[10px] text-slate-500 font-mono font-medium">NIAP. {profilDesa?.nip_kaur_keuangan || '-'}</p>
          </div>
        </div>

        <div className="space-y-14">
          <div className="space-y-1">
            <p className="uppercase text-[10px] tracking-wider text-slate-400">Telah Diverifikasi oleh</p>
            <p className="uppercase font-black text-slate-800">Sekretaris Desa</p>
          </div>
          <div className="space-y-1">
            <p className="font-black underline uppercase text-slate-950">{profilDesa?.nama_sekdes || '-'}</p>
            <p className="text-[10px] text-slate-500 font-mono font-medium">NIAP. {profilDesa?.nip_sekdes || '-'}</p>
          </div>
        </div>

        <div className="space-y-14">
          <div className="space-y-1">
            <p className="uppercase text-[10px] tracking-wider text-slate-400">
              {profilDesa?.nama_desa || 'Desa'}, {formatYmdIndo(effectiveEnd)}
            </p>
            <p className="uppercase font-black text-slate-800">Kepala Desa {profilDesa?.nama_desa || ''}</p>
          </div>
          <div className="space-y-1">
            <p className="font-black underline uppercase text-slate-950">{profilDesa?.nama_kades || '-'}</p>
            <p className="text-[10px] text-slate-500 font-mono font-medium">NIAP. {profilDesa?.nip_kades || '-'}</p>
          </div>
        </div>
      </div>
    </div>
  );
});

export default RekapAnalitikReportView;
