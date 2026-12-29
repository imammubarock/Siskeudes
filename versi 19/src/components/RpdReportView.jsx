import React, { useState, useMemo } from 'react';
import { Icons } from './Icons';

const BULAN_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN_FULL = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

// Ekstrak indeks bulan (0..11) secara aman dari berbagai format tanggal SPP
const extractMonthIndex = (tanggal) => {
  if (!tanggal) return -1;
  const str = String(tanggal).trim();

  // Format ISO: YYYY-MM-DD atau YYYY-MM-DDTHH:mm:ss
  const isoMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const m = parseInt(isoMatch[2], 10);
    if (m >= 1 && m <= 12) return m - 1;
  }

  // Format Indonesia: DD/MM/YYYY atau DD-MM-YYYY
  const idMatch = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (idMatch) {
    const m = parseInt(idMatch[2], 10);
    if (m >= 1 && m <= 12) return m - 1;
  }

  // Fallback Date parser
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return parsed.getMonth();
  }
  return -1;
};

const formatAngka = (val) => {
  const n = Math.round(Number(val) || 0);
  if (n === 0) return '-';
  return n.toLocaleString('id-ID');
};

const formatAngkaZero = (val) => {
  const n = Math.round(Number(val) || 0);
  return n.toLocaleString('id-ID');
};

const formatTanggalPendek = (tgl) => {
  if (!tgl) return '-';
  const str = String(tgl).trim();
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return `${iso[3]}/${iso[2]}/${iso[1]}`;
  }
  return str;
};

export const RpdReportView = ({
  profilDesa,
  sumberDanaList = [],
  bidangList = [],
  kegiatanList = [],
  belanjaList = [],
  pelaksanaList = [],
  selectedYear
}) => {
  const tahun = selectedYear || profilDesa?.tahun_anggaran || '2026';

  const [viewMode, setViewMode] = useState('bulanan'); // 'bulanan' (12 bln) | 'triwulan' (4 TW)
  const [filterSumber, setFilterSumber] = useState('');
  const [filterBidang, setFilterBidang] = useState('');
  const [filterPka, setFilterPka] = useState('');
  const [onlyWithSpp, setOnlyWithSpp] = useState(false);
  const [selectedCellDetail, setSelectedCellDetail] = useState(null); // { kegNama, periodeLabel, spps }
  const [tanggalCetak, setTanggalCetak] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });

  // Indeks SPP per kegiatanId & bulan (0..11)
  const sppByKegiatanMap = useMemo(() => {
    const map = {};
    (belanjaList || []).forEach((b) => {
      const kId = String(b.kegiatanId || '');
      if (!kId) return;
      const mIdx = extractMonthIndex(b.tanggal);
      if (mIdx < 0 || mIdx > 11) return;

      if (!map[kId]) {
        map[kId] = {
          months: Array(12).fill(0),
          sppsByMonth: Array.from({ length: 12 }, () => []),
          total: 0,
          count: 0
        };
      }
      const jml = Math.round(Number(b.jumlah) || 0);
      map[kId].months[mIdx] += jml;
      map[kId].sppsByMonth[mIdx].push(b);
      map[kId].total += jml;
      map[kId].count += 1;
    });
    return map;
  }, [belanjaList]);

  // Filter kegiatan sesuai dropdown
  const filteredKegiatan = useMemo(() => {
    return (kegiatanList || []).filter((k) => {
      if (filterSumber && String(k.sumberCode) !== String(filterSumber)) return false;
      if (filterBidang && String(k.bidangId) !== String(filterBidang)) return false;
      if (filterPka && String(k.pelaksanaId) !== String(filterPka)) return false;
      if (onlyWithSpp) {
        const stat = sppByKegiatanMap[String(k.id)];
        if (!stat || stat.count === 0) return false;
      }
      return true;
    });
  }, [kegiatanList, filterSumber, filterBidang, filterPka, onlyWithSpp, sppByKegiatanMap]);

  // Hitung matriks penarikan nyata berbasis SPP Kegiatan (12 bulan & 4 triwulan)
  const laporanData = useMemo(() => {
    const toQuarters = (mArr) => [
      mArr[0] + mArr[1] + mArr[2],
      mArr[3] + mArr[4] + mArr[5],
      mArr[6] + mArr[7] + mArr[8],
      mArr[9] + mArr[10] + mArr[11]
    ];

    const groups = [];
    const grandMonths = Array(12).fill(0);
    let grandPagu = 0;
    let grandTotalTarik = 0;
    let grandSppCount = 0;
    const sumberTotalsMap = {};

    (bidangList || []).forEach((bid) => {
      const kegs = filteredKegiatan.filter((k) => String(k.bidangId) === String(bid.id));
      if (kegs.length === 0) return;

      const bidMonths = Array(12).fill(0);
      let bidPagu = 0;
      let bidTotalTarik = 0;
      let bidSppCount = 0;

      const rows = kegs.map((k) => {
        const sppStat = sppByKegiatanMap[String(k.id)];
        const months = sppStat ? [...sppStat.months] : Array(12).fill(0);
        const sppsByMonth = sppStat ? sppStat.sppsByMonth : Array.from({ length: 12 }, () => []);
        const sppsByQuarter = [
          [...sppsByMonth[0], ...sppsByMonth[1], ...sppsByMonth[2]],
          [...sppsByMonth[3], ...sppsByMonth[4], ...sppsByMonth[5]],
          [...sppsByMonth[6], ...sppsByMonth[7], ...sppsByMonth[8]],
          [...sppsByMonth[9], ...sppsByMonth[10], ...sppsByMonth[11]]
        ];
        const totalTarik = sppStat ? sppStat.total : 0;
        const sppCount = sppStat ? sppStat.count : 0;
        const pagu = Math.round(Number(k.pagu) || 0);
        const sisaPagu = pagu - totalTarik;
        const persen = pagu > 0 ? (totalTarik / pagu) * 100 : 0;

        bidPagu += pagu;
        bidTotalTarik += totalTarik;
        bidSppCount += sppCount;
        grandPagu += pagu;
        grandTotalTarik += totalTarik;
        grandSppCount += sppCount;

        const sCode = k.sumberCode || 'LAIN';
        if (!sumberTotalsMap[sCode]) {
          sumberTotalsMap[sCode] = { code: sCode, pagu: 0, totalTarik: 0, sppCount: 0, months: Array(12).fill(0) };
        }
        sumberTotalsMap[sCode].pagu += pagu;
        sumberTotalsMap[sCode].totalTarik += totalTarik;
        sumberTotalsMap[sCode].sppCount += sppCount;

        for (let i = 0; i < 12; i++) {
          bidMonths[i] += months[i];
          grandMonths[i] += months[i];
          sumberTotalsMap[sCode].months[i] += months[i];
        }

        return {
          keg: k,
          pagu,
          months,
          quarters: toQuarters(months),
          sppsByMonth,
          sppsByQuarter,
          totalTarik,
          sisaPagu,
          persen,
          sppCount
        };
      });

      groups.push({
        bidang: bid,
        rows,
        pagu: bidPagu,
        months: bidMonths,
        quarters: toQuarters(bidMonths),
        totalTarik: bidTotalTarik,
        sisaPagu: bidPagu - bidTotalTarik,
        persen: bidPagu > 0 ? (bidTotalTarik / bidPagu) * 100 : 0,
        sppCount: bidSppCount
      });
    });

    const grandQuarters = toQuarters(grandMonths);
    const kumulatifMonths = [];
    let acc = 0;
    for (let i = 0; i < 12; i++) {
      acc += grandMonths[i];
      kumulatifMonths.push(acc);
    }
    const kumulatifQuarters = [
      grandQuarters[0],
      grandQuarters[0] + grandQuarters[1],
      grandQuarters[0] + grandQuarters[1] + grandQuarters[2],
      grandQuarters[0] + grandQuarters[1] + grandQuarters[2] + grandQuarters[3]
    ];

    const sumberSummary = Object.values(sumberTotalsMap).map((s) => {
      const meta = (sumberDanaList || []).find((x) => x.code === s.code);
      return {
        ...s,
        nama: meta ? meta.nama : s.code,
        quarters: toQuarters(s.months),
        sisaPagu: s.pagu - s.totalTarik,
        persen: s.pagu > 0 ? (s.totalTarik / s.pagu) * 100 : 0
      };
    });

    // Cari bulan dengan penarikan tertinggi
    let peakMonthIdx = -1;
    let peakMonthVal = 0;
    for (let i = 0; i < 12; i++) {
      if (grandMonths[i] > peakMonthVal) {
        peakMonthVal = grandMonths[i];
        peakMonthIdx = i;
      }
    }

    return {
      groups,
      grandPagu,
      grandMonths,
      grandQuarters,
      grandTotalTarik,
      grandSisaPagu: grandPagu - grandTotalTarik,
      grandPersen: grandPagu > 0 ? (grandTotalTarik / grandPagu) * 100 : 0,
      grandSppCount,
      kumulatifMonths,
      kumulatifQuarters,
      sumberSummary,
      peakMonthLabel: peakMonthIdx >= 0 ? BULAN_FULL[peakMonthIdx] : '-',
      peakMonthVal
    };
  }, [bidangList, filteredKegiatan, sppByKegiatanMap, sumberDanaList]);

  const formattedTanggalCetak = useMemo(() => {
    try {
      const d = new Date(tanggalCetak + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      }
    } catch (_) {}
    return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }, [tanggalCetak]);

  const selectedSumberLabel = filterSumber
    ? ((sumberDanaList || []).find((s) => s.code === filterSumber)?.nama || filterSumber)
    : 'Semua Sumber Dana';
  const selectedBidangLabel = filterBidang
    ? ((bidangList || []).find((b) => String(b.id) === String(filterBidang))?.nama || 'Terpilih')
    : 'Semua Bidang';
  const selectedPkaLabel = filterPka
    ? ((pelaksanaList || []).find((p) => String(p.id) === String(filterPka))?.nama || 'Terpilih')
    : 'Semua Pelaksana (PKA)';

  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  // Cetak Laporan Penarikan Dana (SPP) A4 Landscape
  const handlePrintLaporan = () => {
    const isTriwulan = viewMode === 'triwulan';
    const colHeaders = isTriwulan
      ? ['Triwulan I', 'Triwulan II', 'Triwulan III', 'Triwulan IV']
      : BULAN_SHORT;

    let bodyRowsHtml = '';
    laporanData.groups.forEach((grp) => {
      const bidVals = isTriwulan ? grp.quarters : grp.months;
      bodyRowsHtml += `
        <tr class="row-bidang">
          <td class="c bold">${esc(grp.bidang.code)}</td>
          <td class="bold" colspan="2">BIDANG ${esc(grp.bidang.nama).toUpperCase()}</td>
          <td class="r bold">${formatAngkaZero(grp.pagu)}</td>
          ${bidVals.map((v) => `<td class="r bold">${formatAngka(v)}</td>`).join('')}
          <td class="r bold">${formatAngkaZero(grp.totalTarik)}</td>
          <td class="r bold">${formatAngkaZero(grp.sisaPagu)}</td>
        </tr>
      `;
      grp.rows.forEach((row) => {
        const vals = isTriwulan ? row.quarters : row.months;
        bodyRowsHtml += `
          <tr>
            <td class="c mono">${esc(row.keg.code)}</td>
            <td>${esc(row.keg.nama)}</td>
            <td class="c bold">${esc(row.keg.sumberCode)}</td>
            <td class="r mono">${formatAngkaZero(row.pagu)}</td>
            ${vals.map((v) => `<td class="r mono">${formatAngka(v)}</td>`).join('')}
            <td class="r mono bold">${formatAngkaZero(row.totalTarik)}</td>
            <td class="r mono">${formatAngkaZero(row.sisaPagu)}</td>
          </tr>
        `;
      });
    });

    const grandVals = isTriwulan ? laporanData.grandQuarters : laporanData.grandMonths;
    const kumulatifVals = isTriwulan ? laporanData.kumulatifQuarters : laporanData.kumulatifMonths;

    const sumberRowsHtml = laporanData.sumberSummary
      .map((s) => {
        const vals = isTriwulan ? s.quarters : s.months;
        return `
        <tr>
          <td class="c bold">${esc(s.code)}</td>
          <td class="bold">${esc(s.nama)}</td>
          <td class="r mono bold">${formatAngkaZero(s.pagu)}</td>
          ${vals.map((v) => `<td class="r mono">${formatAngka(v)}</td>`).join('')}
          <td class="r mono bold">${formatAngkaZero(s.totalTarik)}</td>
          <td class="r mono">${formatAngkaZero(s.sisaPagu)}</td>
        </tr>
      `;
      })
      .join('');

    const htmlDoc = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<title>Laporan Penarikan Dana (SPP) Desa ${esc(profilDesa.nama_desa)} TA ${esc(tahun)}</title>
<style>
  @page { size: A4 landscape; margin: 10mm 8mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111; margin: 0; font-size: ${isTriwulan ? '10px' : '8.2px'}; line-height: 1.3; }
  .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 6px; margin-bottom: 8px; }
  .kop h3 { margin: 0; font-size: 11px; letter-spacing: 0.5px; text-transform: uppercase; }
  .kop h2 { margin: 2px 0; font-size: 14px; text-transform: uppercase; }
  .kop p { margin: 2px 0 0; font-size: 10px; font-weight: bold; }
  .meta { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 9px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  th, td { border: 1px solid #222; padding: ${isTriwulan ? '4px 5px' : '3px 3px'}; vertical-align: middle; }
  th { background: #e9eef5; text-align: center; font-weight: bold; text-transform: uppercase; font-size: ${isTriwulan ? '9px' : '7.8px'}; }
  .row-bidang td { background: #f3f6fa; }
  .row-total td { background: #dde7f5; font-weight: bold; }
  .row-kum td { background: #f8fafc; font-weight: bold; font-style: italic; }
  .c { text-align: center; }
  .r { text-align: right; white-space: nowrap; }
  .bold { font-weight: bold; }
  .mono { font-family: 'Courier New', monospace; }
  .sub-title { font-size: 10px; font-weight: bold; margin: 10px 0 4px; text-transform: uppercase; }
  .ttd-grid { display: table; width: 100%; margin-top: 16px; page-break-inside: avoid; }
  .ttd-col { display: table-cell; width: 33.33%; text-align: center; vertical-align: top; font-size: 9.5px; }
  .ttd-space { height: 52px; }
  .ttd-name { font-weight: bold; text-decoration: underline; text-transform: uppercase; }
</style>
</head>
<body>
  <div class="kop" style="display:flex;align-items:center;justify-content:center;gap:14px;">
    ${profilDesa.logo_desa ? `<img src="${profilDesa.logo_desa}" alt="Logo" style="width:52px;height:52px;object-fit:contain;" />` : ''}
    <div>
      <h3>PEMERINTAH KABUPATEN ${esc(profilDesa.kabupaten)} &bull; KECAMATAN ${esc(profilDesa.kecamatan)}</h3>
      <h2>PEMERINTAH DESA ${esc(profilDesa.nama_desa)}</h2>
      <p>LAPORAN PENARIKAN DANA REALISASI SPP KEGIATAN &mdash; TAHUN ANGGARAN ${esc(tahun)}</p>
    </div>
  </div>
  <div class="meta">
    <div><strong>Sumber Dana:</strong> ${esc(selectedSumberLabel)} &nbsp;|&nbsp; <strong>Bidang:</strong> ${esc(selectedBidangLabel)} &nbsp;|&nbsp; <strong>PKA:</strong> ${esc(selectedPkaLabel)}</div>
    <div><strong>Format:</strong> ${isTriwulan ? 'Rekap Per Triwulan (TW I - IV)' : 'Rincian 12 Bulan (Jan - Des)'} &nbsp;|&nbsp; <strong>Jumlah SPP:</strong> ${laporanData.grandSppCount} Transaksi &nbsp;|&nbsp; <strong>Satuan:</strong> Rupiah (Rp)</div>
  </div>

  <table>
    <thead>
      <tr>
        <th rowspan="2" style="width:48px;">Kode</th>
        <th rowspan="2">Uraian Bidang / Kegiatan</th>
        <th rowspan="2" style="width:38px;">Sbr</th>
        <th rowspan="2" style="width:70px;">Pagu (Rp)</th>
        <th colspan="${colHeaders.length}">Realisasi Penarikan Dana Berdasarkan SPP (${isTriwulan ? 'Triwulan' : 'Bulan'})</th>
        <th rowspan="2" style="width:70px;">Total Tarik</th>
        <th rowspan="2" style="width:70px;">Sisa Pagu</th>
      </tr>
      <tr>
        ${colHeaders.map((h) => `<th>${h}</th>`).join('')}
      </tr>
    </thead>
    <tbody>
      ${bodyRowsHtml || `<tr><td colspan="${colHeaders.length + 6}" class="c">Tidak ada data kegiatan.</td></tr>`}
      <tr class="row-total">
        <td colspan="3" class="r">JUMLAH PENARIKAN DANA (SPP KEGIATAN)</td>
        <td class="r mono">${formatAngkaZero(laporanData.grandPagu)}</td>
        ${grandVals.map((v) => `<td class="r mono">${formatAngka(v)}</td>`).join('')}
        <td class="r mono">${formatAngkaZero(laporanData.grandTotalTarik)}</td>
        <td class="r mono">${formatAngkaZero(laporanData.grandSisaPagu)}</td>
      </tr>
      <tr class="row-kum">
        <td colspan="4" class="r">AKUMULASI KUMULATIF PENARIKAN DANA</td>
        ${kumulatifVals.map((v) => `<td class="r mono">${formatAngka(v)}</td>`).join('')}
        <td class="r mono">${formatAngkaZero(laporanData.grandTotalTarik)}</td>
        <td class="r mono">${laporanData.grandPersen.toFixed(1)}%</td>
      </tr>
    </tbody>
  </table>

  ${
    laporanData.sumberSummary.length > 0
      ? `
    <div class="sub-title">Rekapitulasi Realisasi Penarikan Dana Per Sumber Dana</div>
    <table>
      <thead>
        <tr>
          <th style="width:48px;">Kode</th>
          <th>Sumber Dana</th>
          <th style="width:74px;">Pagu (Rp)</th>
          ${colHeaders.map((h) => `<th>${h}</th>`).join('')}
          <th style="width:74px;">Total Tarik</th>
          <th style="width:74px;">Sisa Pagu</th>
        </tr>
      </thead>
      <tbody>${sumberRowsHtml}</tbody>
    </table>
  `
      : ''
  }

  <div class="ttd-grid">
    <div class="ttd-col">
      <div>Mengetahui,</div>
      <div class="bold">KEPALA DESA ${esc(profilDesa.nama_desa).toUpperCase()}</div>
      <div class="ttd-space"></div>
      <div class="ttd-name">${esc(profilDesa.nama_kades)}</div>
      <div>NIAP. ${esc(profilDesa.nip_kades || '-')}</div>
    </div>
    <div class="ttd-col">
      <div>Telah Diverifikasi,</div>
      <div class="bold">SEKRETARIS DESA</div>
      <div class="ttd-space"></div>
      <div class="ttd-name">${esc(profilDesa.nama_sekdes)}</div>
      <div>NIAP. ${esc(profilDesa.nip_sekdes || '-')}</div>
    </div>
    <div class="ttd-col">
      <div>${esc(profilDesa.nama_desa)}, ${esc(formattedTanggalCetak)}</div>
      <div class="bold">KAUR KEUANGAN</div>
      <div class="ttd-space"></div>
      <div class="ttd-name">${esc(profilDesa.nama_kaur_keuangan)}</div>
      <div>NIAP. ${esc(profilDesa.nip_kaur_keuangan || '-')}</div>
    </div>
  </div>
  <script>window.onload = function () { setTimeout(function () { window.print(); }, 250); };</script>
</body>
</html>`;

    const printWin = window.open('', '_blank', 'width=1200,height=780');
    if (!printWin) {
      window.print();
      return;
    }
    printWin.document.open();
    printWin.document.write(htmlDoc);
    printWin.document.close();
  };

  // Ekspor CSV (siap buka langsung di Microsoft Excel)
  const handleExportCsv = () => {
    const isTriwulan = viewMode === 'triwulan';
    const headers = isTriwulan
      ? ['Kode', 'Uraian', 'Sumber', 'Pagu', 'TW I', 'TW II', 'TW III', 'TW IV', 'Total Penarikan', 'Sisa Pagu', 'Serapan (%)']
      : ['Kode', 'Uraian', 'Sumber', 'Pagu', ...BULAN_SHORT, 'Total Penarikan', 'Sisa Pagu', 'Serapan (%)'];

    const lines = [headers.join(';')];
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;

    laporanData.groups.forEach((grp) => {
      const bVals = isTriwulan ? grp.quarters : grp.months;
      lines.push(
        [
          q(grp.bidang.code),
          q(`BIDANG ${grp.bidang.nama}`),
          q(''),
          grp.pagu,
          ...bVals,
          grp.totalTarik,
          grp.sisaPagu,
          grp.persen.toFixed(1)
        ].join(';')
      );
      grp.rows.forEach((row) => {
        const vals = isTriwulan ? row.quarters : row.months;
        lines.push(
          [
            q(row.keg.code),
            q(row.keg.nama),
            q(row.keg.sumberCode),
            row.pagu,
            ...vals,
            row.totalTarik,
            row.sisaPagu,
            row.persen.toFixed(1)
          ].join(';')
        );
      });
    });

    const grandVals = isTriwulan ? laporanData.grandQuarters : laporanData.grandMonths;
    lines.push(
      [
        q(''),
        q('JUMLAH PENARIKAN DANA (SPP KEGIATAN)'),
        q(''),
        laporanData.grandPagu,
        ...grandVals,
        laporanData.grandTotalTarik,
        laporanData.grandSisaPagu,
        laporanData.grandPersen.toFixed(1)
      ].join(';')
    );

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Penarikan_Dana_SPP_${(profilDesa.nama_desa || 'Desa').replace(/\s+/g, '_')}_TA${tahun}_${isTriwulan ? 'Triwulan' : 'Bulanan'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isTriwulan = viewMode === 'triwulan';
  const colHeaders = isTriwulan ? ['TW I', 'TW II', 'TW III', 'TW IV'] : BULAN_SHORT;
  const grandVals = isTriwulan ? laporanData.grandQuarters : laporanData.grandMonths;
  const kumulatifVals = isTriwulan ? laporanData.kumulatifQuarters : laporanData.kumulatifMonths;

  return (
    <div className="space-y-5">
      {/* Toolbar & Filter Laporan Penarikan Dana */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 space-y-4 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base md:text-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="p-1.5 bg-[#3ac47d] rounded-lg text-white">
                <Icons.Transaksi />
              </span>
              <span>Laporan Penarikan Dana Sesuai SPP Kegiatan — TA {tahun}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Rekap otomatis realisasi pencairan dana per bulan / triwulan langsung dari transaksi <strong>SPP Kegiatan</strong>. Klik nominal pada bulan untuk melihat rincian nomor SPP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Toggle Bulanan vs Triwulan */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('bulanan')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  !isTriwulan ? 'bg-[#3f6ad8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                12 Bulan (Jan–Des)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('triwulan')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  isTriwulan ? 'bg-[#3f6ad8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                4 Triwulan (TW I–IV)
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-lg text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-all"
            >
              📥 Export Excel (.csv)
            </button>

            <button
              type="button"
              onClick={handlePrintLaporan}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xs flex items-center gap-1.5 transition-all"
            >
              <Icons.Print /> <span>Cetak Laporan (A4 Landscape)</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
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

        {/* Toggle hanya kegiatan dengan SPP */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyWithSpp}
              onChange={(e) => setOnlyWithSpp(e.target.checked)}
              className="rounded border-slate-300 text-[#3f6ad8] focus:ring-[#3f6ad8]"
            />
            <span>Hanya tampilkan kegiatan yang sudah ada pencairan SPP</span>
          </label>
          <span className="text-[11px] text-slate-500">
            Menampilkan <strong>{filteredKegiatan.length}</strong> kegiatan &bull; Total <strong>{laporanData.grandSppCount}</strong> transaksi SPP tercatat
          </span>
        </div>
      </div>

      {/* 4 Kartu Ringkasan Cepat */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 print:hidden">
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
          <div className="text-[10px] font-bold uppercase text-slate-400">Total Pagu Kegiatan</div>
          <div className="text-base font-extrabold text-slate-800 font-mono mt-1">
            Rp {formatAngkaZero(laporanData.grandPagu)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{filteredKegiatan.length} kegiatan sesuai filter</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
          <div className="text-[10px] font-bold uppercase text-slate-400">Total Penarikan Dana (SPP)</div>
          <div className="text-base font-extrabold text-[#3ac47d] font-mono mt-1">
            Rp {formatAngkaZero(laporanData.grandTotalTarik)}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
            Serapan {laporanData.grandPersen.toFixed(1)}% &bull; {laporanData.grandSppCount} SPP
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
          <div className="text-[10px] font-bold uppercase text-slate-400">Sisa Pagu Belum Ditarik</div>
          <div className="text-base font-extrabold text-amber-600 font-mono mt-1">
            Rp {formatAngkaZero(laporanData.grandSisaPagu)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {(100 - Math.min(100, laporanData.grandPersen)).toFixed(1)}% sisa anggaran
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4">
          <div className="text-[10px] font-bold uppercase text-slate-400">Bulan Penarikan Tertinggi</div>
          <div className="text-base font-extrabold text-[#3f6ad8] font-mono mt-1">
            {laporanData.peakMonthVal > 0 ? `Rp ${formatAngkaZero(laporanData.peakMonthVal)}` : 'Belum ada SPP'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {laporanData.peakMonthVal > 0 ? `Bulan ${laporanData.peakMonthLabel} ${tahun}` : 'Input SPP di menu SPP Kegiatan'}
          </div>
        </div>
      </div>

      {/* Modal/Banner Rincian SPP saat sel bulan diklik */}
      {selectedCellDetail && (
        <div className="bg-blue-50/90 border border-blue-200 rounded-xl p-4 space-y-2.5 print:hidden">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-blue-950">
                Rincian Pencairan SPP: {selectedCellDetail.kegNama} — {selectedCellDetail.periodeLabel} {tahun}
              </h4>
              <p className="text-[11px] text-blue-700">
                Total {selectedCellDetail.spps.length} transaksi SPP pada periode ini.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCellDetail(null)}
              className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-xs font-bold text-slate-600 hover:text-slate-900"
            >
              Tutup ✕
            </button>
          </div>
          <div className="overflow-x-auto bg-white rounded-lg border border-blue-100">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-blue-50/70 text-slate-600 font-bold border-b border-blue-100">
                <tr>
                  <th className="p-2 w-24">Tanggal</th>
                  <th className="p-2 w-40">Nomor SPP</th>
                  <th className="p-2">Uraian / Keterangan</th>
                  <th className="p-2 w-36">Penerima</th>
                  <th className="p-2 text-right w-32">Nominal (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedCellDetail.spps.map((s, idx) => (
                  <tr key={s.id || idx}>
                    <td className="p-2 font-mono">{formatTanggalPendek(s.tanggal)}</td>
                    <td className="p-2 font-mono font-bold text-[#3f6ad8]">{s.nomorSpp || '-'}</td>
                    <td className="p-2 text-slate-700">{s.keterangan || '-'}</td>
                    <td className="p-2 text-slate-600">{s.penerima || '-'}</td>
                    <td className="p-2 text-right font-mono font-bold text-emerald-700">
                      Rp {formatAngkaZero(s.jumlah)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Kertas Laporan Penarikan Dana */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 md:p-7 space-y-6">
        {/* Kop Formal */}
        <div className="text-center space-y-1 border-b-4 border-double border-slate-900 pb-4">
          <p className="text-xs font-bold tracking-wider uppercase text-slate-700">
            Pemerintah Kabupaten {profilDesa.kabupaten} &bull; Kecamatan {profilDesa.kecamatan}
          </p>
          <h3 className="text-base md:text-lg font-black uppercase text-slate-900">
            Pemerintah Desa {profilDesa.nama_desa}
          </h3>
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#3f6ad8]">
            Laporan Penarikan Dana Realisasi SPP Kegiatan &mdash; Tahun Anggaran {tahun}
          </p>
          <p className="text-[11px] text-slate-500 font-semibold">
            Sumber Dana: <strong>{selectedSumberLabel}</strong> &bull; Bidang: <strong>{selectedBidangLabel}</strong> &bull; PKA: <strong>{selectedPkaLabel}</strong>
          </p>
        </div>

        {/* Tabel Utama Matriks Penarikan Dana */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full border-collapse text-[11px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                <th rowSpan={2} className="border border-slate-200 px-2 py-2 text-center w-16">Kode</th>
                <th rowSpan={2} className="border border-slate-200 px-2.5 py-2 text-left min-w-[200px]">
                  Uraian Bidang / Kegiatan
                </th>
                <th rowSpan={2} className="border border-slate-200 px-1.5 py-2 text-center w-12">Sbr</th>
                <th rowSpan={2} className="border border-slate-200 px-2 py-2 text-right w-24">Pagu (Rp)</th>
                <th colSpan={colHeaders.length} className="border border-slate-200 px-2 py-1.5 text-center bg-blue-50/70 text-[#3f6ad8]">
                  Realisasi Penarikan Dana Sesuai SPP Kegiatan ({isTriwulan ? 'Per Triwulan' : 'Per Bulan'})
                </th>
                <th rowSpan={2} className="border border-slate-200 px-2 py-2 text-right w-24 bg-emerald-50/70 text-emerald-800">
                  Total Tarik
                </th>
                <th rowSpan={2} className="border border-slate-200 px-2 py-2 text-right w-24">Sisa Pagu</th>
              </tr>
              <tr className="bg-slate-50 text-slate-600 font-bold text-[10px]">
                {colHeaders.map((h) => (
                  <th key={h} className="border border-slate-200 px-1.5 py-1.5 text-right min-w-[74px]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {laporanData.groups.length === 0 ? (
                <tr>
                  <td colSpan={colHeaders.length + 6} className="p-8 text-center text-slate-400 font-semibold">
                    Belum ada data kegiatan / pencairan SPP pada filter yang dipilih.
                  </td>
                </tr>
              ) : (
                laporanData.groups.map((grp) => {
                  const bidVals = isTriwulan ? grp.quarters : grp.months;
                  return (
                    <React.Fragment key={grp.bidang.id}>
                      {/* Baris Header Bidang */}
                      <tr className="bg-slate-100/80 font-bold text-slate-800">
                        <td className="border border-slate-200 px-2 py-1.5 text-center font-mono">
                          {grp.bidang.code}
                        </td>
                        <td colSpan={2} className="border border-slate-200 px-2.5 py-1.5 uppercase">
                          BIDANG {grp.bidang.nama}
                        </td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-mono">
                          {formatAngkaZero(grp.pagu)}
                        </td>
                        {bidVals.map((v, idx) => (
                          <td
                            key={idx}
                            className={`border border-slate-200 px-1.5 py-1.5 text-right font-mono ${
                              v > 0 ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {formatAngka(v)}
                          </td>
                        ))}
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-mono text-emerald-800 bg-emerald-50/40">
                          {formatAngkaZero(grp.totalTarik)}
                        </td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-mono">
                          {formatAngkaZero(grp.sisaPagu)}
                        </td>
                      </tr>

                      {/* Baris Per Kegiatan */}
                      {grp.rows.map((row) => {
                        const vals = isTriwulan ? row.quarters : row.months;
                        const sppsList = isTriwulan ? row.sppsByQuarter : row.sppsByMonth;
                        return (
                          <tr key={row.keg.id} className="hover:bg-blue-50/30 transition-colors">
                            <td className="border border-slate-200 px-2 py-1.5 text-center font-mono text-slate-500">
                              {row.keg.code}
                            </td>
                            <td className="border border-slate-200 px-2.5 py-1.5 font-medium text-slate-800">
                              <div>{row.keg.nama}</div>
                              {row.sppCount > 0 && (
                                <span className="inline-block text-[9.5px] text-emerald-700 font-semibold mt-0.5">
                                  {row.sppCount} SPP ({row.persen.toFixed(1)}%)
                                </span>
                              )}
                            </td>
                            <td className="border border-slate-200 px-1.5 py-1.5 text-center font-bold text-slate-600">
                              {row.keg.sumberCode}
                            </td>
                            <td className="border border-slate-200 px-2 py-1.5 text-right font-mono text-slate-700">
                              {formatAngkaZero(row.pagu)}
                            </td>
                            {vals.map((v, idx) => {
                              const cellSpps = sppsList[idx] || [];
                              const periodeLabel = isTriwulan ? `Triwulan ${idx + 1}` : BULAN_FULL[idx];
                              const titleText =
                                cellSpps.length > 0
                                  ? cellSpps
                                      .map((s) => `${s.nomorSpp || 'SPP'} (${formatTanggalPendek(s.tanggal)}): Rp ${formatAngkaZero(s.jumlah)}`)
                                      .join('\n')
                                  : 'Belum ada penarikan SPP';
                              return (
                                <td
                                  key={idx}
                                  title={titleText}
                                  onClick={() => {
                                    if (cellSpps.length > 0) {
                                      setSelectedCellDetail({
                                        kegNama: row.keg.nama,
                                        periodeLabel,
                                        spps: cellSpps
                                      });
                                    }
                                  }}
                                  className={`border border-slate-200 px-1.5 py-1.5 text-right font-mono ${
                                    v > 0
                                      ? 'text-[#3f6ad8] font-bold bg-blue-50/40 hover:bg-blue-100/70 cursor-pointer underline decoration-dotted'
                                      : 'text-slate-300'
                                  }`}
                                >
                                  {formatAngka(v)}
                                </td>
                              );
                            })}
                            <td className="border border-slate-200 px-2 py-1.5 text-right font-mono font-bold text-emerald-700 bg-emerald-50/30">
                              {formatAngkaZero(row.totalTarik)}
                            </td>
                            <td
                              className={`border border-slate-200 px-2 py-1.5 text-right font-mono ${
                                row.sisaPagu < 0 ? 'text-rose-600 font-bold' : 'text-slate-600'
                              }`}
                            >
                              {formatAngkaZero(row.sisaPagu)}
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })
              )}

              {/* Grand Total Penarikan */}
              <tr className="bg-blue-50 font-black text-slate-900 border-t-2 border-slate-300">
                <td colSpan={3} className="border border-slate-200 px-3 py-2 text-right uppercase text-[10px]">
                  Jumlah Penarikan Dana (SPP Kegiatan)
                </td>
                <td className="border border-slate-200 px-2 py-2 text-right font-mono">
                  {formatAngkaZero(laporanData.grandPagu)}
                </td>
                {grandVals.map((v, idx) => (
                  <td key={idx} className="border border-slate-200 px-1.5 py-2 text-right font-mono text-[#3f6ad8]">
                    {formatAngka(v)}
                  </td>
                ))}
                <td className="border border-slate-200 px-2 py-2 text-right font-mono text-emerald-800 bg-emerald-100/60">
                  {formatAngkaZero(laporanData.grandTotalTarik)}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-right font-mono">
                  {formatAngkaZero(laporanData.grandSisaPagu)}
                </td>
              </tr>

              {/* Kumulatif Penarikan */}
              <tr className="bg-slate-50 font-bold italic text-slate-700">
                <td colSpan={4} className="border border-slate-200 px-3 py-1.5 text-right uppercase text-[10px]">
                  Akumulasi Kumulatif Penarikan Dana
                </td>
                {kumulatifVals.map((v, idx) => (
                  <td key={idx} className="border border-slate-200 px-1.5 py-1.5 text-right font-mono">
                    {formatAngka(v)}
                  </td>
                ))}
                <td className="border border-slate-200 px-2 py-1.5 text-right font-mono text-emerald-700">
                  {formatAngkaZero(laporanData.grandTotalTarik)}
                </td>
                <td className="border border-slate-200 px-2 py-1.5 text-right font-mono text-[#3f6ad8]">
                  {laporanData.grandPersen.toFixed(1)}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Rekapitulasi Per Sumber Dana */}
        {laporanData.sumberSummary.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase text-slate-700">
              Rekapitulasi Realisasi Penarikan Dana Per Sumber Dana
            </h4>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                    <th className="border border-slate-200 px-2 py-1.5 text-center w-16">Kode</th>
                    <th className="border border-slate-200 px-2.5 py-1.5 text-left min-w-[160px]">Sumber Dana</th>
                    <th className="border border-slate-200 px-2 py-1.5 text-right w-24">Pagu (Rp)</th>
                    {colHeaders.map((h) => (
                      <th key={h} className="border border-slate-200 px-1.5 py-1.5 text-right min-w-[72px]">
                        {h}
                      </th>
                    ))}
                    <th className="border border-slate-200 px-2 py-1.5 text-right w-24 bg-emerald-50/70 text-emerald-800">
                      Total Tarik
                    </th>
                    <th className="border border-slate-200 px-2 py-1.5 text-right w-24">Sisa Pagu</th>
                  </tr>
                </thead>
                <tbody>
                  {laporanData.sumberSummary.map((s) => {
                    const vals = isTriwulan ? s.quarters : s.months;
                    return (
                      <tr key={s.code} className="hover:bg-slate-50/60">
                        <td className="border border-slate-200 px-2 py-1.5 text-center font-mono font-bold text-slate-700">
                          {s.code}
                        </td>
                        <td className="border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-800">
                          {s.nama}{' '}
                          <span className="text-[10px] text-emerald-700 font-bold">({s.persen.toFixed(1)}%)</span>
                        </td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-mono font-semibold">
                          {formatAngkaZero(s.pagu)}
                        </td>
                        {vals.map((v, idx) => (
                          <td
                            key={idx}
                            className={`border border-slate-200 px-1.5 py-1.5 text-right font-mono ${
                              v > 0 ? 'text-[#3f6ad8] font-bold' : 'text-slate-300'
                            }`}
                          >
                            {formatAngka(v)}
                          </td>
                        ))}
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-mono font-bold text-emerald-700 bg-emerald-50/30">
                          {formatAngkaZero(s.totalTarik)}
                        </td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-mono text-slate-600">
                          {formatAngkaZero(s.sisaPagu)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Blok Tanda Tangan */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-center text-xs text-slate-800">
          <div>
            <p>Mengetahui,</p>
            <p className="font-bold uppercase">Kepala Desa {profilDesa.nama_desa}</p>
            <div className="h-16"></div>
            <p className="font-bold underline uppercase">{profilDesa.nama_kades}</p>
            <p className="text-[10px] text-slate-500">NIAP. {profilDesa.nip_kades || '-'}</p>
          </div>
          <div>
            <p>Telah Diverifikasi,</p>
            <p className="font-bold uppercase">Sekretaris Desa</p>
            <div className="h-16"></div>
            <p className="font-bold underline uppercase">{profilDesa.nama_sekdes}</p>
            <p className="text-[10px] text-slate-500">NIAP. {profilDesa.nip_sekdes || '-'}</p>
          </div>
          <div>
            <p>
              {profilDesa.nama_desa}, {formattedTanggalCetak}
            </p>
            <p className="font-bold uppercase">Kaur Keuangan</p>
            <div className="h-16"></div>
            <p className="font-bold underline uppercase">{profilDesa.nama_kaur_keuangan}</p>
            <p className="text-[10px] text-slate-500">NIAP. {profilDesa.nip_kaur_keuangan || '-'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
