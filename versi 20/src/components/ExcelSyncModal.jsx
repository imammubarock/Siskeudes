import React, { useState, useRef, useMemo } from 'react';
import * as XLSX from 'xlsx';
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
  // Tangani Excel serial date jika user sempat mengetik manual dan Excel mengubah 01.01.01 menjadi tanggal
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
  realisasiKegiatanMap = {},
  onConfirmImport,
  isImporting = false
}) => {
  const fileInputRef = useRef(null);
  const [parseError, setParseError] = useState('');
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState('');

  const activeYearStr = String(selectedYear || profilDesa?.tahun_anggaran || new Date().getFullYear());

  const pelaksanaById = useMemo(() => {
    const m = new Map();
    pelaksanaList.forEach((p) => m.set(String(p.id), p));
    return m;
  }, [pelaksanaList]);

  if (!show) return null;

  // =========================================================================
  // 1. EXPORT EXCEL 2-SHEET SIMPEL (Sumber Dana + Kegiatan)
  // =========================================================================
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    // --- SHEET 1: Sumber Dana (4 kolom edit + 3 kolom rumus cek per sumber + kotak klu berimbang) ---
    const sumberHeaders = [
      'Kode Sumber',
      'Nama Sumber Dana',
      'Kode Rekening',
      'Target Pagu',
      'Total Kegiatan (Otomatis)',
      'Selisih Per Sumber',
      'Status Sumber',
      '',
      `CEK KESEIMBANGAN TA ${activeYearStr}`,
      ''
    ];
    const sumberAoa = [sumberHeaders];
    const maxRowsS1 = Math.max(sumberDanaList.length, 10);

    for (let i = 0; i < maxRowsS1; i++) {
      const excelRow = i + 2;
      const s = sumberDanaList[i];
      const row = s
        ? [
            String(s.code || '').trim(),
            String(s.nama || '').trim(),
            recoverCodeText(s.kodeRekening || '04.02.01'),
            Number(s.paguTarget || 0),
            { f: `SUMIF('Kegiatan'!$C$2:$C$1000,A${excelRow},'Kegiatan'!$D$2:$D$1000)`, z: '#,##0.00' },
            { f: `D${excelRow}-E${excelRow}`, z: '#,##0.00' },
            { f: `IF(ROUND(F${excelRow},2)=0,"✓ Berimbang",IF(F${excelRow}>0,"Sisa Belum Dialokasi","⚠ Melebihi Target"))` },
            '',
            '',
            ''
          ]
        : ['', '', '', '', '', '', '', '', '', ''];

      if (i === 0) {
        row[8] = 'Total Target Sumber Dana';
        row[9] = { f: 'SUM(D2:D100)', z: '#,##0.00' };
      } else if (i === 1) {
        row[8] = 'Total Pagu Kegiatan';
        row[9] = { f: "SUM('Kegiatan'!D2:D1000)", z: '#,##0.00' };
      } else if (i === 2) {
        row[8] = 'Selisih Total';
        row[9] = { f: 'J2-J3', z: '#,##0.00' };
      } else if (i === 3) {
        row[8] = 'Sumber Belum Berimbang';
        row[9] = { f: 'COUNTIFS(A2:A100,"<>",G2:G100,"<>✓ Berimbang")', z: '#,##0' };
      } else if (i === 4) {
        row[8] = 'Status APBDes';
        row[9] = { f: 'IF(AND(ROUND(J4,2)=0,J5=0),"✓ BERIMBANG","⚠ BELUM BERIMBANG")' };
      } else if (i === 5) {
        row[8] = 'Jumlah Kegiatan';
        row[9] = { f: "COUNTA('Kegiatan'!B2:B1000)", z: '#,##0' };
      } else if (i === 7) {
        row[8] = 'KLU APBDES BERIMBANG:';
        row[9] = '';
      } else if (i === 8) {
        row[8] = 'APBDes dikatakan Berimbang apabila Target APBDes per Sumber Dana SAMA PERSIS dengan jumlah anggaran semua kegiatan dari sumber dana tersebut. Contoh: jika DD memiliki Target Pagu Rp 700.000.000, maka total semua kegiatan dari DD juga harus Rp 700.000.000 (Selisih Per Sumber = 0).';
        row[9] = '';
      }
      sumberAoa.push(row);
    }

    const wsSumber = XLSX.utils.aoa_to_sheet(sumberAoa);
    // Kunci kolom Kode Sumber (A) & Kode Rekening (C) sebagai Teks '@', Target Pagu (D) sebagai angka
    for (let r = 1; r <= sumberDanaList.length; r++) {
      const cA = wsSumber[XLSX.utils.encode_cell({ r, c: 0 })];
      if (cA) { cA.t = 's'; cA.z = '@'; }
      const cC = wsSumber[XLSX.utils.encode_cell({ r, c: 2 })];
      if (cC) { cC.t = 's'; cC.z = '@'; }
      const cD = wsSumber[XLSX.utils.encode_cell({ r, c: 3 })];
      if (cD) { cD.t = 'n'; cD.z = '#,##0.00'; }
    }
    wsSumber['!cols'] = [
      { wch: 15 },
      { wch: 38 },
      { wch: 15 },
      { wch: 19 },
      { wch: 21 },
      { wch: 18 },
      { wch: 20 },
      { wch: 3 },
      { wch: 26 },
      { wch: 22 }
    ];
    wsSumber['!merges'] = [
      { s: { r: 0, c: 8 }, e: { r: 0, c: 9 } },
      { s: { r: 8, c: 8 }, e: { r: 8, c: 9 } },
      { s: { r: 9, c: 8 }, e: { r: 12, c: 9 } }
    ];
    wsSumber['!autofilter'] = { ref: `A1:G${Math.max(2, sumberDanaList.length + 1)}` };
    XLSX.utils.book_append_sheet(wb, wsSumber, 'Sumber Dana');

    // --- SHEET 2: Kegiatan ---
    const sortedKegs = [...kegiatanList].sort((a, b) =>
      String(recoverCodeText(a.code) || '99').localeCompare(String(recoverCodeText(b.code) || '99'))
    );
    const kegHeaders = [
      'Kode Kegiatan',
      'Nama Kegiatan',
      'Sumber Dana',
      'Pagu Anggaran',
      'Pelaksana (PKA)',
      'Bulan Mulai',
      'Bulan Selesai',
      '_id_sistem'
    ];
    const kegAoa = [kegHeaders];
    sortedKegs.forEach((k) => {
      const pka = pelaksanaById.get(String(k.pelaksanaId || ''));
      kegAoa.push([
        recoverCodeText(k.code),
        String(k.nama || '').trim(),
        String(k.sumberCode || '').trim(),
        Number(k.pagu || 0),
        pka ? String(pka.nama || '').trim() : '',
        normalizeBulan(k.bulanMulai),
        normalizeBulan(k.bulanSelesai),
        String(k.id || '').trim()
      ]);
    });

    const wsKeg = XLSX.utils.aoa_to_sheet(kegAoa);
    for (let r = 1; r <= sortedKegs.length; r++) {
      const cA = wsKeg[XLSX.utils.encode_cell({ r, c: 0 })];
      if (cA) { cA.t = 's'; cA.z = '@'; }
      const cC = wsKeg[XLSX.utils.encode_cell({ r, c: 2 })];
      if (cC) { cC.t = 's'; cC.z = '@'; }
      const cD = wsKeg[XLSX.utils.encode_cell({ r, c: 3 })];
      if (cD) { cD.t = 'n'; cD.z = '#,##0.00'; }
      const cH = wsKeg[XLSX.utils.encode_cell({ r, c: 7 })];
      if (cH) { cH.t = 's'; cH.z = '@'; }
    }
    wsKeg['!cols'] = [
      { wch: 15 },
      { wch: 56 },
      { wch: 16 },
      { wch: 20 },
      { wch: 24 },
      { wch: 14 },
      { wch: 14 },
      { wch: 22, hidden: true }
    ];
    wsKeg['!autofilter'] = { ref: `A1:G${Math.max(2, sortedKegs.length + 1)}` };
    XLSX.utils.book_append_sheet(wb, wsKeg, 'Kegiatan');

    const safeDesa = String(profilDesa?.nama_desa || 'Desa').replace(/[^a-zA-Z0-9_-]/g, '_');
    XLSX.writeFile(wb, `APBDes_${safeDesa}_TA${activeYearStr}.xlsx`);
  };

  // =========================================================================
  // 2. PARSE & VALIDASI FILE EXCEL YANG DIUNGGAH (SEBELUM SIMPAN)
  // =========================================================================
  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError('');
    setPreview(null);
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

      // Lookup maps untuk auto-resolve Bidang, Rekening, dan Pelaksana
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

          const tsBase = Date.now();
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

            // Fallback cocokkan ke kegiatan lama berdasarkan signature jika _id_sistem kosong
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

            // Auto-resolve Bidang dari 2 digit pertama Kode Kegiatan (mis. "02.03.10" -> "02")
            const segs = code.split('.').filter(Boolean);
            const bidPrefix = segs[0] ? segs[0].padStart(2, '0') : '';
            const bidPrefixNoZero = bidPrefix.replace(/^0+/, '');
            const bidangId =
              bidangByCode.get(bidPrefix) ||
              bidangByCode.get(bidPrefixNoZero) ||
              oldKeg?.bidangId ||
              bidangList[0]?.id ||
              'bid-1';

            // Auto-resolve Kode Rekening dari 2 segmen pertama (mis. "02.03")
            const subPrefix = segs.length >= 2 ? `${segs[0].padStart(2, '0')}.${segs[1].padStart(2, '0')}` : '';
            const kodeRekeningId =
              (subPrefix && rekByCode.get(subPrefix)) ||
              oldKeg?.kodeRekeningId ||
              firstRekByBidang.get(bidangId) ||
              '';

            // Auto-resolve Pelaksana (PKA) dari nama (otomatis daftarkan jika nama baru)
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

            if (!oldKeg) {
              countNew++;
            } else {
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

      if (parsedSumbers.length === 0 && parsedKegs.length === 0) {
        setParseError('Tidak ditemukan baris data valid di sheet "Sumber Dana" maupun "Kegiatan".');
        return;
      }

      // Cek kegiatan lama yang sudah memiliki transaksi SPP tapi hilang di file Excel
      const protectedMissing = kegiatanList.filter((k) => {
        const hasReal = Number(realisasiKegiatanMap[k.id] || 0) > 0;
        return hasReal && !usedIds.has(String(k.id).trim());
      });

      const deletedNonSppCount = kegiatanList.filter((k) => {
        const hasReal = Number(realisasiKegiatanMap[k.id] || 0) > 0;
        return !hasReal && !usedIds.has(String(k.id).trim());
      }).length;

      // Cek sumber dana yang dipakai kegiatan tapi belum terdaftar di sheet Sumber Dana
      const validSumberSet = new Set(
        (parsedSumbers.length > 0 ? parsedSumbers : sumberDanaList).map((s) => String(s.code).trim().toUpperCase())
      );
      const unknownSumbers = [...new Set(
        parsedKegs.map((k) => k.sumberCode).filter((sc) => sc && !validSumberSet.has(sc.toUpperCase()))
      )];
      if (unknownSumbers.length > 0) {
        warnings.push(`Sumber dana di sheet Kegiatan belum ada di sheet Sumber Dana: ${unknownSumbers.join(', ')}`);
      }

      const activeSumberList = parsedSumbers.length > 0 ? parsedSumbers : sumberDanaList;
      const totalTargetSumber = activeSumberList.reduce((a, s) => a + Number(s.paguTarget || 0), 0);
      const allEffectiveKegs = [...parsedKegs, ...protectedMissing];
      const totalPaguKeg = allEffectiveKegs.reduce((a, k) => a + Number(k.pagu || 0), 0);
      const selisih = totalTargetSumber - totalPaguKeg;

      // Hitung keseimbangan PER SUMBER DANA (Target per Sumber Dana HARUS sama dengan total kegiatan dari sumber tsb)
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

      setPreview({
        sumberDana: parsedSumbers,
        kegiatan: parsedKegs,
        newPelaksana,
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
      newPelaksana: preview.newPelaksana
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
                Export &amp; Import Excel APBDes (TA {activeYearStr})
              </h3>
              <p className="text-[11px] text-slate-500">
                Format simpel 2 sheet: <strong>Sumber Dana</strong> &amp; <strong>Kegiatan</strong> — data transaksi SPP &amp; Kas tetap 100% aman.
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
              <div className="space-y-1">
                <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Langkah 1 · Download
                </span>
                <h4 className="font-extrabold text-sm text-slate-900">Export ke Excel (.xlsx)</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Unduh <strong>{sumberDanaList.length} Sumber Dana</strong> &amp; <strong>{kegiatanList.length} Kegiatan</strong> TA {activeYearStr} lengkap rumus Cek Keseimbangan &amp; ID tersembunyi.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportExcel}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <span>📥</span>
                <span>Download Excel TA {activeYearStr}</span>
              </button>
            </div>

            {/* IMPORT */}
            <div className="border border-blue-200 bg-blue-50/50 rounded-2xl p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  Langkah 2 · Upload
                </span>
                <h4 className="font-extrabold text-sm text-slate-900">Import Balik dari Excel</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Setelah diedit di Excel, unggah file `.xlsx` di sini. Akan tampil <strong>Preview Validasi</strong> dulu sebelum data disimpan.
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

          {/* Error Parse */}
          {parseError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
              ⚠️ {parseError}
            </div>
          )}

          {/* PREVIEW VALIDASI SEBELUM SIMPAN */}
          {preview && (
            <div className="border border-slate-200 rounded-2xl p-4 space-y-3.5 bg-slate-50/70">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                <div>
                  <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider">
                    🔍 Preview Validasi: {fileName}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Periksa angka di bawah ini sebelum menerapkan perubahan ke TA {activeYearStr}.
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
                  <p className="text-[9.5px] font-bold uppercase text-slate-400">Perubahan</p>
                  <p className="text-[11px] font-extrabold text-slate-800 mt-0.5">
                    <span className="text-emerald-700">+{preview.countNew} baru</span> ·{' '}
                    <span className="text-blue-700">~{preview.countUpdated} ubah</span>
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {preview.countUnchanged} tetap{preview.deletedNonSppCount > 0 ? `, -${preview.deletedNonSppCount} hapus` : ''}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-2.5 border border-slate-200">
                  <p className="text-[9.5px] font-bold uppercase text-slate-400">Transaksi SPP</p>
                  <p className="text-xs font-black text-emerald-700 mt-0.5">🛡️ 100% Aman</p>
                  <p className="text-[10px] text-slate-500">Tidak disentuh</p>
                </div>
              </div>

              {/* Rincian Sumber Dana yang Belum Berimbang */}
              {preview.unbalancedSumbers && preview.unbalancedSumbers.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-[11px] space-y-2">
                  <div>
                    <p className="font-extrabold">
                      ⚠️ Sumber Dana Belum Berimbang ({preview.unbalancedSumbers.length} sumber):
                    </p>
                    <p className="text-[10.5px] text-amber-900 mt-0.5">
                      APBDes dikatakan <strong>Berimbang</strong> apabila Target APBDes pada setiap Sumber Dana sama persis dengan jumlah pagu semua kegiatan dari sumber dana tersebut (contoh: DD pagu Rp 700.000.000 → total semua kegiatan DD juga harus Rp 700.000.000).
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

              {/* Info PKA Baru */}
              {preview.newPelaksana.length > 0 && (
                <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px]">
                  <strong>👤 PKA Baru Otomatis Didaftarkan ({preview.newPelaksana.length}):</strong>{' '}
                  {preview.newPelaksana.map((p) => p.nama).join(', ')}
                </div>
              )}

              {/* Peringatan Kegiatan ber-SPP yang otomatis dipertahankan */}
              {preview.protectedMissing.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-[11px] space-y-1">
                  <p className="font-extrabold">
                    🛡️ {preview.protectedMissing.length} kegiatan sudah memiliki transaksi SPP tapi tidak ada di file Excel — otomatis dipertahankan agar data SPP tidak putus:
                  </p>
                  <ul className="list-disc pl-4 text-[10.5px]">
                    {preview.protectedMissing.slice(0, 5).map((k) => (
                      <li key={k.id}>{k.code} — {k.nama} ({formatRupiah(k.pagu)})</li>
                    ))}
                    {preview.protectedMissing.length > 5 && (
                      <li>...dan {preview.protectedMissing.length - 5} kegiatan lainnya.</li>
                    )}
                  </ul>
                </div>
              )}

              {/* Warnings lainnya */}
              {preview.warnings.length > 0 && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] space-y-0.5">
                  {preview.warnings.map((w, i) => (
                    <p key={i}>⚠️ {w}</p>
                  ))}
                </div>
              )}

              {/* Contoh 8 baris kegiatan pertama */}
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

          {/* Tips & Klu Keseimbangan APBDes */}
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
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-[11px] text-slate-600 space-y-1">
                <p className="font-extrabold text-slate-800">💡 Tips Edit Cepat di Excel:</p>
                <p>• <strong>Bidang &amp; Kode Rekening otomatis</strong> dibaca dari <code>Kode Kegiatan</code> (mis. <code>02.03.10</code> → Bidang 02).</p>
                <p>• Untuk <strong>menambah kegiatan baru</strong>, cukup tambah baris di paling bawah sheet <code>Kegiatan</code> (kolom ID tersembunyi biarkan kosong).</p>
                <p>• Seluruh <strong>data transaksi</strong> (Kas Masuk, SPP/Belanja, Penyesuaian, Arus Kas) serta <strong>tahun anggaran lain</strong> tidak akan tersentuh.</p>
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
              <span>{isImporting ? 'Menyimpan ke Google Sheets...' : `Terapkan Import ke TA ${activeYearStr}`}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExcelSyncModal;
