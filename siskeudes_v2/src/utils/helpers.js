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

// FORMAT RUPIAH
export const formatRupiah = (angka) => {
  const nominal = Number(angka) || 0;
  const hasDecimal = nominal % 1 !== 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: hasDecimal ? 2 : 0,
    maximumFractionDigits: hasDecimal ? 2 : 0
  }).format(nominal);
};

// Formatting tanggal Indonesia
export const formatDateIndo = (dateStr) => {
  if (!dateStr) return "-";
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateStr).toLocaleDateString('id-ID', options);
};

// Format bulan menjadi nama bulan
export const formatBulanName = (bulanStr) => {
  if (!bulanStr) return '-';
  const bulanMap = {
    'januari': 'Januari', 'februari': 'Februari', 'maret': 'Maret', 'april': 'April',
    'mei': 'Mei', 'juni': 'Juni', 'juli': 'Juli', 'agustus': 'Agustus',
    'september': 'September', 'oktober': 'Oktober', 'november': 'November', 'desember': 'Desember'
  };
  return bulanMap[String(bulanStr).toLowerCase()] || bulanStr;
};

// Cek apakah tanggal dalam range bulan kegiatan
export const isDateInTimelineRange = (tanggal, bulanMulai, bulanSelesai) => {
  if (!bulanMulai) return true; // Hanya wajib mengecek batas awal bulan mulai
  const bulanMap = {
    'januari': 1, 'februari': 2, 'maret': 3, 'april': 4, 'mei': 5, 'juni': 6,
    'juli': 7, 'agustus': 8, 'september': 9, 'oktober': 10, 'november': 11, 'desember': 12
  };
  const bMulai = bulanMap[String(bulanMulai).toLowerCase()] || parseFloat(bulanMulai);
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
