import React, { useState, useMemo, useEffect } from 'react';
import { Icons } from './Icons';

const BULAN_INDEX_MAP = {
  januari: 0, jan: 0, '1': 0, '01': 0,
  februari: 1, feb: 1, pebruari: 1, '2': 1, '02': 1,
  maret: 2, mar: 2, '3': 2, '03': 2,
  april: 3, apr: 3, '4': 3, '04': 3,
  mei: 4, may: 4, '5': 4, '05': 4,
  juni: 5, jun: 5, '6': 5, '06': 5,
  juli: 6, jul: 6, '7': 6, '07': 6,
  agustus: 7, agu: 7, agt: 7, aug: 7, '8': 7, '08': 7,
  september: 8, sep: 8, sept: 8, '9': 8, '09': 8,
  oktober: 9, okt: 9, oct: 9, '10': 9,
  november: 10, nov: 10, nopember: 10, '11': 10,
  desember: 11, des: 11, dec: 11, '12': 11
};

const parseMonthIdx = (val, fallbackIdx) => {
  if (val === undefined || val === null || val === '') return fallbackIdx;
  const key = String(val).trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(BULAN_INDEX_MAP, key)) {
    return BULAN_INDEX_MAP[key];
  }
  const num = parseInt(key, 10);
  if (!isNaN(num) && num >= 1 && num <= 12) return num - 1;
  return fallbackIdx;
};

const getWaktuPelaksanaanDefault = (keg) => {
  const s = parseMonthIdx(keg?.bulanMulai, 0);
  let e = parseMonthIdx(keg?.bulanSelesai, 11);
  if (e < s) e = s;
  return `${e - s + 1} Bulan`;
};

// Format angka Siskeudes resmi: 55.800.000,00 dan negatif dalam tanda kurung (35.000,00)
const formatSiskeudesNum = (val) => {
  const num = Number(val) || 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return num < 0 ? `(${formatted})` : formatted;
};

const formatVolumeSiskeudes = (vol, satuan) => {
  const num = Number(vol);
  let volStr = '0';
  if (!isNaN(num)) {
    const isInt = Math.abs(num - Math.round(num)) < 0.0001;
    volStr = isInt
      ? Math.round(num).toLocaleString('id-ID')
      : num.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  } else if (vol !== undefined && vol !== null && vol !== '') {
    volStr = String(vol);
  }
  const sat = String(satuan || '').trim();
  return sat ? `${volStr} ${sat}` : volStr;
};

const formatCodeDot = (raw) => {
  const s = String(raw || '').trim();
  if (!s) return '';
  return s.endsWith('.') ? s : `${s}.`;
};

// Format kode paket pada kolom KODE persis Report.pdf: mis. 01.01.01 -> 1.01.01
const formatKodePaketKegiatan = (keg) => {
  const raw = String(keg?.code || '').trim().replace(/\.$/, '');
  if (!raw) return '1.01.01';
  const parts = raw.split('.');
  if (parts.length >= 3) {
    const p0 = parts[0].replace(/^0+(?=\d)/, '') || parts[0];
    const p1 = parts[1].padStart(2, '0');
    const p2 = parts[2].padStart(2, '0');
    return `${p0}.${p1}.${p2}`;
  }
  return raw.replace(/^0+(?=\d)/, '');
};

const formatBidangDisplay = (bid) => {
  if (!bid) return '-';
  const codeRaw = String(bid.code || '').replace(/^0+/, '') || bid.code || '';
  const code = codeRaw ? `${codeRaw.replace(/\.$/, '')}.` : '';
  return `${code} ${String(bid.nama || '').toUpperCase()}`.trim();
};

const formatSubBidangDisplay = (rek, keg) => {
  if (rek) {
    const cleanCode = String(rek.code || '')
      .split('.')
      .map((seg) => seg.replace(/^0+(?=\d)/, ''))
      .join('.');
    return `${formatCodeDot(cleanCode)} ${rek.nama || ''}`.trim();
  }
  if (keg?.code) {
    const parts = String(keg.code).split('.');
    if (parts.length >= 2) {
      const sub = `${parts[0].replace(/^0+(?=\d)/, '')}.${parts[1].replace(/^0+(?=\d)/, '')}.`;
      return `${sub} Sub Bidang Kegiatan`;
    }
  }
  return '-';
};

const formatKegiatanDisplay = (keg) => {
  if (!keg) return '-';
  const cleanCode = String(keg.code || '')
    .split('.')
    .map((seg, i) => (i < 2 ? seg.replace(/^0+(?=\d)/, '') : seg.padStart(2, '0')))
    .join('.');
  return `${formatCodeDot(cleanCode)} ${keg.nama || ''}`.trim();
};

const formatTanggalIndo = (isoDate) => {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  if (isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatTimestampSiskeudes = () => {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mi = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}.${mi}.${ss}`;
};

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Membangun struktur default RAB untuk 1 kegiatan apabila belum diedit manual
const buildDefaultRabDoc = (keg) => {
  const pagu = Math.round(Number(keg?.pagu) || 0);
  const s = parseMonthIdx(keg?.bulanMulai, 0);
  let e = parseMonthIdx(keg?.bulanSelesai, 11);
  if (e < s) e = s;
  const span = e - s + 1;

  const canSplitByMonth = span > 1 && pagu > 0 && pagu % span === 0;
  const vol = canSplitByMonth ? span : 1;
  const satuan = canSplitByMonth ? 'orang/bulan' : 'paket';
  const harga = canSplitByMonth ? pagu / span : pagu;

  return {
    waktuPelaksanaan: `${span} Bulan`,
    output: `Terlaksananya ${keg?.nama || 'Kegiatan Desa'}`,
    pakets: [
      {
        id: `pkt-${keg?.id || '1'}-1`,
        kode: '01',
        nama: keg?.nama || 'Paket Kegiatan',
        rekenings: [
          {
            id: `rek-${keg?.id || '1'}-1`,
            kodeJenis: '5.2.1',
            namaJenis: 'Belanja Barang dan Jasa',
            kodeObjek: '5.2.1.01',
            namaObjek: keg?.nama || 'Belanja Operasional / Pelaksanaan Kegiatan',
            items: [
              {
                id: `itm-${keg?.id || '1'}-1`,
                kode: '01',
                uraian: keg?.nama || 'Rincian Belanja Kegiatan',
                sumber: keg?.sumberCode || 'ADD',
                volSemula: vol,
                satuanSemula: satuan,
                hargaSemula: harga,
                volMenjadi: vol,
                satuanMenjadi: satuan,
                hargaMenjadi: harga
              }
            ]
          }
        ]
      }
    ]
  };
};

// Hitung subtotal per item, per rekening, per paket, dan grand total belanja 1 kegiatan
const computeDocTotals = (doc) => {
  let grandSemula = 0;
  let grandMenjadi = 0;

  const pakets = (doc.pakets || []).map((pkt) => {
    let pktSemula = 0;
    let pktMenjadi = 0;

    const jenisTotals = {};
    const reksRaw = (pkt.rekenings || []).map((rek) => {
      let rekSemula = 0;
      let rekMenjadi = 0;
      const items = (rek.items || []).map((it) => {
        const jmlSemula = (Number(it.volSemula) || 0) * (Number(it.hargaSemula) || 0);
        const jmlMenjadi = (Number(it.volMenjadi) || 0) * (Number(it.hargaMenjadi) || 0);
        const selisih = jmlMenjadi - jmlSemula;
        rekSemula += jmlSemula;
        rekMenjadi += jmlMenjadi;
        return { ...it, jmlSemula, jmlMenjadi, selisih };
      });

      const jKey = `${String(rek.kodeJenis || '').trim()}||${String(rek.namaJenis || '').trim()}`;
      if (!jenisTotals[jKey]) {
        jenisTotals[jKey] = { semula: 0, menjadi: 0 };
      }
      jenisTotals[jKey].semula += rekSemula;
      jenisTotals[jKey].menjadi += rekMenjadi;

      pktSemula += rekSemula;
      pktMenjadi += rekMenjadi;
      return {
        ...rek,
        jKey,
        items,
        totalSemula: rekSemula,
        totalMenjadi: rekMenjadi,
        selisih: rekMenjadi - rekSemula
      };
    });

    const seenJenis = new Set();
    const rekenings = reksRaw.map((rek) => {
      const showJenisHeader = Boolean(rek.kodeJenis || rek.namaJenis) && !seenJenis.has(rek.jKey);
      if (showJenisHeader) seenJenis.add(rek.jKey);
      const jt = jenisTotals[rek.jKey] || { semula: rek.totalSemula, menjadi: rek.totalMenjadi };
      return {
        ...rek,
        showJenisHeader,
        jenisTotalSemula: jt.semula,
        jenisTotalMenjadi: jt.menjadi,
        jenisSelisih: jt.menjadi - jt.semula
      };
    });

    grandSemula += pktSemula;
    grandMenjadi += pktMenjadi;

    return {
      ...pkt,
      rekenings,
      totalSemula: pktSemula,
      totalMenjadi: pktMenjadi,
      selisih: pktMenjadi - pktSemula
    };
  });

  return {
    ...doc,
    pakets,
    totalSemula: grandSemula,
    totalMenjadi: grandMenjadi,
    selisih: grandMenjadi - grandSemula
  };
};

export const RabSiskeudesView = ({
  profilDesa,
  sumberDanaList = [],
  bidangList = [],
  kodeRekeningList = [],
  kegiatanList = [],
  pelaksanaList = [],
  selectedYear
}) => {
  const tahun = selectedYear || profilDesa?.tahun_anggaran || '2026';
  const storageKey = `siskeudes_rab_rpd_docs_${tahun}`;

  // Default: 'awal' (persis Report.pdf — A4 Portrait 5 Kolom), opsi kedua: 'perubahan' (A4 Landscape 9 Kolom)
  const [jenisApbdes, setJenisApbdes] = useState('awal');
  const [filterSumber, setFilterSumber] = useState('');
  const [filterBidang, setFilterBidang] = useState('');
  const [filterPka, setFilterPka] = useState('');
  const [selectedKegiatanId, setSelectedKegiatanId] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [tanggalCetak, setTanggalCetak] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const [customDocs, setCustomDocs] = useState({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setCustomDocs(parsed);
          return;
        }
      }
    } catch (_) {}
    setCustomDocs({});
  }, [storageKey]);

  const persistDocs = (next) => {
    setCustomDocs(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (_) {}
  };

  const filteredKegiatan = useMemo(() => {
    return (kegiatanList || []).filter((k) => {
      if (filterSumber && String(k.sumberCode) !== String(filterSumber)) return false;
      if (filterBidang && String(k.bidangId) !== String(filterBidang)) return false;
      if (filterPka && String(k.pelaksanaId) !== String(filterPka)) return false;
      return true;
    });
  }, [kegiatanList, filterSumber, filterBidang, filterPka]);

  useEffect(() => {
    if (filteredKegiatan.length === 0) {
      setSelectedKegiatanId('');
      return;
    }
    if (!selectedKegiatanId || !filteredKegiatan.some((k) => String(k.id) === String(selectedKegiatanId))) {
      setSelectedKegiatanId(String(filteredKegiatan[0].id));
    }
  }, [filteredKegiatan, selectedKegiatanId]);

  const selectedKegiatan = useMemo(
    () => filteredKegiatan.find((k) => String(k.id) === String(selectedKegiatanId)) || filteredKegiatan[0] || null,
    [filteredKegiatan, selectedKegiatanId]
  );

  const getRawDocForKegiatan = (keg) => {
    if (!keg) return null;
    if (customDocs[keg.id]) return customDocs[keg.id];
    return buildDefaultRabDoc(keg);
  };

  const getComputedEntry = (keg) => {
    if (!keg) return null;
    const bid = bidangList.find((b) => String(b.id) === String(keg.bidangId));
    const rek = kodeRekeningList.find((r) => String(r.id) === String(keg.kodeRekeningId));
    const pka = pelaksanaList.find((p) => String(p.id) === String(keg.pelaksanaId));
    const doc = computeDocTotals(getRawDocForKegiatan(keg));
    return { keg, bid, rek, pka, doc };
  };

  const activeEntry = useMemo(() => getComputedEntry(selectedKegiatan), [
    selectedKegiatan,
    customDocs,
    bidangList,
    kodeRekeningList,
    pelaksanaList
  ]);

  const updateActiveDoc = (updater) => {
    if (!selectedKegiatan) return;
    const base = JSON.parse(JSON.stringify(getRawDocForKegiatan(selectedKegiatan)));
    const updated = updater(base) || base;
    persistDocs({ ...customDocs, [selectedKegiatan.id]: updated });
  };

  const handleResetActiveDoc = () => {
    if (!selectedKegiatan) return;
    if (!window.confirm('Kembalikan rincian kegiatan ini ke data default dari pagu APBDes?')) return;
    const next = { ...customDocs };
    delete next[selectedKegiatan.id];
    persistDocs(next);
  };

  const handleSyncSemulaToMenjadi = () => {
    updateActiveDoc((doc) => {
      doc.pakets.forEach((p) => {
        p.rekenings.forEach((r) => {
          r.items.forEach((it) => {
            it.volSemula = it.volMenjadi;
            it.satuanSemula = it.satuanMenjadi;
            it.hargaSemula = it.hargaMenjadi;
          });
        });
      });
      return doc;
    });
  };

  const handleAddPaket = () => {
    updateActiveDoc((doc) => {
      const idx = doc.pakets.length + 1;
      const kode = String(idx).padStart(2, '0');
      doc.pakets.push({
        id: `pkt-${Date.now()}`,
        kode,
        nama: `Paket Kegiatan ${kode}`,
        rekenings: [
          {
            id: `rek-${Date.now()}`,
            kodeJenis: '5.2.1',
            namaJenis: 'Belanja Barang Perlengkapan',
            kodeObjek: '5.2.1.01',
            namaObjek: 'Belanja Alat Tulis Kantor dan Benda Pos',
            items: [
              {
                id: `itm-${Date.now()}`,
                kode: '01',
                uraian: 'Rincian Belanja Baru',
                sumber: selectedKegiatan?.sumberCode || 'ADD',
                volSemula: 1,
                satuanSemula: 'paket',
                hargaSemula: 0,
                volMenjadi: 1,
                satuanMenjadi: 'paket',
                hargaMenjadi: 0
              }
            ]
          }
        ]
      });
      return doc;
    });
  };

  const handleRemovePaket = (pktIdx) => {
    updateActiveDoc((doc) => {
      if (doc.pakets.length <= 1) return doc;
      doc.pakets.splice(pktIdx, 1);
      return doc;
    });
  };

  const handleAddRekening = (pktIdx) => {
    updateActiveDoc((doc) => {
      const pkt = doc.pakets[pktIdx];
      if (!pkt) return doc;
      const prev = pkt.rekenings[pkt.rekenings.length - 1];
      pkt.rekenings.push({
        id: `rek-${Date.now()}`,
        kodeJenis: prev?.kodeJenis || '5.2.1',
        namaJenis: prev?.namaJenis || 'Belanja Barang Perlengkapan',
        kodeObjek: '5.2.1.06',
        namaObjek: 'Belanja Barang Konsumsi (Makan/Minum)',
        items: [
          {
            id: `itm-${Date.now()}`,
            kode: '01',
            uraian: 'Rincian Belanja',
            sumber: selectedKegiatan?.sumberCode || 'ADD',
            volSemula: 1,
            satuanSemula: 'paket',
            hargaSemula: 0,
            volMenjadi: 1,
            satuanMenjadi: 'paket',
            hargaMenjadi: 0
          }
        ]
      });
      return doc;
    });
  };

  const handleRemoveRekening = (pktIdx, rekIdx) => {
    updateActiveDoc((doc) => {
      const pkt = doc.pakets[pktIdx];
      if (!pkt || pkt.rekenings.length <= 1) return doc;
      pkt.rekenings.splice(rekIdx, 1);
      return doc;
    });
  };

  const handleAddItem = (pktIdx, rekIdx) => {
    updateActiveDoc((doc) => {
      const rek = doc.pakets[pktIdx]?.rekenings[rekIdx];
      if (!rek) return doc;
      const nextNum = String(rek.items.length + 1).padStart(2, '0');
      rek.items.push({
        id: `itm-${Date.now()}`,
        kode: nextNum,
        uraian: 'Uraian Belanja',
        sumber: selectedKegiatan?.sumberCode || 'ADD',
        volSemula: 1,
        satuanSemula: 'unit',
        hargaSemula: 0,
        volMenjadi: 1,
        satuanMenjadi: 'unit',
        hargaMenjadi: 0
      });
      return doc;
    });
  };

  const handleRemoveItem = (pktIdx, rekIdx, itmIdx) => {
    updateActiveDoc((doc) => {
      const rek = doc.pakets[pktIdx]?.rekenings[rekIdx];
      if (!rek || rek.items.length <= 1) return doc;
      rek.items.splice(itmIdx, 1);
      return doc;
    });
  };

  const namaDesaUpper = String(profilDesa?.nama_desa || 'TEGALSARI').toUpperCase();
  const namaKecamatanUpper = String(profilDesa?.kecamatan || 'TEGALSARI').toUpperCase();
  const namaKades = String(profilDesa?.nama_kades || 'KEPALA DESA').toUpperCase();
  const namaSekdes = String(profilDesa?.nama_sekdes || 'SEKRETARIS DESA').toUpperCase();
  const isPerubahan = jenisApbdes === 'perubahan';

  // Membangun HTML 1 kegiatan untuk cetakan resmi Siskeudes (Portrait persis Report.pdf / Landscape persis ADD.pdf)
  const buildSingleEntryPrintHtml = (entry, pageIndex, totalEntries, printTimestamp) => {
    const { keg, bid, rek, pka, doc } = entry;
    const pkaName = String(pka?.nama || 'PELAKSANA KEGIATAN ANGGARAN').toUpperCase();
    const tglIndo = formatTanggalIndo(tanggalCetak);
    const kodePaketKeg = formatKodePaketKegiatan(keg);

    let rowsHtml = '';

    if (!isPerubahan) {
      // ================== FORMAT APBDes Awal (PERSIS Report.pdf — A4 PORTRAIT 5 KOLOM) ==================
      rowsHtml += `
        <tr class="row-belanja">
          <td class="col-kode bold">5.</td>
          <td class="col-uraian bold">BELANJA</td>
          <td class="col-vol"></td>
          <td class="col-harga"></td>
          <td class="col-jml bold">${formatSiskeudesNum(doc.totalMenjadi)}</td>
        </tr>`;

      doc.pakets.forEach((pkt, pktIdx) => {
        const paketSepClass = pktIdx > 0 ? ' row-paket-sep' : '';
        rowsHtml += `
          <tr class="row-paket-awal${paketSepClass}">
            <td class="col-kode bold-italic-u">${escapeHtml(kodePaketKeg)}</td>
            <td class="col-uraian paket-indent">
              <span class="bold-italic-u">${escapeHtml(String(pkt.kode || '').replace(/\.$/, ''))}</span>
              <span class="paket-gap"></span>
              <span class="bold-italic-u">${escapeHtml(pkt.nama)}</span>
            </td>
            <td class="col-vol"></td>
            <td class="col-harga"></td>
            <td class="col-jml bold-italic-u">${formatSiskeudesNum(pkt.totalMenjadi)}</td>
          </tr>`;

        pkt.rekenings.forEach((r) => {
          if (r.showJenisHeader) {
            rowsHtml += `
              <tr class="row-jenis-awal">
                <td class="col-kode bold-italic">${escapeHtml(formatCodeDot(r.kodeJenis))}</td>
                <td class="col-uraian jenis-indent bold-italic">${escapeHtml(r.namaJenis)}</td>
                <td class="col-vol"></td>
                <td class="col-harga"></td>
                <td class="col-jml bold-italic">${formatSiskeudesNum(r.jenisTotalMenjadi)}</td>
              </tr>`;
          }

          rowsHtml += `
            <tr class="row-objek-awal">
              <td class="col-kode">${escapeHtml(formatCodeDot(r.kodeObjek))}</td>
              <td class="col-uraian objek-indent">${escapeHtml(r.namaObjek)}</td>
              <td class="col-vol dotted-b"></td>
              <td class="col-harga dotted-b"></td>
              <td class="col-jml dotted-b">${formatSiskeudesNum(r.totalMenjadi)}</td>
            </tr>`;

          r.items.forEach((it, idx) => {
            const isLast = idx === r.items.length - 1;
            rowsHtml += `
              <tr class="row-item-awal${isLast ? ' row-item-last' : ''}">
                <td class="col-kode"></td>
                <td class="col-uraian item-indent">
                  <div class="uraian-flex">
                    <span>${escapeHtml(formatCodeDot(it.kode))} &nbsp;${escapeHtml(it.uraian)}</span>
                    <span class="sumber-tag">${escapeHtml(it.sumber || keg.sumberCode || '')}</span>
                  </div>
                </td>
                <td class="col-vol">${escapeHtml(formatVolumeSiskeudes(it.volMenjadi, it.satuanMenjadi))}</td>
                <td class="col-harga">${formatSiskeudesNum(it.hargaMenjadi)}</td>
                <td class="col-jml">${formatSiskeudesNum(it.jmlMenjadi)}</td>
              </tr>`;
          });
        });
      });

      return `
        <div class="doc-sheet${pageIndex < totalEntries - 1 ? ' page-break' : ''}">
          <div class="sheet-body">
            <div class="outer-frame-awal">
              <div class="header-box-awal">
                <div class="header-title-awal">RENCANA ANGGARAN BIAYA (RAB)</div>
                <div class="header-title-awal">PEMERINTAH DESA ${escapeHtml(namaDesaUpper)} KECAMATAN ${escapeHtml(namaKecamatanUpper)}</div>
                <div class="header-title-awal">TAHUN ANGGARAN ${escapeHtml(tahun)}</div>
                <div class="jenis-row-awal">Jenis APBDes : &nbsp;&nbsp;APBDes Awal</div>
              </div>
              <div class="double-sep-band"></div>

              <div class="meta-box-awal">
                <table class="meta-table-awal">
                  <tr><td class="m-lbl">Bidang</td><td class="m-sep">:</td><td class="m-val">${escapeHtml(formatBidangDisplay(bid))}</td></tr>
                  <tr><td class="m-lbl">Sub Bidang</td><td class="m-sep">:</td><td class="m-val">${escapeHtml(formatSubBidangDisplay(rek, keg))}</td></tr>
                  <tr><td class="m-lbl">Kegiatan</td><td class="m-sep">:</td><td class="m-val">${escapeHtml(formatKegiatanDisplay(keg))}</td></tr>
                  <tr><td class="m-lbl">Waktu Pelaksanaan</td><td class="m-sep">:</td><td class="m-val">${escapeHtml(doc.waktuPelaksanaan || getWaktuPelaksanaanDefault(keg))}</td></tr>
                  <tr><td class="m-lbl">Output/Keluaran</td><td class="m-sep">:</td><td class="m-val">${escapeHtml(doc.output || '')}</td></tr>
                </table>
              </div>

              <table class="rab-table-awal">
                <thead>
                  <tr>
                    <th rowspan="2" style="width:10.5%;">KODE</th>
                    <th rowspan="2" style="width:48.5%;">U R A I A N</th>
                    <th colspan="3">ANGGARAN</th>
                  </tr>
                  <tr>
                    <th style="width:14%;">VOLUME</th>
                    <th style="width:13%;">HARGA SATUAN</th>
                    <th style="width:14%;">JUMLAH</th>
                  </tr>
                  <tr class="col-num-row-awal">
                    <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th>
                  </tr>
                </thead>
                <tbody>
                  ${rowsHtml}
                  <tr class="row-total-awal">
                    <td class="col-kode"></td>
                    <td class="total-label-center">JUMLAH (Rp)</td>
                    <td class="col-vol"></td>
                    <td class="col-harga"></td>
                    <td class="col-jml bold">${formatSiskeudesNum(doc.totalMenjadi)}</td>
                  </tr>
                </tbody>
              </table>

              <div class="sign-box-awal">
                <div class="sign-col-awal">
                  <div class="bold">Disetujui,</div>
                  <div class="bold sign-role-awal">KEPALA DESA</div>
                  <div class="sign-space-awal"></div>
                  <div class="bold">${escapeHtml(namaKades)}</div>
                </div>
                <div class="sign-col-awal">
                  <div class="bold">Telah Diverifikasi</div>
                  <div class="bold sign-role-awal">SEKRETARIS DESA</div>
                  <div class="sign-space-awal"></div>
                  <div class="bold">${escapeHtml(namaSekdes)}</div>
                </div>
                <div class="sign-col-awal">
                  <div class="bold">${escapeHtml(namaDesaUpper)}, ${escapeHtml(tglIndo)}</div>
                  <div class="bold sign-role-awal">Pelaksana Kegiatan Anggaran,</div>
                  <div class="sign-space-awal"></div>
                  <div class="bold">${escapeHtml(pkaName)}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="siskeudes-footer-awal">
            <div class="sf-left">
              <span class="sf-badge">Printed by Siskeudes</span>
              <span class="sf-time">${escapeHtml(printTimestamp)}</span>
            </div>
            <div class="sf-right-awal">Halaman ${pageIndex + 1}</div>
          </div>
        </div>`;
    }

    // ================== FORMAT Perubahan APBDes (PERSIS ADD.pdf — A4 LANDSCAPE 9 KOLOM) ==================
    rowsHtml += `
      <tr class="row-belanja">
        <td class="col-kode bold">5.</td>
        <td class="col-uraian bold">BELANJA</td>
        <td class="col-vol"></td>
        <td class="col-harga"></td>
        <td class="col-jml bold">${formatSiskeudesNum(doc.totalSemula)}</td>
        <td class="col-vol"></td>
        <td class="col-harga"></td>
        <td class="col-jml bold">${formatSiskeudesNum(doc.totalMenjadi)}</td>
        <td class="col-diff bold">${formatSiskeudesNum(doc.selisih)}</td>
      </tr>`;

    doc.pakets.forEach((pkt) => {
      rowsHtml += `
        <tr class="row-paket">
          <td class="col-kode">${escapeHtml(formatCodeDot(pkt.kode))}</td>
          <td class="col-uraian"><span class="u-line">${escapeHtml(pkt.nama)}</span></td>
          <td class="col-vol"></td>
          <td class="col-harga"></td>
          <td class="col-jml">${formatSiskeudesNum(pkt.totalSemula)}</td>
          <td class="col-vol"></td>
          <td class="col-harga"></td>
          <td class="col-jml">${formatSiskeudesNum(pkt.totalMenjadi)}</td>
          <td class="col-diff">${formatSiskeudesNum(pkt.selisih)}</td>
        </tr>`;

      pkt.rekenings.forEach((r) => {
        if (r.showJenisHeader) {
          rowsHtml += `
            <tr class="row-jenis">
              <td class="col-kode bold-italic">${escapeHtml(formatCodeDot(r.kodeJenis))}</td>
              <td class="col-uraian bold-italic">${escapeHtml(r.namaJenis)}</td>
              <td class="col-vol"></td>
              <td class="col-harga"></td>
              <td class="col-jml bold-italic">${formatSiskeudesNum(r.jenisTotalSemula)}</td>
              <td class="col-vol"></td>
              <td class="col-harga"></td>
              <td class="col-jml bold-italic">${formatSiskeudesNum(r.jenisTotalMenjadi)}</td>
              <td class="col-diff bold-italic">${formatSiskeudesNum(r.jenisSelisih)}</td>
            </tr>`;
        }

        rowsHtml += `
          <tr class="row-objek">
            <td class="col-kode">${escapeHtml(formatCodeDot(r.kodeObjek))}</td>
            <td class="col-uraian">${escapeHtml(r.namaObjek)}</td>
            <td class="col-vol"></td>
            <td class="col-harga"></td>
            <td class="col-jml">${formatSiskeudesNum(r.totalSemula)}</td>
            <td class="col-vol"></td>
            <td class="col-harga"></td>
            <td class="col-jml">${formatSiskeudesNum(r.totalMenjadi)}</td>
            <td class="col-diff">${formatSiskeudesNum(r.selisih)}</td>
          </tr>`;

        r.items.forEach((it, idx) => {
          const isLast = idx === r.items.length - 1;
          const uraianCell = `<div class="uraian-flex"><span>${escapeHtml(it.uraian)}</span><span class="sumber-tag">${escapeHtml(it.sumber || keg.sumberCode || '')}</span></div>`;
          rowsHtml += `
            <tr class="row-item${isLast ? ' row-item-last' : ''}">
              <td class="col-kode indent-item">${escapeHtml(formatCodeDot(it.kode))}</td>
              <td class="col-uraian">${uraianCell}</td>
              <td class="col-vol">${escapeHtml(formatVolumeSiskeudes(it.volSemula, it.satuanSemula))}</td>
              <td class="col-harga">${formatSiskeudesNum(it.hargaSemula)}</td>
              <td class="col-jml">${formatSiskeudesNum(it.jmlSemula)}</td>
              <td class="col-vol">${escapeHtml(formatVolumeSiskeudes(it.volMenjadi, it.satuanMenjadi))}</td>
              <td class="col-harga">${formatSiskeudesNum(it.hargaMenjadi)}</td>
              <td class="col-jml">${formatSiskeudesNum(it.jmlMenjadi)}</td>
              <td class="col-diff">${formatSiskeudesNum(it.selisih)}</td>
            </tr>`;
        });
      });
    });

    return `
      <div class="doc-sheet${pageIndex < totalEntries - 1 ? ' page-break' : ''}">
        <div class="outer-frame">
          <div class="header-box">
            <div class="header-title">PEMERINTAH DESA ${escapeHtml(namaDesaUpper)}</div>
            <div class="header-title">PERUBAHAN RENCANA ANGGARAN BIAYA</div>
            <div class="header-title">TAHUN ANGGARAN ${escapeHtml(tahun)}</div>
            <div class="jenis-row">Jenis APBDes : Perubahan APBDes</div>
          </div>

          <div class="meta-box">
            <table class="meta-table">
              <tr><td class="m-lbl">Bidang</td><td class="m-sep">:</td><td class="m-val bold">${escapeHtml(formatBidangDisplay(bid))}</td></tr>
              <tr><td class="m-lbl">Sub Bidang</td><td class="m-sep">:</td><td class="m-val">${escapeHtml(formatSubBidangDisplay(rek, keg))}</td></tr>
              <tr><td class="m-lbl">Kegiatan</td><td class="m-sep">:</td><td class="m-val">${escapeHtml(formatKegiatanDisplay(keg))}</td></tr>
              <tr><td class="m-lbl">Waktu Pelaksanaan</td><td class="m-sep">:</td><td class="m-val">${escapeHtml(doc.waktuPelaksanaan || getWaktuPelaksanaanDefault(keg))}</td></tr>
              <tr><td class="m-lbl">Output/Keluaran</td><td class="m-sep">:</td><td class="m-val">${escapeHtml(doc.output || '')}</td></tr>
            </table>
          </div>

          <table class="rab-table">
            <thead>
              <tr>
                <th rowspan="2" style="width:7.5%;">KODE</th>
                <th rowspan="2" style="width:32.5%;">U R A I A N</th>
                <th colspan="3">SEMULA</th>
                <th colspan="3">MENJADI</th>
                <th rowspan="2" style="width:10.5%;">BERTAMBAH /<br/>( BERKURANG )</th>
              </tr>
              <tr>
                <th style="width:7.5%;">VOLUME</th>
                <th style="width:8.5%;">HARGA SATUAN</th>
                <th style="width:9%;">JUMLAH (Rp)</th>
                <th style="width:7.5%;">VOLUME</th>
                <th style="width:8.5%;">HARGA SATUAN</th>
                <th style="width:8.5%;">JUMLAH (Rp)</th>
              </tr>
              <tr class="col-num-row">
                <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr class="row-total">
                <td colspan="4" class="total-label">JUMLAH (Rp)</td>
                <td class="col-jml bold">${formatSiskeudesNum(doc.totalSemula)}</td>
                <td colspan="2"></td>
                <td class="col-jml bold">${formatSiskeudesNum(doc.totalMenjadi)}</td>
                <td class="col-diff bold">${formatSiskeudesNum(doc.selisih)}</td>
              </tr>
            </tbody>
          </table>

          <div class="sign-box">
            <div class="sign-col">
              <div>Mengesahkan,</div>
              <div class="sign-role">KEPALA DESA</div>
              <div class="sign-space"></div>
              <div class="sign-name">${escapeHtml(namaKades)}</div>
            </div>
            <div class="sign-col">
              <div>Telah Diverifikasi</div>
              <div class="sign-role">SEKRETARIS DESA</div>
              <div class="sign-space"></div>
              <div class="sign-name">${escapeHtml(namaSekdes)}</div>
            </div>
            <div class="sign-col">
              <div>${escapeHtml(namaDesaUpper)}, ${escapeHtml(tglIndo)}</div>
              <div class="sign-role">Pelaksana Kegiatan Anggaran,</div>
              <div class="sign-space"></div>
              <div class="sign-name">${escapeHtml(pkaName)}</div>
            </div>
          </div>
        </div>

        <div class="siskeudes-footer">
          <div class="sf-left">
            <span class="sf-badge">Printed by Siskeudes</span>
            <span class="sf-time">${escapeHtml(printTimestamp)}</span>
          </div>
          <div class="sf-right">Halaman ${pageIndex + 1}</div>
        </div>
      </div>`;
  };

  const handlePrintDocs = (printAll) => {
    const targets = printAll
      ? filteredKegiatan.map((k) => getComputedEntry(k)).filter(Boolean)
      : activeEntry
      ? [activeEntry]
      : [];

    if (targets.length === 0) {
      window.alert('Tidak ada kegiatan untuk dicetak.');
      return;
    }

    const printTimestamp = formatTimestampSiskeudes();
    const pagesHtml = targets
      .map((entry, idx) => buildSingleEntryPrintHtml(entry, idx, targets.length, printTimestamp))
      .join('');

    const judulWindow = isPerubahan
      ? `PERUBAHAN RENCANA ANGGARAN BIAYA - Desa ${namaDesaUpper} TA ${tahun}`
      : `RENCANA ANGGARAN BIAYA (RAB) - Desa ${namaDesaUpper} TA ${tahun}`;

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(judulWindow)}</title>
<style>
  @page { size: ${isPerubahan ? 'A4 landscape' : 'A4 portrait'}; margin: ${isPerubahan ? '10mm 11mm' : '11mm 13mm'}; }
  * { box-sizing: border-box; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    color: #000;
    margin: 0;
    padding: 0;
    font-size: ${isPerubahan ? '9pt' : '8.5pt'};
    line-height: 1.32;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .doc-sheet {
    width: 100%;
    ${!isPerubahan ? 'min-height: 268mm; display: flex; flex-direction: column; justify-content: space-between;' : ''}
  }
  .sheet-body { width: 100%; }
  .page-break { page-break-after: always; }

  /* ===== STYLE APBDes AWAL (PERSIS Report.pdf A4 PORTRAIT) ===== */
  .outer-frame-awal {
    border: 1.4px solid #000;
    width: 100%;
  }
  .header-box-awal {
    text-align: center;
    padding: 8px 10px 5px;
    border-bottom: 1.2px solid #000;
  }
  .header-title-awal {
    font-size: 10.5pt;
    font-weight: 700;
    line-height: 1.45;
  }
  .jenis-row-awal {
    text-align: left;
    font-size: 9pt;
    font-weight: 700;
    margin-top: 4px;
  }
  .double-sep-band {
    height: 11px;
    border-bottom: 1.4px solid #000;
  }
  .meta-box-awal {
    padding: 6px 14px 8px;
    border-bottom: 1.4px solid #000;
  }
  .meta-table-awal {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.5pt;
    font-weight: 700;
  }
  .meta-table-awal td { padding: 2px 2px; vertical-align: top; }
  .m-lbl { width: 128px; }
  .m-sep { width: 14px; text-align: center; }
  .m-val { width: auto; }

  .rab-table-awal {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 8.2pt;
  }
  .rab-table-awal th {
    border-right: 1.2px solid #000;
    border-bottom: 1.2px solid #000;
    padding: 4px 4px;
    text-align: center;
    vertical-align: middle;
    font-weight: 700;
  }
  .rab-table-awal th:last-child { border-right: none; }
  .col-num-row-awal th {
    padding: 3px 4px;
    font-size: 8.2pt;
    border-bottom: 1.4px solid #000;
  }
  .rab-table-awal td {
    border-right: 1.2px solid #000;
    padding: 2.5px 6px;
    vertical-align: top;
    word-wrap: break-word;
  }
  .rab-table-awal td:last-child { border-right: none; }
  .row-paket-awal td { padding-top: 4px; padding-bottom: 7px; }
  .row-paket-sep td:not(:first-child) { border-top: 1.2px solid #000; padding-top: 5px; }
  .row-paket-sep td:first-child { padding-top: 5px; }
  .paket-indent { padding-left: 14px !important; }
  .paket-gap { display: inline-block; width: 6px; }
  .row-jenis-awal td { padding-top: 3px; padding-bottom: 3px; }
  .jenis-indent { padding-left: 24px !important; }
  .row-objek-awal td { padding-top: 2px; padding-bottom: 3px; }
  .objek-indent { padding-left: 32px !important; }
  .dotted-b { border-bottom: 1px dotted #000 !important; }
  .row-item-awal td { padding-top: 3px; padding-bottom: 2px; }
  .item-indent { padding-left: 42px !important; }
  .row-total-awal td {
    border-top: 1.4px solid #000;
    border-bottom: 1.4px solid #000;
    padding: 5px 6px;
    font-weight: 700;
  }
  .total-label-center { text-align: center; font-weight: 700; }

  .sign-box-awal {
    display: flex;
    width: 100%;
    text-align: center;
    font-size: 8.3pt;
    page-break-inside: avoid;
  }
  .sign-col-awal {
    flex: 1;
    padding: 10px 8px 8px;
    border-right: 1.2px solid #000;
  }
  .sign-col-awal:last-child { border-right: none; }
  .sign-role-awal { margin-top: 3px; }
  .sign-space-awal { height: 42px; }

  .siskeudes-footer-awal {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 14px;
    padding-top: 4px;
    border-top: 1px solid #000;
    font-size: 8pt;
  }
  .sf-right-awal { color: #000; }

  /* ===== STYLE PERUBAHAN APBDes (PERSIS ADD.pdf A4 LANDSCAPE) ===== */
  .outer-frame { border: 1.4px solid #000; width: 100%; }
  .header-box { text-align: center; padding: 8px 10px 4px; border-bottom: 1.2px solid #000; }
  .header-title { font-size: 11.5pt; font-weight: 700; letter-spacing: 0.2px; line-height: 1.32; }
  .jenis-row { text-align: left; font-size: 8.5pt; margin-top: 6px; }
  .meta-box { padding: 6px 10px; border-bottom: 1.2px solid #000; }
  .meta-table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
  .meta-table td { padding: 1.5px 2px; vertical-align: top; }
  .rab-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 8.2pt; }
  .rab-table th { border-right: 1px solid #000; border-bottom: 1px solid #000; padding: 4px; text-align: center; vertical-align: middle; font-weight: 700; }
  .rab-table th:last-child { border-right: none; }
  .col-num-row th { padding: 2px 4px; font-size: 7.8pt; border-bottom: 1.2px solid #000; }
  .rab-table td { border-right: 1px solid #000; padding: 2.5px 5px; vertical-align: top; word-wrap: break-word; }
  .rab-table td:last-child { border-right: none; }
  .indent-item { padding-left: 16px !important; }
  .row-paket td { padding-top: 4px; }
  .row-objek td { border-bottom: 1px dotted #000; padding-bottom: 3px; }
  .row-item td { padding-top: 2px; padding-bottom: 2px; }
  .row-total td { border-top: 1.2px solid #000; border-bottom: 1.2px solid #000; padding: 4px 5px; font-weight: 700; }
  .total-label { text-align: right; padding-right: 10px !important; }
  .sign-box { display: flex; justify-content: space-between; padding: 14px 20px; text-align: center; font-size: 8.5pt; page-break-inside: avoid; }
  .sign-col { width: 32%; }
  .sign-role { font-weight: 400; margin-top: 2px; }
  .sign-space { height: 54px; }
  .sign-name { font-weight: 700; text-decoration: underline; text-transform: uppercase; }
  .siskeudes-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 4px; font-size: 7.5pt; }
  .sf-right { font-style: italic; }

  /* ===== COMMON HELPERS ===== */
  .col-kode { text-align: left; white-space: nowrap; }
  .col-uraian { text-align: left; }
  .col-vol { text-align: right; white-space: nowrap; }
  .col-harga, .col-jml, .col-diff { text-align: right; white-space: nowrap; }
  .bold { font-weight: 700; }
  .bold-italic { font-weight: 700; font-style: italic; }
  .bold-italic-u { font-weight: 700; font-style: italic; text-decoration: underline; }
  .u-line { text-decoration: underline; }
  .row-belanja td { padding-top: 4px; padding-bottom: 4px; }
  .row-item-last td { padding-bottom: 6px; }
  .uraian-flex { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
  .sumber-tag { flex-shrink: 0; font-weight: 400; padding-left: 6px; }
  .sf-left { display: flex; align-items: center; gap: 10px; }
  .sf-badge { background: #000; color: #fff; font-weight: 700; padding: 1.5px 10px; font-size: 7.5pt; letter-spacing: 0.2px; }
  .sf-time { color: #000; }
</style>
</head>
<body>
  ${pagesHtml}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`;

    const win = window.open('', '_blank', isPerubahan ? 'width=1200,height=820' : 'width=900,height=1000');
    if (!win) {
      window.alert('Popup cetak diblokir browser. Izinkan popup untuk mencetak RAB/RPD.');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <div className="space-y-5">
      {/* Toolbar Kontrol & Filter */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 space-y-4 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base md:text-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="p-1.5 bg-[#3f6ad8] rounded-lg text-white">
                <Icons.Laporan />
              </span>
              <span>Cetak RPD / RAB Format Resmi Siskeudes</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Format resmi Siskeudes BPKP: <strong>APBDes Awal (A4 Portrait — persis Report.pdf)</strong> &amp; <strong>Perubahan APBDes (A4 Landscape 9 Kolom)</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Toggle Jenis APBDes */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setJenisApbdes('awal')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  !isPerubahan ? 'bg-[#3f6ad8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                APBDes Awal (Portrait 5 Kolom)
              </button>
              <button
                type="button"
                onClick={() => setJenisApbdes('perubahan')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  isPerubahan ? 'bg-[#3f6ad8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                Perubahan APBDes (Landscape 9 Kolom)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              disabled={!selectedKegiatan}
              className={`px-3 py-2 rounded-lg text-xs font-bold border transition-all disabled:opacity-40 ${
                editMode
                  ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {editMode ? '✓ Selesai Edit Rincian' : '✏️ Edit Rincian RAB'}
            </button>

            <button
              type="button"
              onClick={() => handlePrintDocs(false)}
              disabled={!activeEntry}
              className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#3f6ad8] hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition-all disabled:opacity-40"
            >
              <Icons.Print /> <span>Cetak Kegiatan Ini</span>
            </button>

            <button
              type="button"
              onClick={() => handlePrintDocs(true)}
              disabled={filteredKegiatan.length === 0}
              className="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xs flex items-center gap-1.5 transition-all disabled:opacity-40"
            >
              <Icons.Print /> <span>Cetak Semua ({filteredKegiatan.length} Keg)</span>
            </button>
          </div>
        </div>

        {/* Filter Baris 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Filter Sumber Dana</label>
            <select
              value={filterSumber}
              onChange={(e) => setFilterSumber(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none focus:border-[#3f6ad8]"
            >
              <option value="">Semua Sumber Dana</option>
              {sumberDanaList.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} — {s.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Filter Bidang</label>
            <select
              value={filterBidang}
              onChange={(e) => setFilterBidang(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none focus:border-[#3f6ad8]"
            >
              <option value="">Semua Bidang</option>
              {bidangList.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} — {b.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Filter PKA / Pelaksana</label>
            <select
              value={filterPka}
              onChange={(e) => setFilterPka(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none focus:border-[#3f6ad8]"
            >
              <option value="">Semua Pelaksana (PKA)</option>
              {pelaksanaList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama} {p.jabatan ? `(${p.jabatan})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Tanggal Cetak / Pengesahan</label>
            <input
              type="date"
              value={tanggalCetak}
              onChange={(e) => setTanggalCetak(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none focus:border-[#3f6ad8]"
            />
          </div>
        </div>

        {/* Pemilih Kegiatan Aktif */}
        <div className="flex flex-col md:flex-row md:items-end gap-3 pt-1">
          <div className="flex-1">
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Pilih Kegiatan untuk Pratinjau / Edit Rincian ({filteredKegiatan.length} kegiatan sesuai filter)
            </label>
            <select
              value={selectedKegiatan?.id || ''}
              onChange={(e) => setSelectedKegiatanId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-blue-50/60 border border-blue-200 rounded-lg font-bold text-slate-800 focus:outline-none focus:border-[#3f6ad8]"
            >
              {filteredKegiatan.length === 0 ? (
                <option value="">Tidak ada kegiatan sesuai filter</option>
              ) : (
                filteredKegiatan.map((k, idx) => (
                  <option key={k.id} value={k.id}>
                    {idx + 1}. [{k.code || '-'}] {k.nama} ({k.sumberCode}) — Rp {(Number(k.pagu) || 0).toLocaleString('id-ID')}
                  </option>
                ))
              )}
            </select>
          </div>

          {selectedKegiatan && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const idx = filteredKegiatan.findIndex((k) => String(k.id) === String(selectedKegiatan.id));
                  if (idx > 0) setSelectedKegiatanId(String(filteredKegiatan[idx - 1].id));
                }}
                disabled={filteredKegiatan.findIndex((k) => String(k.id) === String(selectedKegiatan.id)) <= 0}
                className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40"
              >
                ← Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = filteredKegiatan.findIndex((k) => String(k.id) === String(selectedKegiatan.id));
                  if (idx < filteredKegiatan.length - 1) setSelectedKegiatanId(String(filteredKegiatan[idx + 1].id));
                }}
                disabled={
                  filteredKegiatan.findIndex((k) => String(k.id) === String(selectedKegiatan.id)) >=
                  filteredKegiatan.length - 1
                }
                className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40"
              >
                Berikutnya →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Panel Editor Inline Rincian RAB */}
      {editMode && activeEntry && (
        <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-5 space-y-4 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
            <div>
              <h3 className="text-sm font-bold text-amber-950">Editor Rincian RAB: {activeEntry.keg.nama}</h3>
              <p className="text-[11px] text-amber-800">
                Perubahan otomatis tersimpan di browser untuk TA {tahun}. Pagu APBDes tercatat:{' '}
                <strong className="font-mono">Rp {(Number(activeEntry.keg.pagu) || 0).toLocaleString('id-ID')}</strong> | Total RAB:{' '}
                <strong className="font-mono">Rp {Math.round(activeEntry.doc.totalMenjadi).toLocaleString('id-ID')}</strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isPerubahan && (
                <button
                  type="button"
                  onClick={handleSyncSemulaToMenjadi}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-amber-300 text-amber-900 hover:bg-amber-100"
                >
                  Samakan Semula = Menjadi
                </button>
              )}
              <button
                type="button"
                onClick={handleAddPaket}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#3ac47d] hover:bg-emerald-600 text-white"
              >
                + Tambah Paket
              </button>
              <button
                type="button"
                onClick={handleResetActiveDoc}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
              >
                Reset Default
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-amber-900 mb-1">Waktu Pelaksanaan</label>
              <input
                type="text"
                value={activeEntry.doc.waktuPelaksanaan || ''}
                onChange={(e) =>
                  updateActiveDoc((doc) => {
                    doc.waktuPelaksanaan = e.target.value;
                    return doc;
                  })
                }
                placeholder="Contoh: 12 Bulan"
                className="w-full px-3 py-1.5 text-xs bg-white border border-amber-200 rounded-lg font-semibold"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold uppercase text-amber-900 mb-1">Output / Keluaran</label>
              <input
                type="text"
                value={activeEntry.doc.output || ''}
                onChange={(e) =>
                  updateActiveDoc((doc) => {
                    doc.output = e.target.value;
                    return doc;
                  })
                }
                placeholder="Contoh: terbayarnya Siltap dan tunjangan Kepala Desa"
                className="w-full px-3 py-1.5 text-xs bg-white border border-amber-200 rounded-lg font-semibold"
              />
            </div>
          </div>

          <div className="space-y-4">
            {activeEntry.doc.pakets.map((pkt, pktIdx) => (
              <div key={pkt.id || pktIdx} className="bg-white rounded-xl border border-amber-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Paket</span>
                  <input
                    type="text"
                    value={pkt.kode}
                    onChange={(e) =>
                      updateActiveDoc((doc) => {
                        doc.pakets[pktIdx].kode = e.target.value;
                        return doc;
                      })
                    }
                    className="w-14 px-2 py-1 text-xs border border-slate-200 rounded font-mono font-bold"
                  />
                  <input
                    type="text"
                    value={pkt.nama}
                    onChange={(e) =>
                      updateActiveDoc((doc) => {
                        doc.pakets[pktIdx].nama = e.target.value;
                        return doc;
                      })
                    }
                    className="flex-1 min-w-[200px] px-2.5 py-1 text-xs border border-slate-200 rounded font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddRekening(pktIdx)}
                    className="px-2.5 py-1 rounded text-[11px] font-bold bg-blue-50 text-[#3f6ad8] hover:bg-blue-100"
                  >
                    + Rekening
                  </button>
                  {activeEntry.doc.pakets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePaket(pktIdx)}
                      className="px-2 py-1 rounded text-[11px] font-bold bg-rose-50 text-rose-600 hover:bg-rose-100"
                    >
                      Hapus Paket
                    </button>
                  )}
                </div>

                {pkt.rekenings.map((r, rekIdx) => (
                  <div key={r.id || rekIdx} className="bg-slate-50/70 rounded-lg border border-slate-200/80 p-3 space-y-2.5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={r.kodeJenis}
                          onChange={(e) =>
                            updateActiveDoc((doc) => {
                              doc.pakets[pktIdx].rekenings[rekIdx].kodeJenis = e.target.value;
                              return doc;
                            })
                          }
                          placeholder="5.1.1"
                          className="w-20 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded font-mono font-bold"
                        />
                        <input
                          type="text"
                          value={r.namaJenis}
                          onChange={(e) =>
                            updateActiveDoc((doc) => {
                              doc.pakets[pktIdx].rekenings[rekIdx].namaJenis = e.target.value;
                              return doc;
                            })
                          }
                          placeholder="Rekening Jenis (mis. Penghasilan Tetap dan Tunjangan Kepala Desa)"
                          className="flex-1 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded italic font-semibold"
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={r.kodeObjek}
                          onChange={(e) =>
                            updateActiveDoc((doc) => {
                              doc.pakets[pktIdx].rekenings[rekIdx].kodeObjek = e.target.value;
                              return doc;
                            })
                          }
                          placeholder="5.1.1.01"
                          className="w-24 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded font-mono"
                        />
                        <input
                          type="text"
                          value={r.namaObjek}
                          onChange={(e) =>
                            updateActiveDoc((doc) => {
                              doc.pakets[pktIdx].rekenings[rekIdx].namaObjek = e.target.value;
                              return doc;
                            })
                          }
                          placeholder="Rekening Objek (mis. Penghasilan Tetap Kepala Desa)"
                          className="flex-1 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded"
                        />
                        {pkt.rekenings.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveRekening(pktIdx, rekIdx)}
                            className="px-2 py-1 rounded text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                            title="Hapus Rekening"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-[11px] border-collapse">
                        <thead>
                          <tr className="text-slate-500 text-left border-b border-slate-200">
                            <th className="py-1 pr-1 w-12">No</th>
                            <th className="py-1 pr-1 min-w-[180px]">Uraian Rincian</th>
                            <th className="py-1 pr-1 w-16">Sumber</th>
                            {isPerubahan && (
                              <>
                                <th className="py-1 pr-1 w-16">Vol Sem</th>
                                <th className="py-1 pr-1 w-24">Sat Sem</th>
                                <th className="py-1 pr-1 w-28">Harga Sem</th>
                              </>
                            )}
                            <th className="py-1 pr-1 w-16">{isPerubahan ? 'Vol Mjd' : 'Volume'}</th>
                            <th className="py-1 pr-1 w-24">{isPerubahan ? 'Sat Mjd' : 'Satuan'}</th>
                            <th className="py-1 pr-1 w-28">{isPerubahan ? 'Harga Mjd' : 'Harga Satuan'}</th>
                            <th className="py-1 w-8"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {r.items.map((it, itmIdx) => (
                            <tr key={it.id || itmIdx} className="border-b border-slate-100">
                              <td className="py-1 pr-1">
                                <input
                                  type="text"
                                  value={it.kode}
                                  onChange={(e) =>
                                    updateActiveDoc((doc) => {
                                      doc.pakets[pktIdx].rekenings[rekIdx].items[itmIdx].kode = e.target.value;
                                      return doc;
                                    })
                                  }
                                  className="w-full px-1.5 py-1 bg-white border border-slate-200 rounded font-mono"
                                />
                              </td>
                              <td className="py-1 pr-1">
                                <input
                                  type="text"
                                  value={it.uraian}
                                  onChange={(e) =>
                                    updateActiveDoc((doc) => {
                                      doc.pakets[pktIdx].rekenings[rekIdx].items[itmIdx].uraian = e.target.value;
                                      return doc;
                                    })
                                  }
                                  className="w-full px-2 py-1 bg-white border border-slate-200 rounded"
                                />
                              </td>
                              <td className="py-1 pr-1">
                                <input
                                  type="text"
                                  value={it.sumber}
                                  onChange={(e) =>
                                    updateActiveDoc((doc) => {
                                      doc.pakets[pktIdx].rekenings[rekIdx].items[itmIdx].sumber = e.target.value;
                                      return doc;
                                    })
                                  }
                                  className="w-full px-1.5 py-1 bg-white border border-slate-200 rounded font-mono uppercase text-center"
                                />
                              </td>
                              {isPerubahan && (
                                <>
                                  <td className="py-1 pr-1">
                                    <input
                                      type="number"
                                      step="any"
                                      value={it.volSemula}
                                      onChange={(e) =>
                                        updateActiveDoc((doc) => {
                                          doc.pakets[pktIdx].rekenings[rekIdx].items[itmIdx].volSemula = Number(e.target.value) || 0;
                                          return doc;
                                        })
                                      }
                                      className="w-full px-1.5 py-1 bg-white border border-slate-200 rounded font-mono text-right"
                                    />
                                  </td>
                                  <td className="py-1 pr-1">
                                    <input
                                      type="text"
                                      value={it.satuanSemula}
                                      onChange={(e) =>
                                        updateActiveDoc((doc) => {
                                          doc.pakets[pktIdx].rekenings[rekIdx].items[itmIdx].satuanSemula = e.target.value;
                                          return doc;
                                        })
                                      }
                                      className="w-full px-1.5 py-1 bg-white border border-slate-200 rounded"
                                    />
                                  </td>
                                  <td className="py-1 pr-1">
                                    <input
                                      type="number"
                                      step="any"
                                      value={it.hargaSemula}
                                      onChange={(e) =>
                                        updateActiveDoc((doc) => {
                                          doc.pakets[pktIdx].rekenings[rekIdx].items[itmIdx].hargaSemula = Number(e.target.value) || 0;
                                          return doc;
                                        })
                                      }
                                      className="w-full px-1.5 py-1 bg-white border border-slate-200 rounded font-mono text-right"
                                    />
                                  </td>
                                </>
                              )}
                              <td className="py-1 pr-1">
                                <input
                                  type="number"
                                  step="any"
                                  value={it.volMenjadi}
                                  onChange={(e) =>
                                    updateActiveDoc((doc) => {
                                      doc.pakets[pktIdx].rekenings[rekIdx].items[itmIdx].volMenjadi = Number(e.target.value) || 0;
                                      return doc;
                                    })
                                  }
                                  className="w-full px-1.5 py-1 bg-white border border-blue-200 rounded font-mono text-right"
                                />
                              </td>
                              <td className="py-1 pr-1">
                                <input
                                  type="text"
                                  value={it.satuanMenjadi}
                                  onChange={(e) =>
                                    updateActiveDoc((doc) => {
                                      doc.pakets[pktIdx].rekenings[rekIdx].items[itmIdx].satuanMenjadi = e.target.value;
                                      return doc;
                                    })
                                  }
                                  className="w-full px-1.5 py-1 bg-white border border-blue-200 rounded"
                                />
                              </td>
                              <td className="py-1 pr-1">
                                <input
                                  type="number"
                                  step="any"
                                  value={it.hargaMenjadi}
                                  onChange={(e) =>
                                    updateActiveDoc((doc) => {
                                      doc.pakets[pktIdx].rekenings[rekIdx].items[itmIdx].hargaMenjadi = Number(e.target.value) || 0;
                                      return doc;
                                    })
                                  }
                                  className="w-full px-1.5 py-1 bg-white border border-blue-200 rounded font-mono text-right"
                                />
                              </td>
                              <td className="py-1 text-center">
                                {r.items.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveItem(pktIdx, rekIdx, itmIdx)}
                                    className="text-rose-500 hover:text-rose-700 font-bold px-1"
                                    title="Hapus Item"
                                  >
                                    ✕
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddItem(pktIdx, rekIdx)}
                      className="text-[11px] font-bold text-[#3f6ad8] hover:underline"
                    >
                      + Tambah Baris Rincian
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRATINJAU DOKUMEN RESMI SISKEUDES */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4 md:p-7 overflow-x-auto">
        {!activeEntry ? (
          <div className="py-16 text-center text-slate-400 font-semibold text-sm">
            Belum ada data kegiatan pada filter yang dipilih.
          </div>
        ) : !isPerubahan ? (
          /* ================= PRATINJAU APBDes AWAL (PERSIS Report.pdf — PORTRAIT 5 KOLOM) ================= */
          <div
            className="max-w-[820px] min-w-[720px] mx-auto text-black"
            style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
          >
            <div className="border-[1.5px] border-black">
              {/* Kop Header Persis Report.pdf */}
              <div className="text-center px-4 pt-3 pb-1.5 border-b-[1.5px] border-black">
                <div className="text-[13.5px] font-bold leading-relaxed">RENCANA ANGGARAN BIAYA (RAB)</div>
                <div className="text-[13.5px] font-bold leading-relaxed">
                  PEMERINTAH DESA {namaDesaUpper} KECAMATAN {namaKecamatanUpper}
                </div>
                <div className="text-[13.5px] font-bold leading-relaxed">TAHUN ANGGARAN {tahun}</div>
                <div className="text-left text-[12px] font-bold mt-1.5">
                  Jenis APBDes : &nbsp;&nbsp;APBDes Awal
                </div>
              </div>

              {/* Strip Garis Ganda Pemisah */}
              <div className="h-3 border-b-[1.5px] border-black"></div>

              {/* Blok Metadata 5 Baris (Semua Bold persis Report.pdf) */}
              <div className="px-5 py-2.5 border-b-[1.5px] border-black text-[11.5px] font-bold">
                <table className="w-full border-collapse">
                  <tbody>
                    <tr>
                      <td className="w-36 py-0.5 align-top">Bidang</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 align-top">{formatBidangDisplay(activeEntry.bid)}</td>
                    </tr>
                    <tr>
                      <td className="w-36 py-0.5 align-top">Sub Bidang</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 align-top">{formatSubBidangDisplay(activeEntry.rek, activeEntry.keg)}</td>
                    </tr>
                    <tr>
                      <td className="w-36 py-0.5 align-top">Kegiatan</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 align-top">{formatKegiatanDisplay(activeEntry.keg)}</td>
                    </tr>
                    <tr>
                      <td className="w-36 py-0.5 align-top">Waktu Pelaksanaan</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 align-top">
                        {activeEntry.doc.waktuPelaksanaan || getWaktuPelaksanaanDefault(activeEntry.keg)}
                      </td>
                    </tr>
                    <tr>
                      <td className="w-36 py-0.5 align-top">Output/Keluaran</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 align-top">{activeEntry.doc.output || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Tabel 5 Kolom dengan Header ANGGARAN (persis Report.pdf) */}
              <table className="w-full border-collapse text-[11px] table-fixed">
                <thead>
                  <tr>
                    <th rowSpan={2} className="border-r-[1.2px] border-b-[1.2px] border-black py-1.5 px-1.5 text-center font-bold w-[10.5%]">
                      KODE
                    </th>
                    <th rowSpan={2} className="border-r-[1.2px] border-b-[1.2px] border-black py-1.5 px-1.5 text-center font-bold w-[48.5%]">
                      U R A I A N
                    </th>
                    <th colSpan={3} className="border-b-[1.2px] border-black py-1 px-1 text-center font-bold">
                      ANGGARAN
                    </th>
                  </tr>
                  <tr>
                    <th className="border-r-[1.2px] border-b-[1.2px] border-black py-1 px-1 text-center font-bold w-[14%]">
                      VOLUME
                    </th>
                    <th className="border-r-[1.2px] border-b-[1.2px] border-black py-1 px-1 text-center font-bold w-[13%]">
                      HARGA SATUAN
                    </th>
                    <th className="border-b-[1.2px] border-black py-1 px-1 text-center font-bold w-[14%]">
                      JUMLAH
                    </th>
                  </tr>
                  <tr className="text-[11px]">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <th
                        key={n}
                        className={`border-b-[1.5px] border-black py-0.5 text-center font-bold ${
                          n < 5 ? 'border-r-[1.2px]' : ''
                        }`}
                      >
                        {n}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Baris 5. BELANJA */}
                  <tr className="font-bold">
                    <td className="border-r-[1.2px] border-black px-2 pt-1.5 pb-1 align-top">5.</td>
                    <td className="border-r-[1.2px] border-black px-2 pt-1.5 pb-1 align-top">BELANJA</td>
                    <td className="border-r-[1.2px] border-black px-1.5 pt-1.5 pb-1"></td>
                    <td className="border-r-[1.2px] border-black px-1.5 pt-1.5 pb-1"></td>
                    <td className="px-2 pt-1.5 pb-1 text-right whitespace-nowrap">
                      {formatSiskeudesNum(activeEntry.doc.totalMenjadi)}
                    </td>
                  </tr>

                  {activeEntry.doc.pakets.map((pkt, pktIdx) => (
                    <React.Fragment key={pkt.id || pktIdx}>
                      {/* Baris Paket: 1.01.01 | 01 Penghasilan Tetap... | 55.800.000,00 (bold italic underline) */}
                      <tr>
                        <td className="border-r-[1.2px] border-black px-2 pt-1.5 pb-2 align-top font-bold italic underline">
                          {formatKodePaketKegiatan(activeEntry.keg)}
                        </td>
                        <td
                          className={`border-r-[1.2px] border-black pl-4 pr-2 pt-1.5 pb-2 align-top font-bold italic underline ${
                            pktIdx > 0 ? 'border-t-[1.2px]' : ''
                          }`}
                        >
                          {String(pkt.kode || '').replace(/\.$/, '')}&nbsp;&nbsp;{pkt.nama}
                        </td>
                        <td className={`border-r-[1.2px] border-black px-1.5 pt-1.5 pb-2 ${pktIdx > 0 ? 'border-t-[1.2px]' : ''}`}></td>
                        <td className={`border-r-[1.2px] border-black px-1.5 pt-1.5 pb-2 ${pktIdx > 0 ? 'border-t-[1.2px]' : ''}`}></td>
                        <td
                          className={`px-2 pt-1.5 pb-2 text-right whitespace-nowrap font-bold italic underline ${
                            pktIdx > 0 ? 'border-t-[1.2px] border-black' : ''
                          }`}
                        >
                          {formatSiskeudesNum(pkt.totalMenjadi)}
                        </td>
                      </tr>

                      {pkt.rekenings.map((r, rekIdx) => (
                        <React.Fragment key={r.id || rekIdx}>
                          {/* Baris Jenis 5.1.1. (bold italic) */}
                          {r.showJenisHeader && (
                            <tr className="font-bold italic">
                              <td className="border-r-[1.2px] border-black px-2 py-1 align-top">
                                {formatCodeDot(r.kodeJenis)}
                              </td>
                              <td className="border-r-[1.2px] border-black pl-7 pr-2 py-1 align-top">{r.namaJenis}</td>
                              <td className="border-r-[1.2px] border-black px-1.5 py-1"></td>
                              <td className="border-r-[1.2px] border-black px-1.5 py-1"></td>
                              <td className="px-2 py-1 text-right whitespace-nowrap">
                                {formatSiskeudesNum(r.jenisTotalMenjadi)}
                              </td>
                            </tr>
                          )}

                          {/* Baris Objek 5.1.1.01. + garis titik-titik hanya pada kolom 3, 4, 5 */}
                          <tr>
                            <td className="border-r-[1.2px] border-black px-2 py-1 align-top">
                              {formatCodeDot(r.kodeObjek)}
                            </td>
                            <td className="border-r-[1.2px] border-black pl-9 pr-2 py-1 align-top">{r.namaObjek}</td>
                            <td className="border-r-[1.2px] border-b border-dotted border-black px-1.5 py-1"></td>
                            <td className="border-r-[1.2px] border-b border-dotted border-black px-1.5 py-1"></td>
                            <td className="border-b border-dotted border-black px-2 py-1 text-right whitespace-nowrap">
                              {formatSiskeudesNum(r.totalMenjadi)}
                            </td>
                          </tr>

                          {/* Baris Item Rincian (kolom 1 kosong, nomor 01. masuk kolom 2 menjorok) */}
                          {r.items.map((it, itmIdx) => (
                            <tr key={it.id || itmIdx}>
                              <td className="border-r-[1.2px] border-black px-2 py-1 align-top"></td>
                              <td className="border-r-[1.2px] border-black pl-12 pr-2 py-1 align-top">
                                <div className="flex items-start justify-between gap-2">
                                  <span>
                                    {formatCodeDot(it.kode)}&nbsp;&nbsp;{it.uraian}
                                  </span>
                                  <span className="shrink-0 pl-2">{it.sumber || activeEntry.keg.sumberCode || ''}</span>
                                </div>
                              </td>
                              <td className="border-r-[1.2px] border-black px-2 py-1 text-right align-top whitespace-nowrap">
                                {formatVolumeSiskeudes(it.volMenjadi, it.satuanMenjadi)}
                              </td>
                              <td className="border-r-[1.2px] border-black px-2 py-1 text-right align-top whitespace-nowrap">
                                {formatSiskeudesNum(it.hargaMenjadi)}
                              </td>
                              <td className="px-2 py-1 text-right align-top whitespace-nowrap">
                                {formatSiskeudesNum(it.jmlMenjadi)}
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </React.Fragment>
                  ))}

                  {/* Baris Total JUMLAH (Rp) */}
                  <tr className="border-t-[1.5px] border-b-[1.5px] border-black font-bold">
                    <td className="border-r-[1.2px] border-black px-2 py-1.5"></td>
                    <td className="border-r-[1.2px] border-black px-2 py-1.5 text-center">JUMLAH (Rp)</td>
                    <td className="border-r-[1.2px] border-black px-2 py-1.5"></td>
                    <td className="border-r-[1.2px] border-black px-2 py-1.5"></td>
                    <td className="px-2 py-1.5 text-right whitespace-nowrap">
                      {formatSiskeudesNum(activeEntry.doc.totalMenjadi)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Blok Tanda Tangan 3 Kolom Berkotak (Persis Report.pdf) */}
              <div className="grid grid-cols-3 text-center text-[11px] font-bold">
                <div className="border-r-[1.2px] border-black px-3 py-3">
                  <div>Disetujui,</div>
                  <div className="mt-1">KEPALA DESA</div>
                  <div className="h-12"></div>
                  <div className="uppercase">{namaKades}</div>
                </div>
                <div className="border-r-[1.2px] border-black px-3 py-3">
                  <div>Telah Diverifikasi</div>
                  <div className="mt-1">SEKRETARIS DESA</div>
                  <div className="h-12"></div>
                  <div className="uppercase">{namaSekdes}</div>
                </div>
                <div className="px-3 py-3">
                  <div>
                    {namaDesaUpper}, {formatTanggalIndo(tanggalCetak)}
                  </div>
                  <div className="mt-1">Pelaksana Kegiatan Anggaran,</div>
                  <div className="h-12"></div>
                  <div className="uppercase">
                    {String(activeEntry.pka?.nama || 'PELAKSANA KEGIATAN ANGGARAN').toUpperCase()}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Printed by Siskeudes bergaris atas persis Report.pdf */}
            <div className="flex items-center justify-between mt-4 pt-1.5 border-t border-black text-[10.5px]">
              <div className="flex items-center gap-3">
                <span className="bg-black text-white font-bold px-3 py-0.5 tracking-wide">Printed by Siskeudes</span>
                <span>{formatTimestampSiskeudes()}</span>
              </div>
              <span>Halaman {filteredKegiatan.findIndex((k) => String(k.id) === String(activeEntry.keg.id)) + 1}</span>
            </div>
          </div>
        ) : (
          /* ================= PRATINJAU PERUBAHAN APBDes (PERSIS ADD.pdf — LANDSCAPE 9 KOLOM) ================= */
          <div className="min-w-[960px] text-black" style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>
            <div className="border-[1.5px] border-black">
              <div className="text-center px-4 pt-3 pb-1.5 border-b border-black">
                <div className="text-[15px] font-bold leading-snug tracking-wide">PEMERINTAH DESA {namaDesaUpper}</div>
                <div className="text-[15px] font-bold leading-snug tracking-wide">PERUBAHAN RENCANA ANGGARAN BIAYA</div>
                <div className="text-[15px] font-bold leading-snug tracking-wide">TAHUN ANGGARAN {tahun}</div>
                <div className="text-left text-[11.5px] mt-2">Jenis APBDes : Perubahan APBDes</div>
              </div>

              <div className="px-3.5 py-2 border-b border-black text-[11.5px]">
                <table className="w-full border-collapse">
                  <tbody>
                    <tr>
                      <td className="w-40 py-0.5 align-top">Bidang</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 font-bold align-top">{formatBidangDisplay(activeEntry.bid)}</td>
                    </tr>
                    <tr>
                      <td className="w-40 py-0.5 align-top">Sub Bidang</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 align-top">{formatSubBidangDisplay(activeEntry.rek, activeEntry.keg)}</td>
                    </tr>
                    <tr>
                      <td className="w-40 py-0.5 align-top">Kegiatan</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 align-top">{formatKegiatanDisplay(activeEntry.keg)}</td>
                    </tr>
                    <tr>
                      <td className="w-40 py-0.5 align-top">Waktu Pelaksanaan</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 align-top">
                        {activeEntry.doc.waktuPelaksanaan || getWaktuPelaksanaanDefault(activeEntry.keg)}
                      </td>
                    </tr>
                    <tr>
                      <td className="w-40 py-0.5 align-top">Output/Keluaran</td>
                      <td className="w-4 py-0.5 text-center align-top">:</td>
                      <td className="py-0.5 align-top">{activeEntry.doc.output || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <table className="w-full border-collapse text-[11px] table-fixed">
                <thead>
                  <tr>
                    <th rowSpan={2} className="border-r border-b border-black py-1.5 px-1.5 text-center font-bold w-[7.5%]">KODE</th>
                    <th rowSpan={2} className="border-r border-b border-black py-1.5 px-1.5 text-center font-bold w-[32.5%]">U R A I A N</th>
                    <th colSpan={3} className="border-r border-b border-black py-1 px-1 text-center font-bold">SEMULA</th>
                    <th colSpan={3} className="border-r border-b border-black py-1 px-1 text-center font-bold">MENJADI</th>
                    <th rowSpan={2} className="border-b border-black py-1.5 px-1 text-center font-bold w-[10.5%]">
                      BERTAMBAH /<br />( BERKURANG )
                    </th>
                  </tr>
                  <tr>
                    <th className="border-r border-b border-black py-1 px-1 text-center font-bold w-[7.5%]">VOLUME</th>
                    <th className="border-r border-b border-black py-1 px-1 text-center font-bold w-[8.5%]">HARGA SATUAN</th>
                    <th className="border-r border-b border-black py-1 px-1 text-center font-bold w-[9%]">JUMLAH (Rp)</th>
                    <th className="border-r border-b border-black py-1 px-1 text-center font-bold w-[7.5%]">VOLUME</th>
                    <th className="border-r border-b border-black py-1 px-1 text-center font-bold w-[8.5%]">HARGA SATUAN</th>
                    <th className="border-r border-b border-black py-1 px-1 text-center font-bold w-[8.5%]">JUMLAH (Rp)</th>
                  </tr>
                  <tr className="text-[10.5px]">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <th key={n} className={`border-b-[1.5px] border-black py-0.5 text-center font-bold ${n < 9 ? 'border-r' : ''}`}>
                        {n}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="font-bold">
                    <td className="border-r border-black px-2 pt-1.5 pb-1 align-top">5.</td>
                    <td className="border-r border-black px-2 pt-1.5 pb-1 align-top">BELANJA</td>
                    <td className="border-r border-black px-1.5 pt-1.5 pb-1"></td>
                    <td className="border-r border-black px-1.5 pt-1.5 pb-1"></td>
                    <td className="border-r border-black px-1.5 pt-1.5 pb-1 text-right whitespace-nowrap">
                      {formatSiskeudesNum(activeEntry.doc.totalSemula)}
                    </td>
                    <td className="border-r border-black px-1.5 pt-1.5 pb-1"></td>
                    <td className="border-r border-black px-1.5 pt-1.5 pb-1"></td>
                    <td className="border-r border-black px-1.5 pt-1.5 pb-1 text-right whitespace-nowrap">
                      {formatSiskeudesNum(activeEntry.doc.totalMenjadi)}
                    </td>
                    <td className="px-1.5 pt-1.5 pb-1 text-right whitespace-nowrap">
                      {formatSiskeudesNum(activeEntry.doc.selisih)}
                    </td>
                  </tr>

                  {activeEntry.doc.pakets.map((pkt, pktIdx) => (
                    <React.Fragment key={pkt.id || pktIdx}>
                      <tr>
                        <td className="border-r border-black px-2 pt-1.5 pb-0.5 align-top">{formatCodeDot(pkt.kode)}</td>
                        <td className="border-r border-black px-2 pt-1.5 pb-0.5 align-top">
                          <span className="underline">{pkt.nama}</span>
                        </td>
                        <td className="border-r border-black px-1.5 pt-1.5 pb-0.5"></td>
                        <td className="border-r border-black px-1.5 pt-1.5 pb-0.5"></td>
                        <td className="border-r border-black px-1.5 pt-1.5 pb-0.5 text-right whitespace-nowrap">
                          {formatSiskeudesNum(pkt.totalSemula)}
                        </td>
                        <td className="border-r border-black px-1.5 pt-1.5 pb-0.5"></td>
                        <td className="border-r border-black px-1.5 pt-1.5 pb-0.5"></td>
                        <td className="border-r border-black px-1.5 pt-1.5 pb-0.5 text-right whitespace-nowrap">
                          {formatSiskeudesNum(pkt.totalMenjadi)}
                        </td>
                        <td className="px-1.5 pt-1.5 pb-0.5 text-right whitespace-nowrap">
                          {formatSiskeudesNum(pkt.selisih)}
                        </td>
                      </tr>

                      {pkt.rekenings.map((r, rekIdx) => (
                        <React.Fragment key={r.id || rekIdx}>
                          {r.showJenisHeader && (
                            <tr className="font-bold italic">
                              <td className="border-r border-black px-2 py-0.5 align-top">{formatCodeDot(r.kodeJenis)}</td>
                              <td className="border-r border-black px-2 py-0.5 align-top">{r.namaJenis}</td>
                              <td className="border-r border-black px-1.5 py-0.5"></td>
                              <td className="border-r border-black px-1.5 py-0.5"></td>
                              <td className="border-r border-black px-1.5 py-0.5 text-right whitespace-nowrap">
                                {formatSiskeudesNum(r.jenisTotalSemula)}
                              </td>
                              <td className="border-r border-black px-1.5 py-0.5"></td>
                              <td className="border-r border-black px-1.5 py-0.5"></td>
                              <td className="border-r border-black px-1.5 py-0.5 text-right whitespace-nowrap">
                                {formatSiskeudesNum(r.jenisTotalMenjadi)}
                              </td>
                              <td className="px-1.5 py-0.5 text-right whitespace-nowrap">
                                {formatSiskeudesNum(r.jenisSelisih)}
                              </td>
                            </tr>
                          )}

                          <tr className="border-b border-dotted border-black">
                            <td className="border-r border-black px-2 pt-0.5 pb-1 align-top">{formatCodeDot(r.kodeObjek)}</td>
                            <td className="border-r border-black px-2 pt-0.5 pb-1 align-top">{r.namaObjek}</td>
                            <td className="border-r border-black px-1.5 pt-0.5 pb-1"></td>
                            <td className="border-r border-black px-1.5 pt-0.5 pb-1"></td>
                            <td className="border-r border-black px-1.5 pt-0.5 pb-1 text-right whitespace-nowrap">
                              {formatSiskeudesNum(r.totalSemula)}
                            </td>
                            <td className="border-r border-black px-1.5 pt-0.5 pb-1"></td>
                            <td className="border-r border-black px-1.5 pt-0.5 pb-1"></td>
                            <td className="border-r border-black px-1.5 pt-0.5 pb-1 text-right whitespace-nowrap">
                              {formatSiskeudesNum(r.totalMenjadi)}
                            </td>
                            <td className="px-1.5 pt-0.5 pb-1 text-right whitespace-nowrap">
                              {formatSiskeudesNum(r.selisih)}
                            </td>
                          </tr>

                          {r.items.map((it, itmIdx) => (
                            <tr key={it.id || itmIdx}>
                              <td className="border-r border-black pl-5 pr-2 py-0.5 align-top whitespace-nowrap">
                                {formatCodeDot(it.kode)}
                              </td>
                              <td className="border-r border-black px-2 py-0.5 align-top">
                                <div className="flex items-start justify-between gap-2">
                                  <span>{it.uraian}</span>
                                  <span className="shrink-0 pl-2">{it.sumber || activeEntry.keg.sumberCode || ''}</span>
                                </div>
                              </td>
                              <td className="border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap">
                                {formatVolumeSiskeudes(it.volSemula, it.satuanSemula)}
                              </td>
                              <td className="border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap">
                                {formatSiskeudesNum(it.hargaSemula)}
                              </td>
                              <td className="border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap">
                                {formatSiskeudesNum(it.jmlSemula)}
                              </td>
                              <td className="border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap">
                                {formatVolumeSiskeudes(it.volMenjadi, it.satuanMenjadi)}
                              </td>
                              <td className="border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap">
                                {formatSiskeudesNum(it.hargaMenjadi)}
                              </td>
                              <td className="border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap">
                                {formatSiskeudesNum(it.jmlMenjadi)}
                              </td>
                              <td className="px-1.5 py-0.5 text-right align-top whitespace-nowrap">
                                {formatSiskeudesNum(it.selisih)}
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </React.Fragment>
                  ))}

                  <tr className="border-t-[1.5px] border-b-[1.5px] border-black font-bold">
                    <td colSpan={4} className="border-r border-black px-3 py-1.5 text-right">JUMLAH (Rp)</td>
                    <td className="border-r border-black px-1.5 py-1.5 text-right whitespace-nowrap">
                      {formatSiskeudesNum(activeEntry.doc.totalSemula)}
                    </td>
                    <td colSpan={2} className="border-r border-black px-1.5 py-1.5"></td>
                    <td className="border-r border-black px-1.5 py-1.5 text-right whitespace-nowrap">
                      {formatSiskeudesNum(activeEntry.doc.totalMenjadi)}
                    </td>
                    <td className="px-1.5 py-1.5 text-right whitespace-nowrap">
                      {formatSiskeudesNum(activeEntry.doc.selisih)}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="grid grid-cols-3 gap-4 px-8 py-5 text-center text-[11.5px]">
                <div>
                  <div>Mengesahkan,</div>
                  <div className="mt-0.5">KEPALA DESA</div>
                  <div className="h-14"></div>
                  <div className="font-bold underline uppercase">{namaKades}</div>
                </div>
                <div>
                  <div>Telah Diverifikasi</div>
                  <div className="mt-0.5">SEKRETARIS DESA</div>
                  <div className="h-14"></div>
                  <div className="font-bold underline uppercase">{namaSekdes}</div>
                </div>
                <div>
                  <div>
                    {namaDesaUpper}, {formatTanggalIndo(tanggalCetak)}
                  </div>
                  <div className="mt-0.5">Pelaksana Kegiatan Anggaran,</div>
                  <div className="h-14"></div>
                  <div className="font-bold underline uppercase">
                    {String(activeEntry.pka?.nama || 'PELAKSANA KEGIATAN ANGGARAN').toUpperCase()}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mt-1.5 text-[10px]">
              <div className="flex items-center gap-3">
                <span className="bg-black text-white font-bold px-2 py-0.5 tracking-wide">Printed by Siskeudes</span>
                <span>{formatTimestampSiskeudes()}</span>
              </div>
              <span className="italic">
                Halaman {filteredKegiatan.findIndex((k) => String(k.id) === String(activeEntry.keg.id)) + 1}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
