// DATA KATEGORI ARUS KAS (NILAI DEFAULT FALLBACK)
export const KATEGORI_MASUK = [
  'Pendapatan Asli Desa (PAD)', 
  'Dana Desa (DD)', 
  'Alokasi Dana Desa (ADD)', 
  'Bagi Hasil Pajak & Retribusi (BHPR)', 
  'Bantuan Keuangan APBD', 
  'Lain Lain / Dana Khusus (Non-APBDes)',
  'Pendapatan Lain-Lain'
];

export const KATEGORI_KELUAR = [
  'Bidang Penyelenggaraan Pemerintahan Desa', 
  'Bidang Pelaksanaan Pembangunan Desa', 
  'Bidang Pembinaan Kemasyarakatan Desa', 
  'Bidang Pemberdayaan Masyarakat Desa', 
  'Bidang Penanggulangan Bencana & Darurat',
  'Lain Lain / Dana Khusus (Non-APBDes)'
];

// LIST BULAN UNTUK JADWAL KEGIATAN
export const BULAN_LIST = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

// Normalisasi Kode Kegiatan/Rekening agar nilai tanggal nyasar dari Google Sheets (mis. "2001-01-01")
// otomatis ditampilkan kembali sebagai teks kode biasa (mis. "01.01.01").
export const normalizeKodeTeks = (val) => {
  if (val === undefined || val === null) return '';
  const str = String(val).trim();
  const dateLike = str.match(/^20(\d{2})-(\d{2})-(\d{2})(?:T.*)?$/);
  if (dateLike) {
    const yy = dateLike[1];
    const mm = dateLike[2];
    const dd = dateLike[3];
    return `${dd}.${mm}.${yy}`;
  }
  return str;
};

const BULAN_LABEL_MAP = {
  januari: 'Januari', februari: 'Februari', maret: 'Maret', april: 'April',
  mei: 'Mei', juni: 'Juni', juli: 'Juli', agustus: 'Agustus',
  september: 'September', oktober: 'Oktober', november: 'November', desember: 'Desember'
};

const BULAN_INDEX_MAP = {
  januari: 1, februari: 2, maret: 3, april: 4, mei: 5, juni: 6,
  juli: 7, agustus: 8, september: 9, oktober: 10, november: 11, desember: 12
};

// Singleton Intl formatter agar tidak re-instansiasi ratusan kali setiap render tabel
const IDR_FORMATTER_INT = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

const IDR_FORMATTER_DEC = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const DATE_INDO_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  year: 'numeric',
  month: 'long',
  day: 'numeric'
});

// FORMAT RUPIAH
export const formatRupiah = (angka) => {
  const nominal = Number(angka) || 0;
  return nominal % 1 !== 0
    ? IDR_FORMATTER_DEC.format(nominal)
    : IDR_FORMATTER_INT.format(nominal);
};

// Formatting tanggal Indonesia
export const formatDateIndo = (dateStr) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return String(dateStr);
  return DATE_INDO_FORMATTER.format(d);
};

// Format bulan menjadi nama bulan
export const formatBulanName = (bulanStr) => {
  if (!bulanStr) return '-';
  return BULAN_LABEL_MAP[String(bulanStr).toLowerCase()] || bulanStr;
};

// Cek apakah tanggal dalam range bulan kegiatan
export const isDateInTimelineRange = (tanggal, bulanMulai, bulanSelesai) => {
  if (!bulanMulai) return true; // Hanya wajib mengecek batas awal bulan mulai
  const bMulai = BULAN_INDEX_MAP[String(bulanMulai).toLowerCase()] || parseFloat(bulanMulai);
  const date = new Date(tanggal);
  const bulanTanggal = date.getMonth() + 1;
  
  // PERUBAHAN: Hanya tolak jika SPP dibuat SEBELUM bulan mulai. Jika lewat/terlambat tetap diizinkan.
  return bulanTanggal >= bMulai;
};

// Peta warna Tailwind yang aman
export const getWarnaBg = (warna) => {
  switch (warna) {
    case 'emerald': return 'bg-emerald-500';
    case 'blue': return 'bg-blue-500';
    case 'amber': return 'bg-amber-500';
    case 'purple': return 'bg-purple-500';
    case 'rose': return 'bg-rose-500';
    default: return 'bg-slate-500';
  }
};

export const getWarnaText = (warna) => {
  switch (warna) {
    case 'emerald': return 'text-emerald-700';
    case 'blue': return 'text-blue-700';
    case 'amber': return 'text-amber-700';
    case 'purple': return 'text-purple-700';
    case 'rose': return 'text-rose-700';
    default: return 'text-slate-700';
  }
};

// Tanggal default sesuai tahun anggaran aktif/terpilih
export const getDefaultDateForYear = (tahun) => {
  const today = new Date();
  const cleanYear = String(tahun || today.getFullYear()).trim();
  if (String(today.getFullYear()) === cleanYear) {
    return today.toISOString().split('T')[0];
  }
  return `${cleanYear}-01-01`;
};

// Model penggabungan saldo akhir per Sumber Dana menjadi SiLPA tahun anggaran berikutnya
export const SILPA_MERGE_RULES = [
  {
    targetNama: 'Silpa Alokasi Dana Desa',
    defaultCode: 'SilpaADD',
    matchNames: ['alokasi dana desa', 'silpa alokasi dana desa', 'silpa add'],
    matchCodes: ['add', 'silpaadd', 'silpa add']
  },
  {
    targetNama: 'Silpa Dana Desa',
    defaultCode: 'SilpaDD',
    matchNames: ['dana desa', 'silpa dana desa', 'silpa dd'],
    matchCodes: ['dd', 'silpadd', 'silpa dd']
  },
  {
    targetNama: 'Silpa Bagi Hasil Pajak Daerah',
    defaultCode: 'SilpaBHPD',
    matchNames: ['bagi hasil pajak daerah', 'silpa bagi hasil pajak daerah', 'pajak daerah', 'silpa pajak daerah'],
    matchCodes: ['bhpd', 'silpabhpd', 'pajak']
  },
  {
    targetNama: 'Silpa Bagi Hasil Retribusi Daerah',
    defaultCode: 'SilpaBHRD',
    matchNames: ['bagi hasil retribusi daerah', 'silpa bagi hasil retribusi daerah', 'retribusi daerah', 'silpa retribusi daerah'],
    matchCodes: ['bhrd', 'silpabhrd', 'retribusi']
  },
  {
    targetNama: 'Silpa Pendapatan Asli Desa',
    defaultCode: 'SilpaPAD',
    matchNames: [
      'kios desa',
      'tanah kas desa',
      'bagi hasil bumdesma',
      'bagi hasil bumdes',
      'pendapatan asli desa',
      'silpa pendapatan asli desa',
      'silpa pad'
    ],
    matchCodes: ['pad', 'silpapad', 'silpa pad', 'kios', 'tkd', 'bumdesma', 'bumdes']
  },
  {
    targetNama: 'SILPA LAIN-LAIN',
    defaultCode: 'SilpaLain',
    matchNames: ['bunga bank', 'silpa lain lain', 'silpa lain'],
    matchCodes: ['silpalain', 'silpa lain']
  }
];

export const normalizeSumberName = (str) => {
  return String(str || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
};

const findExistingSumberByRule = (sumberDanaList, rule) => {
  const targetNorm = normalizeSumberName(rule.targetNama);
  const defaultCodeNorm = normalizeSumberName(rule.defaultCode);
  return (
    sumberDanaList.find((s) => normalizeSumberName(s.nama) === targetNorm) ||
    sumberDanaList.find((s) => normalizeSumberName(s.code) === defaultCodeNorm) ||
    null
  );
};

export const resolveSilpaTargetForSumber = (sumber, sumberDanaList = []) => {
  const normNama = normalizeSumberName(sumber?.nama);
  const normCode = normalizeSumberName(sumber?.code);

  for (let i = 0; i < SILPA_MERGE_RULES.length; i++) {
    const rule = SILPA_MERGE_RULES[i];
    const nameMatched = rule.matchNames.some((m) => normNama === m || normNama.includes(m));
    const codeMatched = rule.matchCodes.some((c) => normCode === c);
    if (nameMatched || codeMatched) {
      const existing = findExistingSumberByRule(sumberDanaList, rule);
      if (existing) {
        return {
          targetCode: String(existing.code).trim(),
          targetNama: String(existing.nama || existing.code).trim()
        };
      }
      return {
        targetCode: rule.defaultCode,
        targetNama: rule.targetNama
      };
    }
  }

  if (normNama.includes('silpa') || normCode.includes('silpa')) {
    return {
      targetCode: String(sumber.code).trim(),
      targetNama: String(sumber.nama || sumber.code).trim()
    };
  }

  const autoExisting = sumberDanaList.find((s) => normalizeSumberName(s.nama) === `silpa ${normNama}`);
  if (autoExisting) {
    return {
      targetCode: String(autoExisting.code).trim(),
      targetNama: String(autoExisting.nama || autoExisting.code).trim()
    };
  }

  const fallbackRule = SILPA_MERGE_RULES[SILPA_MERGE_RULES.length - 1];
  const fallbackExisting = findExistingSumberByRule(sumberDanaList, fallbackRule);
  if (fallbackExisting) {
    return {
      targetCode: String(fallbackExisting.code).trim(),
      targetNama: String(fallbackExisting.nama || fallbackExisting.code).trim()
    };
  }
  return {
    targetCode: fallbackRule.defaultCode,
    targetNama: fallbackRule.targetNama
  };
};

export const computeSilpaCarryOverPlan = (sumberDanaList = [], kasCairPerSumberMap = {}) => {
  const groupedMap = {};
  const orderedKeys = [];

  sumberDanaList.forEach((s) => {
    const codeStr = String(s.code || '').trim();
    if (!codeStr) return;
    const sisa = Math.max(0, Number(kasCairPerSumberMap[codeStr]?.sisa || 0));
    if (sisa <= 0) return;

    const target = resolveSilpaTargetForSumber(s, sumberDanaList);
    const key = target.targetCode;
    if (!groupedMap[key]) {
      groupedMap[key] = {
        targetCode: target.targetCode,
        targetNama: target.targetNama,
        total: 0,
        sources: []
      };
      orderedKeys.push(key);
    }
    groupedMap[key].total += sisa;
    groupedMap[key].sources.push({
      code: codeStr,
      nama: String(s.nama || codeStr).trim(),
      sisa
    });
  });

  const items = orderedKeys.map((k) => groupedMap[k]).filter((item) => item.total > 0);
  const totalSilpa = items.reduce((acc, item) => acc + item.total, 0);
  return { items, totalSilpa };
};
