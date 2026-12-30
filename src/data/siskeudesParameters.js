/**
 * DAFTAR PARAMETER BIDANG, SUB BIDANG, DAN KEGIATAN RESMI SISKEUDES
 * Sumber: Pemerintah Kabupaten Banyuwangi (Kode 35.10 — Provinsi Jawa Timur)
 * Total: 5 Bidang, 27 Sub Bidang, 252 Parameter Kegiatan
 */

export const SISKEUDES_PARAM_META = {
  kabupaten: 'PEMERINTAH KABUPATEN BANYUWANGI',
  kodeKabupaten: '10',
  provinsi: 'PROVINSI JAWA TIMUR',
  kodeProvinsi: '35'
};

export const SISKEUDES_BIDANG = [
  { code: '01', nama: 'BIDANG PENYELENGGARAN PEMERINTAHAN DESA' },
  { code: '02', nama: 'BIDANG PELAKSANAAN PEMBANGUNAN DESA' },
  { code: '03', nama: 'BIDANG PEMBINAAN KEMASYARAKATAN' },
  { code: '04', nama: 'BIDANG PEMBERDAYAAN MASYARAKAT' },
  { code: '05', nama: 'BIDANG PENANGGULANGAN BENCANA, DARURAT DAN MENDESAK DESA' }
];

export const SISKEUDES_SUB_BIDANG = [
  // BIDANG 01
  { code: '01.01', bidangCode: '01', nama: 'Penyelenggaran Belanja Siltap, Tunjangan dan Operasional Pemerintahan Desa' },
  { code: '01.02', bidangCode: '01', nama: 'Penyediaan Sarana Prasarana Pemerintahan Desa' },
  { code: '01.03', bidangCode: '01', nama: 'Pengelolaan Administrasi Kependudukan, Pencatatan Sipil, Statistik dan Kearsipan' },
  { code: '01.04', bidangCode: '01', nama: 'Penyelenggaraan Tata Praja Pemerintahan, Perencanaan, Keuangan dan Pelaporan' },
  { code: '01.05', bidangCode: '01', nama: 'Sub Bidang Pertanahan' },

  // BIDANG 02
  { code: '02.01', bidangCode: '02', nama: 'Sub Bidang Pendidikan' },
  { code: '02.02', bidangCode: '02', nama: 'Sub Bidang Kesehatan' },
  { code: '02.03', bidangCode: '02', nama: 'Sub Bidang Pekerjaan Umum dan Penataan Ruang' },
  { code: '02.04', bidangCode: '02', nama: 'Sub Bidang Kawasan Pemukiman' },
  { code: '02.05', bidangCode: '02', nama: 'Sub Bidang Kehutanan dan Lingkungan Hidup' },
  { code: '02.06', bidangCode: '02', nama: 'Sub Bidang Perhubungan, Komunikasi dan Informatika' },
  { code: '02.07', bidangCode: '02', nama: 'Sub Bidang Energi dan Sumberdaya Mineral' },
  { code: '02.08', bidangCode: '02', nama: 'Sub Bidang Pariwisata' },

  // BIDANG 03
  { code: '03.01', bidangCode: '03', nama: 'Sub Bidang Ketenteraman, Ketertiban Umum dan Perlindungan Masyarakat' },
  { code: '03.02', bidangCode: '03', nama: 'Sub Bidang Kebudayaan dan Keagamaan' },
  { code: '03.03', bidangCode: '03', nama: 'Sub Bidang Kepemudaan dan Olahraga' },
  { code: '03.04', bidangCode: '03', nama: 'Sub Bidang Kelembagaan Masyarakat' },

  // BIDANG 04
  { code: '04.01', bidangCode: '04', nama: 'Sub Bidang Kelautan dan Perikanan' },
  { code: '04.02', bidangCode: '04', nama: 'Sub Bidang Pertanian dan Peternakan' },
  { code: '04.03', bidangCode: '04', nama: 'Sub Bidang Peningkatan Kapasitas Aparatur Desa' },
  { code: '04.04', bidangCode: '04', nama: 'Sub Bidang Pemberdayaan Perempuan, Perlindungan Anak dan Keluarga' },
  { code: '04.05', bidangCode: '04', nama: 'Sub Bidang Koperasi, Usaha Micro Kecil dan Menengah (UMKM)' },
  { code: '04.06', bidangCode: '04', nama: 'Sub Bidang Dukungan Penanaman Modal' },
  { code: '04.07', bidangCode: '04', nama: 'Sub Bidang Perdagangan dan Perindustrian' },

  // BIDANG 05
  { code: '05.01', bidangCode: '05', nama: 'Sub Bidang Penanggulangan Bencana' },
  { code: '05.02', bidangCode: '05', nama: 'Sub Bidang Keadaan Darurat' },
  { code: '05.03', bidangCode: '05', nama: 'Sub Bidang Keadaan Mendesak' }
];

const RAW_KEGIATAN = [
  // 01.01
  ['01.01.01', 'Penyediaan Penghasilan Tetap dan Tunjangan Kepala Desa'],
  ['01.01.02', 'Penyediaan Penghasilan Tetap dan Tunjangan Perangkat Desa'],
  ['01.01.03', 'Penyediaan Jaminan Sosial bagi Kepala Desa dan Perangkat Desa'],
  ['01.01.04', 'Penyediaan Operasional Pemerintah Desa (ATK, Honor PKPKD dan PPKD dll)'],
  ['01.01.05', 'Penyediaan Tunjangan BPD'],
  ['01.01.06', 'Penyediaan Operasional BPD (rapat, ATK, Makan Minum, Pakaian Seragam, Listrik dll)'],
  ['01.01.07', 'Penyediaan Insentif/Operasional RT/RW'],
  ['01.01.08', 'Penyediaan Operasional Pemerintah Desa yang bersumber dari Dana Desa'],
  ['01.01.09', 'Penyediaan Jaminan Sosial bagi BPD'],
  ['01.01.90', 'Penyediaan Tunjangan Kepala Desa Bersumber dari TKD'],
  ['01.01.91', 'Penyediaan Tunjangan Perangkat Desa Bersumber dari TKD'],

  // 01.02
  ['01.02.01', 'Penyediaan Sarana (Aset Tetap) Perkantoran/Pemerintahan'],
  ['01.02.02', 'Pemeliharaan Gedung/Prasarana Kantor Desa'],
  ['01.02.03', 'Pembangunan/Rehabilitasi/Peningkatan Gedung/Prasarana Kantor Desa **)'],
  ['01.02.90', 'Pembangunan mushola /tempat peribadatan di lingkungan Kantor Desa'],
  ['01.02.91', 'Pengadaan kendaraan dinas / operasional Pemerintah Desa'],
  ['01.02.92', 'Pengadaan mebelair'],
  ['01.02.93', 'Pengadaan alat studio dan komunikasi'],
  ['01.02.94', 'Pengadaan mesin absensi'],
  ['01.02.95', 'Pembangunan / Rehabilitasi / Peningkatan Lansekap/Taman Kantor'],
  ['01.02.96', 'Pengadaan / Pemeliharaan Jaringan Internet'],
  ['01.02.97', 'Peningkatan pelayanan publik'],

  // 01.03
  ['01.03.01', 'Pelayanan Administrasi Umum dan Kependudukan'],
  ['01.03.02', 'Penyusunan, Pendataan, dan Pemutakhiran Profil Desa **)'],
  ['01.03.03', 'Pengelolaan Administrasi dan Kearsipan Pemerintahan Desa'],
  ['01.03.04', 'Penyuluhan dan Penyadaran Masyarakat tentang Kependudukan dan Capil'],
  ['01.03.05', 'Pemetaan dan Analisis Kemiskinan Desa secara Partisipatif'],
  ['01.03.90', 'Pembangunan / Pemeliharaan Jaringan dan Database Informasi Kearsipan'],
  ['01.03.91', 'Pengelolaan Penyimpanan Arsip Desa'],

  // 01.04
  ['01.04.01', 'Penyelenggaraan Musyawarah Perencanaan Desa/Pembahasan APBDes (Reguler)'],
  ['01.04.02', 'Penyelenggaraan Musyawarah Desa Lainnya (Musdus, Rembug desa Non Reguler)'],
  ['01.04.03', 'Penyusunan Dokumen Perencanaan Desa (RPJMDesa/RKPDesa dll)'],
  ['01.04.04', 'Penyusunan Dokumen Keuangan Desa (APBDes, APBDes Perubahan, LPJ dll)'],
  ['01.04.05', 'Pengelolaan Administrasi/ Inventarisasi/Penilaian Aset Desa'],
  ['01.04.06', 'Penyusunan Kebijakan Desa (Perdes/Perkades selain Perencanaan/Keuangan)'],
  ['01.04.07', 'Penyusunan Laporan Kepala Desa, LPPDesa dan Informasi Kepada Masyarakat'],
  ['01.04.08', 'Pengembangan Sistem Informasi Desa'],
  ['01.04.09', 'Koordinasi/Kerjasama Penyelenggaraan Pemerintahan & Pembangunan Desa'],
  ['01.04.10', 'Dukungan Pelaksanaan & Sosialisasi Pilkades, Penyaringan dan Penjaringan Perangkat Desa, dan Pemilihan BPD (yang menjadi wewenang Desa)'],
  ['01.04.11', 'Penyelenggaraan Lomba antar Kewilayahan & Pengiriman Kontingen dalam Mengikuti Lomba Desa'],
  ['01.04.12', 'Dukungan Biaya Operasional dan Biaya Lainnya untuk Desa Persiapan'],
  ['01.04.90', 'Kegiatan Rapat-rapat Perangkat Desa'],
  ['01.04.91', 'Manajemen Pengamanan Aset /Barang Desa'],
  ['01.04.92', 'Penyusunan Produk Hukum Desa'],
  ['01.04.93', 'Pengukuran, pelacakan, penyiapan patok dan dokumen penegasan batas'],
  ['01.04.94', 'Pengangkatan dan Pemberhentian Perangkat Desa'],
  ['01.04.95', 'Fasilitasi Pembentukan Lembaga Kemasyarakatan Desa'],
  ['01.04.96', 'Fasilitasi pelaksanaan Pilkades'],

  // 01.05
  ['01.05.01', 'Sertifikasi Tanah Kas Desa'],
  ['01.05.02', 'Administrasi Pertanahan (Pendaftaran Tanah dan Pemberian Registrasi Agenda Pertanahan)'],
  ['01.05.03', 'Fasilitasi Sertifikasi Tanah untuk Masyarakat Miskin'],
  ['01.05.04', 'Kegiatan Mediasi Konflik Pertanahan'],
  ['01.05.05', 'Kegiatan Penyuluhan Pertanahan'],
  ['01.05.06', 'Administrasi Pajak Bumi dan Bangunan (PBB)'],
  ['01.05.07', 'Penentuan/Penegasan Batas/patok Tanah Kas Desa'],
  ['01.05.08', 'Penyediaan Tanah Kas Desa'],
  ['01.05.90', 'Pemutakhiran/update kutipan/Buku Tanah Desa'],
  ['01.05.91', 'Pengadaan tanah untuk kepentingan Pemerintah Desa'],

  // 02.01
  ['02.01.01', 'Penyelenggaraan PAUD/TK/TPA/TKA/TPQ/Madrasah Non-Formal Milik Desa (Honor, Pakaian dll)'],
  ['02.01.02', 'Dukungan Penyelenggaraan PAUD (APE, Sarana PAUD dst)'],
  ['02.01.03', 'Penyuluhan dan Pelatihan Pendidikan Bagi Masyarakat'],
  ['02.01.04', 'Pemeliharaan Sarana Prasarana Perpustakaan/Taman Bacaan/Sanggar Belajar Milik Desa'],
  ['02.01.05', 'Pemeliharaan Sarana Prasarana PAUD/TK/TPA/TKA/TPQ/Madrasah Non-formal Milik Desa'],
  ['02.01.06', 'Pembangunan/Rehabilitasi/Peningkatan/Pengadaan Sarana/Prasarana/Alat Peraga PAUD/TK/TPA/TKA/TPQ/Madrasah Nonformal'],
  ['02.01.07', 'Pembangunan/Rehabilitasi/Peningkatan Sarana/Prasarana Perpustakaan/Taman Bacaan Desa/Sanggar Belajar Milik Desa'],
  ['02.01.08', 'Pengelolaan Perpustakaan Milik Desa (Pengadaan Buku, Honor, Taman Baca)'],
  ['02.01.09', 'Pengembangan dan Pembinaan Sanggar Seni dan Belajar'],
  ['02.01.10', 'Dukungan Pendidikan bagi Siswa Miskin/Berprestasi'],
  ['02.01.90', 'Pembangunan/Rehabilitasi/Peningkatan Balai Pelatihan Masyarakat'],
  ['02.01.91', 'Dukungan Penyelenggaraan Sarana Prasarana Balai Pelatihan Masyarakat'],

  // 02.02
  ['02.02.01', 'Penyelenggaraan Pos Kesehatan Desa/Polindes Milik Desa (obat, Insentif, KB, dsb)'],
  ['02.02.02', 'Penyelenggaraan Posyandu (Makanan Tambahan, Kelas Bumil, Lansia, Insentif)'],
  ['02.02.03', 'Penyuluhan dan Pelatihan Bidang Kesehatan (Untuk Masyarakat, Tenaga dan Kader Kesehatan dll)'],
  ['02.02.04', 'Penyelenggaraan Desa Siaga Kesehatan'],
  ['02.02.05', 'Pembinaan Palang Merah Remaja (PMR) Tingkat Desa'],
  ['02.02.06', 'Pengasuhan Bersama atau Bina Keluarga Balita (BKB)'],
  ['02.02.07', 'Pembinaan dan Pengawasan Upaya Kesehatan Tradisional'],
  ['02.02.08', 'Pemeliharaan Sarana Prasarana Posyandu/Polindes/PKD'],
  ['02.02.09', 'Pembangunan/Rehabilitasi/Peningkatan/Pengadaan Sarana/Prasarana Posyandu/Polindes/PKD **'],
  ['02.02.90', 'Pengadaan / Pemeliharaan Mobil Sehat Desa'],
  ['02.02.91', 'Pengadaan / Pemeliharaan Mobil Ambulance / Jenazah Desa'],

  // 02.03
  ['02.03.01', 'Pemeliharaan Jalan Desa'],
  ['02.03.02', 'Pemeliharaan Jalan Lingkungan Pemukiman/Gang'],
  ['02.03.03', 'Pemeliharaan Jalan Usaha Tani'],
  ['02.03.04', 'Pemeliharaan Jembatan Desa'],
  ['02.03.05', 'Pemeliharaan Prasarana Jalan Desa (Gorong-gorong/Selokan/Parit/Drainase dll)'],
  ['02.03.06', 'Pemeliharaan Gedung/Prasarana Balai Desa/Balai Kemasyarakatan'],
  ['02.03.07', 'Pemeliharaan Pemakaman /Situs Bersejarah/Petilasan Milik Desa'],
  ['02.03.08', 'Pemeliharaan Embung Milik Desa'],
  ['02.03.09', 'Pemeliharaan Monumen/Gapura/Batas Desa'],
  ['02.03.10', 'Pembangunan/Rehabilitasi/Peningkatan/Pengerasan Jalan Desa **)'],
  ['02.03.11', 'Pembangunan/Rehabilitasi/Peningkatan/Pengerasan Jalan Lingkungan Permukiman **)'],
  ['02.03.12', 'Pembangunan/Rehabilitasi/Peningkatan/Pengerasan Jalan Usaha Tani **)'],
  ['02.03.13', 'Pembangunan/Rehabilitasi/Peningkatan/Pengerasan Jembatan Milik Desa **)'],
  ['02.03.14', 'Pembangunan/Rehabilitasi/Peningkatan Prasarana Jalan Desa (Gorong, selokan dll)'],
  ['02.03.15', 'Pembangunan/Rehabilitasi/Peningkatan Balai Desa/Balai Kemasyarakatan **)'],
  ['02.03.16', 'Pembangunan/Rehabilitasi/Peningkatan Pemakaman Milik Desa/Situs Bersejarah Milik Desa/Petilasan'],
  ['02.03.17', 'Pembuatan/Pemutakhiran Peta Wilayah dan Sosial Desa **)'],
  ['02.03.18', 'Penyusunan Dokumen Perencanaan Tata Ruang Desa'],
  ['02.03.19', 'Pembangunan/Rehabilitasi/Peningkatan Embung Desa **)'],
  ['02.03.20', 'Pembangunan/Rehabilitasi/Peningkatan Monumen/Gapura/Batas Desa **)'],
  ['02.03.21', 'Pengurukan Tanah dalam rangka mendukung Koperasi Desa Merah Putih (KDMP)'],
  ['02.03.90', 'Pembangunan/Rehabilitasi/Peningkatan Gedung Serbaguna Desa'],
  ['02.03.91', 'Pembangunan/Rehabilitasi/Peningkatan Saluran Irigasi'],
  ['02.03.92', 'Pembangunan Pintu Air'],
  ['02.03.93', 'Pelaksanaan Normalisasi Saluran Sungai'],
  ['02.03.94', 'Pembangunan / Rehabilitasi Tanggul Pemecah Ombak'],
  ['02.03.95', 'Pembangunan / Rehabilitasi Sarana Pengaman Pantai'],
  ['02.03.96', 'Pembangunan / Rehabilitasi / Pengelolaan Tambatan Perahu'],
  ['02.03.97', 'Pembangunan / Rehabilitasi Bantaran Tanggul Sungai'],

  // 02.04
  ['02.04.01', 'Dukungan Pelaksanaan Program Pembangunan/Rehab Rumah Tidak Layak Huni GAKIN'],
  ['02.04.02', 'Pemeliharaan Sumur Resapan Milik Desa'],
  ['02.04.03', 'Pemeliharaan Sumber Air Bersih Milik Desa (Mata Air, Penampung Air, Sumur Bor dll)'],
  ['02.04.04', 'Pemeliharaan Sambungan Air Bersih ke Rumah Tangga (Pipanisasi dll)'],
  ['02.04.05', 'Pemeliharaan Sanitasi Pemukiman (Gorong-gorong, Selokan, Parit diluar Prasarana Jalan)'],
  ['02.04.06', 'Pemeliharaan Fasilitas Jamban Umum/MCK Umum dll'],
  ['02.04.07', 'Pemeliharaan Fasilitas Pengelolaan Sampah Desa (Penampungan, Bank Sampah, dll)'],
  ['02.04.08', 'Pemeliharaan Sistem Pembuangan Air Limbah (Drainase, Air limbah Rumah Tangga)'],
  ['02.04.09', 'Pemeliharaan Taman/Taman Bermain Anak Milik Desa'],
  ['02.04.10', 'Pembangunan/Rehabilitasi/Peningkatan Sumur Resapan **)'],
  ['02.04.11', 'Pembangunan/Rehabilitasi/Peningkatan Sumber Air Bersih Milik Desa **)'],
  ['02.04.12', 'Pembangunan/Rehabilitasi/Peningkatan Sambungan Air Bersih ke Rumah Tangga **)'],
  ['02.04.13', 'Pembangunan/Rehabilitasi/Peningkatan Sanitasi Permukiman **)'],
  ['02.04.14', 'Pembangunan/Rehabilitasi/Peningkatan Fasilitas Jamban Umum/MCK umum, dll **)'],
  ['02.04.15', 'Pembangunan/Rehabilitasi/Peningkatan Fasilitas Pengelolaan Sampah **)'],
  ['02.04.16', 'Pembangunan/Rehabilitasi/Peningkatan Sistem Pembuangan Air Limbah **)'],
  ['02.04.17', 'Pembangunan/Rehabilitasi/Peningkatan Taman/Taman Bermain Anak Milik Desa **)'],
  ['02.04.90', 'Pembangunan Bak Cuci Tangan'],
  ['02.04.91', 'Pengelolaan air minum berskala desa'],
  ['02.04.92', 'Pengelolaan tempat pemandian umum'],

  // 02.05
  ['02.05.01', 'Pengelolaan Hutan Milik Desa'],
  ['02.05.02', 'Pengelolaan Lingkungan Hidup Milik Desa'],
  ['02.05.03', 'Pelatihan/Sosialisasi/Penyuluhan/Penyadaran tentang LH dan Kehutanan **)'],
  ['02.05.90', 'Pemeliharaan Hutan Bakau'],
  ['02.05.91', 'Pembersihan Daerah Aliran Sungai'],
  ['02.05.92', 'Perlindungan Terumbu Karang'],
  ['02.05.93', 'Pencegahan Abrasi Pantai'],
  ['02.05.94', 'Pengelolaan embung desa'],

  // 02.06
  ['02.06.01', 'Pembuatan Rambu-rambu di Jalan Desa'],
  ['02.06.02', 'Penyelenggaraan Informasi Publik Desa (Poster, Baliho Dll)'],
  ['02.06.03', 'Pengelolaan dan Pembuatan Jaringan/Instalasi Komunikasi dan Informasi Lokal Desa'],
  ['02.06.04', 'Pemeliharaan Sarana dan Prasarana Transportasi Desa'],
  ['02.06.05', 'Pembangunan/Rehabilitasi/Peningkatan/Pengadaan Sarana & Prasarana Transportasi Desa'],
  ['02.06.90', 'Pengadaan / Pemeliharaan LPJU'],
  ['02.06.91', 'Pengadaan Jasa Listrik LPJU'],
  ['02.06.92', 'Pembangunan Trotoar'],

  // 02.07
  ['02.07.01', 'Pemeliharaan Sarana dan Prasarana Energi Alternatif Tingkat Desa'],
  ['02.07.02', 'Pembangunan/Rehabilitasi/Peningkatan Sarana & Prasarana Energi Alternatif Desa'],
  ['02.07.99', 'Lain-lain kegiatan sub bidang Energi dan Sumber Daya Mineral'],

  // 02.08
  ['02.08.01', 'Pemeliharaan Sarana dan Prasarana Pariwisata Milik Desa'],
  ['02.08.02', 'Pembangunan/Rehabilitasi/Peningkatan Sarana dan Prasarana Pariwisata Milik Desa **)'],
  ['02.08.03', 'Pengembangan Pariwisata Tingkat Desa'],
  ['02.08.90', 'Penyediaan Angkutan Wisata'],

  // 03.01
  ['03.01.01', 'Pengadaan/Penyelenggaraan Pos Keamanan Desa'],
  ['03.01.02', 'Penguatan & Peningkatan Kapasitas Tenaga Keamanan/Ketertiban oleh Pemdes'],
  ['03.01.03', 'Koordinasi Pembinaan Keamanan, Ketertiban & Perlindungan Masy. Skala Lokal Desa'],
  ['03.01.04', 'Persiapan Kesiapsiagaan/Tanggap Bencana Skala Lokal Desa'],
  ['03.01.05', 'Penyediaan Pos Kesiapsiagaan Bencana Skala Lokal Desa'],
  ['03.01.06', 'Bantuan Hukum Untuk Aparatur Desa dan Masyarakat Miskin'],
  ['03.01.07', 'Pelatihan/Penyuluhan/Sosialisasi kepada Masy. di Bid. Hukum & Pelindungan Masy.'],
  ['03.01.90', 'Pelaksanaan Mediasi dan Perdamaian Konflik Masyarakat Desa'],
  ['03.01.91', 'Penyuluhan program-program pemerintah serta sosialisasi regulasi'],
  ['03.01.92', 'Pelaksanaan Gotong Royong Masyarakat Desa'],

  // 03.02
  ['03.02.01', 'Pembinaan Group Kesenian dan Kebudayaan Tingkat Desa'],
  ['03.02.02', 'Pengiriman Kontingen Group Kesenian & Kebudayaan (Wakil Desa tkt. Kec/Kab/Kot)'],
  ['03.02.03', 'Penyelenggaraan Festival Kesenian, Adat/Kebudayaan, dan Keagamaan (HUT RI, Raya Keagamaan dll)'],
  ['03.02.04', 'Pemeliharaan Sarana Prasarana Kebudayaan, Rumah Adat dan Keagamaan Milik Desa'],
  ['03.02.05', 'Pembangunan/Rehabilitasi Sarana Prasarana Kebudayaan/Rumah Adat/Keagamaan Milik Desa **)'],
  ['03.02.90', 'Pembuatan Film Pendek / Dokumenter Desa'],
  ['03.02.91', 'Pembinaan Kerukunan Umat Beragama'],

  // 03.03
  ['03.03.01', 'Pengiriman Kontingen Kepemudaan & Olahraga Sebagai Wakil Desa tkt Kec/Kab/Kota'],
  ['03.03.02', 'Penyelenggaraan Pelatihan Kepemudaan Tingkat Desa'],
  ['03.03.03', 'Penyelenggaraan Festival/Lomba Kepemudaan dan Olahraga Tingkat Desa'],
  ['03.03.04', 'Pemeliharaan Sarana dan Prasarana Kepemudaan dan Olahraga Milik Desa'],
  ['03.03.05', 'Pembangunan/Rehabilitasi/Peningkatan Sarana dan Prasarana Kepemudaan & Olahraga Milik Desa'],
  ['03.03.06', 'Pembinaan Karang Taruna/Klub Kepemudaan/Olahraga Tingkat Desa'],
  ['03.03.90', 'Fasilitasi Aksi Bakti Sosial Kepemudaan'],
  ['03.03.91', 'Fasilitasi Temu Wicara Organisasi Pemuda'],
  ['03.03.92', 'Penyuluhan / Sosialisasi Pencegahan Bahaya Narkoba / Pergaulan Bebas'],
  ['03.03.93', 'Fasilitasi Peringatan Hari Sumpah Pemuda'],

  // 03.04
  ['03.04.01', 'Pembinaan Lembaga Adat'],
  ['03.04.02', 'Pembinaan LKMD/LPM/LPMD'],
  ['03.04.03', 'Pembinaan PKK'],
  ['03.04.04', 'Pelatihan Pembinaan Lembaga Kemasyarakatan'],
  ['03.04.90', 'Pembinaan Kelompok Perempuan'],
  ['03.04.91', 'Pembinaan Masyarakat/Keluarga Miskin'],
  ['03.04.92', 'Pembinaan Kerukunan Warga Masyarakat Desa'],
  ['03.04.93', 'Penguatan dan peningkatan kapasitas kelompok masyarakat'],

  // 04.01
  ['04.01.01', 'Pemeliharaan Karamba/Kolam Perikanan Darat Milik Desa'],
  ['04.01.02', 'Pemeliharaan Pelabuhan Perikanan Sungai/Kecil Milik Desa'],
  ['04.01.03', 'Pembangunan/Rehabilitasi/Peningkatan Karamba/Kolam Perikanan Darat Milik Desa'],
  ['04.01.04', 'Pembangunan/Rehabilitasi/Peningkatan Pelabuhan Perikanan Sungai/Kecil Milik Desa'],
  ['04.01.05', 'Bantuan Perikanan (Bibit/Pakan/dll)'],
  ['04.01.06', 'Bimtek/Pelatihan/Pengenalan TTG untuk Perikanan Darat/Nelayan **)'],
  ['04.01.90', 'Pembangunan/Rehabilitasi/Peningkatan Sarana Prasarana Pemberdayaan'],
  ['04.01.91', 'Pengadaan Teknologi Tepat Guna untuk Perikanan'],
  ['04.01.92', 'Pengelolaan dan budidaya perikanan milik desa lainnya'],

  // 04.02
  ['04.02.01', 'Peningkatan Produksi Tanaman Pangan (alat produksi/pengelolaan/penggilingan)'],
  ['04.02.02', 'Peningkatan Produksi Peternakan (alat produksi/pengelolaan/kandang)'],
  ['04.02.03', 'Penguatan Ketahanan Pangan Tingkat Desa (Lumbung Desa dll)'],
  ['04.02.04', 'Pemeliharaan Saluran Irigasi Tersier/Sederhana'],
  ['04.02.05', 'Pelatihan/Bimtek/Pengenalan Teknologi Tepat Guna untuk Pertanian/Peternakan'],
  ['04.02.06', 'Pembangunan/Rehabilitasi/Peningkatan Saluran Irigasi Tersier/Sederhana'],
  ['04.02.90', 'Pelatihan/Bimtek/Sosialisasi Diversifikasi Produk Pertanian dan Peternakan'],
  ['04.02.91', 'Pengadaan Teknologi Tepat Guna untuk Pertanian/Peternakan'],
  ['04.02.92', 'Pelatihan Keterampilan Usaha Budidaya Pertanian/Peternakan'],
  ['04.02.93', 'Bantuan Pertanian / Peternakan (bibit, pakan, dsb)'],
  ['04.02.94', 'Pengelolaan dan budidaya pertanian, peternakan, dan perkebunan lainnya'],

  // 04.03
  ['04.03.01', 'Peningkatan Kapasitas Kepala Desa'],
  ['04.03.02', 'Peningkatan Kapasitas Perangkat Desa'],
  ['04.03.03', 'Peningkatan Kapasitas BPD'],
  ['04.03.90', 'Sosialisasi / Bimbingan Teknis Implementasi Peraturan Perundang-undangan'],
  ['04.03.91', 'Sosialisasi / Bimbingan Teknis Implementasi Teknologi Informatika'],
  ['04.03.92', 'Pembinaan Mental dan Rohani Perangkat Desa/BPD'],
  ['04.03.93', 'Pelatihan / Sosialisasi / Bimbingan Lainnya bagi Aparatur Perangkat Desa'],

  // 04.04
  ['04.04.01', 'Pelatihan dan Penyuluhan Pemberdayaan Perempuan'],
  ['04.04.02', 'Pelatihan dan Penyuluhan Perlindungan Anak'],
  ['04.04.03', 'Pelatihan dan Penguatan Penyandang Difabel (Penyandang Disabilitas)'],
  ['04.04.04', 'Pengelolaan Ruang Bersama Indonesia (RBI)'],
  ['04.04.90', 'Fasilitasi Peringatan Hari Anak Nasional'],
  ['04.04.91', 'Kegiatan Peningkatan Kapasitas Kelompok Pemerhati dan Perlindungan'],
  ['04.04.92', 'Pelatihan Keterampilan Usaha bagi Warga Miskin'],
  ['04.04.93', 'Pelatihan dan Pendidikan bagi Penghuni Panti Asuhan / Panti Jompo'],
  ['04.04.94', 'Pengadaan Sarana dan Prasarana Pendukung Usaha bagi Keluarga Miskin'],
  ['04.04.95', 'Penanganan bagi penyandang kesejahteraan sosial'],

  // 04.05
  ['04.05.01', 'Pelatihan Manajemen Koperasi/KUD/UMKM'],
  ['04.05.02', 'Pengembangan Sarana Prasarana Usaha Mikro, Kecil, Menengah dan Koperasi'],
  ['04.05.03', 'Pengadaan Teknologi Tepat Guna Untuk Pengembangan Ekonomi Pedesaan Non Pertanian'],
  ['04.05.90', 'Sosialisasi/Pelatihan Pemanfaatan Teknologi Tepat Guna Bagi Usaha Mikro'],
  ['04.05.91', 'Peningkatan Peran Koperasi Wanita'],
  ['04.05.92', 'Fasilitasi Peningkatan Kemitraan Usaha Mikro Kecil dan Menengah (UMKM)'],
  ['04.05.93', 'Penyelenggaraan Promosi Produk Usaha Mikro Kecil dan Menengah (UMKM)'],
  ['04.05.94', 'Penyelenggaraan Pameran Investasi/Produk Unggulan Desa'],
  ['04.05.95', 'Pengembangan produk unggulan desa'],

  // 04.06
  ['04.06.01', 'Pembentukan BUM Desa (Persiapan dan Pembentukan Awal BUMDesa)'],
  ['04.06.02', 'Pelatihan Pengelolaan BUM Desa (Pelatihan yg dilaksanakan oleh Pemdes)'],
  ['04.06.99', 'Lain-lain Kegiatan Sub Bidang Dukungan Penanaman Modal'],

  // 04.07
  ['04.07.01', 'Pemeliharaan Pasar Desa/Kios Milik Desa'],
  ['04.07.02', 'Pembangunan/Rehab Pasar Desa/Kios Milik Desa'],
  ['04.07.03', 'Pengembangan Industri Kecil Tingkat Desa'],
  ['04.07.04', 'Pembentukan/Fasilitasi/Pelatihan/Pendampingan kelompok usaha ekonomi produktif'],
  ['04.07.90', 'Pameran Produk Usaha Industri Kerajinan'],
  ['04.07.91', 'Pembangunan Rumah Produksi Kreatif'],
  ['04.07.92', 'Pengadaan Sarana dan Prasarana Rumah Produksi Kreatif'],
  ['04.07.93', 'Lomba Kreasi dan Inovasi Produk Usaha Industri Kerajinan / Industri'],
  ['04.07.94', 'Pembangunan / Peningkatan Toko Online Desa'],
  ['04.07.95', 'Pembangunan Gudang Barang Desa'],
  ['04.07.96', 'Pembangunan / Peningkatan Sarana dan Prasarana Pemasaran Desa'],
  ['04.07.97', 'Pengelolaan Pasar Desa/Toko Online Desa/Sarana Prasarana Pemasaran'],

  // 05.01 - 05.03
  ['05.01.00', 'Kegiatan Penanggulangan Bencana'],
  ['05.02.00', 'Penanganan Keadaan Darurat'],
  ['05.03.00', 'Penanganan Keadaan Mendesak']
];

export const SISKEUDES_KEGIATAN_PARAMS = RAW_KEGIATAN.map(([code, nama]) => ({
  code,
  bidangCode: code.slice(0, 2),
  subBidangCode: code.slice(0, 5),
  nama
}));

// Normalisasi kode Siskeudes (hilangkan titik di akhir & pastikan 2 digit untuk bidang seperti '1' -> '01')
export function normalizeSiskeudesCode(raw) {
  if (raw === null || raw === undefined) return '';
  const cleaned = String(raw).trim().replace(/\.+$/, '');
  if (/^\d$/.test(cleaned)) return `0${cleaned}`;
  return cleaned;
}

export function extractBidangCode(rawCode) {
  const norm = normalizeSiskeudesCode(rawCode);
  const m = norm.match(/^(\d{1,2})/);
  if (!m) return '';
  return m[1].padStart(2, '0');
}

export function extractSubBidangCode(rawCode) {
  const norm = normalizeSiskeudesCode(rawCode);
  const m = norm.match(/^(\d{1,2})\.(\d{1,2})/);
  if (!m) return '';
  return `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}`;
}

export const SISKEUDES_BIDANG_MAP = Object.fromEntries(
  SISKEUDES_BIDANG.map((b) => [b.code, b])
);

export const SISKEUDES_SUB_BIDANG_MAP = Object.fromEntries(
  SISKEUDES_SUB_BIDANG.map((sb) => [sb.code, sb])
);

export const SISKEUDES_KEGIATAN_MAP = Object.fromEntries(
  SISKEUDES_KEGIATAN_PARAMS.map((k) => [k.code, k])
);

export function getSubBidangInfo(rawCode) {
  const subCode = extractSubBidangCode(rawCode);
  return subCode ? (SISKEUDES_SUB_BIDANG_MAP[subCode] || null) : null;
}

export function getParamKegiatanInfo(rawCode) {
  const norm = normalizeSiskeudesCode(rawCode);
  if (!norm) return null;
  if (SISKEUDES_KEGIATAN_MAP[norm]) return SISKEUDES_KEGIATAN_MAP[norm];
  // Toleransi jika pengguna menulis 1.1.1 -> 01.01.01
  const parts = norm.split('.');
  if (parts.length >= 3) {
    const padded = `${parts[0].padStart(2, '0')}.${parts[1].padStart(2, '0')}.${parts[2].padStart(2, '0')}`;
    return SISKEUDES_KEGIATAN_MAP[padded] || null;
  }
  return null;
}

// =========================================================================
// PANDUAN & MESIN USULAN KODE STANDAR SISKEUDES (SMART CODE ADVISOR)
// =========================================================================

export const SISKEUDES_CODE_GUIDE = [
  {
    kode: '01.xx.xx',
    judul: 'Bidang 01 — Penyelenggaraan Pemerintahan Desa',
    ringkasan: 'Siltap & tunjangan Kades/Perangkat/BPD, BPJS, insentif RT/RW, operasional Pemdes/BPD, kantor desa, arsip/profil desa, musdes/APBDes, dan pertanahan/PBB.',
    rekening: '5.1 (Siltap/Tunjangan) · 5.2 (Operasional/Insentif) · 5.3 (Aset Kantor)'
  },
  {
    kode: '02.xx.xx',
    judul: 'Bidang 02 — Pelaksanaan Pembangunan Desa',
    ringkasan: 'PAUD/TK/TPQ, Posyandu/PMT/Stunting/Polindes, jalan desa/rabat/paving/jembatan/drainase/irigasi, RTLH/air bersih/sampah, lingkungan, LPJU/baliho, energi & pariwisata.',
    rekening: '5.2 (Pemeliharaan/Honor Kader/PMT) · 5.3 (Pembangunan/Rehab/Pengadaan Fisik)'
  },
  {
    kode: '03.xx.xx',
    judul: 'Bidang 03 — Pembinaan Kemasyarakatan',
    ringkasan: 'Poskamling/Linmas/ketertiban, kesenian/HUT RI/keagamaan, Karang Taruna/olahraga, serta pembinaan PKK, LPMD/LKMD, dan lembaga adat.',
    rekening: '5.2 (Pembinaan/Lomba/Festival) · 5.3 (Sarpras Pemuda/Budaya)'
  },
  {
    kode: '04.xx.xx',
    judul: 'Bidang 04 — Pemberdayaan Masyarakat',
    ringkasan: 'Perikanan, pertanian/peternakan/ketahanan pangan, bimtek kapasitas Kades/Perangkat/BPD, pemberdayaan perempuan/anak/difabel, UMKM, BUMDes, dan pasar desa.',
    rekening: '5.2 (Pelatihan/Bimtek/Bantuan Bibit) · 5.3 (Sarpras Ekonomi/Pasar/TTG)'
  },
  {
    kode: '05.xx.xx',
    judul: 'Bidang 05 — Penanggulangan Bencana, Darurat & Mendesak',
    ringkasan: 'Penanganan bencana alam (05.01.00), keadaan darurat/KLB (05.02.00), dan keadaan mendesak / BLT Dana Desa (05.03.00).',
    rekening: '5.4 (Belanja Tak Terduga)'
  }
];

export const SISKEUDES_REKENING_GUIDE = [
  { prefix: '5.1', nama: 'Belanja Pegawai', contoh: 'Siltap & Tunjangan Kades/Perangkat, Tunjangan BPD, Jaminan Sosial/BPJS (01.01.01–03, 05, 09, 90, 91).' },
  { prefix: '5.2', nama: 'Belanja Barang dan Jasa', contoh: 'ATK, operasional, honor/insentif (RT/RW, Kader, Guru PAUD, Linmas), PMT, pelatihan/bimtek, pemeliharaan rutin, bantuan bibit/pupuk.' },
  { prefix: '5.3', nama: 'Belanja Modal', contoh: 'Pembangunan/rehab/pengerasan jalan, jembatan, drainase, gedung, pengadaan kendaraan, mebelair, komputer/alat studio, LPJU, pengadaan tanah.' },
  { prefix: '5.4', nama: 'Belanja Tak Terduga', contoh: 'Penanggulangan bencana (05.01.00), keadaan darurat (05.02.00), dan BLT Dana Desa / keadaan mendesak (05.03.00).' }
];

// Aturan sinonim kata kunci khas APBDes Desa di Indonesia -> kode resmi Siskeudes Banyuwangi
const KEYWORD_CODE_BOOSTS = [
  { patterns: ['siltap', 'penghasilan tetap', 'gaji'], subPatterns: ['kades', 'kepala desa'], codes: ['01.01.01'], weight: 45 },
  { patterns: ['siltap', 'penghasilan tetap', 'gaji'], subPatterns: ['perangkat', 'sekdes', 'kaur', 'kasi', 'kadus', 'staf', 'aparatur'], codes: ['01.01.02'], weight: 45 },
  { patterns: ['tunjangan'], subPatterns: ['tkd', 'tanah kas', 'bengkok'], codes: ['01.01.90', '01.01.91'], weight: 42 },
  { patterns: ['bpjs', 'jaminan sosial', 'jamsos', 'ketenagakerjaan'], subPatterns: ['bpd'], codes: ['01.01.09'], weight: 45 },
  { patterns: ['bpjs', 'jaminan sosial', 'jamsos', 'ketenagakerjaan'], codes: ['01.01.03', '01.01.09'], weight: 36 },
  { patterns: ['tunjangan bpd', 'honor bpd'], codes: ['01.01.05'], weight: 44 },
  { patterns: ['operasional bpd', 'rapat bpd', 'seragam bpd'], codes: ['01.01.06'], weight: 44 },
  { patterns: ['rt/rw', 'rt rw', 'insentif rt', 'insentif rw', 'ketua rt', 'ketua rw', 'operasional rt'], codes: ['01.01.07'], weight: 46 },
  { patterns: ['operasional'], subPatterns: ['dana desa', '3%', 'dd'], codes: ['01.01.08'], weight: 40 },
  { patterns: ['operasional pemdes', 'operasional pemerintah', 'atk', 'listrik kantor', 'honor pkpkd', 'honor ppkd'], codes: ['01.01.04'], weight: 34 },
  { patterns: ['internet', 'wifi', 'indihome', 'jaringan internet'], codes: ['01.02.96', '02.06.03'], weight: 40 },
  { patterns: ['mebel', 'mebelair', 'meja', 'kursi kantor', 'lemari'], codes: ['01.02.92'], weight: 38 },
  { patterns: ['kendaraan dinas', 'motor dinas', 'mobil dinas'], codes: ['01.02.91'], weight: 40 },
  { patterns: ['absensi', 'fingerprint'], codes: ['01.02.94'], weight: 40 },
  { patterns: ['mushola', 'musholla', 'masjid kantor'], codes: ['01.02.90'], weight: 38 },
  { patterns: ['kantor desa', 'gedung kantor', 'balai kantor'], codes: ['01.02.02', '01.02.03', '01.02.01'], weight: 30 },
  { patterns: ['profil desa', 'prodeskel', 'sdgs', 'pendataan'], codes: ['01.03.02', '01.03.05'], weight: 36 },
  { patterns: ['kemiskinan', 'dtks', 'dtsen'], codes: ['01.03.05'], weight: 38 },
  { patterns: ['musrenbang', 'musdes', 'pembahasan apbdes'], codes: ['01.04.01', '01.04.02'], weight: 40 },
  { patterns: ['musdus', 'rembug desa'], codes: ['01.04.02'], weight: 40 },
  { patterns: ['rpjmdes', 'rkpdes', 'perencanaan desa'], codes: ['01.04.03'], weight: 42 },
  { patterns: ['apbdes', 'lpj', 'dokumen keuangan', 'perubahan apbdes'], codes: ['01.04.04'], weight: 40 },
  { patterns: ['aset desa', 'inventarisasi aset'], codes: ['01.04.05', '01.04.91'], weight: 38 },
  { patterns: ['sistem informasi desa', 'website desa', 'sid'], codes: ['01.04.08'], weight: 40 },
  { patterns: ['pilkades', 'penjaringan perangkat', 'pemilihan bpd'], codes: ['01.04.10', '01.04.96'], weight: 40 },
  { patterns: ['pbb', 'pajak bumi'], codes: ['01.05.06'], weight: 44 },
  { patterns: ['sertifikasi tanah', 'sertifikat tanah', 'ptsl'], codes: ['01.05.01', '01.05.03'], weight: 38 },
  { patterns: ['paud', 'tk', 'tpa', 'tpq', 'madin', 'madrasah', 'guru ngaji', 'ape'], codes: ['02.01.01', '02.01.02', '02.01.05', '02.01.06'], weight: 36 },
  { patterns: ['perpustakaan', 'taman baca'], codes: ['02.01.08', '02.01.04', '02.01.07'], weight: 38 },
  { patterns: ['beasiswa', 'siswa miskin', 'berprestasi'], codes: ['02.01.10'], weight: 40 },
  { patterns: ['posyandu', 'pmt', 'makanan tambahan', 'stunting', 'kpm', 'kader kesehatan', 'bumil', 'lansia', 'balita'], codes: ['02.02.02', '02.02.03', '02.02.08', '02.02.09'], weight: 42 },
  { patterns: ['polindes', 'poskesdes', 'pkd', 'bidan desa'], codes: ['02.02.01', '02.02.08', '02.02.09'], weight: 38 },
  { patterns: ['desa siaga'], codes: ['02.02.04'], weight: 42 },
  { patterns: ['mobil sehat'], codes: ['02.02.90'], weight: 44 },
  { patterns: ['ambulance', 'ambulans', 'mobil jenazah'], codes: ['02.02.91'], weight: 44 },
  { patterns: ['rabat', 'paving', 'aspal', 'hotmix', 'makadam', 'pengerasan jalan'], subPatterns: ['gang', 'lingkungan', 'permukiman', 'pemukiman'], codes: ['02.03.11', '02.03.02'], weight: 44 },
  { patterns: ['rabat', 'paving', 'aspal', 'hotmix', 'makadam', 'pengerasan jalan'], subPatterns: ['usaha tani', 'jut', 'sawah', 'pertanian'], codes: ['02.03.12', '02.03.03'], weight: 44 },
  { patterns: ['rabat', 'paving', 'aspal', 'hotmix', 'makadam', 'pengerasan jalan', 'jalan desa'], codes: ['02.03.10', '02.03.11', '02.03.01'], weight: 36 },
  { patterns: ['jembatan'], codes: ['02.03.13', '02.03.04'], weight: 38 },
  { patterns: ['drainase', 'gorong', 'selokan', 'parit', 'tpt', 'talud', 'plengsengan'], codes: ['02.03.14', '02.03.05', '02.04.13'], weight: 38 },
  { patterns: ['kdmp', 'merah putih', 'pengurukan'], codes: ['02.03.21'], weight: 48 },
  { patterns: ['irigasi', 'saluran irigasi'], codes: ['02.03.91', '04.02.06', '04.02.04'], weight: 36 },
  { patterns: ['gedung serbaguna'], codes: ['02.03.90'], weight: 42 },
  { patterns: ['rtlh', 'rumah tidak layak', 'bedah rumah', 'gakin'], codes: ['02.04.01'], weight: 46 },
  { patterns: ['air bersih', 'sumur bor', 'pipanisasi', 'pamsimas', 'air minum'], codes: ['02.04.11', '02.04.12', '02.04.03', '02.04.91'], weight: 38 },
  { patterns: ['jamban', 'mck'], codes: ['02.04.14', '02.04.06'], weight: 42 },
  { patterns: ['sampah', 'bank sampah', 'tps', 'tps3r'], codes: ['02.04.15', '02.04.07'], weight: 42 },
  { patterns: ['lpju', 'pju', 'lampu jalan', 'penerangan jalan'], subPatterns: ['listrik', 'token', 'tagihan', 'jasa'], codes: ['02.06.91', '02.06.90'], weight: 46 },
  { patterns: ['lpju', 'pju', 'lampu jalan', 'penerangan jalan'], codes: ['02.06.90', '02.06.91'], weight: 44 },
  { patterns: ['baliho', 'banner', 'infografis', 'poster', 'informasi publik'], codes: ['02.06.02'], weight: 42 },
  { patterns: ['trotoar'], codes: ['02.06.92'], weight: 44 },
  { patterns: ['pariwisata', 'wisata'], codes: ['02.08.03', '02.08.02', '02.08.01'], weight: 38 },
  { patterns: ['linmas', 'hansip', 'poskamling', 'pos keamanan', 'ronda', 'siskamling'], codes: ['03.01.01', '03.01.02', '03.01.03'], weight: 42 },
  { patterns: ['gotong royong', 'kerja bakti'], codes: ['03.01.92'], weight: 42 },
  { patterns: ['hut ri', 'agustusan', 'festival', 'pengajian', 'maulid', 'keagamaan', 'hari besar', 'phbi', 'phbn'], codes: ['03.02.03'], weight: 42 },
  { patterns: ['kesenian', 'kebudayaan', 'hadrah', 'rebana', 'gamelan'], codes: ['03.02.01', '03.02.03'], weight: 38 },
  { patterns: ['karang taruna', 'pemuda', 'olahraga', 'turnamen', 'sepak bola', 'voli', 'lapangan'], codes: ['03.03.06', '03.03.03', '03.03.04', '03.03.05'], weight: 40 },
  { patterns: ['pkk', 'dasawisma'], codes: ['03.04.03'], weight: 46 },
  { patterns: ['lpm', 'lpmd', 'lkmd'], codes: ['03.04.02'], weight: 46 },
  { patterns: ['lembaga adat'], codes: ['03.04.01'], weight: 46 },
  { patterns: ['perikanan', 'kolam ikan', 'karamba', 'bibit ikan', 'nelayan'], codes: ['04.01.05', '04.01.01', '04.01.03'], weight: 38 },
  { patterns: ['ketahanan pangan', 'lumbung'], codes: ['04.02.03', '04.02.01', '04.02.02'], weight: 44 },
  { patterns: ['pertanian', 'peternakan', 'ternak', 'kandang', 'bibit', 'pupuk', 'sapi', 'kambing', 'ayam'], codes: ['04.02.01', '04.02.02', '04.02.93', '04.02.05'], weight: 36 },
  { patterns: ['kapasitas', 'bimtek', 'pelatihan'], subPatterns: ['kepala desa', 'kades'], codes: ['04.03.01'], weight: 42 },
  { patterns: ['kapasitas', 'bimtek', 'pelatihan'], subPatterns: ['perangkat', 'kaur', 'kasi', 'sekdes', 'aparatur'], codes: ['04.03.02', '04.03.93'], weight: 42 },
  { patterns: ['kapasitas', 'bimtek', 'pelatihan'], subPatterns: ['bpd'], codes: ['04.03.03'], weight: 42 },
  { patterns: ['difabel', 'disabilitas'], codes: ['04.04.03'], weight: 46 },
  { patterns: ['ruang bersama', 'rbi'], codes: ['04.04.04'], weight: 46 },
  { patterns: ['perempuan', 'perlindungan anak'], codes: ['04.04.01', '04.04.02'], weight: 38 },
  { patterns: ['umkm', 'koperasi', 'usaha mikro', 'produk unggulan'], codes: ['04.05.01', '04.05.02', '04.05.95'], weight: 38 },
  { patterns: ['bumdes', 'bum desa', 'penyertaan modal'], codes: ['04.06.01', '04.06.02', '04.06.99'], weight: 42 },
  { patterns: ['pasar desa', 'kios desa'], codes: ['04.07.01', '04.07.02', '04.07.97'], weight: 42 },
  { patterns: ['bencana', 'banjir', 'longsor', 'kebakaran', 'puting beliung'], codes: ['05.01.00'], weight: 44 },
  { patterns: ['keadaan darurat', 'klb', 'wabah'], codes: ['05.02.00'], weight: 44 },
  { patterns: ['blt', 'bantuan langsung tunai', 'keadaan mendesak', 'miskin ekstrem'], codes: ['05.03.00'], weight: 48 }
];

const STOP_WORDS = new Set([
  'dan', 'atau', 'yang', 'di', 'ke', 'dari', 'untuk', 'bagi', 'desa', 'milik',
  'tahun', 'bulan', 'kegiatan', 'belanja', 'pembayaran', 'penyediaan', 'pelaksanaan',
  'sub', 'bidang', 'dll', 'dsb', 'dst', 'pada', 'dalam', 'rangka', 'tingkat', 'secara'
]);

function tokenizeText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

// Rekomendasi kelompok Rekening Belanja (5.1 / 5.2 / 5.3 / 5.4) berdasarkan kode & nama kegiatan
export function suggestRekeningKelompok(paramCode, namaText = '') {
  const code = normalizeSiskeudesCode(paramCode);
  const lower = String(namaText || '').toLowerCase();

  if (code.startsWith('05.')) {
    return { prefix: '5.4', label: '5.4 Belanja Tak Terduga', reason: 'Bidang 05 (Bencana/Darurat/BLT Mendesak)' };
  }
  const pegawaiCodes = new Set(['01.01.01', '01.01.02', '01.01.03', '01.01.05', '01.01.09', '01.01.90', '01.01.91']);
  if (pegawaiCodes.has(code) || /siltap|penghasilan tetap|tunjangan (kepala|perangkat|bpd)|jaminan sosial|bpjs/.test(lower)) {
    return { prefix: '5.1', label: '5.1 Belanja Pegawai', reason: 'Siltap, Tunjangan, atau Jaminan Sosial Aparatur/BPD' };
  }
  if (/pembangunan|rehabilitasi|rehab|peningkatan|pengerasan|pengadaan|aset tetap|pengurukan|mebelair|kendaraan|trotoar|pintu air|tanggul|gudang/.test(lower) && !/pemeliharaan/.test(lower)) {
    return { prefix: '5.3', label: '5.3 Belanja Modal', reason: 'Pembangunan fisik, rehabilitasi berat, atau pengadaan aset tetap' };
  }
  return { prefix: '5.2', label: '5.2 Belanja Barang & Jasa', reason: 'Operasional, insentif/honor, pemeliharaan rutin, pelatihan, atau bantuan' };
}

/**
 * Menghasilkan daftar usulan kode standar Siskeudes terbaik berdasarkan nama kegiatan (dan kode saat ini jika ada).
 * Mengembalikan hingga `limit` rekomendasi terurut dari skor tertinggi.
 */
export function suggestSiskeudesCodes(namaKegiatan = '', currentCode = '', limit = 5) {
  const rawName = String(namaKegiatan || '').trim().toLowerCase();
  const normCurrent = normalizeSiskeudesCode(currentCode);
  if (!rawName && !normCurrent) return [];

  const tokens = tokenizeText(rawName);
  const scoreMap = new Map();

  // 1. Boost dari kamus sinonim khas APBDes
  for (let i = 0; i < KEYWORD_CODE_BOOSTS.length; i++) {
    const rule = KEYWORD_CODE_BOOSTS[i];
    const mainHit = rule.patterns.some((p) => rawName.includes(p));
    if (!mainHit) continue;
    if (rule.subPatterns && !rule.subPatterns.some((sp) => rawName.includes(sp))) continue;
    for (let c = 0; c < rule.codes.length; c++) {
      const code = rule.codes[c];
      const posBonus = Math.max(0, 6 - c * 2);
      scoreMap.set(code, (scoreMap.get(code) || 0) + rule.weight + posBonus);
    }
  }

  // 2. Pencocokan token & kesamaan kata terhadap seluruh 252 parameter resmi
  const currentSub = extractSubBidangCode(normCurrent);
  const currentBid = extractBidangCode(normCurrent);

  const scored = [];
  for (let i = 0; i < SISKEUDES_KEGIATAN_PARAMS.length; i++) {
    const param = SISKEUDES_KEGIATAN_PARAMS[i];
    let score = scoreMap.get(param.code) || 0;

    if (normCurrent && param.code === normCurrent) {
      score += 22;
    } else if (currentSub && param.subBidangCode === currentSub) {
      score += 8;
    } else if (currentBid && param.bidangCode === currentBid) {
      score += 3;
    }

    if (tokens.length > 0) {
      const pLower = param.nama.toLowerCase();
      const sbNama = (SISKEUDES_SUB_BIDANG_MAP[param.subBidangCode]?.nama || '').toLowerCase();
      let matchedTokens = 0;
      for (let t = 0; t < tokens.length; t++) {
        const tok = tokens[t];
        if (pLower.includes(tok)) {
          score += tok.length >= 5 ? 11 : 7;
          matchedTokens++;
        } else if (sbNama.includes(tok)) {
          score += 4;
          matchedTokens += 0.5;
        }
      }
      // Bonus rasio kecocokan kata kunci
      if (matchedTokens > 0) {
        score += Math.round((matchedTokens / tokens.length) * 18);
      }
      // Bonus frasa persis
      if (rawName.length >= 6 && pLower.includes(rawName)) {
        score += 30;
      }
    }

    if (score >= 12) {
      const subInfo = SISKEUDES_SUB_BIDANG_MAP[param.subBidangCode];
      const bidInfo = SISKEUDES_BIDANG_MAP[param.bidangCode];
      const rekHint = suggestRekeningKelompok(param.code, `${namaKegiatan} ${param.nama}`);
      const confidence = Math.min(99, Math.max(45, Math.round((score / 72) * 100)));
      scored.push({
        ...param,
        bidangNama: bidInfo?.nama || '',
        subBidangNama: subInfo?.nama || '',
        rekeningHint: rekHint,
        score,
        confidence
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
  return scored.slice(0, limit);
}

/**
 * Audit kesesuaian seluruh daftar kegiatan APBDes terhadap Parameter Standar Siskeudes Banyuwangi.
 */
export function auditKegiatanList(kegiatanList = [], bidangList = []) {
  const bidangById = {};
  for (let i = 0; i < bidangList.length; i++) {
    bidangById[bidangList[i].id] = bidangList[i];
  }

  const results = [];
  let sesuaiCount = 0;
  let salahBidangCount = 0;
  let perluUsulanCount = 0;

  for (let i = 0; i < kegiatanList.length; i++) {
    const keg = kegiatanList[i];
    const paramInfo = getParamKegiatanInfo(keg.code);
    const assignedBidang = bidangById[keg.bidangId];
    const assignedBidangCode = extractBidangCode(assignedBidang?.code);

    if (paramInfo) {
      const bidangMismatch = Boolean(assignedBidangCode && assignedBidangCode !== paramInfo.bidangCode);
      if (bidangMismatch) {
        salahBidangCount++;
        const bidInfo = SISKEUDES_BIDANG_MAP[paramInfo.bidangCode];
        const subInfo = SISKEUDES_SUB_BIDANG_MAP[paramInfo.subBidangCode];
        results.push({
          kegiatan: keg,
          status: 'BIDANG_MISMATCH',
          statusLabel: `Bidang tidak cocok (Saat ini ${assignedBidangCode}, seharusnya ${paramInfo.bidangCode})`,
          currentBidangCode: assignedBidangCode,
          recommended: {
            ...paramInfo,
            bidangNama: bidInfo?.nama || '',
            subBidangNama: subInfo?.nama || '',
            rekeningHint: suggestRekeningKelompok(paramInfo.code, keg.nama),
            confidence: 99
          },
          alternatives: []
        });
      } else {
        sesuaiCount++;
        results.push({
          kegiatan: keg,
          status: 'OK',
          statusLabel: 'Sudah sesuai standar Siskeudes',
          currentBidangCode: assignedBidangCode || paramInfo.bidangCode,
          recommended: {
            ...paramInfo,
            bidangNama: SISKEUDES_BIDANG_MAP[paramInfo.bidangCode]?.nama || '',
            subBidangNama: SISKEUDES_SUB_BIDANG_MAP[paramInfo.subBidangCode]?.nama || '',
            rekeningHint: suggestRekeningKelompok(paramInfo.code, keg.nama),
            confidence: 100
          },
          alternatives: []
        });
      }
    } else {
      perluUsulanCount++;
      const suggestions = suggestSiskeudesCodes(keg.nama, keg.code, 4);
      results.push({
        kegiatan: keg,
        status: 'NEEDS_CODE',
        statusLabel: keg.code ? `Kode "${keg.code}" belum terdaftar di parameter Siskeudes` : 'Kode kegiatan belum diisi',
        currentBidangCode: assignedBidangCode,
        recommended: suggestions[0] || null,
        alternatives: suggestions.slice(1)
      });
    }
  }

  return {
    items: results,
    sesuaiCount,
    salahBidangCount,
    perluUsulanCount,
    needsAttentionCount: salahBidangCount + perluUsulanCount
  };
}

