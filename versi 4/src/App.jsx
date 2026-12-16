import React, { useState, useEffect, useMemo } from 'react';
import { runBackendFunction, isGasEnvironment } from './utils/api';
import {
  formatRupiah,
  BULAN_LIST,
  KATEGORI_MASUK,
  KATEGORI_KELUAR,
  isDateInTimelineRange,
  formatBulanName,
  getDefaultDateForYear,
  computeSilpaCarryOverPlan
} from './utils/helpers';
import { Icons, renderTabIcon } from './components/Icons';
import {
  LoginModal,
  SumberDanaModal,
  BidangModal,
  KodeRekeningModal,
  PelaksanaModal,
  AnggaranMasukModal,
  KegiatanModal,
  BelanjaModal,
  ProfilModal,
  RealizeModal,
  TahunAnggaranModal
} from './components/Modals';
import FireYearTransition from './components/FireYearTransition';

// Import Tabs
import DashboardTab from './tabs/DashboardTab';
import ReferensiTab from './tabs/ReferensiTab';
import KasMasukTab from './tabs/KasMasukTab';
import KegiatanTab from './tabs/KegiatanTab';
import SandboxTab from './tabs/SandboxTab';
import ProteksiKasTab from './tabs/ProteksiKasTab';
import SppKegiatanTab from './tabs/SppKegiatanTab';
import ArusKasTab from './tabs/ArusKasTab';
import LaporanTab from './tabs/LaporanTab';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refSubTab, setRefSubTab] = useState('sumber_dana');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('Menghubungkan ke server Google Sheets...');
  const [expandedBidangId, setExpandedBidangId] = useState(null);

  // Keamanan Admin & Profil
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginInputUsername, setLoginInputUsername] = useState('');
  const [loginInputPassword, setLoginInputPassword] = useState('');

  // State Data Utama Siskeudes
  const [sumberDanaList, setSumberDanaList] = useState([]);
  const [bidangList, setBidangList] = useState([]);
  const [kodeRekeningList, setKodeRekeningList] = useState([]);
  const [kegiatanList, setKegiatanList] = useState([]);
  const [anggaranMasuk, setAnggaranMasuk] = useState([]);
  const [belanjaList, setBelanjaList] = useState([]);
  const [pelaksanaList, setPelaksanaList] = useState([]);

  const [isEditingKegiatan, setIsEditingKegiatan] = useState(null);
  const [isEditingBelanja, setIsEditingBelanja] = useState(null);
  const [profilDesa, setProfilDesa] = useState({
    nama_desa: 'Harapan Bangsa',
    kecamatan: 'Bakti Luhur',
    kabupaten: 'Harapan Luhur',
    nama_kades: 'Budi Santoso, S.Sos.',
    nip_kades: '19741020 200312 1 002',
    nama_sekdes: 'Siti Aminah',
    nip_sekdes: '19850212 200804 2 001',
    nama_kaur_keuangan: 'Slamet Rahardjo',
    nip_kaur_keuangan: '19900514 201510 1 003',
    admin_username: 'admin',
    admin_password: 'admin123',
    tahun_anggaran: '2026'
  });

  // State Multi-Tahun Anggaran & Sinkronisasi Website Desa
  const [activeYear, setActiveYear] = useState('2026');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [daftarTahun, setDaftarTahun] = useState([
    { tahun: '2026', status: 'aktif', locked: false, createdAt: '', keterangan: 'Tahun Anggaran Berjalan' }
  ]);
  const [isViewedYearLocked, setIsViewedYearLocked] = useState(false);
  const [showTahunModal, setShowTahunModal] = useState(false);
  const [newYearInput, setNewYearInput] = useState('2027');
  const [newYearOptions, setNewYearOptions] = useState({
    carryOverSilpa: true,
    carryOverArusKas: true,
    lockPreviousYear: true
  });
  const [fireTransition, setFireTransition] = useState({
    show: false,
    fromYear: '',
    toYear: '',
    phase: 'burning'
  });

  const finishFireTransition = () => {
    setFireTransition(prev => ({ ...prev, phase: 'ignited' }));
    setTimeout(() => {
      setFireTransition(prev => ({ ...prev, phase: 'fading' }));
      setTimeout(() => {
        setFireTransition({ show: false, fromYear: '', toYear: '', phase: 'burning' });
      }, 700);
    }, 1900);
  };

  const isViewingArchive = Boolean(selectedYear && activeYear && String(selectedYear) !== String(activeYear));
  const canEdit = isAdmin && !isViewingArchive && !isViewedYearLocked;

  const [notification, setNotification] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: null });

  const triggerNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const openConfirmModal = (title, message, onConfirm) => {
    setConfirmModal({
      show: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setConfirmModal(prev => ({ ...prev, show: false }));
      }
    });
  };

  // Filter Kegiatan & Pencarian / Paginasi
  const [filterSumber, setFilterSumber] = useState('');
  const [filterPelaksana, setFilterPelaksana] = useState('');
  const [filterNama, setFilterNama] = useState('');
  const [belanjaSearch, setBelanjaSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageKegiatan, setCurrentPageKegiatan] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // State Modal & Form CRUD Utama
  const [showSumberDanaModal, setShowSumberDanaModal] = useState(false);
  const [isEditingSumber, setIsEditingSumber] = useState(null);
  const [newSumber, setNewSumber] = useState({ code: '', nama: '', kodeRekening: '', paguTarget: '', warna: 'emerald' });

  const [showBidangModal, setShowBidangModal] = useState(false);
  const [isEditingBidang, setIsEditingBidang] = useState(null);
  const [newBidang, setNewBidang] = useState({ code: '', nama: '' });

  const [showKodeRekeningModal, setShowKodeRekeningModal] = useState(false);
  const [isEditingRekening, setIsEditingRekening] = useState(null);
  const [newRekening, setNewRekening] = useState({ code: '', nama: '', bidangId: '' });

  const [showPelaksanaModal, setShowPelaksanaModal] = useState(false);
  const [isEditingPelaksana, setIsEditingPelaksana] = useState(null);
  const [newPelaksana, setNewPelaksana] = useState({ nama: '', jabatan: '' });

  const [showAnggaranMasukModal, setShowAnggaranMasukModal] = useState(false);
  const [isEditingAnggaranMasuk, setIsEditingAnggaranMasuk] = useState(null);
  const [newAnggaranMasuk, setNewAnggaranMasuk] = useState({ tanggal: new Date().toISOString().split('T')[0], sumberCode: '', jumlah: '', keterangan: '' });

  const [showKegiatanModal, setShowKegiatanModal] = useState(false);
  const [newKegiatan, setNewKegiatan] = useState({ code: '', nama: '', bidangId: '', sumberCode: '', kodeRekeningId: '', pagu: '', pelaksanaId: '', bulanMulai: '', bulanSelesai: '' });

  const [showBelanjaModal, setShowBelanjaModal] = useState(false);
  const [newBelanja, setNewBelanja] = useState({ nomorSpp: '', tanggal: new Date().toISOString().split('T')[0], kegiatanId: '', jumlah: '', keterangan: '', penerima: '' });

  const [showProfilModal, setShowProfilModal] = useState(false);
  const [tempProfil, setTempProfil] = useState({ ...profilDesa });

  // Proteksi Kas
  const [selectedSumberProteksi, setSelectedSumberProteksi] = useState('');

  // Simulasi
  const [selectedSimulasiKegiatanId, setSelectedSimulasiKegiatanId] = useState('');
  const [simulasiItems, setSimulasiItems] = useState([{
    id: 'sim-i-1',
    namaBarang: '',
    nilaiKwitansi: 0,
    applyPpn: false,
    applyPph21: false,
    applyPph22: false,
    applyPph23: false,
    applyPjRest: false,
    ppnRate: 11,
    potPph21: 5,
    potPph22: 1.5,
    potPph23: 2,
    potPjRest: 10
  }]);
  const [simulasiNamaPaket, setSimulasiNamaPaket] = useState('Paket Baru');
  const [simulasiDrafts, setSimulasiDrafts] = useState(() => {
    try { return JSON.parse(localStorage.getItem('s_simulasi_drafts')) || []; } catch (e) { return []; }
  });
  const [showRealizeModal, setShowRealizeModal] = useState(false);
  const [realizeForm, setRealizeForm] = useState({ nomorSpp: '', tanggal: '', penerima: '' });

  // Arus Kas
  const [ak_transactions, setAk_transactions] = useState([]);
  const [ak_isLoading, setAk_isLoading] = useState(false);
  const [ak_editingId, setAk_editingId] = useState(null);
  const [ak_formType, setAk_formType] = useState('masuk');
  const [ak_formCategory, setAk_formCategory] = useState('');
  const [ak_formDate, setAk_formDate] = useState(new Date().toISOString().split('T')[0]);
  const [ak_formUraian, setAk_formUraian] = useState('');
  const [ak_formQty, setAk_formQty] = useState('1');
  const [ak_formSatuan, setAk_formSatuan] = useState('Unit');
  const [ak_formHarga, setAk_formHarga] = useState('');
  const [ak_formKeterangan, setAk_formKeterangan] = useState('');
  const [ak_formStatus, setAk_formStatus] = useState('lunas');

  const [ak_searchQuery, setAk_searchQuery] = useState('');
  const [ak_filterType, setAk_filterType] = useState('semua');
  const [ak_filterCategory, setAk_filterCategory] = useState('semua');
  const [ak_filterStatus, setAk_filterStatus] = useState('semua');
  const [ak_sortBy, setAk_sortBy] = useState('tanggal-desc');
  const [ak_currentPage, setAk_currentPage] = useState(1);
  const ak_itemsPerPage = 15;

  const dynamicCategories = {
    masuk: KATEGORI_MASUK,
    keluar: KATEGORI_KELUAR
  };

  // Helper membersihkan seluruh cache sesi & lokal multi-tahun
  const clearFrontendYearCaches = () => {
    try {
      [sessionStorage, localStorage].forEach(store => {
        Object.keys(store).forEach(k => {
          if (k.startsWith('siskeudes_main_cache') || k.startsWith('siskeudes_ak_cache')) {
            store.removeItem(k);
          }
        });
      });
    } catch (e) { }
  };

  // Helper untuk menerapkan data ke dalam State React
  const applyMainData = (response) => {
    const newSumber = response.sumber_dana || [];
    const newKegiatan = response.kegiatan || [];

    setSumberDanaList(newSumber);
    setBidangList(response.bidang || []);
    setKodeRekeningList(response.rekening || []);
    setKegiatanList(newKegiatan);
    setAnggaranMasuk(response.anggaran_masuk || []);
    setBelanjaList(response.belanja || []);
    setPelaksanaList(response.pelaksana || []);

    if (Array.isArray(response.arus_kas)) {
      setAk_transactions(response.arus_kas);
      setAk_isLoading(false);
    }

    if (response.tahun_aktif) {
      setActiveYear(String(response.tahun_aktif));
    }
    const resolvedViewYear = String(response.tahun_dilihat || response.tahun_aktif || '2026');
    setSelectedYear(resolvedViewYear);
    setIsViewedYearLocked(Boolean(response.is_locked));

    if (response.daftar_tahun && Array.isArray(response.daftar_tahun) && response.daftar_tahun.length > 0) {
      setDaftarTahun(response.daftar_tahun);
    }

    if (response.profil_desa && response.profil_desa.length > 0) {
      const profObj = {};
      response.profil_desa.forEach(row => {
        if (row.key) profObj[row.key] = row.value;
      });
      setProfilDesa(prev => ({ ...prev, ...profObj }));
    }

    if (newKegiatan.length > 0) {
      setSelectedSimulasiKegiatanId(prev => (prev && newKegiatan.some(k => k.id === prev) ? prev : newKegiatan[0].id));
    } else {
      setSelectedSimulasiKegiatanId('');
    }

    if (newSumber.length > 0) {
      setSelectedSumberProteksi(prev => (prev && newSumber.some(s => s.code === prev) ? prev : newSumber[0].code));
    } else {
      setSelectedSumberProteksi('');
    }

    setAk_formDate(prev => {
      if (!prev || !prev.startsWith(resolvedViewYear)) {
        return getDefaultDateForYear(resolvedViewYear);
      }
      return prev;
    });
  };

  const loadAllDataFromSheets = (forceRefresh = false, targetYear = '', customLoadingMsg = '') => {
    const cacheKey = targetYear ? `siskeudes_main_cache_${targetYear}` : 'siskeudes_main_cache_active';
    const cachedStr = localStorage.getItem(cacheKey) || sessionStorage.getItem(cacheKey);
    if (customLoadingMsg) {
      setLoadingMessage(customLoadingMsg);
    } else {
      setLoadingMessage(targetYear ? `Memuat data Tahun Anggaran ${targetYear}...` : 'Menghubungkan ke database Google Sheets...');
    }

    if (cachedStr && !forceRefresh) {
      try {
        applyMainData(JSON.parse(cachedStr));
        setIsLoading(false);
        setIsSyncing(true);
      } catch (e) {
        console.error("Cache error", e);
        localStorage.removeItem(cacheKey);
        sessionStorage.removeItem(cacheKey);
        setIsLoading(true);
      }
    } else {
      setIsLoading(true);
    }

    const handled = runBackendFunction(
      "getSiskeudesData",
      targetYear ? [String(targetYear)] : [],
      (response) => {
        try {
          if (response && response.status === "success") {
            const actualKey = `siskeudes_main_cache_${response.tahun_dilihat || 'active'}`;
            const serialized = JSON.stringify(response);
            try {
              localStorage.setItem(actualKey, serialized);
              sessionStorage.setItem(actualKey, serialized);
              if (!targetYear) {
                localStorage.setItem('siskeudes_main_cache_active', serialized);
                sessionStorage.setItem('siskeudes_main_cache_active', serialized);
              }
            } catch (storageErr) { }
            applyMainData(response);
            // Fallback bila backend GAS belum di-deploy versi terbaru (belum kirim arus_kas)
            if (response.arus_kas === undefined) {
              ak_loadDataFromSheet(forceRefresh, targetYear);
            }
          } else {
            triggerNotification(response ? response.message : "Gagal sinkronisasi data.", "error");
          }
        } catch (e) {
          console.error("Gagal parsing data: ", e);
          triggerNotification("Kesalahan pemrosesan data: " + e.message, "error");
        } finally {
          setLoadingProgress(100);
          setIsLoading(false);
          setIsSyncing(false);
        }
      },
      (error) => {
        triggerNotification("Koneksi gagal: " + error.message, "error");
        setIsLoading(false);
        setIsSyncing(false);
      }
    );

    if (!handled) {
      // Fallback Mode Simulasi menggunakan LocalStorage
      setTimeout(() => {
        const storedSumber = localStorage.getItem('s_sumber_dana');
        const storedBidang = localStorage.getItem('s_bidang');
        const storedRekening = localStorage.getItem('s_rekening');
        const storedKegiatan = localStorage.getItem('s_kegiatan');
        const storedAnggaranMasuk = localStorage.getItem('s_anggaran_masuk');
        const storedBelanja = localStorage.getItem('s_belanja');
        const storedProfil = localStorage.getItem('s_profil_desa');
        const storedPelaksana = localStorage.getItem('s_pelaksana');

        const sources = storedSumber ? JSON.parse(storedSumber) : [
          { code: 'DD', nama: 'Dana Desa (DD)', kodeRekening: '4.2.1.01', paguTarget: 1025000000, warna: 'emerald' },
          { code: 'ADD', nama: 'Alokasi Dana Desa (ADD)', kodeRekening: '4.2.2.01', paguTarget: 680000000, warna: 'blue' },
          { code: 'SilpaDD', nama: 'SiLPA Dana Desa', kodeRekening: '4.2.8.01', paguTarget: 45200000, warna: 'amber' },
          { code: 'PAD', nama: 'Pendapatan Asli Desa (PAD)', kodeRekening: '4.1.1.01', paguTarget: 35000000, warna: 'purple' }
        ];
        setSumberDanaList(sources);
        setSelectedSumberProteksi(prev => prev || sources[0]?.code || 'DD');

        setBidangList(storedBidang ? JSON.parse(storedBidang) : [
          { id: 'bid-1', code: '01', nama: 'Penyelenggaraan Pemerintahan Desa' },
          { id: 'bid-2', code: '02', nama: 'Pelaksanaan Pembangunan Desa' },
          { id: 'bid-3', code: '03', nama: 'Pembinaan Kemasyarakatan Desa' },
          { id: 'bid-4', code: '04', nama: 'Pemberdayaan Kemasyarakatan Desa' },
          { id: 'bid-5', code: '05', nama: 'Penanggulangan Bencana, Darurat & Mendesak' }
        ]);

        setKodeRekeningList(storedRekening ? JSON.parse(storedRekening) : [
          { id: 'rek-5', code: '5.1.1.01', nama: 'Belanja Siltap Kades', bidangId: 'bid-1' },
          { id: 'rek-6', code: '5.2.1.01', text: 'Belanja Pengerasan Jalan', bidangId: 'bid-2', nama: 'Belanja Pengerasan Jalan' },
          { id: 'rek-7', code: '5.2.2.01', text: 'Belanja Jaringan Air Bersih', bidangId: 'bid-2', nama: 'Belanja Jaringan Air Bersih' },
          { id: 'rek-8', code: '5.4.1.01', text: 'Belanja Pembinaan PMT Posyandu', bidangId: 'bid-4', nama: 'Belanja Pembinaan PMT Posyandu' },
          { id: 'rek-9', code: '5.5.1.01', text: 'Belanja BLT Dana Desa', bidangId: 'bid-5', nama: 'Belanja BLT Dana Desa' }
        ]);

        const defaultKegiatan = storedKegiatan ? JSON.parse(storedKegiatan) : [
          { id: 'keg-1', nama: 'Pembayaran Siltap Aparatur Pemerintah Desa', bidangId: 'bid-1', sumberCode: 'ADD', kodeRekeningId: 'rek-5', pagu: 280000000, pelaksanaId: 'pka-4' },
          { id: 'keg-2', nama: 'Pembangunan Jalan Rabat Beton Dusun Krajan', bidangId: 'bid-2', sumberCode: 'DD', kodeRekeningId: 'rek-6', pagu: 350000000, pelaksanaId: 'pka-2' },
          { id: 'keg-3', nama: 'Penyaluran BLT Dana Desa Miskin Ekstrem', bidangId: 'bid-5', sumberCode: 'DD', kodeRekeningId: 'rek-9', pagu: 180000000, pelaksanaId: 'pka-2' },
          { id: 'keg-4', nama: 'Pelatihan & Pembinaan Kader Kesehatan Posyandu', bidangId: 'bid-4', sumberCode: 'DD', kodeRekeningId: 'rek-8', pagu: 45000005, pelaksanaId: 'pka-3' },
          { id: 'keg-5', nama: 'Penyediaan Pipa & Sumur Air Bersih Dusun Kidul', bidangId: 'bid-2', sumberCode: 'SilpaDD', kodeRekeningId: 'rek-7', pagu: 45200000, pelaksanaId: 'pka-2' }
        ];
        setKegiatanList(defaultKegiatan);
        if (defaultKegiatan.length > 0) {
          setSelectedSimulasiKegiatanId(defaultKegiatan[0].id);
        }

        setAnggaranMasuk(storedAnggaranMasuk ? JSON.parse(storedAnggaranMasuk) : [
          { id: 'in-1', tanggal: '2026-01-15', sumberCode: 'DD', jumlah: 200000000, keterangan: 'Pencairan Dana Desa (DD) Tahap I (Sesuai Batas)' },
          { id: 'in-2', tanggal: '2026-01-20', sumberCode: 'ADD', jumlah: 170000000, keterangan: 'Pencairan Alokasi Dana Desa (ADD) Triwulan I' },
          { id: 'in-3', tanggal: '2026-01-22', sumberCode: 'SilpaDD', jumlah: 45200000, keterangan: 'Pemasukan Kas SiLPA Tahun Lalu' },
          { id: 'in-4', tanggal: '2026-03-15', sumberCode: 'PAD', jumlah: 15000000, keterangan: 'Penerimaan Hasil Usaha BUMDes Mandiri' }
        ]);
        setBelanjaList(storedBelanja ? JSON.parse(storedBelanja) : [
          { id: 'bel-1', nomorSpp: '0001/SPP/DD-HB/I/2026', tanggal: '2026-02-05', kegiatanId: 'keg-1', jumlah: 24500000, keterangan: 'Siltap Aparatur Bulan Januari', penerima: 'Joko Prasetyo (Kaur Pembangunan)' },
          { id: 'bel-2', nomorSpp: '0002/SPP/DD-HB/I/2026', tanggal: '2026-02-12', kegiatanId: 'keg-2', jumlah: 120000000, keterangan: 'Pembelian Semen & Pasir Material Rabat', penerima: 'Rinawati (Kasi Kesejahteraan)' },
          { id: 'bel-3', nomorSpp: '0003/SPP/DD-HB/I/2026', tanggal: '2026-02-25', kegiatanId: 'keg-3', jumlah: 45000000, keterangan: 'BLT Dana Desa Bulan Jan-Mar', penerima: 'Rinawati (Kasi Kesejahteraan)' },
          { id: 'bel-4', nomorSpp: '0004/SPP/DD-HB/I/2026', tanggal: '2026-03-02', kegiatanId: 'keg-4', jumlah: 18500000, keterangan: 'Honorarium Pengurus Posyandu & PMT', penerima: 'Dewi Lestari (Kasi Pelayanan)' },
          { id: 'bel-5', nomorSpp: '0005/SPP/DD-HB/I/2026', tanggal: '2026-03-20', kegiatanId: 'keg-5', jumlah: 35000000, keterangan: 'Instalasi Pipa Saluran Air Dusun Kidul', penerima: 'Rinawati (Kasi Kesejahteraan)' }
        ]);
        setPelaksanaList(storedPelaksana ? JSON.parse(storedPelaksana) : [
          { id: 'pka-1', nama: 'Herman Susilo', jabatan: 'Kasi Pemerintahan' },
          { id: 'pka-2', nama: 'Rinawati', jabatan: 'Kasi Kesejahteraan' },
          { id: 'pka-3', nama: 'Dewi Lestari', jabatan: 'Kasi Pelayanan' },
          { id: 'pka-4', nama: 'Joko Prasetyo', jabatan: 'Kaur Pembangunan' }
        ]);
        setProfilDesa(storedProfil ? JSON.parse(storedProfil) : {
          nama_desa: 'Harapan Bangsa',
          kecamatan: 'Bakti Luhur',
          kabupaten: 'Harapan Luhur',
          nama_kades: 'Budi Santoso, S.Sos.',
          nip_kades: '19741020 200312 1 002',
          nama_sekdes: 'Siti Aminah',
          nip_sekdes: '19850212 200804 2 001',
          nama_kaur_keuangan: 'Slamet Rahardjo',
          nip_kaur_keuangan: '19900514 201510 1 003',
          admin_username: 'admin',
          admin_password: 'admin123'
        });
        setIsLoading(false);
        setIsSyncing(false);
      }, 600);
    }
  };

  const ak_loadDataFromSheet = (forceRefresh = false, targetYear = '') => {
    const cacheKey = targetYear ? `siskeudes_ak_cache_${targetYear}` : 'siskeudes_ak_cache_active';
    const cachedAkStr = sessionStorage.getItem(cacheKey);

    if (cachedAkStr && !forceRefresh) {
      try {
        setAk_transactions(JSON.parse(cachedAkStr));
        setAk_isLoading(false);
        setIsSyncing(true);
      } catch (e) {
        setLoadingMessage('Menyimpan transaksi Arus Kas...');
        setAk_isLoading(true);
      }
    } else {
      setLoadingMessage('Menyimpan transaksi Arus Kas...');
      setAk_isLoading(true);
    }

    const handled = runBackendFunction(
      "ak_getTransactions",
      targetYear ? [String(targetYear)] : [],
      (data) => {
        const safeData = data || [];
        sessionStorage.setItem(cacheKey, JSON.stringify(safeData));
        setAk_transactions(safeData);
        setAk_isLoading(false);
        setIsSyncing(false);
      },
      (err) => {
        triggerNotification("Gagal memuat data Arus Kas: " + err, "error");
        setAk_isLoading(false);
        setIsSyncing(false);
      }
    );

    if (!handled) {
      setTimeout(() => {
        const data = JSON.parse(localStorage.getItem('gas_mock_db')) || [
          { id: '1', type: 'masuk', category: 'Dana Desa (DD)', date: '2026-06-01', uraian: 'Pencairan Dana Desa (DD) Tahap I', qty: 1, satuan: 'Tahap', harga: 125000000, amount: 125000000, keterangan: 'Kas Negara ke Kas Desa', status: 'lunas' },
          { id: '2', type: 'keluar', category: 'Pembangunan Jalan Rabat Beton Dusun Krajan', date: '2026-06-02', uraian: 'Pembangunan Jalan Rabat Beton Dusun Krajan', qty: 1, satuan: 'Paket', harga: 45000000, amount: 45000000, keterangan: 'Semen, pasir, upah PKTD', status: 'lunas' },
          { id: '3', type: 'keluar', category: 'Pembayaran Siltap Aparatur Pemerintah Desa', date: '2026-06-03', uraian: 'Penyediaan Siltap Kepala Desa & Perangkat', qty: 1, satuan: 'Bulan', harga: 18500000, amount: 18500000, keterangan: 'Siltap bulan berjalan', status: 'lunas' },
          { id: '4', type: 'keluar', category: 'Pelatihan & Pembinaan Kader Kesehatan Posyandu', date: '2026-06-04', uraian: 'Penyelenggaraan Posyandu Balita & Lansia', qty: 12, satuan: 'Paket PMT', harga: 150000, amount: 1800000, keterangan: 'Pemberian makanan tambahan', status: 'hutang' }
        ];
        setAk_transactions(data);
        setAk_isLoading(false);
        setIsSyncing(false);
      }, 500);
    }
  };

  useEffect(() => {
    try {
      const sess = localStorage.getItem('siskeudes_admin_session');
      if (sess) {
        const parsed = JSON.parse(sess);
        setIsAdmin(true);
        setAdminUsername(parsed.username);
        setAdminPassword(parsed.password);
      }
    } catch (e) { }
    loadAllDataFromSheets();
  }, []);

  // Animasi Progress Bar halus selama proses memuat / menyimpan data
  useEffect(() => {
    if (!(isLoading || ak_isLoading)) {
      const resetTimer = setTimeout(() => setLoadingProgress(0), 250);
      return () => clearTimeout(resetTimer);
    }

    setLoadingProgress(14);
    const stages = [
      { min: 0, text: 'Menghubungkan ke server Google Apps Script...' },
      { min: 30, text: 'Mengambil profil desa & daftar tahun anggaran...' },
      { min: 55, text: 'Memuat data APBDes, kegiatan & kas masuk...' },
      { min: 78, text: 'Menyusun kalkulasi dasbor & proteksi kas...' },
      { min: 90, text: 'Hampir selesai, merapikan tampilan...' }
    ];

    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 94) return prev;
        const step = prev < 40 ? 11 : prev < 70 ? 7 : prev < 85 ? 4 : 1.5;
        const next = Math.min(94, Math.round((prev + step) * 10) / 10);
        const currentStage = [...stages].reverse().find(s => next >= s.min);
        if (currentStage) {
          setLoadingMessage(prevMsg => (
            prevMsg.startsWith('Menghubungkan') ||
              prevMsg.startsWith('Mengambil') ||
              prevMsg.startsWith('Memuat data APBDes') ||
              prevMsg.startsWith('Menyusun') ||
              prevMsg.startsWith('Hampir selesai')
              ? currentStage.text
              : prevMsg
          ));
        }
        return next;
      });
    }, 260);

    return () => clearInterval(interval);
  }, [isLoading, ak_isLoading]);

  const handleLoginAdmin = (e) => {
    e.preventDefault();
    setIsLoading(true);
    const handled = runBackendFunction(
      "checkAdminLogin",
      [loginInputUsername, loginInputPassword],
      (response) => {
        setIsLoading(false);
        if (response && response.status === "success") {
          setIsAdmin(true);
          setAdminUsername(loginInputUsername);
          setAdminPassword(loginInputPassword);
          localStorage.setItem('siskeudes_admin_session', JSON.stringify({ username: loginInputUsername, password: loginInputPassword }));
          setShowLoginModal(false);
          triggerNotification("Akses Admin berhasil diaktifkan!");
        } else {
          triggerNotification(response.message, "error");
        }
      },
      (err) => {
        setIsLoading(false);
        triggerNotification("Koneksi gagal: " + err.message, "error");
      }
    );

    if (!handled) {
      const currentPass = profilDesa.admin_password || 'admin123';
      const currentUsername = profilDesa.admin_username || 'admin';
      if (loginInputUsername === currentUsername && loginInputPassword === currentPass) {
        setIsAdmin(true);
        setAdminUsername(loginInputUsername);
        setAdminPassword(loginInputPassword);
        localStorage.setItem('siskeudes_admin_session', JSON.stringify({ username: loginInputUsername, password: loginInputPassword }));
        setShowLoginModal(false);
        triggerNotification("Akses Admin aktif (Demo)");
      } else {
        triggerNotification("Username atau Password Admin salah! Default demo: admin / admin123", "error");
      }
      setIsLoading(false);
    }
  };

  const handleLogoutAdmin = () => {
    setIsAdmin(false);
    setAdminUsername('');
    setAdminPassword('');
    localStorage.removeItem('siskeudes_admin_session');
    if (activeTab === 'arus_kas') {
      setActiveTab('dashboard');
    }
    triggerNotification("Sesi Admin telah ditutup. Mode Publik aktif.");
  };

  const mutateData = (action, sheetName, payload, keyField = "id", keyValue = "") => {
    if (!isAdmin) {
      triggerNotification("Tindakan diblokir: Anda harus login sebagai Admin!", "error");
      return;
    }
    if (isViewingArchive) {
      triggerNotification(`Mode Lihat Arsip TA ${selectedYear}: Data hanya dapat dibaca. Publikasikan TA ${selectedYear} atau kembali ke TA ${activeYear} untuk mengedit.`, "error");
      return;
    }
    if (isViewedYearLocked && sheetName !== "profil_desa") {
      triggerNotification(`Tahun Anggaran ${selectedYear} sedang dikunci (Read-Only). Buka kunci di menu Tahun Anggaran terlebih dahulu.`, "error");
      return;
    }

    setLoadingMessage(action === "delete" ? "Menghapus data di Google Sheets..." : "Menyimpan perubahan ke Google Sheets...");
    setIsLoading(true);
    const handled = runBackendFunction(
      "writeSiskeudesData",
      [action, sheetName, payload, keyField, keyValue, adminUsername, adminPassword],
      (response) => {
        if (response.status === "success") {
          triggerNotification(response.message);
          clearFrontendYearCaches();
          loadAllDataFromSheets(true, selectedYear);
        } else {
          triggerNotification(response.message, "error");
          setIsLoading(false);
        }
      },
      (error) => {
        triggerNotification(error.message, "error");
        setIsLoading(false);
      }
    );

    if (!handled) {
      setTimeout(() => {
        const storageKeys = {
          sumber_dana: 's_sumber_dana',
          bidang: 's_bidang',
          rekening: 's_rekening',
          kegiatan: 's_kegiatan',
          anggaran_masuk: 's_anggaran_masuk',
          belanja: 's_belanja',
          profil_desa: 's_profil_desa',
          pelaksana: 's_pelaksana'
        };
        const key = storageKeys[sheetName];
        let list = [];

        if (sheetName === 'profil_desa') {
          localStorage.setItem(key, JSON.stringify(payload));
          setProfilDesa(payload);
          triggerNotification("Profil Desa berhasil disimpan (Simulasi)");
          setIsLoading(false);
          return;
        }

        const stored = localStorage.getItem(key);
        if (stored) {
          list = JSON.parse(stored);
        } else {
          if (sheetName === 'sumber_dana') list = sumberDanaList;
          if (sheetName === 'bidang') list = bidangList;
          if (sheetName === 'rekening') list = kodeRekeningList;
          if (sheetName === 'kegiatan') list = kegiatanList;
          if (sheetName === 'anggaran_masuk') list = anggaranMasuk;
          if (sheetName === 'belanja') list = belanjaList;
          if (sheetName === 'pelaksana') list = pelaksanaList;
        }

        if (sheetName === 'belanja' && (action === 'add' || action === 'edit')) {
          const bKeg = kegiatanList.find(k => k.id.toString() === payload.kegiatanId.toString());
          if (bKeg) {
            const sDana = bKeg.sumberCode;
            const totalCair = anggaranMasuk.filter(inm => inm.sumberCode === sDana).reduce((a, c) => a + Number(c.jumlah), 0);
            const currentBelanjaId = payload.id ? payload.id.toString() : "";
            const totalBelanjaLain = list
              .filter(b => {
                const bKeg2 = kegiatanList.find(k => k.id.toString() === b.kegiatanId.toString());
                return bKeg2 && bKeg2.sumberCode === sDana && b.id.toString() !== currentBelanjaId;
              })
              .reduce((a, c) => a + Number(c.jumlah), 0);

            if (totalBelanjaLain + Number(payload.jumlah) > totalCair) {
              triggerNotification(`Penyimpanan Ditolak! Nominal belanja melebihi kas cair nyata ${sDana} (Sisa Kas Cair: ${formatRupiah(totalCair - totalBelanjaLain)}).`, "error");
              setIsLoading(false);
              return;
            }
          }
        }

        if (action === "add") {
          list = [...list, payload];
        } else if (action === "edit") {
          list = list.map(item => item[keyField].toString() === payload[keyField].toString() ? payload : item);
        } else if (action === "delete") {
          const valToCompare = keyValue || (payload ? payload[keyField] : "");
          list = list.filter(item => item[keyField].toString() !== valToCompare.toString());
        }

        localStorage.setItem(key, JSON.stringify(list));

        if (sheetName === 'sumber_dana') setSumberDanaList(list);
        if (sheetName === 'bidang') setBidangList(list);
        if (sheetName === 'rekening') setKodeRekeningList(list);
        if (sheetName === 'kegiatan') setKegiatanList(list);
        if (sheetName === 'anggaran_masuk') setAnggaranMasuk(list);
        if (sheetName === 'belanja') setBelanjaList(list);
        if (sheetName === 'pelaksana') setPelaksanaList(list);

        triggerNotification(`Simulasi Berhasil: Data ${sheetName} diperbarui.`);
        setIsLoading(false);
      }, 400);
    }
  };

  // =========================================================
  // MANAJEMEN MULTI-TAHUN ANGGARAN & SINKRONISASI WEBSITE DESA
  // =========================================================
  const handleSelectViewYear = (yearStr) => {
    const clean = String(yearStr || '').trim();
    if (!clean) return;
    setSelectedYear(clean);
    setCurrentPage(1);
    setCurrentPageKegiatan(1);
    setAk_currentPage(1);
    loadAllDataFromSheets(false, clean, `Memuat data Tahun Anggaran ${clean}...`);
    if (String(clean) !== String(activeYear)) {
      triggerNotification(`Menampilkan Arsip TA ${clean} (Mode Baca). Website Desa tetap menampilkan TA ${activeYear}.`);
    } else {
      triggerNotification(`Menampilkan Tahun Aktif TA ${clean}.`);
    }
  };

  const handleOpenTahunModal = () => {
    const maxYear = daftarTahun.reduce((max, item) => {
      const n = Number(item.tahun);
      return !isNaN(n) && n > max ? n : max;
    }, Number(activeYear) || 2026);
    setNewYearInput(String(maxYear + 1));
    setShowTahunModal(true);
  };

  const handleCreateNewYear = (e) => {
    e.preventDefault();
    if (!isAdmin) {
      triggerNotification("Akses Admin diperlukan untuk membuka Tahun Anggaran baru!", "error");
      return;
    }
    const cleanYear = String(newYearInput || '').trim();
    if (!/^\d{4}$/.test(cleanYear)) {
      triggerNotification("Format Tahun Anggaran harus 4 digit angka (contoh: 2027).", "error");
      return;
    }
    if (daftarTahun.some(y => String(y.tahun) === cleanYear)) {
      triggerNotification(`Tahun Anggaran ${cleanYear} sudah ada di daftar!`, "error");
      return;
    }

    const isViewingActive = String(selectedYear) === String(activeYear);
    let confirmLines = [
      `Data TA ${activeYear} akan diarsipkan utuh ke tab tersembunyi, dan tab utama Google Sheets akan langsung beralih ke TA ${cleanYear} sehingga Website Desa otomatis menampilkan APBDes ${cleanYear}.`
    ];
    if (newYearOptions.carryOverSilpa) {
      if (isViewingActive && silpaCarryOverPlan.items.length > 0) {
        const rincianLines = silpaCarryOverPlan.items.map(
          (item) => `• ${item.targetNama}: ${formatRupiah(item.total)} (${item.sources.map((s) => s.nama).join(' + ')})`
        );
        confirmLines.push(
          `\nPenggabungan SiLPA APBDes (Total ${formatRupiah(silpaCarryOverPlan.totalSilpa)}):\n${rincianLines.join('\n')}`
        );
      } else {
        confirmLines.push('\nSiLPA APBDes akan digabungkan otomatis per Sumber Dana sesuai model SiLPA.');
      }
    }
    if (newYearOptions.carryOverArusKas) {
      const akInfo = isViewingActive && ak_saldoKasAktif > 0 ? ` (${formatRupiah(ak_saldoKasAktif)})` : '';
      confirmLines.push(`\nSaldo Akhir Arus Kas${akInfo} akan dibawa sebagai Saldo Awal TA ${cleanYear}.`);
    }
    confirmLines.push('\nLanjutkan?');

    openConfirmModal(
      `Buka Tahun Anggaran ${cleanYear}?`,
      confirmLines.join('\n'),
      () => {
        setShowTahunModal(false);
        setFireTransition({ show: true, fromYear: activeYear, toYear: cleanYear, phase: 'burning' });
        setLoadingMessage(`Mengarsipkan TA ${activeYear} & membuka TA ${cleanYear}...`);
        setIsLoading(true);
        const handled = runBackendFunction(
          "createNewFiscalYear",
          [cleanYear, newYearOptions, adminUsername, adminPassword],
          (response) => {
            if (response && response.status === "success") {
              clearFrontendYearCaches();
              setActiveYear(cleanYear);
              setSelectedYear(cleanYear);
              triggerNotification(response.message);
              finishFireTransition();
              loadAllDataFromSheets(true, cleanYear, `Memuat data Tahun Anggaran ${cleanYear}...`);
            } else {
              setFireTransition({ show: false, fromYear: '', toYear: '', phase: 'burning' });
              triggerNotification(response ? response.message : "Gagal membuka Tahun Anggaran baru.", "error");
              setIsLoading(false);
            }
          },
          (err) => {
            setFireTransition({ show: false, fromYear: '', toYear: '', phase: 'burning' });
            triggerNotification("Gagal membuka Tahun Anggaran baru: " + err.message, "error");
            setIsLoading(false);
          }
        );

        if (!handled) {
          // Simulasi lokal bila tidak terhubung GAS (tampilkan efek api terlebih dahulu)
          setTimeout(() => {
            const updatedList = [
              { tahun: cleanYear, status: 'aktif', locked: false, createdAt: new Date().toISOString().split('T')[0], keterangan: `Tahun Anggaran ${cleanYear}` },
              ...daftarTahun.map(y => y.tahun === activeYear ? { ...y, status: 'arsip', locked: newYearOptions.lockPreviousYear } : y)
            ];
            setDaftarTahun(updatedList);
            setActiveYear(cleanYear);
            setSelectedYear(cleanYear);
            setIsViewedYearLocked(false);
            setIsLoading(false);
            triggerNotification(`Simulasi: TA ${cleanYear} berhasil dibuka!`);
            finishFireTransition();
          }, 1800);
        }
      }
    );
  };

  const handlePublishYear = (targetYear) => {
    if (!isAdmin) {
      triggerNotification("Akses Admin diperlukan untuk mengubah Tahun Aktif!", "error");
      return;
    }
    const cleanTarget = String(targetYear || '').trim();
    openConfirmModal(
      `Publikasikan TA ${cleanTarget} ke Website Desa?`,
      `Tab utama Google Sheets akan ditukar menjadi data TA ${cleanTarget} (data TA ${activeYear} disimpan aman ke arsip). Aplikasi ini dan Website Desa akan otomatis menampilkan TA ${cleanTarget}. Lanjutkan?`,
      () => {
        setLoadingMessage(`Mempublikasikan TA ${cleanTarget} ke Website Desa...`);
        setIsLoading(true);
        const handled = runBackendFunction(
          "publishFiscalYear",
          [cleanTarget, adminUsername, adminPassword],
          (response) => {
            if (response && response.status === "success") {
              clearFrontendYearCaches();
              setShowTahunModal(false);
              setActiveYear(cleanTarget);
              setSelectedYear(cleanTarget);
              triggerNotification(response.message);
              loadAllDataFromSheets(true, cleanTarget, `Menyinkronkan tampilan TA ${cleanTarget}...`);
            } else {
              triggerNotification(response ? response.message : "Gagal mengganti Tahun Aktif.", "error");
              setIsLoading(false);
            }
          },
          (err) => {
            triggerNotification("Gagal mempublikasikan Tahun Anggaran: " + err.message, "error");
            setIsLoading(false);
          }
        );

        if (!handled) {
          setDaftarTahun(prev => prev.map(y => ({ ...y, status: String(y.tahun) === cleanTarget ? 'aktif' : 'arsip' })));
          setActiveYear(cleanTarget);
          setSelectedYear(cleanTarget);
          setShowTahunModal(false);
          setIsLoading(false);
          triggerNotification(`Simulasi: TA ${cleanTarget} sekarang menjadi Tahun Aktif!`);
        }
      }
    );
  };

  const handleToggleLockYear = (targetYear) => {
    if (!isAdmin) {
      triggerNotification("Akses Admin diperlukan untuk mengunci/membuka kunci tahun!", "error");
      return;
    }
    const cleanTarget = String(targetYear || '').trim();
    setIsLoading(true);
    const handled = runBackendFunction(
      "toggleLockFiscalYear",
      [cleanTarget, adminUsername, adminPassword],
      (response) => {
        if (response && response.status === "success") {
          clearFrontendYearCaches();
          triggerNotification(response.message);
          loadAllDataFromSheets(true, selectedYear);
        } else {
          triggerNotification(response ? response.message : "Gagal mengubah status kunci tahun.", "error");
          setIsLoading(false);
        }
      },
      (err) => {
        triggerNotification("Gagal mengubah status kunci: " + err.message, "error");
        setIsLoading(false);
      }
    );

    if (!handled) {
      setDaftarTahun(prev => prev.map(y => String(y.tahun) === cleanTarget ? { ...y, locked: !y.locked } : y));
      if (String(selectedYear) === cleanTarget) {
        setIsViewedYearLocked(prev => !prev);
      }
      setIsLoading(false);
      triggerNotification(`Simulasi: Status kunci TA ${cleanTarget} diperbarui.`);
    }
  };

  const handleDeleteYear = (targetYear) => {
    if (!isAdmin) {
      triggerNotification("Akses Admin diperlukan untuk menghapus Tahun Anggaran!", "error");
      return;
    }
    const cleanTarget = String(targetYear || '').trim();
    if (cleanTarget === String(selectedYear) || cleanTarget === String(activeYear)) {
      triggerNotification(`Tahun Anggaran ${cleanTarget} tidak dapat dihapus karena sedang ditampilkan / aktif.`, "error");
      return;
    }
    if (daftarTahun.length <= 1) {
      triggerNotification("Tidak dapat menghapus satu-satunya Tahun Anggaran yang tersisa.", "error");
      return;
    }

    openConfirmModal(
      `Hapus Permanen TA ${cleanTarget}?`,
      `Seluruh data arsip APBDes, SPP, dan Arus Kas untuk Tahun Anggaran ${cleanTarget} akan dihapus permanen dari Google Sheets dan tidak dapat dikembalikan. Lanjutkan?`,
      () => {
        setLoadingMessage(`Menghapus arsip Tahun Anggaran ${cleanTarget}...`);
        setIsLoading(true);
        const handled = runBackendFunction(
          "deleteFiscalYear",
          [cleanTarget, adminUsername, adminPassword],
          (response) => {
            if (response && response.status === "success") {
              clearFrontendYearCaches();
              triggerNotification(response.message);
              loadAllDataFromSheets(true, selectedYear, 'Memperbarui daftar tahun anggaran...');
            } else {
              triggerNotification(response ? response.message : "Gagal menghapus Tahun Anggaran.", "error");
              setIsLoading(false);
            }
          },
          (err) => {
            triggerNotification("Gagal menghapus Tahun Anggaran: " + err.message, "error");
            setIsLoading(false);
          }
        );

        if (!handled) {
          setDaftarTahun(prev => prev.filter(y => String(y.tahun) !== cleanTarget));
          setIsLoading(false);
          triggerNotification(`Simulasi: TA ${cleanTarget} berhasil dihapus.`);
        }
      }
    );
  };

  const handleSyncRapbdesAll = () => {
    if (!isAdmin) {
      triggerNotification("Akses Admin diperlukan untuk menyinkronkan data ke RAPBDes!", "error");
      return;
    }

    openConfirmModal(
      "Sinkronkan Data TA 2026 ke RAPBDes 2027?",
      "Data Alokasi (Kas Masuk) dan Realisasi Belanja TA 2026 akan disinkronkan secara manual ke sheet 'all' pada Spreadsheet RAPBDES 2027 PER SUMBER ANGGARAN. Rumus kolom Silpa (D & E) tetap aman. Lanjutkan?",
      () => {
        setLoadingMessage("Menyinkronkan data TA 2026 ke sheet 'all' RAPBDes 2027...");
        setIsLoading(true);
        const handled = runBackendFunction(
          "syncRapbdesAll",
          [adminUsername, adminPassword],
          (response) => {
            if (response && response.status === "success") {
              triggerNotification(response.message);
            } else {
              triggerNotification(response ? response.message : "Gagal menyinkronkan ke RAPBDes.", "error");
            }
            setIsLoading(false);
          },
          (err) => {
            triggerNotification("Gagal menyinkronkan ke RAPBDes: " + err.message, "error");
            setIsLoading(false);
          }
        );

        if (!handled) {
          setIsLoading(false);
          triggerNotification("Mode Simulasi: Hubungkan backend Google Apps Script untuk menjalankan sinkronisasi.", "error");
        }
      }
    );
  };

  // =========================================================
  // INTEGRASI PROSES INPUT & MANIPULASI CLOUD ARUS KAS
  // =========================================================
  const ak_handleAddTransaction = (e) => {
    e.preventDefault();
    if (!canEdit) {
      triggerNotification(
        isViewingArchive
          ? `Mode Lihat Arsip TA ${selectedYear}: Transaksi Arus Kas hanya dapat dilihat.`
          : `Tahun Anggaran ${selectedYear} sedang dikunci (Read-Only).`,
        'error'
      );
      return;
    }
    const qtyNum = Number(ak_formQty);
    const hargaNum = Number(ak_formHarga);

    if (!ak_formUraian.trim()) {
      triggerNotification('Uraian tidak boleh kosong!', 'error');
      return;
    }
    if (qtyNum <= 0 || hargaNum <= 0) {
      triggerNotification('Kuantitas dan Harga Satuan harus bernilai positif!', 'error');
      return;
    }

    setLoadingMessage('Menyimpan transaksi Arus Kas...');
    setAk_isLoading(true);
    const transactionPayload = {
      id: ak_editingId ? ak_editingId : (crypto.randomUUID ? crypto.randomUUID() : String(new Date().getTime())),
      type: ak_formType,
      category: ak_formCategory || (kegiatanList.length > 0 ? kegiatanList[0].nama : ''),
      date: ak_formDate,
      uraian: ak_formUraian.trim(),
      qty: qtyNum,
      satuan: ak_formSatuan.trim() || 'Unit',
      harga: hargaNum,
      amount: qtyNum * hargaNum,
      keterangan: ak_formKeterangan.trim() || '-',
      status: ak_formStatus
    };

    let handled = false;
    if (ak_editingId) {
      handled = runBackendFunction(
        "ak_editTransaction",
        [transactionPayload],
        (updatedData) => {
          const safeData = updatedData || [];
          clearFrontendYearCaches();
          sessionStorage.setItem(`siskeudes_ak_cache_${selectedYear}`, JSON.stringify(safeData));
          sessionStorage.setItem('siskeudes_ak_cache_active', JSON.stringify(safeData));
          setAk_transactions(safeData);
          setAk_isLoading(false);
          ak_resetForm();
          triggerNotification('Transaksi Arus Kas berhasil diperbarui!');
        },
        (err) => {
          triggerNotification("Gagal memperbarui transaksi Arus Kas: " + err, "error");
          setAk_isLoading(false);
        }
      );
    } else {
      handled = runBackendFunction(
        "ak_addTransaction",
        [transactionPayload],
        (updatedData) => {
          const safeData = updatedData || [];
          clearFrontendYearCaches();
          sessionStorage.setItem(`siskeudes_ak_cache_${selectedYear}`, JSON.stringify(safeData));
          sessionStorage.setItem('siskeudes_ak_cache_active', JSON.stringify(safeData));
          setAk_transactions(safeData);
          setAk_isLoading(false);
          ak_resetForm();
          triggerNotification('Transaksi Arus Kas berhasil dicatat!');
        },
        (err) => {
          triggerNotification("Gagal menyimpan transaksi Arus Kas: " + err, "error");
          setAk_isLoading(false);
        }
      );
    }

    if (!handled) {
      setTimeout(() => {
        const data = JSON.parse(localStorage.getItem('gas_mock_db')) || [];
        let updated;
        if (ak_editingId) {
          updated = data.map(item => item.id === ak_editingId ? transactionPayload : item);
        } else {
          updated = [transactionPayload, ...data];
        }
        localStorage.setItem('gas_mock_db', JSON.stringify(updated));
        setAk_transactions(updated);
        setAk_isLoading(false);
        ak_resetForm();
        triggerNotification(ak_editingId ? 'Transaksi Arus Kas diperbarui (Simulasi)!' : 'Transaksi Arus Kas disimpan (Simulasi)!');
      }, 500);
    }
  };

  const ak_handleEditTransactionInit = (t) => {
    setAk_editingId(t.id);
    setAk_formType(t.type);
    setAk_formCategory(t.category);
    setAk_formDate(t.date);
    setAk_formUraian(t.uraian);
    setAk_formQty(String(t.qty));
    setAk_formSatuan(t.satuan);
    setAk_formHarga(String(t.harga));
    setAk_formKeterangan(t.keterangan || '');
    setAk_formStatus(t.status);
    triggerNotification(`Transaksi "${t.uraian}" berhasil dimuat ke formulir.`);
  };

  const ak_resetForm = () => {
    setAk_editingId(null);
    setAk_formUraian('');
    setAk_formQty('1');
    setAk_formHarga('');
    setAk_formKeterangan('');
    setAk_formCategory(kegiatanList.length > 0 ? kegiatanList[0].nama : '');
  };

  const ak_handleDeleteTransaction = (id) => {
    if (!canEdit) {
      triggerNotification("Tidak dapat menghapus data pada mode Arsip atau Tahun Terkunci.", "error");
      return;
    }
    openConfirmModal(
      "Hapus Transaksi Arus Kas",
      "Apakah Anda yakin ingin menghapus catatan transaksi Arus Kas ini secara permanen?",
      () => {
        setLoadingMessage('Menyimpan transaksi Arus Kas...');
        setAk_isLoading(true);
        const handled = runBackendFunction(
          "ak_deleteTransaction",
          [id],
          (updatedData) => {
            const safeData = updatedData || [];
            clearFrontendYearCaches();
            sessionStorage.setItem(`siskeudes_ak_cache_${selectedYear}`, JSON.stringify(safeData));
            sessionStorage.setItem('siskeudes_ak_cache_active', JSON.stringify(safeData));
            setAk_transactions(safeData);
            setAk_isLoading(false);
            triggerNotification('Catatan Arus Kas berhasil dihapus!');
          },
          (err) => {
            triggerNotification("Gagal menghapus transaksi Arus Kas: " + err, "error");
            setAk_isLoading(false);
          }
        );

        if (!handled) {
          setTimeout(() => {
            const data = JSON.parse(localStorage.getItem('gas_mock_db')) || [];
            const updated = data.filter(t => t.id !== id);
            localStorage.setItem('gas_mock_db', JSON.stringify(updated));
            setAk_transactions(updated);
            setAk_isLoading(false);
            triggerNotification('Catatan Arus Kas dihapus (Simulasi)!');
          }, 400);
        }
      }
    );
  };

  const ak_handleToggleStatus = (id) => {
    if (!canEdit) {
      triggerNotification("Tidak dapat mengubah status pada mode Arsip atau Tahun Terkunci.", "error");
      return;
    }
    setLoadingMessage('Menyimpan transaksi Arus Kas...');
    setAk_isLoading(true);
    const handled = runBackendFunction(
      "ak_toggleStatus",
      [id],
      (updatedData) => {
        const safeData = updatedData || [];
        sessionStorage.setItem(`siskeudes_ak_cache_${selectedYear}`, JSON.stringify(safeData));
        sessionStorage.setItem('siskeudes_ak_cache_active', JSON.stringify(safeData));
        setAk_transactions(safeData);
        setAk_isLoading(false);
        triggerNotification('Status realisasi Arus Kas berhasil diperbarui!');
      },
      (err) => {
        triggerNotification("Gagal mengubah status realisasi Arus Kas: " + err, "error");
        setAk_isLoading(false);
      }
    );

    if (!handled) {
      setTimeout(() => {
        const data = JSON.parse(localStorage.getItem('gas_mock_db')) || [];
        const updated = data.map(t => {
          if (t.id === id) {
            return { ...t, status: t.status === 'lunas' ? 'hutang' : 'lunas' };
          }
          return t;
        });
        localStorage.setItem('gas_mock_db', JSON.stringify(updated));
        setAk_transactions(updated);
        setAk_isLoading(false);
        triggerNotification('Status realisasi Arus Kas diperbarui (Simulasi)!');
      }, 400);
    }
  };

  // ==========================================
  // OPERASI DRAF WORKSPACE SIMULASI
  // ==========================================
  const handleAddSimulasiRow = () => {
    setSimulasiItems(prev => [
      ...prev,
      {
        id: `sim-i-${Date.now()}`,
        namaBarang: '',
        nilaiKwitansi: 0,
        applyPpn: false,
        applyPph21: false,
        applyPph22: false,
        applyPph23: false,
        applyPjRest: false,
        ppnRate: 11,
        potPph21: 5,
        potPph22: 1.5,
        potPph23: 2,
        potPjRest: 10
      }
    ]);
  };

  const handleUpdateSimulasiRow = (id, field, value) => {
    setSimulasiItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleRemoveSimulasiRow = (id) => {
    setSimulasiItems(prev => prev.length > 1 ? prev.filter(item => item.id !== id) : prev);
  };

  const handleSaveSimulasiDraft = () => {
    if (!selectedSimulasiKegiatanId) {
      triggerNotification("Pilih program kegiatan terlebih dahulu!", "error");
      return;
    }
    if (simulasiItems.length === 0) {
      triggerNotification("Tambahkan minimal satu detail barang simulasi!", "error");
      return;
    }

    const draftPaket = {
      id: `draft-${Date.now()}`,
      namaPaket: simulasiNamaPaket || 'Paket Tanpa Nama',
      kegiatanId: selectedSimulasiKegiatanId,
      totalBelanja: totalSimulasiBelanja,
      items: simulasiItems,
      tanggalBuat: new Date().toLocaleDateString('id-ID')
    };

    const updatedDrafts = [draftPaket, ...simulasiDrafts];
    setSimulasiDrafts(updatedDrafts);
    localStorage.setItem('s_simulasi_drafts', JSON.stringify(updatedDrafts));
    triggerNotification("Simulasi berhasil disimpan sebagai draf lokal!");
  };

  const handleLoadSimulasiDraft = (draft) => {
    setSimulasiNamaPaket(draft.namaPaket);
    setSelectedSimulasiKegiatanId(draft.kegiatanId);
    setSimulasiItems(draft.items);
    triggerNotification(`Draf "${draft.namaPaket}" berhasil dimuat ke editor.`);
  };

  const handleDeleteSimulasiDraft = (id) => {
    const updated = simulasiDrafts.filter(d => d.id !== id);
    setSimulasiDrafts(updated);
    localStorage.setItem('s_simulasi_drafts', JSON.stringify(updated));
    triggerNotification("Draf simulasi dihapus.");
  };

  const handleRealizeSimulation = (e) => {
    e.preventDefault();
    if (!isAdmin) {
      triggerNotification("Anda harus login sebagai Admin untuk merealisasikan anggaran!", "error");
      return;
    }
    if (!realizeForm.nomorSpp.trim()) {
      triggerNotification("Harap lengkapi Nomor SPP.", "error");
      return;
    }

    if (selectedSimulasiKegiatan) {
      const sDana = selectedSimulasiKegiatan.sumberCode;
      const sisaKasCairAman = kasCairPerSumberMap[sDana]?.sisa || 0;
      if (totalSimulasiBelanja > sisaKasCairAman) {
        triggerNotification(`Konversi Draf Ditolak! Dana kas masuk nyata ${sDana} tidak mencukupi. Sisa kas cair tersedia: ${formatRupiah(sisaKasCairAman)}.`, "error");
        return;
      }
    }

    const rincianTeks = simulasiItems
      .map(item => {
        const actualPpnRate = item.applyPpn ? Number(item.ppnRate || 11) : 0;
        const dpp = item.nilaiKwitansi / (1 + (actualPpnRate / 100));
        return `${item.namaBarang} (Kwitansi: ${formatRupiah(item.nilaiKwitansi)} | DPP: ${formatRupiah(dpp)})`;
      })
      .join(", ");

    const keteranganGabungan = `${simulasiNamaPaket}: ${rincianTeks}. Total Pajak Terpotong: ${formatRupiah(simulasiKalkulasiPajak.totalPajakDipotong)}.`;

    const payload = {
      id: `bel-${Date.now()}`,
      nomorSpp: realizeForm.nomorSpp,
      tanggal: realizeForm.tanggal,
      kegiatanId: selectedSimulasiKegiatanId,
      jumlah: totalSimulasiBelanja,
      keterangan: keteranganGabungan,
      penerima: realizeForm.penerima
    };

    mutateData("add", "belanja", payload);

    setShowRealizeModal(false);
    setSimulasiItems([{
      id: 'sim-i-1',
      namaBarang: '',
      nilaiKwitansi: 0,
      applyPpn: false,
      applyPph21: false,
      applyPph22: false,
      applyPph23: false,
      applyPjRest: false,
      ppnRate: 11,
      potPph21: 5,
      potPph22: 1.5,
      potPph23: 2,
      potPjRest: 10
    }]);
    setSimulasiNamaPaket('Paket Baru');
  };

  // ==========================================
  // OPERASI CRUD MODUL UTAMA
  // ==========================================
  const handleSaveSumberDana = (e) => {
    e.preventDefault();
    if (!newSumber.code || !newSumber.nama || !newSumber.kodeRekening || !newSumber.paguTarget) {
      triggerNotification("Lengkapi semua kolom Sumber Dana & Kode Rekening.", "error");
      return;
    }
    const cleanCode = newSumber.code.trim().toUpperCase();
    const payload = {
      code: cleanCode,
      nama: newSumber.nama,
      kodeRekening: newSumber.kodeRekening,
      paguTarget: Number(newSumber.paguTarget),
      warna: newSumber.warna
    };

    if (isEditingSumber) {
      mutateData("edit", "sumber_dana", payload, "code");
    } else {
      if (sumberDanaList.some(s => s.code === cleanCode)) {
        triggerNotification(`Sumber Dana ${cleanCode} sudah terdaftar!`, "error");
        return;
      }
      mutateData("add", "sumber_dana", payload);
    }
    setShowSumberDanaModal(false);
    setIsEditingSumber(null);
  };

  const handleDeleteSumberDana = (code) => {
    if (kegiatanList.some(k => k.sumberCode === code) || anggaranMasuk.some(a => a.sumberCode === code)) {
      triggerNotification(`Tidak bisa menghapus Sumber Dana "${code}" karena masih memiliki relasi anggaran.`, "error");
      return;
    }
    openConfirmModal(
      "Hapus Sumber Dana",
      `Apakah Anda yakin menghapus Sumber Dana ${code}?`,
      () => mutateData("delete", "sumber_dana", null, "code", code)
    );
  };

  const handleSaveBidang = (e) => {
    e.preventDefault();
    if (!newBidang.code || !newBidang.nama) {
      triggerNotification("Lengkapi Kode dan Nama Bidang.", "error");
      return;
    }
    const id = isEditingBidang || `bid-${Date.now()}`;
    const payload = { id, code: newBidang.code, nama: newBidang.nama };

    if (isEditingBidang) {
      mutateData("edit", "bidang", payload, "id");
    } else {
      mutateData("add", "bidang", payload);
    }
    setShowBidangModal(false);
    setIsEditingBidang(null);
  };

  const handleDeleteBidang = (id) => {
    if (kegiatanList.some(k => k.bidangId === id)) {
      triggerNotification("Bidang ini masih digunakan oleh program kegiatan desa!", "error");
      return;
    }
    openConfirmModal(
      "Hapus Bidang Kegiatan",
      "Apakah Anda yakin menghapus bidang pembangunan ini?",
      () => mutateData("delete", "bidang", null, "id", id)
    );
  };

  const handleSaveRekening = (e) => {
    e.preventDefault();
    if (!newRekening.code || !newRekening.nama || !newRekening.bidangId) {
      triggerNotification("Lengkapi data Kode Rekening Belanja.", "error");
      return;
    }
    const id = isEditingRekening || `rek-${Date.now()}`;
    const payload = { id, code: newRekening.code, nama: newRekening.nama, bidangId: newRekening.bidangId };

    if (isEditingRekening) {
      mutateData("edit", "rekening", payload, "id");
    } else {
      mutateData("add", "rekening", payload);
    }
    setShowKodeRekeningModal(false);
    setIsEditingRekening(null);
  };

  const handleDeleteRekening = (id) => {
    if (kegiatanList.some(k => k.kodeRekeningId === id)) {
      triggerNotification("Kode Rekening masih digunakan pada program Kegiatan.", "error");
      return;
    }
    openConfirmModal(
      "Hapus Kode Rekening Belanja",
      "Apakah Anda yakin menghapus kode rekening ini?",
      () => mutateData("delete", "rekening", null, "id", id)
    );
  };

  const handleSavePelaksana = (e) => {
    e.preventDefault();
    if (!newPelaksana.nama || !newPelaksana.jabatan) {
      triggerNotification("Lengkapi Nama dan Jabatan Pelaksana.", "error");
      return;
    }
    const id = isEditingPelaksana || `pka-${Date.now()}`;
    const payload = { id, nama: newPelaksana.nama, jabatan: newPelaksana.jabatan };

    if (isEditingPelaksana) {
      mutateData("edit", "pelaksana", payload, "id");
    } else {
      mutateData("add", "pelaksana", payload);
    }
    setShowPelaksanaModal(false);
    setIsEditingPelaksana(null);
  };

  const handleDeletePelaksana = (id) => {
    if (kegiatanList.some(k => k.pelaksanaId === id)) {
      triggerNotification("Pelaksana ini masih bertanggung jawab atas program kegiatan!", "error");
      return;
    }
    openConfirmModal(
      "Hapus Pelaksana Kegiatan",
      "Apakah Anda yakin menghapus Pelaksana Kegiatan ini?",
      () => mutateData("delete", "pelaksana", null, "id", id)
    );
  };

  const handleAddAnggaranMasuk = (e) => {
    e.preventDefault();
    if (!newAnggaranMasuk.sumberCode || !newAnggaranMasuk.jumlah || Number(newAnggaranMasuk.jumlah) <= 0 || !newAnggaranMasuk.keterangan) {
      triggerNotification("Lengkapi data transaksi kas masuk.", "error");
      return;
    }
    const id = isEditingAnggaranMasuk || `in-${Date.now()}`;
    const payload = {
      id,
      tanggal: newAnggaranMasuk.tanggal,
      sumberCode: newAnggaranMasuk.sumberCode,
      jumlah: Number(newAnggaranMasuk.jumlah),
      keterangan: newAnggaranMasuk.keterangan
    };

    if (isEditingAnggaranMasuk) {
      mutateData("edit", "anggaran_masuk", payload, "id");
    } else {
      mutateData("add", "anggaran_masuk", payload);
    }
    setShowAnggaranMasukModal(false);
    setIsEditingAnggaranMasuk(null);
  };

  const handleDeleteKasMasuk = (id) => {
    openConfirmModal(
      "Batalkan Pencairan Kas Masuk",
      "Apakah Anda yakin membatalkan transaksi kas masuk ini? Saldo akan dikurangi otomatis.",
      () => mutateData("delete", "anggaran_masuk", null, "id", id)
    );
  };

  const handleAddKegiatan = (e) => {
    e.preventDefault();
    if (!newKegiatan.code || !newKegiatan.nama || !newKegiatan.pagu || Number(newKegiatan.pagu) <= 0) {
      triggerNotification("Lengkapi kode rekening, nama kegiatan dan pagu anggaran.", "error");
      return;
    }

    const selectedSumber = sumberDanaList.find(s => s.code === newKegiatan.sumberCode);
    if (selectedSumber) {
      const limitPagu = Number(selectedSumber.paguTarget || 0);
      const inputPagu = Number(newKegiatan.pagu);

      const totalTerpakai = kegiatanList
        .filter(keg => keg.sumberCode === newKegiatan.sumberCode && keg.id !== isEditingKegiatan)
        .reduce((acc, curr) => acc + (Number(curr.pagu) || 0), 0);

      if (totalTerpakai + inputPagu > limitPagu) {
        const sisaTersedia = limitPagu - totalTerpakai;
        triggerNotification(
          `Alokasi Anggaran Ditolak! Rencana kegiatan untuk Sumber Dana ${newKegiatan.sumberCode} telah melampaui batas total pagu APBDes (${formatRupiah(limitPagu)}). Sisa pagu maksimal yang tersedia adalah ${formatRupiah(sisaTersedia)}.`,
          "error"
        );
        return;
      }
    }

    const payload = {
      id: isEditingKegiatan || `keg-${Date.now()}`,
      code: newKegiatan.code.trim(),
      nama: newKegiatan.nama,
      bidangId: newKegiatan.bidangId,
      sumberCode: newKegiatan.sumberCode,
      kodeRekeningId: newKegiatan.kodeRekeningId,
      pagu: Number(newKegiatan.pagu),
      pelaksanaId: newKegiatan.pelaksanaId,
      bulanMulai: newKegiatan.bulanMulai || '',
      bulanSelesai: newKegiatan.bulanSelesai || ''
    };

    if (isEditingKegiatan) {
      mutateData("edit", "kegiatan", payload, "id");
    } else {
      mutateData("add", "kegiatan", payload);
    }
    setShowKegiatanModal(false);
    setIsEditingKegiatan(null);
    setNewKegiatan({ code: '', nama: '', bidangId: '', sumberCode: '', kodeRekeningId: '', pagu: '', pelaksanaId: '', bulanMulai: '', bulanSelesai: '' });
  };

  const handleDeleteKegiatan = (id) => {
    if (belanjaList.some(b => b.kegiatanId === id)) {
      triggerNotification("Kegiatan telah direalisasikan pengeluaran kas belanja.", "error");
      return;
    }
    openConfirmModal(
      "Batalkan Rencana Kegiatan",
      "Apakah Anda yakin ingin membatalkan rencana program kegiatan ini?",
      () => mutateData("delete", "kegiatan", null, "id", id)
    );
  };

  const handleAddBelanja = (e) => {
    e.preventDefault();
    if (!newBelanja.nomorSpp || !newBelanja.nomorSpp.trim() || !newBelanja.kegiatanId) {
      triggerNotification("Lengkapi Nomor SPP dan Kegiatan Desa.", "error");
      return;
    }
    if (!newBelanja.jumlah || Number(newBelanja.jumlah) <= 0 || !newBelanja.keterangan) {
      triggerNotification("Lengkapi nominal belanja dan uraian pengeluaran.", "error");
      return;
    }

    const kegiatan = kegiatanList.find(k => k.id === newBelanja.kegiatanId);
    if (!kegiatan) return;

    if (kegiatan.bulanMulai) {
      const isInTimeline = isDateInTimelineRange(newBelanja.tanggal, kegiatan.bulanMulai, kegiatan.bulanSelesai);
      if (!isInTimeline) {
        const namaBulanMulai = formatBulanName(kegiatan.bulanMulai);
        triggerNotification(
          `⏰ PROTEKSI TIMELINE DITOLAK!\n\nTanggal SPP tidak boleh mendahului jadwal rencana.\n\nKegiatan ini baru bisa dicairkan mulai bulan ${namaBulanMulai}.`,
          "error"
        );
        return;
      }
    }

    const sDana = kegiatan.sumberCode;
    const oldBelanja = belanjaList.find(b => b.id === isEditingBelanja);
    const oldJumlah = oldBelanja ? Number(oldBelanja.jumlah) : 0;

    const sisaKasCairAman = (kasCairPerSumberMap[sDana]?.sisa || 0) + oldJumlah;

    if (Number(newBelanja.jumlah) > sisaKasCairAman) {
      triggerNotification(
        `TRANSAKSI DITOLAK! Nominal belanja (${formatRupiah(Number(newBelanja.jumlah))}) melampaui sisa kas masuk nyata yang telah dicairkan untuk Sumber Dana ${sDana} (${formatRupiah(sisaKasCairAman)}).`,
        "error"
      );
      return;
    }

    const realisasiMurni = (realisasiKegiatanMap[newBelanja.kegiatanId] || 0) - (newBelanja.kegiatanId === (oldBelanja?.kegiatanId) ? oldJumlah : 0);
    const sisaPagu = kegiatan.pagu - realisasiMurni;

    if (Number(newBelanja.jumlah) > sisaPagu) {
      openConfirmModal(
        "Peringatan Over-Budget!",
        `Transaksi melebihi sisa rencana pagu kegiatan sebesar ${formatRupiah(Number(newBelanja.jumlah) - sisaPagu)}. Tetap jalankan pembayaran?`,
        () => executeAddBelanja()
      );
      return;
    }

    executeAddBelanja();
  };

  const executeAddBelanja = () => {
    const selectedKeg = kegiatanList.find(k => k.id === newBelanja.kegiatanId) || kegiatanList[0];
    const selectedPka = selectedKeg ? pelaksanaList.find(p => p.id === selectedKeg.pelaksanaId) : null;
    const pkaText = selectedPka ? `${selectedPka.nama} (${selectedPka.jabatan})` : 'PKA Belum Ditunjuk';

    const payload = {
      id: isEditingBelanja || `bel-${Date.now()}`,
      nomorSpp: newBelanja.nomorSpp.trim(),
      tanggal: newBelanja.tanggal,
      kegiatanId: newBelanja.kegiatanId || (kegiatanList[0]?.id || ''),
      jumlah: Number(newBelanja.jumlah),
      keterangan: newBelanja.keterangan,
      penerima: pkaText
    };

    if (isEditingBelanja) {
      mutateData("edit", "belanja", payload, "id");
    } else {
      mutateData("add", "belanja", payload);
    }
    setShowBelanjaModal(false);
    setIsEditingBelanja(null);
  };

  const handleDeleteBelanja = (id) => {
    openConfirmModal(
      "Batalkan Transaksi Belanja",
      "Apakah Anda yakin membatalkan pengeluaran kas ini?",
      () => mutateData("delete", "belanja", null, "id", id)
    );
  };

  const handleSaveProfil = (e) => {
    e.preventDefault();
    setIsLoading(true);
    const handled = runBackendFunction(
      "updateProfilDesa",
      [tempProfil, adminUsername, adminPassword],
      (response) => {
        if (response && response.status === "success") {
          triggerNotification("Profil Desa & Tanda Tangan berhasil disimpan!");
          clearFrontendYearCaches();
          setProfilDesa(tempProfil);
          setShowProfilModal(false);
        } else {
          triggerNotification(response ? response.message : "Gagal menyimpan.", "error");
        }
        setIsLoading(false);
      },
      (error) => {
        triggerNotification("Gagal menyimpan profil: " + error.message, "error");
        setIsLoading(false);
      }
    );

    if (!handled) {
      localStorage.setItem('s_profil_desa', JSON.stringify(tempProfil));
      setProfilDesa(tempProfil);
      setShowProfilModal(false);
      triggerNotification("Konfigurasi profil disimpan!");
      setIsLoading(false);
    }
  };

  // ==========================================
  // REAL-TIME ANALYTICAL METRICS
  // ==========================================
  const totalTargetPendapatan = useMemo(() => {
    return sumberDanaList.reduce((acc, curr) => acc + Number(curr.paguTarget || 0), 0);
  }, [sumberDanaList]);

  const totalKasMasuk = useMemo(() => {
    return anggaranMasuk.reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);
  }, [anggaranMasuk]);

  const totalKasKeluar = useMemo(() => {
    return belanjaList.reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);
  }, [belanjaList]);

  const sisaSaldoKas = useMemo(() => {
    return totalKasMasuk - totalKasKeluar;
  }, [totalKasMasuk, totalKasKeluar]);

  const totalPaguBelanjaKegiatan = useMemo(() => {
    return kegiatanList.reduce((acc, curr) => acc + Number(curr.pagu || 0), 0);
  }, [kegiatanList]);

  const selisihKeseimbangan = useMemo(() => {
    return totalTargetPendapatan - totalPaguBelanjaKegiatan;
  }, [totalTargetPendapatan, totalPaguBelanjaKegiatan]);

  const statusKeseimbangan = useMemo(() => {
    if (selisihKeseimbangan === 0) return 'BALANCED';
    if (selisihKeseimbangan > 0) return 'SURPLUS';
    return 'DEFICIT';
  }, [selisihKeseimbangan]);

  const realisasiKegiatanMap = useMemo(() => {
    const map = {};
    kegiatanList.forEach(keg => { map[keg.id] = 0; });
    belanjaList.forEach(bel => {
      if (map[bel.kegiatanId] !== undefined) {
        map[bel.kegiatanId] += Number(bel.jumlah || 0);
      }
    });
    return map;
  }, [kegiatanList, belanjaList]);

  const realisasiBidangMap = useMemo(() => {
    const map = {};
    bidangList.forEach(b => { map[b.id] = 0; });
    kegiatanList.forEach(keg => {
      const realBelanja = realisasiKegiatanMap[keg.id] || 0;
      if (map[keg.bidangId] !== undefined) {
        map[keg.bidangId] += realBelanja;
      }
    });
    return map;
  }, [bidangList, kegiatanList, realisasiKegiatanMap]);

  const realisasiBelanjaSumberMap = useMemo(() => {
    const map = {};
    sumberDanaList.forEach(s => { map[s.code] = 0; });
    kegiatanList.forEach(keg => {
      const realBelanja = realisasiKegiatanMap[keg.id] || 0;
      if (map[keg.sumberCode] !== undefined) {
        map[keg.sumberCode] += realBelanja;
      }
    });
    return map;
  }, [sumberDanaList, kegiatanList, realisasiKegiatanMap]);

  const kasMasukSumberMap = useMemo(() => {
    const map = {};
    sumberDanaList.forEach(s => { map[s.code] = 0; });
    anggaranMasuk.forEach(inm => {
      if (map[inm.sumberCode] !== undefined) {
        map[inm.sumberCode] += Number(inm.jumlah || 0);
      }
    });
    return map;
  }, [sumberDanaList, anggaranMasuk]);

  const kasCairPerSumberMap = useMemo(() => {
    const map = {};
    sumberDanaList.forEach(s => {
      const cair = kasMasukSumberMap[s.code] || 0;
      const realisasi = realisasiBelanjaSumberMap[s.code] || 0;
      map[s.code] = {
        cair,
        realisasi,
        sisa: cair - realisasi,
        persen: cair > 0 ? (realisasi / cair) * 100 : 0
      };
    });
    return map;
  }, [sumberDanaList, kasMasukSumberMap, realisasiBelanjaSumberMap]);

  const silpaCarryOverPlan = useMemo(() => {
    return computeSilpaCarryOverPlan(sumberDanaList, kasCairPerSumberMap);
  }, [sumberDanaList, kasCairPerSumberMap]);

  const rekapSumberDana = useMemo(() => {
    const rekap = {};
    sumberDanaList.forEach(s => {
      rekap[s.code] = { nama: s.nama, pagu: 0, count: 0 };
    });
    kegiatanList.forEach(keg => {
      if (rekap[keg.sumberCode]) {
        rekap[keg.sumberCode].pagu += Number(keg.pagu || 0);
        rekap[keg.sumberCode].count += 1;
      }
    });
    return rekap;
  }, [sumberDanaList, kegiatanList]);

  const unmatchedSumberDana = useMemo(() => {
    return sumberDanaList.map(s => {
      const terencana = rekapSumberDana[s.code]?.pagu || 0;
      const selisih = Number(s.paguTarget || 0) - terencana;
      return {
        code: s.code,
        nama: s.nama,
        target: Number(s.paguTarget || 0),
        terencana,
        selisih,
        status: selisih === 0 ? 'BALANCED' : selisih > 0 ? 'SURPLUS' : 'DEFICIT'
      };
    }).filter(item => item.status !== 'BALANCED');
  }, [sumberDanaList, rekapSumberDana]);

  const proteksiAliranKas = useMemo(() => {
    if (!selectedSumberProteksi) return [];
    const masuk = anggaranMasuk
      .filter(inm => inm.sumberCode === selectedSumberProteksi)
      .map(inm => ({
        id: inm.id,
        tanggal: inm.tanggal,
        tipe: 'MASUK',
        refNo: 'Penerimaan Kas',
        keterangan: inm.keterangan,
        jumlah: inm.jumlah
      }));
    const keluar = belanjaList
      .filter(bel => {
        const keg = kegiatanList.find(k => k.id === bel.kegiatanId);
        return keg && keg.sumberCode === selectedSumberProteksi;
      })
      .map(bel => ({
        id: bel.id,
        tanggal: bel.tanggal,
        tipe: 'KELUAR',
        refNo: bel.nomorSpp,
        keterangan: bel.keterangan,
        jumlah: bel.jumlah
      }));
    return [...masuk, ...keluar].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
  }, [selectedSumberProteksi, anggaranMasuk, belanjaList, kegiatanList]);

  const selectedSimulasiKegiatan = useMemo(() => {
    return kegiatanList.find(k => k.id === selectedSimulasiKegiatanId) || null;
  }, [kegiatanList, selectedSimulasiKegiatanId]);

  const realisasiSimulasiKegiatanIni = useMemo(() => {
    if (!selectedSimulasiKegiatanId) return 0;
    return realisasiKegiatanMap[selectedSimulasiKegiatanId] || 0;
  }, [selectedSimulasiKegiatanId, realisasiKegiatanMap]);

  const simulasiKalkulasiPajak = useMemo(() => {
    let grossKwitansi = 0;
    let dppTotal = 0;
    let ppnTotal = 0;
    let pph21Total = 0;
    let pph22Total = 0;
    let pph23Total = 0;
    let pjRestTotal = 0;
    let totalNettoDiterima = 0;

    simulasiItems.forEach(item => {
      const kwitansi = Number(item.nilaiKwitansi || 0);
      const actualPpnRate = item.applyPpn ? Number(item.ppnRate || 11) : 0;
      const dpp = kwitansi / (1 + (actualPpnRate / 100));
      const ppn = kwitansi - dpp;

      const pph21 = item.applyPph21 ? dpp * (Number(item.potPph21 || 5) / 100) : 0;
      const pph22 = item.applyPph22 ? dpp * (Number(item.potPph22 || 1.5) / 100) : 0;
      const pph23 = item.applyPph23 ? dpp * (Number(item.potPph23 || 2) / 100) : 0;
      const pjRest = item.applyPjRest ? dpp * (Number(item.potPjRest || 10) / 100) : 0;

      grossKwitansi += kwitansi;
      dppTotal += dpp;
      ppnTotal += ppn;
      pph21Total += pph21;
      pph22Total += pph22;
      pph23Total += pph23;
      pjRestTotal += pjRest;

      const nettoItem = kwitansi - ppn - pph21 - pph22 - pph23 - pjRest;
      totalNettoDiterima += nettoItem;
    });

    const totalPajakDipotong = ppnTotal + pph21Total + pph22Total + pph23Total + pjRestTotal;

    return {
      grossKwitansi,
      dppTotal,
      ppnTotal,
      pph21Total,
      pph22Total,
      pph23Total,
      pjRestTotal,
      totalPajakDipotong,
      totalNettoDiterima
    };
  }, [simulasiItems]);

  const totalSimulasiBelanja = useMemo(() => {
    return simulasiKalkulasiPajak.grossKwitansi;
  }, [simulasiKalkulasiPajak]);

  const sisaPaguKegiatanSetelahSimulasi = useMemo(() => {
    if (!selectedSimulasiKegiatan) return 0;
    return Number(selectedSimulasiKegiatan.pagu || 0) - realisasiSimulasiKegiatanIni - totalSimulasiBelanja;
  }, [selectedSimulasiKegiatan, realisasiSimulasiKegiatanIni, totalSimulasiBelanja]);

  const notifikasiJadwal = useMemo(() => {
    const currentMonthIdx = new Date().getMonth();
    const nextMonthIdx = (currentMonthIdx + 1) % 12;

    const getMonthIndex = (bulanStr) => {
      if (!bulanStr) return -1;
      const map = { 'januari': 0, 'februari': 1, 'maret': 2, 'april': 3, 'mei': 4, 'juni': 5, 'juli': 6, 'agustus': 7, 'september': 8, 'oktober': 9, 'november': 10, 'desember': 11 };
      return map[String(bulanStr).toLowerCase()] ?? -1;
    };

    const bulanIni = [];
    const bulanDepan = [];

    kegiatanList.forEach(keg => {
      const startIdx = getMonthIndex(keg.bulanMulai);
      const endIdx = getMonthIndex(keg.bulanSelesai);

      if (startIdx !== -1 && endIdx !== -1) {
        if (currentMonthIdx >= startIdx && currentMonthIdx <= endIdx) {
          bulanIni.push(keg);
        }
        else if (startIdx === nextMonthIdx) {
          bulanDepan.push(keg);
        }
      }
    });

    return {
      bulanIni,
      bulanDepan,
      namaBulanIni: BULAN_LIST[currentMonthIdx],
      namaBulanDepan: BULAN_LIST[nextMonthIdx]
    };
  }, [kegiatanList]);

  // Arus Kas Analytics
  const ak_liveJumlah = useMemo(() => {
    return (Number(ak_formQty) || 0) * (Number(ak_formHarga) || 0);
  }, [ak_formQty, ak_formHarga]);

  const ak_totalPemasukanLunas = useMemo(() => {
    return ak_transactions
      .filter(t => t.type === 'masuk' && t.status === 'lunas')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [ak_transactions]);

  const ak_totalPengeluaranLunas = useMemo(() => {
    return ak_transactions
      .filter(t => t.type === 'keluar' && t.status === 'lunas')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [ak_transactions]);

  const ak_saldoKasAktif = useMemo(() => {
    return ak_totalPemasukanLunas - ak_totalPengeluaranLunas;
  }, [ak_totalPemasukanLunas, ak_totalPengeluaranLunas]);

  const ak_totalPiutang = useMemo(() => {
    return ak_transactions
      .filter(t => t.type === 'masuk' && t.status === 'hutang')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [ak_transactions]);

  const ak_totalHutang = useMemo(() => {
    return ak_transactions
      .filter(t => t.type === 'keluar' && t.status === 'hutang')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [ak_transactions]);

  const ak_filteredTransactions = useMemo(() => {
    return ak_transactions.filter(t => {
      const query = ak_searchQuery.toLowerCase();
      const matchesSearch =
        (t.uraian && t.uraian.toLowerCase().includes(query)) ||
        (t.category && t.category.toLowerCase().includes(query)) ||
        (t.keterangan && t.keterangan.toLowerCase().includes(query));
      const matchesType = ak_filterType === 'semua' || t.type === ak_filterType;
      const matchesCategory = ak_filterCategory === 'semua' || t.category === ak_filterCategory;
      const matchesStatus = ak_filterStatus === 'semua' || t.status === ak_filterStatus;
      return matchesSearch && matchesType && matchesCategory && matchesStatus;
    }).sort((a, b) => {
      if (ak_sortBy === 'tanggal-desc') return new Date(b.date) - new Date(a.date);
      if (ak_sortBy === 'tanggal-asc') return new Date(a.date) - new Date(b.date);
      if (ak_sortBy === 'nominal-desc') return b.amount - a.amount;
      if (ak_sortBy === 'nominal-asc') return a.amount - b.amount;
      return 0;
    });
  }, [ak_transactions, ak_searchQuery, ak_filterType, ak_filterCategory, ak_filterStatus, ak_sortBy]);

  const ak_totalPages = useMemo(() => {
    return Math.ceil(ak_filteredTransactions.length / ak_itemsPerPage) || 1;
  }, [ak_filteredTransactions]);

  const ak_paginatedTransactions = useMemo(() => {
    const startIndex = (ak_currentPage - 1) * ak_itemsPerPage;
    return ak_filteredTransactions.slice(startIndex, startIndex + ak_itemsPerPage);
  }, [ak_filteredTransactions, ak_currentPage]);

  const filteredBelanjaList = belanjaList.filter(bel => {
    const kegiatan = kegiatanList.find(k => k.id === bel.kegiatanId);
    const namaKeg = kegiatan ? kegiatan.nama : '';
    const query = belanjaSearch.toLowerCase();
    const noSpp = bel.nomorSpp ? bel.nomorSpp.toLowerCase() : '';
    return (
      bel.keterangan.toLowerCase().includes(query) ||
      bel.penerima.toLowerCase().includes(query) ||
      namaKeg.toLowerCase().includes(query) ||
      noSpp.includes(query)
    );
  });

  const paginatedBelanjaList = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredBelanjaList.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredBelanjaList, currentPage]);

  const totalPages = useMemo(() => {
    return Math.ceil(filteredBelanjaList.length / ITEMS_PER_PAGE) || 1;
  }, [filteredBelanjaList]);

  const filteredKegiatanListForTab = useMemo(() => {
    return kegiatanList.filter(keg => {
      const matchesSumber = filterSumber ? keg.sumberCode === filterSumber : true;
      const matchesPelaksana = filterPelaksana ? keg.pelaksanaId === filterPelaksana : true;
      const matchesNama = filterNama ? keg.nama.toLowerCase().includes(filterNama.toLowerCase()) : true;
      return matchesSumber && matchesPelaksana && matchesNama;
    });
  }, [kegiatanList, filterSumber, filterPelaksana, filterNama]);

  const paginatedKegiatanList = useMemo(() => {
    const startIndex = (currentPageKegiatan - 1) * ITEMS_PER_PAGE;
    return filteredKegiatanListForTab.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredKegiatanListForTab, currentPageKegiatan]);

  const totalPagesKegiatan = useMemo(() => {
    return Math.ceil(filteredKegiatanListForTab.length / ITEMS_PER_PAGE) || 1;
  }, [filteredKegiatanListForTab]);

  const handleExportCSV = (type) => {
    let headers = [];
    let rows = [];
    let filename = "";

    const escapeCSV = (str) => `"${String(str || '').replace(/"/g, '""')}"`;

    if (type === 'transaksi') {
      headers = ['No', 'Nomor SPP', 'Tanggal', 'Kegiatan', 'Sumber Dana', 'Nominal (Rp)', 'Penerima', 'Keterangan'];
      rows = filteredBelanjaList.map((bel, idx) => {
        const keg = kegiatanList.find(k => k.id === bel.kegiatanId);
        return [
          idx + 1,
          bel.nomorSpp,
          bel.tanggal,
          keg ? keg.nama : 'Belanja Umum',
          keg ? keg.sumberCode : '-',
          bel.jumlah,
          bel.penerima,
          bel.keterangan
        ];
      });
      filename = `Buku_Kas_SPP_TA_${selectedYear}_${new Date().toISOString().split('T')[0]}.csv`;
    } else if (type === 'arus_kas') {
      headers = ['No', 'Tanggal', 'Tipe', 'Kategori', 'Uraian', 'Nominal (Rp)', 'Status', 'Keterangan'];
      rows = ak_filteredTransactions.map((t, idx) => [
        idx + 1,
        t.date,
        t.type === 'masuk' ? 'Masuk' : 'Keluar',
        t.category,
        t.uraian,
        t.amount,
        t.status,
        t.keterangan
      ]);
      filename = `Arus_Kas_TA_${selectedYear}_${new Date().toISOString().split('T')[0]}.csv`;
    }

    const csvContent = [
      headers.map(escapeCSV).join(";"),
      ...rows.map(row => row.map(escapeCSV).join(";"))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerNotification(`Selesai! File ${filename} berhasil diunduh.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased">

      {/* TOP BACKGROUND SYNC PROGRESS BAR (SAAT DATA CACHE SUDAH TAMPIL) */}
      {isSyncing && !(isLoading || ak_isLoading) && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-emerald-950/30 z-[95] overflow-hidden print:hidden">
          <div className="h-full w-1/2 bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400 animate-progress-shimmer rounded-full"></div>
        </div>
      )}

      {/* OVERLAY LOADING GLOBAL DENGAN PROGRESS BAR */}
      {(isLoading || ak_isLoading) && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm flex justify-center items-center z-[100] p-4">
          <div className="bg-white p-6 rounded-3xl shadow-2xl border border-slate-200 w-full max-w-sm space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-emerald-900 p-2.5 rounded-2xl border border-emerald-700 shrink-0 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-slate-900 uppercase tracking-wider">Siskeudes Digital v5.0</p>
                <p className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">{loadingMessage}</p>
              </div>
              <span className="text-sm font-black font-mono text-emerald-700 shrink-0">
                {Math.round(loadingProgress)}%
              </span>
            </div>

            {/* TRACK PROGRESS BAR */}
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200 relative shadow-inner">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-400 rounded-full transition-all duration-300 ease-out relative overflow-hidden"
                style={{ width: `${Math.max(8, Math.min(100, loadingProgress))}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-progress-shimmer"></div>
              </div>
            </div>

            <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
              <span>Sinkronisasi Database Google Sheets</span>
              <span className="font-mono text-emerald-600">TA {selectedYear}</span>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFIKASI POPUP */}
      {notification && (
        <div className={`fixed bottom-5 right-5 z-50 p-4 rounded-xl shadow-2xl flex items-center space-x-3 max-w-sm border ${notification.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-950' : 'bg-emerald-50 border-emerald-200 text-emerald-950'
          }`}>
          <div className="p-1 rounded-full bg-white shadow-sm">
            {notification.type === 'error' ? <span className="text-rose-600 font-extrabold text-xs px-1.5">!</span> : <Icons.Dashboard />}
          </div>
          <p className="text-xs font-bold leading-tight">{notification.message}</p>
        </div>
      )}

      {/* MODAL DIALOG CONFIRMATION KUSTOM */}
      {confirmModal.show && (
        <div className="fixed inset-0 bg-slate-950 bg-opacity-60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200">
            <div className="p-5 space-y-3">
              <h4 className="text-sm font-black text-slate-800 flex items-center space-x-2">
                <span className="p-1 rounded bg-amber-500 text-slate-950"><Icons.Lock /></span>
                <span>{confirmModal.title}</span>
              </h4>
              <p className="text-xs font-semibold leading-relaxed text-slate-500 whitespace-pre-line">{confirmModal.message}</p>
            </div>
            <div className="bg-slate-50 p-3 flex justify-end space-x-2 border-t">
              <button onClick={() => setConfirmModal(prev => ({ ...prev, show: false }))} className="bg-white hover:bg-slate-100 border text-slate-600 font-bold py-1.5 px-3 rounded-lg text-xs">Batal</button>
              <button onClick={confirmModal.onConfirm} className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-1.5 px-3 rounded-lg text-xs">Konfirmasi</button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className="bg-emerald-900 text-white shadow-lg print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="bg-emerald-800 p-3 rounded-2xl border border-emerald-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-black tracking-tight text-white">Siskeudes Simulasi</h1>
                {isSyncing ? (
                  <span className="flex items-center text-emerald-200 text-[10px] font-bold bg-emerald-800/50 px-2 py-0.5 rounded-full border border-emerald-700">
                    <svg className="animate-spin -ml-1 mr-1.5 h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Menyinkronkan...
                  </span>
                ) : (
                  <span className="bg-emerald-500 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-md font-mono">
                    {isGasEnvironment ? "v5.0 LIVE GAS" : "v5.0 SIMULASI"}
                  </span>
                )}
              </div>
              <p className="text-xs text-emerald-200 font-medium mt-0.5">Desa {profilDesa.nama_desa}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center justify-center md:justify-end">
            {/* PEMILIH TAHUN ANGGARAN (LIHAT ARSIP AMAN TANPA UBAH WEBSITE DESA) */}
            <div className="flex items-center space-x-1.5 bg-emerald-950/70 border border-emerald-700 px-2.5 py-1.5 rounded-xl">
              <span className="text-[10px] font-black uppercase text-emerald-300 tracking-wider">TA</span>
              <select
                value={selectedYear}
                onChange={(e) => handleSelectViewYear(e.target.value)}
                className="bg-transparent text-white font-mono font-black text-xs focus:outline-none cursor-pointer pr-1"
                title="Pilih Tahun Anggaran untuk dilihat di aplikasi ini (tidak mengubah tampilan Website Desa)"
              >
                {daftarTahun.map((item) => (
                  <option key={item.tahun} value={item.tahun} className="text-slate-900 bg-white font-bold">
                    {item.tahun}{String(item.tahun) === String(activeYear) ? ' ★ Aktif' : ' (Arsip)'}{item.locked ? ' 🔒' : ''}
                  </option>
                ))}
              </select>
            </div>

            {isAdmin ? (
              <div className="flex flex-wrap items-center gap-1.5 bg-emerald-800 border border-emerald-700 px-3 py-1.5 rounded-xl">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse border-2 border-emerald-600"></span>
                <span className="text-xs font-extrabold text-emerald-100 uppercase text-[10px]">Admin</span>
                <button
                  onClick={handleOpenTahunModal}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] px-2.5 py-1 rounded shadow uppercase flex items-center space-x-1 transition-all"
                  title="Buka Tahun Anggaran Baru, Tutup Buku, dan Sinkronisasi Website Desa"
                >
                  <span>📅</span> <span>Tahun</span>
                </button>
                <button
                  onClick={handleSyncRapbdesAll}
                  className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-[10px] px-2.5 py-1 rounded shadow uppercase flex items-center space-x-1 transition-all"
                  title="Sinkronkan manual data TA 2026 ke sheet 'all' Spreadsheet RAPBDes 2027"
                >
                  <span>🔄</span> <span>Sync RAPBDes</span>
                </button>
                <button onClick={() => { setTempProfil({ ...profilDesa }); setShowProfilModal(true); }} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2 py-1 rounded shadow uppercase flex items-center space-x-1">
                  <span>⚙️</span> <span>Profil Desa</span>
                </button>
                <button onClick={handleLogoutAdmin} className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] px-2 py-1 rounded shadow uppercase">Keluar</button>
              </div>
            ) : (
              <button onClick={() => { setLoginInputUsername(''); setLoginInputPassword(''); setShowLoginModal(true); }} className="bg-emerald-800 hover:bg-emerald-700 border border-emerald-600 text-white font-extrabold text-xs px-3 py-2 rounded-xl flex items-center space-x-1">
                <Icons.Lock /> <span>Masuk Admin</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* QUICK STATUS BAR */}
      <div className="bg-slate-900 text-white py-3 px-4 border-b border-slate-800 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-xs space-y-2 md:space-y-0">
          <div className="flex flex-wrap items-center justify-center gap-2 text-slate-400 font-medium">
            {canEdit ? (
              <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">Full Access</span>
            ) : isAdmin && (isViewingArchive || isViewedYearLocked) ? (
              <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                {isViewingArchive ? `Arsip TA ${selectedYear} (Read-Only)` : `TA ${selectedYear} Terkunci`}
              </span>
            ) : (
              <div className="flex items-center space-x-2 bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-md text-amber-400 font-black text-[10px] uppercase"><Icons.Lock /> <span>Mode Publik (Read-Only)</span></div>
            )}
            <span className="bg-slate-800 border border-slate-700 text-emerald-300 text-[10px] font-mono font-black px-2 py-0.5 rounded">
              TA {selectedYear} {String(selectedYear) === String(activeYear) ? '• Sinkron Website' : '• Mode Arsip'}
            </span>
            <span>&bull; {isGasEnvironment ? "Google Sheets Terhubung" : "Database Aktif"}</span>
          </div>
          <div className="flex flex-wrap gap-4 text-slate-300 font-semibold justify-center">
            <div>Total Kas Masuk: <span className="text-emerald-400 font-bold">{formatRupiah(totalKasMasuk)}</span></div>
            <div className="hidden md:inline text-slate-800">|</div>
            <div>Total Realisasi Belanja: <span className="text-rose-400 font-bold">{formatRupiah(totalKasKeluar)}</span></div>
            <div className="hidden md:inline text-slate-800">|</div>
            <div>Saldo Kas Aktif: <span className="text-amber-400 font-black px-2 py-0.5 rounded bg-slate-800">{formatRupiah(sisaSaldoKas)}</span></div>
          </div>
        </div>
      </div>

      {/* BANNER STATUS ARSIP / KUNCI TAHUN ANGGARAN */}
      {(isViewingArchive || isViewedYearLocked) && (
        <div className={`border-b px-4 py-2.5 print:hidden ${isViewingArchive
          ? 'bg-indigo-50 border-indigo-200 text-indigo-950'
          : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}>
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <div className="font-bold flex items-center space-x-2 text-center sm:text-left">
              <span>{isViewingArchive ? '📂' : '🔒'}</span>
              <span>
                {isViewingArchive ? (
                  <>
                    Anda sedang melihat <strong>Arsip Tahun Anggaran {selectedYear}</strong> (Mode Baca). Website Desa tetap stabil menampilkan <strong>TA {activeYear}</strong>.
                  </>
                ) : (
                  <>
                    <strong>Tahun Anggaran {selectedYear}</strong> sedang dikunci (Read-Only) untuk melindungi data dari perubahan tidak sengaja.
                  </>
                )}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isViewingArchive && (
                <button
                  type="button"
                  onClick={() => handleSelectViewYear(activeYear)}
                  className="bg-indigo-700 hover:bg-indigo-800 text-white font-black text-[11px] px-3 py-1.5 rounded-lg shadow-sm"
                >
                  Kembali ke TA Aktif ({activeYear})
                </button>
              )}
              {isAdmin && isViewingArchive && (
                <button
                  type="button"
                  onClick={() => handlePublishYear(selectedYear)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-[11px] px-3 py-1.5 rounded-lg shadow-sm"
                >
                  🌐 Publikasikan TA {selectedYear} ke Website
                </button>
              )}
              {isAdmin && !isViewingArchive && isViewedYearLocked && (
                <button
                  type="button"
                  onClick={handleOpenTahunModal}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-black text-[11px] px-3 py-1.5 rounded-lg shadow-sm"
                >
                  🔓 Kelola / Buka Kunci
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* NAVIGATION TABS */}
      <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30 print:hidden">
        <div className="max-w-7xl mx-auto px-2 md:px-4 py-1.5">
          <div className="flex flex-wrap justify-center md:justify-start gap-1 md:gap-1.5">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'referensi', label: 'Referensi' },
              { id: 'pagu_sumber', label: 'Kas Masuk' },
              { id: 'kegiatan', label: 'Kegiatan' },
              { id: 'simulasi', label: 'Sandbox' },
              { id: 'proteksi_kas', label: 'Proteksi Kas' },
              { id: 'transaksi', label: 'SPP Kegiatan' },
              ...(isAdmin ? [{ id: 'arus_kas', label: 'Arus Kas' }] : []),
              { id: 'laporan', label: 'Laporan' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 py-1.5 px-2 md:py-2 md:px-3 border-b-2 rounded-lg font-bold text-[10px] md:text-xs lg:text-sm transition-all duration-150 ${activeTab === tab.id
                  ? 'border-emerald-600 text-emerald-800 bg-emerald-50 bg-opacity-40 font-black shadow-sm'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                  }`}
              >
                <span className="scale-90 md:scale-100">{renderTabIcon(tab.id)}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* TAB CONTAINER */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:py-6">
        {activeTab === 'dashboard' && (
          <DashboardTab
            statusKeseimbangan={statusKeseimbangan}
            totalTargetPendapatan={totalTargetPendapatan}
            totalKasMasuk={totalKasMasuk}
            totalKasKeluar={totalKasKeluar}
            sisaSaldoKas={sisaSaldoKas}
            totalPaguBelanjaKegiatan={totalPaguBelanjaKegiatan}
            selisihKeseimbangan={selisihKeseimbangan}
            unmatchedSumberDana={unmatchedSumberDana}
            kegiatanList={kegiatanList}
            pelaksanaList={pelaksanaList}
            sumberDanaList={sumberDanaList}
            bidangList={bidangList}
            notifikasiJadwal={notifikasiJadwal}
            realisasiBelanjaSumberMap={realisasiBelanjaSumberMap}
            kasMasukSumberMap={kasMasukSumberMap}
            rekapSumberDana={rekapSumberDana}
            realisasiBidangMap={realisasiBidangMap}
          />
        )}

        {activeTab === 'referensi' && (
          <ReferensiTab
            refSubTab={refSubTab}
            setRefSubTab={setRefSubTab}
            isAdmin={canEdit}
            bidangList={bidangList}
            sumberDanaList={sumberDanaList}
            kodeRekeningList={kodeRekeningList}
            pelaksanaList={pelaksanaList}
            setNewSumber={setNewSumber}
            setIsEditingSumber={setIsEditingSumber}
            setShowSumberDanaModal={setShowSumberDanaModal}
            handleDeleteSumberDana={handleDeleteSumberDana}
            setNewBidang={setNewBidang}
            setIsEditingBidang={setIsEditingBidang}
            setShowBidangModal={setShowBidangModal}
            handleDeleteBidang={handleDeleteBidang}
            setNewRekening={setNewRekening}
            setIsEditingRekening={setIsEditingRekening}
            setShowKodeRekeningModal={setShowKodeRekeningModal}
            handleDeleteRekening={handleDeleteRekening}
            setNewPelaksana={setNewPelaksana}
            setIsEditingPelaksana={setIsEditingPelaksana}
            setShowPelaksanaModal={setShowPelaksanaModal}
            handleDeletePelaksana={handleDeletePelaksana}
          />
        )}

        {activeTab === 'pagu_sumber' && (
          <KasMasukTab
            isAdmin={canEdit}
            anggaranMasuk={anggaranMasuk}
            sumberDanaList={sumberDanaList}
            totalTargetPendapatan={totalTargetPendapatan}
            totalKasMasuk={totalKasMasuk}
            setNewAnggaranMasuk={setNewAnggaranMasuk}
            setIsEditingAnggaranMasuk={setIsEditingAnggaranMasuk}
            setShowAnggaranMasukModal={setShowAnggaranMasukModal}
            handleDeleteKasMasuk={handleDeleteKasMasuk}
            selectedYear={selectedYear}
          />
        )}

        {activeTab === 'kegiatan' && (
          <KegiatanTab
            isAdmin={canEdit}
            bidangList={bidangList}
            sumberDanaList={sumberDanaList}
            kodeRekeningList={kodeRekeningList}
            pelaksanaList={pelaksanaList}
            paginatedKegiatanList={paginatedKegiatanList}
            currentPageKegiatan={currentPageKegiatan}
            setCurrentPageKegiatan={setCurrentPageKegiatan}
            totalPagesKegiatan={totalPagesKegiatan}
            ITEMS_PER_PAGE={ITEMS_PER_PAGE}
            filterSumber={filterSumber}
            setFilterSumber={setFilterSumber}
            filterPelaksana={filterPelaksana}
            setFilterPelaksana={setFilterPelaksana}
            filterNama={filterNama}
            setFilterNama={setFilterNama}
            setNewKegiatan={setNewKegiatan}
            setIsEditingKegiatan={setIsEditingKegiatan}
            setShowKegiatanModal={setShowKegiatanModal}
            handleDeleteKegiatan={handleDeleteKegiatan}
            realisasiKegiatanMap={realisasiKegiatanMap}
          />
        )}

        {activeTab === 'simulasi' && (
          <SandboxTab
            isAdmin={canEdit}
            kegiatanList={kegiatanList}
            pelaksanaList={pelaksanaList}
            belanjaList={belanjaList}
            simulasiItems={simulasiItems}
            setSimulasiItems={setSimulasiItems}
            simulasiNamaPaket={simulasiNamaPaket}
            setSimulasiNamaPaket={setSimulasiNamaPaket}
            selectedSimulasiKegiatanId={selectedSimulasiKegiatanId}
            setSelectedSimulasiKegiatanId={setSelectedSimulasiKegiatanId}
            selectedSimulasiKegiatan={selectedSimulasiKegiatan}
            simulasiKalkulasiPajak={simulasiKalkulasiPajak}
            realisasiSimulasiKegiatanIni={realisasiSimulasiKegiatanIni}
            sisaPaguKegiatanSetelahSimulasi={sisaPaguKegiatanSetelahSimulasi}
            simulasiDrafts={simulasiDrafts}
            handleAddSimulasiRow={handleAddSimulasiRow}
            handleUpdateSimulasiRow={handleUpdateSimulasiRow}
            handleRemoveSimulasiRow={handleRemoveSimulasiRow}
            handleLoadSimulasiDraft={handleLoadSimulasiDraft}
            handleDeleteSimulasiDraft={handleDeleteSimulasiDraft}
            handleSaveSimulasiDraft={handleSaveSimulasiDraft}
            totalSimulasiBelanja={totalSimulasiBelanja}
            kasCairPerSumberMap={kasCairPerSumberMap}
            setRealizeForm={setRealizeForm}
            setShowRealizeModal={setShowRealizeModal}
            triggerNotification={triggerNotification}
            selectedYear={selectedYear}
          />
        )}

        {activeTab === 'proteksi_kas' && (
          <ProteksiKasTab
            sumberDanaList={sumberDanaList}
            kasCairPerSumberMap={kasCairPerSumberMap}
            selectedSumberProteksi={selectedSumberProteksi}
            setSelectedSumberProteksi={setSelectedSumberProteksi}
            proteksiAliranKas={proteksiAliranKas}
          />
        )}

        {activeTab === 'transaksi' && (
          <SppKegiatanTab
            isAdmin={canEdit}
            kegiatanList={kegiatanList}
            sumberDanaList={sumberDanaList}
            belanjaList={belanjaList}
            paginatedBelanjaList={paginatedBelanjaList}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            ITEMS_PER_PAGE={ITEMS_PER_PAGE}
            belanjaSearch={belanjaSearch}
            setBelanjaSearch={setBelanjaSearch}
            setNewBelanja={setNewBelanja}
            setIsEditingBelanja={setIsEditingBelanja}
            setShowBelanjaModal={setShowBelanjaModal}
            handleDeleteBelanja={handleDeleteBelanja}
            handleExportCSV={handleExportCSV}
            selectedYear={selectedYear}
          />
        )}

        {activeTab === 'arus_kas' && isAdmin && (
          <ArusKasTab
            isAdmin={canEdit}
            ak_totalPemasukanLunas={ak_totalPemasukanLunas}
            ak_totalPengeluaranLunas={ak_totalPengeluaranLunas}
            ak_saldoKasAktif={ak_saldoKasAktif}
            ak_totalPiutang={ak_totalPiutang}
            ak_totalHutang={ak_totalHutang}
            ak_editingId={ak_editingId}
            ak_formType={ak_formType}
            setAk_formType={setAk_formType}
            ak_formCategory={ak_formCategory}
            setAk_formCategory={setAk_formCategory}
            ak_formDate={ak_formDate}
            setAk_formDate={setAk_formDate}
            ak_formStatus={ak_formStatus}
            setAk_formStatus={setAk_formStatus}
            ak_formUraian={ak_formUraian}
            setAk_formUraian={setAk_formUraian}
            ak_formQty={ak_formQty}
            setAk_formQty={setAk_formQty}
            ak_formSatuan={ak_formSatuan}
            setAk_formSatuan={setAk_formSatuan}
            ak_formHarga={ak_formHarga}
            setAk_formHarga={setAk_formHarga}
            ak_formKeterangan={ak_formKeterangan}
            setAk_formKeterangan={setAk_formKeterangan}
            ak_liveJumlah={ak_liveJumlah}
            ak_handleAddTransaction={ak_handleAddTransaction}
            ak_resetForm={ak_resetForm}
            ak_searchQuery={ak_searchQuery}
            setAk_searchQuery={setAk_searchQuery}
            ak_filterType={ak_filterType}
            setAk_filterType={setAk_filterType}
            ak_filterStatus={ak_filterStatus}
            setAk_filterStatus={setAk_filterStatus}
            ak_paginatedTransactions={ak_paginatedTransactions}
            ak_currentPage={ak_currentPage}
            setAk_currentPage={setAk_currentPage}
            ak_totalPages={ak_totalPages}
            ak_itemsPerPage={ak_itemsPerPage}
            kegiatanList={kegiatanList}
            handleExportCSV={handleExportCSV}
            ak_handleToggleStatus={ak_handleToggleStatus}
            ak_handleEditTransactionInit={ak_handleEditTransactionInit}
            ak_handleDeleteTransaction={ak_handleDeleteTransaction}
            triggerNotification={triggerNotification}
          />
        )}

        {activeTab === 'laporan' && (
          <LaporanTab
            profilDesa={profilDesa}
            sumberDanaList={sumberDanaList}
            kasMasukSumberMap={kasMasukSumberMap}
            totalTargetPendapatan={totalTargetPendapatan}
            totalKasMasuk={totalKasMasuk}
            bidangList={bidangList}
            kegiatanList={kegiatanList}
            realisasiKegiatanMap={realisasiKegiatanMap}
            totalPaguBelanjaKegiatan={totalPaguBelanjaKegiatan}
            totalKasKeluar={totalKasKeluar}
            sisaSaldoKas={sisaSaldoKas}
            selectedYear={selectedYear}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-center py-6 text-xs print:hidden mt-12">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-extrabold text-slate-350 text-slate-300">Siskeudes Digital v5.0 &bull; Tahun Anggaran {selectedYear} &bull; Sistem Proteksi Kas Ganda Aktif</p>
          <p className="font-semibold text-slate-500">Desa {profilDesa.nama_desa}, Kecamatan {profilDesa.kecamatan}, Kabupaten {profilDesa.kabupaten}</p>
          <p className="text-[10px] text-slate-600 font-mono font-bold">&copy; {new Date().getFullYear()} Hak Cipta Dilindungi Undang-Undang. Aplikasi ini dirancang kompatibel penuh dengan Google Workspace &amp; Sheets.</p>
        </div>
      </footer>

      {/* GLOBAL MODALS */}
      <LoginModal
        show={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSubmit={handleLoginAdmin}
        username={loginInputUsername}
        setUsername={setLoginInputUsername}
        password={loginInputPassword}
        setPassword={setLoginInputPassword}
      />

      <SumberDanaModal
        show={showSumberDanaModal}
        onClose={() => setShowSumberDanaModal(false)}
        onSubmit={handleSaveSumberDana}
        newSumber={newSumber}
        setNewSumber={setNewSumber}
        isEditing={isEditingSumber}
      />

      <BidangModal
        show={showBidangModal}
        onClose={() => setShowBidangModal(false)}
        onSubmit={handleSaveBidang}
        newBidang={newBidang}
        setNewBidang={setNewBidang}
        isEditing={isEditingBidang}
      />

      <KodeRekeningModal
        show={showKodeRekeningModal}
        onClose={() => setShowKodeRekeningModal(false)}
        onSubmit={handleSaveRekening}
        newRekening={newRekening}
        setNewRekening={setNewRekening}
        isEditing={isEditingRekening}
        bidangList={bidangList}
      />

      <PelaksanaModal
        show={showPelaksanaModal}
        onClose={() => setShowPelaksanaModal(false)}
        onSubmit={handleSavePelaksana}
        newPelaksana={newPelaksana}
        setNewPelaksana={setNewPelaksana}
        isEditing={isEditingPelaksana}
      />

      <AnggaranMasukModal
        show={showAnggaranMasukModal}
        onClose={() => setShowAnggaranMasukModal(false)}
        onSubmit={handleAddAnggaranMasuk}
        newAnggaranMasuk={newAnggaranMasuk}
        setNewAnggaranMasuk={setNewAnggaranMasuk}
        isEditing={isEditingAnggaranMasuk}
        sumberDanaList={sumberDanaList}
      />

      <KegiatanModal
        show={showKegiatanModal}
        onClose={() => setShowKegiatanModal(false)}
        onSubmit={handleAddKegiatan}
        newKegiatan={newKegiatan}
        setNewKegiatan={setNewKegiatan}
        isEditing={isEditingKegiatan}
        bidangList={bidangList}
        kodeRekeningList={kodeRekeningList}
        pelaksanaList={pelaksanaList}
        sumberDanaList={sumberDanaList}
        BULAN_LIST={BULAN_LIST}
      />

      <BelanjaModal
        show={showBelanjaModal}
        onClose={() => setShowBelanjaModal(false)}
        onSubmit={handleAddBelanja}
        newBelanja={newBelanja}
        setNewBelanja={setNewBelanja}
        isEditing={isEditingBelanja}
        kegiatanList={kegiatanList}
        pelaksanaList={pelaksanaList}
        ak_transactions={ak_transactions}
        triggerNotification={triggerNotification}
        formatRupiah={formatRupiah}
        selectedYear={selectedYear}
      />

      <ProfilModal
        show={showProfilModal}
        onClose={() => setShowProfilModal(false)}
        onSubmit={handleSaveProfil}
        tempProfil={tempProfil}
        setTempProfil={setTempProfil}
      />

      <RealizeModal
        show={showRealizeModal}
        onClose={() => setShowRealizeModal(false)}
        onSubmit={handleRealizeSimulation}
        realizeForm={realizeForm}
        setRealizeForm={setRealizeForm}
        totalSimulasiBelanja={totalSimulasiBelanja}
        formatRupiah={formatRupiah}
        selectedYear={selectedYear}
      />

      <TahunAnggaranModal
        show={showTahunModal}
        onClose={() => setShowTahunModal(false)}
        activeYear={activeYear}
        selectedYear={selectedYear}
        daftarTahun={daftarTahun}
        newYearInput={newYearInput}
        setNewYearInput={setNewYearInput}
        newYearOptions={newYearOptions}
        setNewYearOptions={setNewYearOptions}
        onCreateNewYear={handleCreateNewYear}
        onSelectViewYear={handleSelectViewYear}
        onPublishYear={handlePublishYear}
        onToggleLockYear={handleToggleLockYear}
        onDeleteYear={handleDeleteYear}
        sisaSaldoKas={sisaSaldoKas}
        akSaldoAktif={ak_saldoKasAktif}
        silpaCarryOverPlan={silpaCarryOverPlan}
        formatRupiah={formatRupiah}
      />

      <FireYearTransition
        show={fireTransition.show}
        fromYear={fireTransition.fromYear}
        toYear={fireTransition.toYear}
        phase={fireTransition.phase}
      />

    </div>
  );
}

export default App;
