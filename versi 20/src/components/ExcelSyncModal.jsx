import React, { useState, useRef, useMemo } from 'react';
import XLSX from 'xlsx-js-style';
import { formatRupiah } from '../utils/helpers';

const BULAN_VALID = [
  'januari', 'februari', 'maret', 'april', 'mei', 'juni',
  'juli', 'agustus', 'september', 'oktober', 'november', 'desember'
];

const BULAN_ALIAS = {
  jan: 'januari', feb: 'februari', mar: 'maret', apr: 'april', mei: 'mei', may: 'mei',
  jun: 'juni', jul: 'juli', agu: 'agustus', ags: 'agustus', aug: 'agustus',
  sep: 'september', okt: 'oktober', oct: 'oktober', nov: 'november', des: 'desember', dec: 'desember'
};

const WARNA_PALETTE = ['emerald', 'blue', 'amber', 'purple', 'rose', 'indigo', 'teal'];

const THIN_BORDER = {
  top: { style: 'thin', color: { rgb: 'CBD5E1' } },
  bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
  left: { style: 'thin', color: { rgb: 'CBD5E1' } },
  right: { style: 'thin', color: { rgb: 'CBD5E1' } }
};

function makeHeaderStyle(bgRgb, align = 'left') {
  return {
    font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
    fill: { patternType: 'solid', fgColor: { rgb: bgRgb } },
    alignment: { horizontal: align, vertical: 'center', wrapText: true },
    border: THIN_BORDER
  };
}

function makeBodyStyle({ bgRgb = 'FFFFFF', fgRgb = '0F172A', bold = false, align = 'left', numFmt = null, wrapText = false } = {}) {
  const s = {
    font: { name: 'Calibri', sz: 10, bold, color: { rgb: fgRgb } },
    fill: { patternType: 'solid', fgColor: { rgb: bgRgb } },
    alignment: { horizontal: align, vertical: 'center', wrapText },
    border: THIN_BORDER
  };
  if (numFmt) s.numFmt = numFmt;
  return s;
}

function parseIndoNumber(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  let s = String(val ?? '').trim();
  if (!s) return 0;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  s = s.replace(/Rp/gi, '').replace(/\s+/g, '');
  if (s.includes(',') && s.includes('.')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (s.includes(',')) {
    s = s.replace(',', '.');
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

function recoverCodeText(raw) {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'number' && raw > 30000 && raw < 80000) {
    const dt = XLSX.SSF.parse_date_code(raw);
    if (dt && dt.y >= 1990 && dt.y <= 2099) {
      return `${String(dt.d).padStart(2, '0')}.${String(dt.m).padStart(2, '0')}.${String(dt.y).slice(-2)}`;
    }
  }
  const s = String(raw).trim();
  if (!s || s === '30/12/1899') return '';
  const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) {
    const yr = Number(m[3]);
    if (yr >= 1990 && yr <= 2099) {
      return `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}.${String(yr).slice(-2)}`;
    }
  }
  return s;
}

function normalizeDateYmd(raw, fallbackYear) {
  if (raw === null || raw === undefined || raw === '') return `${fallbackYear}-01-01`;
  if (typeof raw === 'number' && raw > 30000 && raw < 80000) {
    const dt = XLSX.SSF.parse_date_code(raw);
    if (dt && dt.y >= 1990 && dt.y <= 2099) {
      return `${dt.y}-${String(dt.m).padStart(2, '0')}-${String(dt.d).padStart(2, '0')}`;
    }
  }
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  const dt = new Date(s);
  if (!isNaN(dt.getTime())) {
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }
  return `${fallbackYear}-01-01`;
}

function normalizeBulan(raw) {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return '';
  if (BULAN_VALID.includes(s)) return s;
  const num = Number(s);
  if (!isNaN(num) && num >= 1 && num <= 12) return BULAN_VALID[num - 1];
  const prefix3 = s.slice(0, 3);
  if (BULAN_ALIAS[prefix3]) return BULAN_ALIAS[prefix3];
  return '';
}

function getHeaderIndex(headers, candidates) {
  const norm = headers.map((h) => String(h || '').trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
  for (const cand of candidates) {
    const target = cand.toLowerCase().replace(/[^a-z0-9]/g, '');
    const exact = norm.indexOf(target);
    if (exact !== -1) return exact;
  }
  for (const cand of candidates) {
    const target = cand.toLowerCase().replace(/[^a-z0-9]/g, '');
    const partial = norm.findIndex((h) => h.includes(target));
    if (partial !== -1) return partial;
  }
  return -1;
}

export const ExcelSyncModal = ({
  show,
  onClose,
  canEdit,
  selectedYear,
  profilDesa = {},
  sumberDanaList = [],
  bidangList = [],
  kodeRekeningList = [],
  pelaksanaList = [],
  kegiatanList = [],
  anggaranMasukList = [],
  belanjaList = [],
  penyesuaianList = [],
  realisasiKegiatanMap = {},
  onConfirmImport,
  isImporting = false
}) => {
  const fileInputRef = useRef(null);
  const [parseError, setParseError] = useState('');
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState('');
  const [includeTransactionsImport, setIncludeTransactionsImport] = useState(false);

  const activeYearStr = String(selectedYear || profilDesa?.tahun_anggaran || new Date().getFullYear());

  const pelaksanaById = useMemo(() => {
    const m = new Map();
    pelaksanaList.forEach((p) => m.set(String(p.id), p));
    return m;
  }, [pelaksanaList]);

  const kegiatanById = useMemo(() => {
    const m = new Map();
    kegiatanList.forEach((k) => m.set(String(k.id), k));
    return m;
  }, [kegiatanList]);

  if (!show) return null;

  // =========================================================================
  // 1. EXPORT EXCEL LENGKAP & BERWARNA (6 SHEET UTUH 1 TAHUN ANGGARAN)
  // =========================================================================
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const namaDesa = profilDesa?.nama_desa || 'Tegalsari';
    const kec = profilDesa?.kecamatan || '-';
    const kab = profilDesa?.kabupaten || '-';
    const todayStr = new Date().toISOString().slice(0, 10);

    // -----------------------------------------------------------------------
    // SHEET 1: Ringkasan (Dashboard Warna-Warni + Rumus Otomatis + Klu)
    // -----------------------------------------------------------------------
    const wsRing = {};
    const setCell = (ws, r, c, value, style, extra = {}) => {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = { ...extra, s: style };
      if (value && typeof value === 'object' && value.f) {
        cell.f = value.f;
        cell.t = value.t || 'n';
        if (value.z) cell.z = value.z;
      } else {
        cell.v = value;
        cell.t = typeof value === 'number' ? 'n' : 's';
        if (extra.z) cell.z = extra.z;
      }
      ws[addr] = cell;
    };

    // Banner Judul Utama (Navy & Emas)
    for (let c = 0; c <= 4; c++) {
      setCell(wsRing, 0, c, c === 0 ? `📊 RINGKASAN APBDes & KAS DESA — TAHUN ANGGARAN ${activeYearStr}` : '', {
        font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
        fill: { patternType: 'solid', fgColor: { rgb: '0F172A' } },
        alignment: { horizontal: 'left', vertical: 'center', indent: 1 },
        border: THIN_BORDER
      });
      setCell(wsRing, 1, c, c === 0 ? `Desa ${namaDesa}, Kec. ${kec}, Kab. ${kab}  •  Diekspor: ${todayStr}  •  Siskeudes Digital v5.0` : '', {
        font: { name: 'Calibri', sz: 10, italic: true, color: { rgb: 'FDE68A' } },
        fill: { patternType: 'solid', fgColor: { rgb: '1E293B' } },
        alignment: { horizontal: 'left', vertical: 'center', indent: 1 },
        border: THIN_BORDER
      });
    }

    // Header Tabel KPI Ringkasan
    setCell(wsRing, 3, 0, 'Indikator Keuangan APBDes', makeHeaderStyle('047857', 'left'));
    setCell(wsRing, 3, 1, 'Nilai Otomatis (Rumus)', makeHeaderStyle('047857', 'right'));
    setCell(wsRing, 3, 2, 'Keterangan', makeHeaderStyle('047857', 'left'));
    setCell(wsRing, 3, 3, 'Daftar Sheet & Warna Tema', makeHeaderStyle('1D4ED8', 'left'));
    setCell(wsRing, 3, 4, 'Fungsi & Status Import', makeHeaderStyle('1D4ED8', 'left'));

    const ringKpis = [
      ['Target APBDes (Sumber Dana)', { f: "SUM('Sumber Dana'!D2:D100)", z: '#,##0.00' }, 'Total target seluruh sumber dana', 'ECFDF5', '065F46'],
      ['Total Pagu Kegiatan', { f: "SUM('Kegiatan'!D2:D1000)", z: '#,##0.00' }, 'Total alokasi seluruh kegiatan', 'FFFBEB', '92400E'],
      ['Selisih Keseimbangan Total', { f: 'B5-B6', z: '#,##0.00' }, 'Harus Rp 0,00', 'F8FAFC', '0F172A'],
      ['Sumber Dana Belum Berimbang', { f: `COUNTIFS('Sumber Dana'!A2:A100,"<>",'Sumber Dana'!G2:G100,"<>✓ Berimbang")`, z: '#,##0' }, 'Jumlah sumber yang selisih ≠ 0', 'FEF3C7', '92400E'],
      ['Status APBDes', { f: 'IF(AND(ROUND(B7,2)=0,B8=0),"✓ BERIMBANG","⚠ BELUM BERIMBANG")', t: 's' }, 'Wajib seimbang per sumber dana', 'D1FAE5', '065F46'],
      ['Total Dana Masuk RKD', { f: "SUM('Kas Masuk'!C2:C2000)+SUMIFS('Penyesuaian'!F2:F1000,'Penyesuaian'!B2:B1000,\"masuk\")", z: '#,##0.00' }, 'Kas Masuk + Penyesuaian Masuk', 'F0FDFA', '0F766E'],
      ['Total Realisasi Belanja (SPP)', { f: "SUM('SPP & Belanja'!F2:F3000)+SUMIFS('Penyesuaian'!F2:F1000,'Penyesuaian'!B2:B1000,\"potong\")", z: '#,##0.00' }, 'Belanja SPP + Penyesuaian Potong', 'FFF1F2', '9F1239'],
      ['Saldo Kas Riil RKD', { f: 'B10-B11', z: '#,##0.00' }, 'Dana Masuk RKD − Realisasi SPP', 'EFF6FF', '1D4ED8'],
      ['Persentase Penyerapan (%)', { f: 'IF(B6>0,B11/B6,0)', z: '0.00%' }, 'Realisasi dibanding Pagu Kegiatan', 'EEF2FF', '4338CA'],
      ['Jumlah Sumber / Kegiatan / SPP', { f: `COUNTA('Sumber Dana'!A2:A100)&" Sumber / "&COUNTA('Kegiatan'!B2:B1000)&" Keg / "&COUNTA('SPP & Belanja'!A2:A3000)&" SPP"`, t: 's' }, 'Total baris aktif TA ' + activeYearStr, 'F8FAFC', '334155']
    ];

    const sheetLegends = [
      ['🟢 Sumber Dana (Hijau Zamrud)', 'Edit Target Pagu & Cek Berimbang per sumber (Bisa Import)', 'ECFDF5', '065F46'],
      ['🟠 Kegiatan (Amber / Oranye)', 'Edit Daftar Kegiatan, Pagu, PKA & Jadwal (Bisa Import)', 'FFFBEB', '92400E'],
      ['🩵 Kas Masuk (Teal / Cyan)', 'Riwayat Dana Masuk RKD TA ' + activeYearStr + ' (Opsional Import)', 'F0FDFA', '0F766E'],
      ['🌹 SPP & Belanja (Rose)', 'Riwayat Pencairan SPP TA ' + activeYearStr + ' (Opsional Import)', 'FFF1F2', '9F1239'],
      ['🟣 Penyesuaian (Ungu Indigo)', 'Riwayat Koreksi Masuk/Potong TA ' + activeYearStr + ' (Opsional Import)', 'EEF2FF', '4338CA']
    ];

    ringKpis.forEach((k, idx) => {
      const r = idx + 4;
      setCell(wsRing, r, 0, k[0], makeBodyStyle({ bgRgb: k[3], fgRgb: '0F172A', bold: true }));
      setCell(wsRing, r, 1, k[1], makeBodyStyle({
        bgRgb: 'FFFFFF',
        fgRgb: k[4],
        bold: true,
        align: k[1].t === 's' ? 'center' : 'right',
        numFmt: k[1].z || null
      }));
      setCell(wsRing, r, 2, k[2], makeBodyStyle({ bgRgb: 'FFFFFF', fgRgb: '475569' }));

      if (idx < sheetLegends.length) {
        const lg = sheetLegends[idx];
        setCell(wsRing, r, 3, lg[0], makeBodyStyle({ bgRgb: lg[2], fgRgb: lg[3], bold: true }));
        setCell(wsRing, r, 4, lg[1], makeBodyStyle({ bgRgb: 'FFFFFF', fgRgb: '334155' }));
      }
    });

    // Kotak Klu APBDes Berimbang (di bawah daftar sheet, kolom D-E)
    setCell(wsRing, 10, 3, '📌 KLU APBDES BERIMBANG (PER SUMBER DANA)', makeHeaderStyle('D97706', 'left'));
    setCell(wsRing, 10, 4, '', makeHeaderStyle('D97706', 'left'));
    const kluText =
      'APBDes bisa dikatakan Berimbang apabila Target APBDes per Sumber Dana SAMA PERSIS dengan jumlah anggaran semua kegiatan sesuai sumber dana tersebut.\n\n' +
      'Contoh: jika DD mempunyai Target Pagu Rp 700.000.000, maka jumlah anggaran seluruh kegiatan dari DD juga harus tepat Rp 700.000.000 (Selisih Per Sumber = 0).';
    for (let r = 11; r <= 14; r++) {
      for (let c = 3; c <= 4; c++) {
        setCell(wsRing, r, c, (r === 11 && c === 3) ? kluText : '', makeBodyStyle({
          bgRgb: 'FFFBEB',
          fgRgb: '78350F',
          bold: false,
          align: 'left',
          wrapText: true
        }));
      }
    }

    wsRing['!ref'] = 'A1:E15';
    wsRing['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 4 } },
      { s: { r: 10, c: 3 }, e: { r: 10, c: 4 } },
      { s: { r: 11, c: 3 }, e: { r: 14, c: 4 } }
    ];
    wsRing['!cols'] = [{ wch: 30 }, { wch: 24 }, { wch: 34 }, { wch: 30 }, { wch: 46 }];
    wsRing['!rows'] = [{ hpt: 28 }, { hpt: 20 }, { hpt: 10 }, { hpt: 24 }];
    XLSX.utils.book_append_sheet(wb, wsRing, 'Ringkasan');

    // -----------------------------------------------------------------------
    // SHEET 2: Sumber Dana (Tema Hijau Zamrud #047857)
    // -----------------------------------------------------------------------
    const wsSumber = {};
    const sumberCols = [
      { h: 'Kode Sumber', w: 15, bg: '047857', align: 'center' },
      { h: 'Nama Sumber Dana', w: 38, bg: '047857', align: 'left' },
      { h: 'Kode Rekening', w: 15, bg: '047857', align: 'center' },
      { h: 'Target Pagu', w: 19, bg: '047857', align: 'right' },
      { h: 'Total Kegiatan (Otomatis)', w: 20, bg: '334155', align: 'right' },
      { h: 'Selisih Pagu', w: 17, bg: '334155', align: 'right' },
      { h: 'Status Berimbang', w: 19, bg: '334155', align: 'center' },
      { h: 'Kas Masuk RKD', w: 19, bg: '0F766E', align: 'right' },
      { h: 'Realisasi SPP', w: 19, bg: '9F1239', align: 'right' },
      { h: 'Sisa Kas RKD', w: 19, bg: '1D4ED8', align: 'right' }
    ];
    sumberCols.forEach((col, c) => setCell(wsSumber, 0, c, col.h, makeHeaderStyle(col.bg, col.align)));

    sumberDanaList.forEach((s, i) => {
      const r = i + 1;
      const exRow = r + 1;
      const bgEdit = i % 2 === 1 ? 'ECFDF5' : 'FFFFFF';
      const bgAuto = i % 2 === 1 ? 'F1F5F9' : 'F8FAFC';

      setCell(wsSumber, r, 0, String(s.code || '').trim(), makeBodyStyle({ bgRgb: bgEdit, bold: true, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsSumber, r, 1, String(s.nama || '').trim(), makeBodyStyle({ bgRgb: bgEdit, align: 'left' }));
      setCell(wsSumber, r, 2, recoverCodeText(s.kodeRekening || '04.02.01'), makeBodyStyle({ bgRgb: bgEdit, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsSumber, r, 3, Number(s.paguTarget || 0), makeBodyStyle({ bgRgb: bgEdit, bold: true, align: 'right', numFmt: '#,##0.00' }), { z: '#,##0.00' });

      setCell(wsSumber, r, 4, { f: `SUMIF('Kegiatan'!$C$2:$C$1000,A${exRow},'Kegiatan'!$D$2:$D$1000)`, z: '#,##0.00' }, makeBodyStyle({ bgRgb: bgAuto, align: 'right', numFmt: '#,##0.00' }));
      setCell(wsSumber, r, 5, { f: `D${exRow}-E${exRow}`, z: '#,##0.00' }, makeBodyStyle({ bgRgb: bgAuto, bold: true, align: 'right', numFmt: '#,##0.00' }));
      setCell(wsSumber, r, 6, { f: `IF(ROUND(F${exRow},2)=0,"✓ Berimbang",IF(F${exRow}>0,"Sisa Belum Dialokasi","⚠ Melebihi Target"))`, t: 's' }, makeBodyStyle({ bgRgb: bgAuto, fgRgb: '047857', bold: true, align: 'center' }));
      setCell(wsSumber, r, 7, { f: `SUMIF('Kas Masuk'!$B$2:$B$2000,A${exRow},'Kas Masuk'!$C$2:$C$2000)+SUMIFS('Penyesuaian'!$F$2:$F$1000,'Penyesuaian'!$C$2:$C$1000,A${exRow},'Penyesuaian'!$B$2:$B$1000,"masuk")`, z: '#,##0.00' }, makeBodyStyle({ bgRgb: 'F0FDFA', fgRgb: '0F766E', align: 'right', numFmt: '#,##0.00' }));
      setCell(wsSumber, r, 8, { f: `SUMIF('SPP & Belanja'!$E$2:$E$3000,A${exRow},'SPP & Belanja'!$F$2:$F$3000)+SUMIFS('Penyesuaian'!$F$2:$F$1000,'Penyesuaian'!$C$2:$C$1000,A${exRow},'Penyesuaian'!$B$2:$B$1000,"potong")`, z: '#,##0.00' }, makeBodyStyle({ bgRgb: 'FFF1F2', fgRgb: '9F1239', align: 'right', numFmt: '#,##0.00' }));
      setCell(wsSumber, r, 9, { f: `H${exRow}-I${exRow}`, z: '#,##0.00' }, makeBodyStyle({ bgRgb: 'EFF6FF', fgRgb: '1D4ED8', bold: true, align: 'right', numFmt: '#,##0.00' }));
    });

    wsSumber['!ref'] = `A1:J${Math.max(2, sumberDanaList.length + 1)}`;
    wsSumber['!cols'] = sumberCols.map((c) => ({ wch: c.w }));
    wsSumber['!rows'] = [{ hpt: 26 }];
    wsSumber['!autofilter'] = { ref: `A1:J${Math.max(2, sumberDanaList.length + 1)}` };
    XLSX.utils.book_append_sheet(wb, wsSumber, 'Sumber Dana');

    // -----------------------------------------------------------------------
    // SHEET 3: Kegiatan (Tema Amber/Oranye #B45309 + 2 Kolom Realisasi Otomatis)
    // -----------------------------------------------------------------------
    const sortedKegs = [...kegiatanList].sort((a, b) =>
      String(recoverCodeText(a.code) || '99').localeCompare(String(recoverCodeText(b.code) || '99'))
    );
    const wsKeg = {};
    const kegCols = [
      { h: 'Kode Kegiatan', w: 14, bg: 'B45309', align: 'center' },
      { h: 'Nama Kegiatan', w: 54, bg: 'B45309', align: 'left' },
      { h: 'Sumber Dana', w: 15, bg: 'B45309', align: 'center' },
      { h: 'Pagu Anggaran', w: 19, bg: 'B45309', align: 'right' },
      { h: 'Pelaksana (PKA)', w: 22, bg: 'B45309', align: 'left' },
      { h: 'Bulan Mulai', w: 13, bg: 'B45309', align: 'center' },
      { h: 'Bulan Selesai', w: 13, bg: 'B45309', align: 'center' },
      { h: 'Realisasi SPP (Otomatis)', w: 20, bg: '9F1239', align: 'right' },
      { h: 'Sisa Pagu (Otomatis)', w: 19, bg: '334155', align: 'right' },
      { h: '_id_sistem', w: 22, bg: '475569', align: 'left', hidden: true }
    ];
    kegCols.forEach((col, c) => setCell(wsKeg, 0, c, col.h, makeHeaderStyle(col.bg, col.align)));

    sortedKegs.forEach((k, i) => {
      const r = i + 1;
      const exRow = r + 1;
      const bgEdit = i % 2 === 1 ? 'FFFBEB' : 'FFFFFF';
      const pka = pelaksanaById.get(String(k.pelaksanaId || ''));

      setCell(wsKeg, r, 0, recoverCodeText(k.code), makeBodyStyle({ bgRgb: bgEdit, bold: true, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsKeg, r, 1, String(k.nama || '').trim(), makeBodyStyle({ bgRgb: bgEdit, align: 'left' }));
      setCell(wsKeg, r, 2, String(k.sumberCode || '').trim(), makeBodyStyle({ bgRgb: bgEdit, fgRgb: '047857', bold: true, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsKeg, r, 3, Number(k.pagu || 0), makeBodyStyle({ bgRgb: bgEdit, bold: true, align: 'right', numFmt: '#,##0.00' }), { z: '#,##0.00' });
      setCell(wsKeg, r, 4, pka ? String(pka.nama || '').trim() : '', makeBodyStyle({ bgRgb: bgEdit, align: 'left' }));
      setCell(wsKeg, r, 5, normalizeBulan(k.bulanMulai), makeBodyStyle({ bgRgb: bgEdit, align: 'center' }));
      setCell(wsKeg, r, 6, normalizeBulan(k.bulanSelesai), makeBodyStyle({ bgRgb: bgEdit, align: 'center' }));
      setCell(wsKeg, r, 7, { f: `SUMIF('SPP & Belanja'!$J$2:$J$3000,J${exRow},'SPP & Belanja'!$F$2:$F$3000)+SUMIFS('Penyesuaian'!$F$2:$F$1000,'Penyesuaian'!$J$2:$J$1000,J${exRow},'Penyesuaian'!$B$2:$B$1000,"potong")`, z: '#,##0.00' }, makeBodyStyle({ bgRgb: 'FFF1F2', fgRgb: '9F1239', align: 'right', numFmt: '#,##0.00' }));
      setCell(wsKeg, r, 8, { f: `D${exRow}-H${exRow}`, z: '#,##0.00' }, makeBodyStyle({ bgRgb: 'F8FAFC', fgRgb: '0F172A', bold: true, align: 'right', numFmt: '#,##0.00' }));
      setCell(wsKeg, r, 9, String(k.id || '').trim(), makeBodyStyle({ bgRgb: 'F8FAFC', fgRgb: '64748B', numFmt: '@' }), { z: '@' });
    });

    wsKeg['!ref'] = `A1:J${Math.max(2, sortedKegs.length + 1)}`;
    wsKeg['!cols'] = kegCols.map((c) => (c.hidden ? { wch: c.w, hidden: true } : { wch: c.w }));
    wsKeg['!rows'] = [{ hpt: 26 }];
    wsKeg['!autofilter'] = { ref: `A1:I${Math.max(2, sortedKegs.length + 1)}` };
    XLSX.utils.book_append_sheet(wb, wsKeg, 'Kegiatan');

    // -----------------------------------------------------------------------
    // SHEET 4: Kas Masuk (Tema Teal #0F766E)
    // -----------------------------------------------------------------------
    const sortedMasuk = [...anggaranMasukList].sort((a, b) =>
      normalizeDateYmd(a.tanggal, activeYearStr).localeCompare(normalizeDateYmd(b.tanggal, activeYearStr))
    );
    const wsMasuk = {};
    const masukCols = [
      { h: 'Tanggal', w: 14, bg: '0F766E', align: 'center' },
      { h: 'Sumber Dana', w: 16, bg: '0F766E', align: 'center' },
      { h: 'Jumlah Masuk', w: 20, bg: '0F766E', align: 'right' },
      { h: 'Keterangan', w: 54, bg: '0F766E', align: 'left' },
      { h: '_id_sistem', w: 22, bg: '475569', align: 'left', hidden: true }
    ];
    masukCols.forEach((col, c) => setCell(wsMasuk, 0, c, col.h, makeHeaderStyle(col.bg, col.align)));

    sortedMasuk.forEach((m, i) => {
      const r = i + 1;
      const bg = i % 2 === 1 ? 'F0FDFA' : 'FFFFFF';
      setCell(wsMasuk, r, 0, normalizeDateYmd(m.tanggal, activeYearStr), makeBodyStyle({ bgRgb: bg, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsMasuk, r, 1, String(m.sumberCode || '').trim(), makeBodyStyle({ bgRgb: bg, fgRgb: '0F766E', bold: true, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsMasuk, r, 2, Number(m.jumlah || 0), makeBodyStyle({ bgRgb: bg, fgRgb: '047857', bold: true, align: 'right', numFmt: '#,##0.00' }), { z: '#,##0.00' });
      setCell(wsMasuk, r, 3, String(m.keterangan || '').trim(), makeBodyStyle({ bgRgb: bg, align: 'left' }));
      setCell(wsMasuk, r, 4, String(m.id || '').trim(), makeBodyStyle({ bgRgb: 'F8FAFC', fgRgb: '64748B', numFmt: '@' }), { z: '@' });
    });

    wsMasuk['!ref'] = `A1:E${Math.max(2, sortedMasuk.length + 1)}`;
    wsMasuk['!cols'] = masukCols.map((c) => (c.hidden ? { wch: c.w, hidden: true } : { wch: c.w }));
    wsMasuk['!rows'] = [{ hpt: 26 }];
    wsMasuk['!autofilter'] = { ref: `A1:D${Math.max(2, sortedMasuk.length + 1)}` };
    XLSX.utils.book_append_sheet(wb, wsMasuk, 'Kas Masuk');

    // -----------------------------------------------------------------------
    // SHEET 5: SPP & Belanja (Tema Rose #9F1239)
    // -----------------------------------------------------------------------
    const sortedBelanja = [...belanjaList].sort((a, b) =>
      normalizeDateYmd(a.tanggal, activeYearStr).localeCompare(normalizeDateYmd(b.tanggal, activeYearStr))
    );
    const wsSpp = {};
    const sppCols = [
      { h: 'Nomor SPP', w: 22, bg: '9F1239', align: 'left' },
      { h: 'Tanggal', w: 14, bg: '9F1239', align: 'center' },
      { h: 'Kode Kegiatan', w: 14, bg: '9F1239', align: 'center' },
      { h: 'Nama Kegiatan', w: 46, bg: '9F1239', align: 'left' },
      { h: 'Sumber Dana', w: 15, bg: '9F1239', align: 'center' },
      { h: 'Jumlah SPP', w: 19, bg: '9F1239', align: 'right' },
      { h: 'Penerima', w: 24, bg: '9F1239', align: 'left' },
      { h: 'Keterangan', w: 38, bg: '9F1239', align: 'left' },
      { h: '_id_sistem', w: 22, bg: '475569', align: 'left', hidden: true },
      { h: '_kegiatan_id', w: 22, bg: '475569', align: 'left', hidden: true }
    ];
    sppCols.forEach((col, c) => setCell(wsSpp, 0, c, col.h, makeHeaderStyle(col.bg, col.align)));

    sortedBelanja.forEach((b, i) => {
      const r = i + 1;
      const bg = i % 2 === 1 ? 'FFF1F2' : 'FFFFFF';
      const keg = kegiatanById.get(String(b.kegiatanId || ''));
      setCell(wsSpp, r, 0, String(b.nomorSpp || '').trim(), makeBodyStyle({ bgRgb: bg, bold: true, align: 'left', numFmt: '@' }), { z: '@' });
      setCell(wsSpp, r, 1, normalizeDateYmd(b.tanggal, activeYearStr), makeBodyStyle({ bgRgb: bg, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsSpp, r, 2, keg ? recoverCodeText(keg.code) : '', makeBodyStyle({ bgRgb: bg, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsSpp, r, 3, keg ? String(keg.nama || '').trim() : '', makeBodyStyle({ bgRgb: bg, align: 'left' }));
      setCell(wsSpp, r, 4, keg ? String(keg.sumberCode || '').trim() : '', makeBodyStyle({ bgRgb: bg, fgRgb: '047857', bold: true, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsSpp, r, 5, Number(b.jumlah || 0), makeBodyStyle({ bgRgb: bg, fgRgb: '9F1239', bold: true, align: 'right', numFmt: '#,##0.00' }), { z: '#,##0.00' });
      setCell(wsSpp, r, 6, String(b.penerima || '').trim(), makeBodyStyle({ bgRgb: bg, align: 'left' }));
      setCell(wsSpp, r, 7, String(b.keterangan || '').trim(), makeBodyStyle({ bgRgb: bg, align: 'left' }));
      setCell(wsSpp, r, 8, String(b.id || '').trim(), makeBodyStyle({ bgRgb: 'F8FAFC', fgRgb: '64748B', numFmt: '@' }), { z: '@' });
      setCell(wsSpp, r, 9, String(b.kegiatanId || '').trim(), makeBodyStyle({ bgRgb: 'F8FAFC', fgRgb: '64748B', numFmt: '@' }), { z: '@' });
    });

    wsSpp['!ref'] = `A1:J${Math.max(2, sortedBelanja.length + 1)}`;
    wsSpp['!cols'] = sppCols.map((c) => (c.hidden ? { wch: c.w, hidden: true } : { wch: c.w }));
    wsSpp['!rows'] = [{ hpt: 26 }];
    wsSpp['!autofilter'] = { ref: `A1:H${Math.max(2, sortedBelanja.length + 1)}` };
    XLSX.utils.book_append_sheet(wb, wsSpp, 'SPP & Belanja');

    // -----------------------------------------------------------------------
    // SHEET 6: Penyesuaian (Tema Ungu Indigo #4338CA)
    // -----------------------------------------------------------------------
    const sortedPeny = [...penyesuaianList].sort((a, b) =>
      normalizeDateYmd(a.tanggal, activeYearStr).localeCompare(normalizeDateYmd(b.tanggal, activeYearStr))
    );
    const wsPeny = {};
    const penyCols = [
      { h: 'Tanggal', w: 14, bg: '4338CA', align: 'center' },
      { h: 'Tipe', w: 12, bg: '4338CA', align: 'center' },
      { h: 'Sumber Dana', w: 15, bg: '4338CA', align: 'center' },
      { h: 'Kode Kegiatan', w: 14, bg: '4338CA', align: 'center' },
      { h: 'Nama Kegiatan', w: 42, bg: '4338CA', align: 'left' },
      { h: 'Jumlah', w: 19, bg: '4338CA', align: 'right' },
      { h: 'Nomor Bukti', w: 20, bg: '4338CA', align: 'left' },
      { h: 'Keterangan', w: 38, bg: '4338CA', align: 'left' },
      { h: '_id_sistem', w: 22, bg: '475569', align: 'left', hidden: true },
      { h: '_kegiatan_id', w: 22, bg: '475569', align: 'left', hidden: true }
    ];
    penyCols.forEach((col, c) => setCell(wsPeny, 0, c, col.h, makeHeaderStyle(col.bg, col.align)));

    sortedPeny.forEach((p, i) => {
      const r = i + 1;
      const bg = i % 2 === 1 ? 'EEF2FF' : 'FFFFFF';
      const tipe = String(p.tipe || '').trim().toLowerCase();
      const keg = p.kegiatanId ? kegiatanById.get(String(p.kegiatanId)) : null;
      setCell(wsPeny, r, 0, normalizeDateYmd(p.tanggal, activeYearStr), makeBodyStyle({ bgRgb: bg, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsPeny, r, 1, tipe, makeBodyStyle({ bgRgb: bg, fgRgb: tipe === 'masuk' ? '047857' : '9F1239', bold: true, align: 'center' }));
      setCell(wsPeny, r, 2, String(p.sumberCode || '').trim(), makeBodyStyle({ bgRgb: bg, bold: true, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsPeny, r, 3, keg ? recoverCodeText(keg.code) : '', makeBodyStyle({ bgRgb: bg, align: 'center', numFmt: '@' }), { z: '@' });
      setCell(wsPeny, r, 4, keg ? String(keg.nama || '').trim() : '', makeBodyStyle({ bgRgb: bg, align: 'left' }));
      setCell(wsPeny, r, 5, Number(p.jumlah || 0), makeBodyStyle({ bgRgb: bg, fgRgb: tipe === 'masuk' ? '047857' : '9F1239', bold: true, align: 'right', numFmt: '#,##0.00' }), { z: '#,##0.00' });
      setCell(wsPeny, r, 6, String(p.nomorBukti || '').trim(), makeBodyStyle({ bgRgb: bg, align: 'left', numFmt: '@' }), { z: '@' });
      setCell(wsPeny, r, 7, String(p.keterangan || '').trim(), makeBodyStyle({ bgRgb: bg, align: 'left' }));
      setCell(wsPeny, r, 8, String(p.id || '').trim(), makeBodyStyle({ bgRgb: 'F8FAFC', fgRgb: '64748B', numFmt: '@' }), { z: '@' });
      setCell(wsPeny, r, 9, String(p.kegiatanId || '').trim(), makeBodyStyle({ bgRgb: 'F8FAFC', fgRgb: '64748B', numFmt: '@' }), { z: '@' });
    });

    wsPeny['!ref'] = `A1:J${Math.max(2, sortedPeny.length + 1)}`;
    wsPeny['!cols'] = penyCols.map((c) => (c.hidden ? { wch: c.w, hidden: true } : { wch: c.w }));
    wsPeny['!rows'] = [{ hpt: 26 }];
    wsPeny['!autofilter'] = { ref: `A1:H${Math.max(2, sortedPeny.length + 1)}` };
    XLSX.utils.book_append_sheet(wb, wsPeny, 'Penyesuaian');

    const safeDesa = String(namaDesa).replace(/[^a-zA-Z0-9_-]/g, '_');
    XLSX.writeFile(wb, `APBDes_Lengkap_${safeDesa}_TA${activeYearStr}.xlsx`);
  };

  // =========================================================================
  // 2. PARSE & VALIDASI FILE EXCEL YANG DIUNGGAH (MENDUKUNG 2-SHEET & 6-SHEET)
  // =========================================================================
  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError('');
    setPreview(null);
    setIncludeTransactionsImport(false);
    setFileName(file.name);

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array', cellDates: false });

      const findSheet = (keywords) => {
        for (const kw of keywords) {
          const found = wb.SheetNames.find((n) => n.toLowerCase().trim() === kw);
          if (found) return wb.Sheets[found];
        }
        for (const kw of keywords) {
          const found = wb.SheetNames.find((n) => n.toLowerCase().includes(kw));
          if (found) return wb.Sheets[found];
        }
        return null;
      };

      const shSumber = findSheet(['sumber dana', 'sumber_dana', '05_sumber_dana', 'sumber']);
      const shKeg = findSheet(['kegiatan', '06_kegiatan', 'program']);
      const shMasuk = findSheet(['kas masuk', 'anggaran_masuk', 'kas_masuk']);
      const shSpp = findSheet(['spp & belanja', 'spp', 'belanja']);
      const shPeny = findSheet(['penyesuaian', 'koreksi']);

      if (!shSumber && !shKeg) {
        setParseError(
          `Sheet "Sumber Dana" atau "Kegiatan" tidak ditemukan. Sheet yang terbaca: ${wb.SheetNames.join(', ')}. Gunakan file hasil Export Excel dari aplikasi ini.`
        );
        return;
      }

      const existingSumberMap = new Map(sumberDanaList.map((s) => [String(s.code).trim().toUpperCase(), s]));
      const parsedSumbers = [];
      const seenSumberCodes = new Set();

      if (shSumber) {
        const aoa = XLSX.utils.sheet_to_json(shSumber, { header: 1, defval: '', raw: true });
        if (aoa.length > 1) {
          const hdr = aoa[0];
          const idxCode = getHeaderIndex(hdr, ['kodesumber', 'code', 'kode']);
          const idxNama = getHeaderIndex(hdr, ['namasumberdana', 'namasumber', 'nama']);
          const idxRek = getHeaderIndex(hdr, ['koderekening', 'rekening']);
          const idxPagu = getHeaderIndex(hdr, ['targetpagu', 'pagutarget', 'pagu', 'target']);

          if (idxCode === -1 || idxPagu === -1) {
            setParseError('Header di sheet "Sumber Dana" harus memiliki kolom "Kode Sumber" dan "Target Pagu".');
            return;
          }

          for (let i = 1; i < aoa.length; i++) {
            const row = aoa[i];
            const code = String(row[idxCode] ?? '').trim();
            if (!code || /^total/i.test(code)) continue;
            const upperCode = code.toUpperCase();
            if (seenSumberCodes.has(upperCode)) continue;
            seenSumberCodes.add(upperCode);

            const oldS = existingSumberMap.get(upperCode);
            parsedSumbers.push({
              code,
              nama: idxNama !== -1 && String(row[idxNama] ?? '').trim() ? String(row[idxNama]).trim() : (oldS?.nama || code),
              kodeRekening: idxRek !== -1 && recoverCodeText(row[idxRek]) ? recoverCodeText(row[idxRek]) : (oldS?.kodeRekening || '04.02.01'),
              paguTarget: parseIndoNumber(row[idxPagu]),
              warna: oldS?.warna || WARNA_PALETTE[parsedSumbers.length % WARNA_PALETTE.length],
              tahun: activeYearStr
            });
          }
        }
      }

      // Lookup maps untuk auto-resolve Bidang, Rekening, Pelaksana
      const bidangByCode = new Map();
      bidangList.forEach((b) => {
        const c = recoverCodeText(b.code).replace(/^0+/, '');
        if (c) bidangByCode.set(c, b.id);
        bidangByCode.set(recoverCodeText(b.code), b.id);
      });

      const rekByCode = new Map();
      const firstRekByBidang = new Map();
      kodeRekeningList.forEach((r) => {
        const rc = recoverCodeText(r.code);
        if (rc) rekByCode.set(rc, r.id);
        if (r.bidangId && !firstRekByBidang.has(r.bidangId)) {
          firstRekByBidang.set(r.bidangId, r.id);
        }
      });

      const pkaByName = new Map();
      pelaksanaList.forEach((p) => {
        if (p.nama) pkaByName.set(String(p.nama).trim().toLowerCase(), p.id);
      });
      const newPelaksana = [];

      const existingKegById = new Map(kegiatanList.map((k) => [String(k.id).trim(), k]));
      const existingKegBySig = new Map();
      kegiatanList.forEach((k) => {
        const sig = `${recoverCodeText(k.code)}|${String(k.nama || '').trim().toLowerCase()}|${String(k.sumberCode || '').trim().toUpperCase()}`;
        if (!existingKegBySig.has(sig)) existingKegBySig.set(sig, k);
      });

      const parsedKegs = [];
      const usedIds = new Set();
      let countNew = 0;
      let countUpdated = 0;
      let countUnchanged = 0;
      const warnings = [];
      const tsBase = Date.now();

      if (shKeg) {
        const aoa = XLSX.utils.sheet_to_json(shKeg, { header: 1, defval: '', raw: true });
        if (aoa.length > 1) {
          const hdr = aoa[0];
          const idxCode = getHeaderIndex(hdr, ['kodekegiatan', 'code', 'kode']);
          const idxNama = getHeaderIndex(hdr, ['namakegiatan', 'nama', 'uraian']);
          const idxSumber = getHeaderIndex(hdr, ['sumberdana', 'sumbercode', 'sumber']);
          const idxPagu = getHeaderIndex(hdr, ['paguanggaran', 'pagu', 'anggaran']);
          const idxPka = getHeaderIndex(hdr, ['pelaksanapka', 'namapelaksana', 'pelaksana', 'pka']);
          const idxMulai = getHeaderIndex(hdr, ['bulanmulai', 'mulai']);
          const idxSelesai = getHeaderIndex(hdr, ['bulanselesai', 'selesai']);
          const idxId = getHeaderIndex(hdr, ['idsistem', 'id']);

          if (idxNama === -1 || idxPagu === -1 || idxSumber === -1) {
            setParseError('Header di sheet "Kegiatan" harus memiliki kolom "Nama Kegiatan", "Sumber Dana", dan "Pagu Anggaran".');
            return;
          }

          for (let i = 1; i < aoa.length; i++) {
            const row = aoa[i];
            const nama = String(row[idxNama] ?? '').trim();
            if (!nama || /^total/i.test(nama)) continue;

            const code = idxCode !== -1 ? recoverCodeText(row[idxCode]) : '';
            const sumberCode = String(row[idxSumber] ?? '').trim();
            const pagu = parseIndoNumber(row[idxPagu]);
            const pkaNameRaw = idxPka !== -1 ? String(row[idxPka] ?? '').trim() : '';
            const bulanMulai = idxMulai !== -1 ? normalizeBulan(row[idxMulai]) : '';
            const bulanSelesai = idxSelesai !== -1 ? normalizeBulan(row[idxSelesai]) : '';
            let rawId = idxId !== -1 ? String(row[idxId] ?? '').trim() : '';

            let oldKeg = rawId ? existingKegById.get(rawId) : null;
            if (!oldKeg) {
              const sig = `${code}|${nama.toLowerCase()}|${sumberCode.toUpperCase()}`;
              const matchBySig = existingKegBySig.get(sig);
              if (matchBySig && !usedIds.has(String(matchBySig.id))) {
                oldKeg = matchBySig;
                rawId = String(matchBySig.id);
              }
            }

            let finalId = rawId;
            if (!finalId || usedIds.has(finalId)) {
              finalId = `keg-${activeYearStr}-${tsBase}-${String(i).padStart(3, '0')}`;
              oldKeg = null;
            }
            usedIds.add(finalId);

            const segs = code.split('.').filter(Boolean);
            const bidPrefix = segs[0] ? segs[0].padStart(2, '0') : '';
            const bidPrefixNoZero = bidPrefix.replace(/^0+/, '');
            const bidangId =
              bidangByCode.get(bidPrefix) ||
              bidangByCode.get(bidPrefixNoZero) ||
              oldKeg?.bidangId ||
              bidangList[0]?.id ||
              'bid-1';

            const subPrefix = segs.length >= 2 ? `${segs[0].padStart(2, '0')}.${segs[1].padStart(2, '0')}` : '';
            const kodeRekeningId =
              (subPrefix && rekByCode.get(subPrefix)) ||
              oldKeg?.kodeRekeningId ||
              firstRekByBidang.get(bidangId) ||
              '';

            let pelaksanaId = oldKeg?.pelaksanaId || '';
            if (pkaNameRaw) {
              const lowerPka = pkaNameRaw.toLowerCase();
              if (pkaByName.has(lowerPka)) {
                pelaksanaId = pkaByName.get(lowerPka);
              } else {
                const newPkaId = `pka-${tsBase}-${newPelaksana.length + 1}`;
                pkaByName.set(lowerPka, newPkaId);
                newPelaksana.push({ id: newPkaId, nama: pkaNameRaw, jabatan: 'Pelaksana Kegiatan' });
                pelaksanaId = newPkaId;
              }
            }

            if (!oldKeg) countNew++;
            else {
              const changed =
                recoverCodeText(oldKeg.code) !== code ||
                String(oldKeg.nama || '').trim() !== nama ||
                String(oldKeg.sumberCode || '').trim() !== sumberCode ||
                Math.abs(Number(oldKeg.pagu || 0) - pagu) > 0.005 ||
                String(oldKeg.pelaksanaId || '') !== String(pelaksanaId) ||
                normalizeBulan(oldKeg.bulanMulai) !== bulanMulai ||
                normalizeBulan(oldKeg.bulanSelesai) !== bulanSelesai;
              if (changed) countUpdated++;
              else countUnchanged++;
            }

            parsedKegs.push({
              id: finalId,
              code,
              nama,
              bidangId,
              sumberCode,
              kodeRekeningId,
              pagu,
              pelaksanaId,
              pelaksanaNama: pkaNameRaw || (pelaksanaById.get(pelaksanaId)?.nama || '-'),
              bulanMulai,
              bulanSelesai,
              tahun: activeYearStr
            });
          }
        }
      }

      // Lookup kegiatan hasil parse untuk tautan transaksi (SPP & Penyesuaian)
      const parsedKegById = new Map(parsedKegs.map((k) => [k.id, k]));
      const parsedKegByNameCode = new Map();
      parsedKegs.forEach((k) => {
        parsedKegByNameCode.set(`${k.code}|${k.nama.toLowerCase()}`, k.id);
        if (!parsedKegByNameCode.has(k.nama.toLowerCase())) {
          parsedKegByNameCode.set(k.nama.toLowerCase(), k.id);
        }
      });

      // Parse opsional Sheet 4: Kas Masuk
      const parsedMasuk = [];
      if (shMasuk) {
        const aoa = XLSX.utils.sheet_to_json(shMasuk, { header: 1, defval: '', raw: true });
        if (aoa.length > 1) {
          const hdr = aoa[0];
          const idxTgl = getHeaderIndex(hdr, ['tanggal', 'tgl']);
          const idxSumber = getHeaderIndex(hdr, ['sumberdana', 'sumbercode', 'sumber']);
          const idxJml = getHeaderIndex(hdr, ['jumlahmasuk', 'jumlah', 'nominal']);
          const idxKet = getHeaderIndex(hdr, ['keterangan', 'uraian']);
          const idxId = getHeaderIndex(hdr, ['idsistem', 'id']);
          if (idxSumber !== -1 && idxJml !== -1) {
            for (let i = 1; i < aoa.length; i++) {
              const row = aoa[i];
              const sc = String(row[idxSumber] ?? '').trim();
              const jml = parseIndoNumber(row[idxJml]);
              if (!sc || jml === 0) continue;
              const rawId = idxId !== -1 ? String(row[idxId] ?? '').trim() : '';
              parsedMasuk.push({
                id: rawId || `in-${activeYearStr}-${tsBase}-${i}`,
                tanggal: idxTgl !== -1 ? normalizeDateYmd(row[idxTgl], activeYearStr) : `${activeYearStr}-01-01`,
                sumberCode: sc,
                jumlah: jml,
                keterangan: idxKet !== -1 ? String(row[idxKet] ?? '').trim() : '',
                tahun: activeYearStr
              });
            }
          }
        }
      }

      // Parse opsional Sheet 5: SPP & Belanja
      const parsedBelanja = [];
      if (shSpp) {
        const aoa = XLSX.utils.sheet_to_json(shSpp, { header: 1, defval: '', raw: true });
        if (aoa.length > 1) {
          const hdr = aoa[0];
          const idxNo = getHeaderIndex(hdr, ['nomorspp', 'nospp', 'spp']);
          const idxTgl = getHeaderIndex(hdr, ['tanggal', 'tgl']);
          const idxCode = getHeaderIndex(hdr, ['kodekegiatan', 'kode']);
          const idxNama = getHeaderIndex(hdr, ['namakegiatan', 'kegiatan']);
          const idxJml = getHeaderIndex(hdr, ['jumlahspp', 'jumlah', 'nominal']);
          const idxPen = getHeaderIndex(hdr, ['penerima']);
          const idxKet = getHeaderIndex(hdr, ['keterangan', 'uraian']);
          const idxId = getHeaderIndex(hdr, ['idsistem', 'id']);
          const idxKegId = getHeaderIndex(hdr, ['kegiatanid']);
          if (idxJml !== -1) {
            for (let i = 1; i < aoa.length; i++) {
              const row = aoa[i];
              const jml = parseIndoNumber(row[idxJml]);
              const noSpp = idxNo !== -1 ? String(row[idxNo] ?? '').trim() : '';
              if (!noSpp && jml === 0) continue;
              const rawId = idxId !== -1 ? String(row[idxId] ?? '').trim() : '';
              let kegId = idxKegId !== -1 ? String(row[idxKegId] ?? '').trim() : '';
              if (!kegId || !parsedKegById.has(kegId)) {
                const c = idxCode !== -1 ? recoverCodeText(row[idxCode]) : '';
                const n = idxNama !== -1 ? String(row[idxNama] ?? '').trim().toLowerCase() : '';
                kegId = parsedKegByNameCode.get(`${c}|${n}`) || parsedKegByNameCode.get(n) || kegId;
              }
              parsedBelanja.push({
                id: rawId || `bel-${activeYearStr}-${tsBase}-${i}`,
                nomorSpp: noSpp || `SPP-${i}`,
                tanggal: idxTgl !== -1 ? normalizeDateYmd(row[idxTgl], activeYearStr) : `${activeYearStr}-01-01`,
                kegiatanId: kegId,
                jumlah: jml,
                keterangan: idxKet !== -1 ? String(row[idxKet] ?? '').trim() : '',
                penerima: idxPen !== -1 ? String(row[idxPen] ?? '').trim() : '',
                tahun: activeYearStr
              });
            }
          }
        }
      }

      // Parse opsional Sheet 6: Penyesuaian
      const parsedPeny = [];
      if (shPeny) {
        const aoa = XLSX.utils.sheet_to_json(shPeny, { header: 1, defval: '', raw: true });
        if (aoa.length > 1) {
          const hdr = aoa[0];
          const idxTgl = getHeaderIndex(hdr, ['tanggal', 'tgl']);
          const idxTipe = getHeaderIndex(hdr, ['tipe', 'jenis']);
          const idxSumber = getHeaderIndex(hdr, ['sumberdana', 'sumbercode', 'sumber']);
          const idxCode = getHeaderIndex(hdr, ['kodekegiatan', 'kode']);
          const idxNama = getHeaderIndex(hdr, ['namakegiatan', 'kegiatan']);
          const idxJml = getHeaderIndex(hdr, ['jumlah', 'nominal']);
          const idxBukti = getHeaderIndex(hdr, ['nomorbukti', 'bukti']);
          const idxKet = getHeaderIndex(hdr, ['keterangan', 'uraian']);
          const idxId = getHeaderIndex(hdr, ['idsistem', 'id']);
          const idxKegId = getHeaderIndex(hdr, ['kegiatanid']);
          if (idxTipe !== -1 && idxJml !== -1) {
            for (let i = 1; i < aoa.length; i++) {
              const row = aoa[i];
              const tipe = String(row[idxTipe] ?? '').trim().toLowerCase();
              const jml = parseIndoNumber(row[idxJml]);
              if (!tipe || jml === 0) continue;
              const rawId = idxId !== -1 ? String(row[idxId] ?? '').trim() : '';
              let kegId = idxKegId !== -1 ? String(row[idxKegId] ?? '').trim() : '';
              if (!kegId && idxNama !== -1) {
                const c = idxCode !== -1 ? recoverCodeText(row[idxCode]) : '';
                const n = String(row[idxNama] ?? '').trim().toLowerCase();
                if (n) kegId = parsedKegByNameCode.get(`${c}|${n}`) || parsedKegByNameCode.get(n) || '';
              }
              parsedPeny.push({
                id: rawId || `peny-${activeYearStr}-${tsBase}-${i}`,
                tanggal: idxTgl !== -1 ? normalizeDateYmd(row[idxTgl], activeYearStr) : `${activeYearStr}-01-01`,
                tipe: tipe === 'masuk' ? 'masuk' : 'potong',
                sumberCode: idxSumber !== -1 ? String(row[idxSumber] ?? '').trim() : '',
                kegiatanId: kegId,
                jumlah: jml,
                keterangan: idxKet !== -1 ? String(row[idxKet] ?? '').trim() : '',
                nomorBukti: idxBukti !== -1 ? String(row[idxBukti] ?? '').trim() : '',
                tahun: activeYearStr
              });
            }
          }
        }
      }

      if (parsedSumbers.length === 0 && parsedKegs.length === 0) {
        setParseError('Tidak ditemukan baris data valid di sheet "Sumber Dana" maupun "Kegiatan".');
        return;
      }

      const protectedMissing = kegiatanList.filter((k) => {
        const hasReal = Number(realisasiKegiatanMap[k.id] || 0) > 0;
        return hasReal && !usedIds.has(String(k.id).trim());
      });

      const deletedNonSppCount = kegiatanList.filter((k) => {
        const hasReal = Number(realisasiKegiatanMap[k.id] || 0) > 0;
        return !hasReal && !usedIds.has(String(k.id).trim());
      }).length;

      const activeSumberList = parsedSumbers.length > 0 ? parsedSumbers : sumberDanaList;
      const validSumberSet = new Set(activeSumberList.map((s) => String(s.code).trim().toUpperCase()));
      const unknownSumbers = [...new Set(
        parsedKegs.map((k) => k.sumberCode).filter((sc) => sc && !validSumberSet.has(sc.toUpperCase()))
      )];
      if (unknownSumbers.length > 0) {
        warnings.push(`Sumber dana di sheet Kegiatan belum ada di sheet Sumber Dana: ${unknownSumbers.join(', ')}`);
      }

      const totalTargetSumber = activeSumberList.reduce((a, s) => a + Number(s.paguTarget || 0), 0);
      const allEffectiveKegs = [...parsedKegs, ...protectedMissing];
      const totalPaguKeg = allEffectiveKegs.reduce((a, k) => a + Number(k.pagu || 0), 0);
      const selisih = totalTargetSumber - totalPaguKeg;

      const kegSumBySumber = {};
      allEffectiveKegs.forEach((k) => {
        const sc = String(k.sumberCode || '').trim().toUpperCase();
        if (!sc) return;
        kegSumBySumber[sc] = (kegSumBySumber[sc] || 0) + Number(k.pagu || 0);
      });
      const unbalancedSumbers = activeSumberList
        .map((s) => {
          const codeKey = String(s.code || '').trim().toUpperCase();
          const target = Number(s.paguTarget || 0);
          const totalKeg = kegSumBySumber[codeKey] || 0;
          const diff = target - totalKeg;
          return { code: s.code, nama: s.nama, target, totalKeg, diff };
        })
        .filter((item) => Math.abs(item.diff) >= 0.01);

      const isFullyBalanced = Math.abs(selisih) < 0.01 && unbalancedSumbers.length === 0;
      const hasTransactionSheets = Boolean(shMasuk || shSpp || shPeny);

      setPreview({
        sumberDana: parsedSumbers,
        kegiatan: parsedKegs,
        newPelaksana,
        anggaranMasuk: parsedMasuk,
        belanja: parsedBelanja,
        penyesuaian: parsedPeny,
        hasTransactionSheets,
        countNew,
        countUpdated,
        countUnchanged,
        deletedNonSppCount,
        protectedMissing,
        totalTargetSumber,
        totalPaguKeg,
        selisih,
        unbalancedSumbers,
        isFullyBalanced,
        warnings
      });
    } catch (err) {
      setParseError(`Gagal membaca file Excel: ${err.message || err}`);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirm = () => {
    if (!preview || !canEdit || isImporting) return;
    onConfirmImport({
      sumberDana: preview.sumberDana,
      kegiatan: preview.kegiatan.map(({ pelaksanaNama, ...rest }) => rest),
      newPelaksana: preview.newPelaksana,
      includeTransactions: includeTransactionsImport,
      anggaranMasuk: includeTransactionsImport ? preview.anggaranMasuk : [],
      belanja: includeTransactionsImport ? preview.belanja : [],
      penyesuaian: includeTransactionsImport ? preview.penyesuaian : []
    });
  };

  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-gradient-to-r from-emerald-50/90 to-slate-50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-lg shadow-sm shrink-0">
              📊
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-slate-900 truncate">
                Export &amp; Import Excel Lengkap (TA {activeYearStr})
              </h3>
              <p className="text-[11px] text-slate-500">
                1 file berwarna utuh 6 sheet: <strong>Ringkasan, Sumber Dana, Kegiatan, Kas Masuk, SPP &amp; Penyesuaian</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isImporting}
            className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 font-bold flex items-center justify-center shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
          {/* 2 Kartu Aksi: Export vs Import */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* EXPORT */}
            <div className="border border-emerald-200 bg-emerald-50/50 rounded-2xl p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Langkah 1 · Backup / Export
                </span>
                <h4 className="font-extrabold text-sm text-slate-900">Export Lengkap Berwarna (.xlsx)</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Mencakup seluruh data TA {activeYearStr}: <strong>{sumberDanaList.length} Sumber</strong>, <strong>{kegiatanList.length} Kegiatan</strong>, <strong>{anggaranMasukList.length} Kas Masuk</strong>, <strong>{belanjaList.length} SPP</strong>, &amp; <strong>{penyesuaianList.length} Penyesuaian</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportExcel}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <span>📥</span>
                <span>Download Excel Lengkap TA {activeYearStr}</span>
              </button>
            </div>

            {/* IMPORT */}
            <div className="border border-blue-200 bg-blue-50/50 rounded-2xl p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  Langkah 2 · Upload / Restore
                </span>
                <h4 className="font-extrabold text-sm text-slate-900">Import Balik dari Excel</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Unggah file `.xlsx` (2 sheet maupun 6 sheet lengkap). Bawaan hanya memperbarui <strong>Sumber Dana &amp; Kegiatan</strong> — atau centang opsi <em>Restore Transaksi</em> di preview.
                </p>
              </div>

              {canEdit ? (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileSelected}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isImporting}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50"
                  >
                    <span>📤</span>
                    <span>{preview ? 'Pilih File Excel Lain...' : 'Pilih File Excel (.xlsx)'}</span>
                  </button>
                </>
              ) : (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                  🔒 Masuk sebagai Admin pada Tahun Aktif yang tidak dikunci untuk meng-import Excel.
                </div>
              )}
            </div>
          </div>

          {parseError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
              ⚠️ {parseError}
            </div>
          )}

          {/* PREVIEW VALIDASI */}
          {preview && (
            <div className="border border-slate-200 rounded-2xl p-4 space-y-3.5 bg-slate-50/70">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                <div>
                  <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider">
                    🔍 Preview Validasi: {fileName}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Periksa ringkasan di bawah ini sebelum menyimpan ke TA {activeYearStr}.
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10.5px] font-black ${
                    preview.isFullyBalanced
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  {preview.isFullyBalanced
                    ? '✓ APBDes Berimbang (Per Sumber Dana)'
                    : `⚠ ${preview.unbalancedSumbers.length} Sumber Belum Berimbang`}
                </span>
              </div>

              {/* 4 KPI Preview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="bg-white rounded-xl p-2.5 border border-slate-200">
                  <p className="text-[9.5px] font-bold uppercase text-slate-400">Sumber Dana</p>
                  <p className="text-sm font-black text-slate-900 mt-0.5">
                    {preview.sumberDana.length > 0 ? `${preview.sumberDana.length} baris` : 'Tetap'}
                  </p>
                  <p className="text-[10px] font-mono text-emerald-700 font-bold truncate">
                    {formatRupiah(preview.totalTargetSumber)}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-2.5 border border-slate-200">
                  <p className="text-[9.5px] font-bold uppercase text-slate-400">Kegiatan</p>
                  <p className="text-sm font-black text-slate-900 mt-0.5">{preview.kegiatan.length} baris</p>
                  <p className="text-[10px] font-mono text-slate-700 font-bold truncate">
                    {formatRupiah(preview.totalPaguKeg)}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-2.5 border border-slate-200">
                  <p className="text-[9.5px] font-bold uppercase text-slate-400">Perubahan Keg</p>
                  <p className="text-[11px] font-extrabold text-slate-800 mt-0.5">
                    <span className="text-emerald-700">+{preview.countNew} baru</span> ·{' '}
                    <span className="text-blue-700">~{preview.countUpdated} ubah</span>
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {preview.countUnchanged} tetap{preview.deletedNonSppCount > 0 ? `, -${preview.deletedNonSppCount} hapus` : ''}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-2.5 border border-slate-200">
                  <p className="text-[9.5px] font-bold uppercase text-slate-400">Data Transaksi</p>
                  <p className={`text-xs font-black mt-0.5 ${includeTransactionsImport ? 'text-indigo-700' : 'text-emerald-700'}`}>
                    {includeTransactionsImport ? '🔄 Ikut Restore' : '🛡️ Tidak Disentuh'}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {preview.anggaranMasuk.length} Msk · {preview.belanja.length} SPP · {preview.penyesuaian.length} Pny
                  </p>
                </div>
              </div>

              {/* Opsi Checkbox Restore Transaksi (jika file memiliki sheet transaksi) */}
              {preview.hasTransactionSheets && (
                <div className={`p-3 rounded-xl border text-[11px] ${includeTransactionsImport ? 'bg-indigo-50 border-indigo-300 text-indigo-950' : 'bg-white border-slate-200 text-slate-700'}`}>
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeTransactionsImport}
                      onChange={(e) => setIncludeTransactionsImport(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded accent-indigo-600 shrink-0"
                    />
                    <div>
                      <span className="font-extrabold block">
                        Ikut Import / Restore Data Transaksi TA {activeYearStr} ({preview.anggaranMasuk.length} Kas Masuk, {preview.belanja.length} SPP &amp; Belanja, {preview.penyesuaian.length} Penyesuaian)
                      </span>
                      <span className="text-[10.5px] opacity-80 block mt-0.5">
                        {includeTransactionsImport
                          ? '⚠️ Mode Restore Penuh aktif: seluruh transaksi TA ' + activeYearStr + ' akan diganti mengikuti isi file Excel ini (tahun lain tetap utuh).'
                          : 'Biarkan tidak tercentang jika Bapak hanya ingin mengubah Target Sumber Dana & Daftar Kegiatan tanpa menyentuh transaksi.'}
                      </span>
                    </div>
                  </label>
                </div>
              )}

              {/* Rincian Sumber Dana yang Belum Berimbang */}
              {preview.unbalancedSumbers && preview.unbalancedSumbers.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-[11px] space-y-2">
                  <div>
                    <p className="font-extrabold">
                      ⚠️ Sumber Dana Belum Berimbang ({preview.unbalancedSumbers.length} sumber):
                    </p>
                    <p className="text-[10.5px] text-amber-900 mt-0.5">
                      APBDes dikatakan <strong>Berimbang</strong> apabila Target APBDes per Sumber Dana sama persis dengan jumlah pagu semua kegiatan dari sumber dana tersebut (contoh: DD pagu Rp 700.000.000 → total semua kegiatan DD juga harus Rp 700.000.000).
                    </p>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-[10.5px]">
                      <thead className="bg-amber-100/70 text-amber-900 font-bold border-b border-amber-200">
                        <tr>
                          <th className="py-1.5 px-2.5">Sumber Dana</th>
                          <th className="py-1.5 px-2.5 text-right">Target Pagu</th>
                          <th className="py-1.5 px-2.5 text-right">Total Kegiatan</th>
                          <th className="py-1.5 px-2.5 text-right">Selisih</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-amber-100">
                        {preview.unbalancedSumbers.map((u) => (
                          <tr key={u.code}>
                            <td className="py-1.5 px-2.5 font-bold text-slate-800">{u.code} — {u.nama}</td>
                            <td className="py-1.5 px-2.5 text-right font-mono">{formatRupiah(u.target)}</td>
                            <td className="py-1.5 px-2.5 text-right font-mono">{formatRupiah(u.totalKeg)}</td>
                            <td className={`py-1.5 px-2.5 text-right font-mono font-black ${u.diff < 0 ? 'text-rose-600' : 'text-amber-700'}`}>
                              {u.diff > 0 ? `+${formatRupiah(u.diff)}` : `-${formatRupiah(Math.abs(u.diff))}`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {preview.newPelaksana.length > 0 && (
                <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px]">
                  <strong>👤 PKA Baru Otomatis Didaftarkan ({preview.newPelaksana.length}):</strong>{' '}
                  {preview.newPelaksana.map((p) => p.nama).join(', ')}
                </div>
              )}

              {!includeTransactionsImport && preview.protectedMissing.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-[11px] space-y-1">
                  <p className="font-extrabold">
                    🛡️ {preview.protectedMissing.length} kegiatan sudah memiliki transaksi SPP tapi tidak ada di file Excel — otomatis dipertahankan agar SPP tidak putus:
                  </p>
                  <ul className="list-disc pl-4 text-[10.5px]">
                    {preview.protectedMissing.slice(0, 5).map((k) => (
                      <li key={k.id}>{k.code} — {k.nama} ({formatRupiah(k.pagu)})</li>
                    ))}
                    {preview.protectedMissing.length > 5 && <li>...dan {preview.protectedMissing.length - 5} lainnya.</li>}
                  </ul>
                </div>
              )}

              {preview.warnings.length > 0 && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] space-y-0.5">
                  {preview.warnings.map((w, i) => <p key={i}>⚠️ {w}</p>)}
                </div>
              )}

              {preview.kegiatan.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-3 py-1.5 bg-slate-100 border-b text-[10px] font-extrabold text-slate-600 uppercase flex justify-between">
                    <span>Cuplikan Sheet Kegiatan (8 baris pertama dari {preview.kegiatan.length})</span>
                    <span>Tahun Target: {activeYearStr}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[10.5px]">
                      <thead className="bg-slate-50 border-b text-slate-500">
                        <tr>
                          <th className="py-1.5 px-2.5">Kode</th>
                          <th className="py-1.5 px-2.5">Nama Kegiatan</th>
                          <th className="py-1.5 px-2.5">Sumber</th>
                          <th className="py-1.5 px-2.5 text-right">Pagu</th>
                          <th className="py-1.5 px-2.5">PKA</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {preview.kegiatan.slice(0, 8).map((k) => (
                          <tr key={k.id}>
                            <td className="py-1.5 px-2.5 font-mono text-slate-500">{k.code || '-'}</td>
                            <td className="py-1.5 px-2.5 font-semibold text-slate-800 max-w-[240px] truncate">{k.nama}</td>
                            <td className="py-1.5 px-2.5 font-bold text-slate-600">{k.sumberCode}</td>
                            <td className="py-1.5 px-2.5 text-right font-mono font-bold text-slate-900">{formatRupiah(k.pagu)}</td>
                            <td className="py-1.5 px-2.5 text-slate-600 truncate max-w-[120px]">{k.pelaksanaNama}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Panduan 6 Sheet & Klu Keseimbangan */}
          {!preview && (
            <div className="space-y-2.5">
              <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 text-[11px] text-amber-950 space-y-1">
                <p className="font-extrabold text-amber-900">📌 Klu APBDes Berimbang (Per Sumber Dana):</p>
                <p className="leading-relaxed">
                  APBDes bisa dikatakan <strong>Berimbang</strong> apabila <strong>Target APBDes per Sumber Dana sama persis dengan jumlah anggaran seluruh kegiatan sesuai sumber dana tersebut</strong>.
                  <br />
                  <em>Contoh: jika <strong>DD</strong> mempunyai Target Pagu <strong>Rp 700.000.000</strong>, maka jumlah anggaran seluruh kegiatan yang bersumber dari <strong>DD</strong> juga harus tepat <strong>Rp 700.000.000</strong> (selisih Rp 0).</em>
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-[11px] text-slate-600 space-y-1.5">
                <p className="font-extrabold text-slate-800">🎨 Isi 6 Sheet Berwarna dalam 1 File Excel TA {activeYearStr}:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10.5px]">
                  <p>🔷 <strong>Ringkasan</strong> — Dashboard rumus otomatis &amp; Klu</p>
                  <p>🟢 <strong>Sumber Dana</strong> — Target Pagu + cek per sumber</p>
                  <p>🟠 <strong>Kegiatan</strong> — Daftar kegiatan + realisasi otomatis</p>
                  <p>🩵 <strong>Kas Masuk</strong> — Riwayat dana masuk RKD</p>
                  <p>🌹 <strong>SPP &amp; Belanja</strong> — Riwayat pencairan SPP</p>
                  <p>🟣 <strong>Penyesuaian</strong> — Riwayat koreksi masuk/potong</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            disabled={isImporting}
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold text-xs hover:bg-slate-100"
          >
            Tutup
          </button>
          {preview && canEdit && (
            <button
              type="button"
              disabled={isImporting}
              onClick={handleConfirm}
              className="px-5 py-2 rounded-xl theme-primary-btn font-extrabold text-xs flex items-center gap-2 shadow-sm disabled:opacity-60"
            >
              <span>{isImporting ? '⏳' : '✅'}</span>
              <span>
                {isImporting
                  ? 'Menyimpan ke Google Sheets...'
                  : includeTransactionsImport
                    ? `Restore Lengkap (+Transaksi) ke TA ${activeYearStr}`
                    : `Terapkan Sumber & Kegiatan ke TA ${activeYearStr}`}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExcelSyncModal;
