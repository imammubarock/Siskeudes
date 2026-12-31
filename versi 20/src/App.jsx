import React, { useState, useEffect, useMemo, useRef, useDeferredValue, Suspense, lazy } from 'react';
import { runBackendFunction, isGasEnvironment } from './utils/api';
import {
  formatRupiah,
  BULAN_LIST,
  KATEGORI_MASUK,
  KATEGORI_KELUAR,
  isDateInTimelineRange,
  formatBulanName,
  getDefaultDateForYear,
  computeSilpaCarryOverPlan,
  normalizeKodeTeks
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
  TahunAnggaranModal,
  ParameterSiskeudesModal
} from './components/Modals';
import LoadingOverlay from './components/LoadingOverlay';
import GlassSkeleton from './components/GlassSkeleton';
import ThemeSwitcher from './components/ThemeSwitcher';
import AnimatedNumber from './components/AnimatedNumber';
import BcaMobileHome from './components/BcaMobileHome';
import BcaInfoSaldoModal from './components/BcaInfoSaldoModal';
import DashboardTab from './tabs/DashboardTab';
import {
  SISKEUDES_BIDANG,
  extractBidangCode,
  extractSubBidangCode,
  normalizeSiskeudesCode,
  buildMergedSiskeudesParams
} from './data/siskeudesParameters';

// Code-splitting (Lazy Load) untuk tab non-dashboard & komponen berat agar bundle awal ringan
import BookYearTransition from './components/BookYearTransition';
const ExcelSyncModal = lazy(() => import('./components/ExcelSyncModal'));
const ReferensiTab = lazy(() => import('./tabs/ReferensiTab'));
const KasMasukTab = lazy(() => import('./tabs/KasMasukTab'));
const KegiatanTab = lazy(() => import('./tabs/KegiatanTab'));
const SandboxTab = lazy(() => import('./tabs/SandboxTab'));
const ProteksiKasTab = lazy(() => import('./tabs/ProteksiKasTab'));
const SppKegiatanTab = lazy(() => import('./tabs/SppKegiatanTab'));
const PenyesuaianTab = lazy(() => import('./tabs/PenyesuaianTab'));
const LaporanTab = lazy(() => import('./tabs/LaporanTab'));

const TabFallback = () => (
  <div className="arch-card p-8 text-center text-xs text-slate-500 font-semibold">
    Memuat halaman...
  </div>
);

const CACHE_FRESH_MS = 45000; // 45 detik cache lokal dianggap masih segar saat pindah tahun bolak-balik

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [refSubTab, setRefSubTab] = useState('sumber_dana');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Menghubungkan ke server Google Sheets...');
  const [expandedBidangId, setExpandedBidangId] = useState(null);
  const activeLoadControllerRef = useRef(null);
  const akLoadedYearRef = useRef(null);
  const notificationTimerRef = useRef(null);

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
  const [penyesuaianList, setPenyesuaianList] = useState([]);
  const [pelaksanaList, setPelaksanaList] = useState([]);
  const [customParametersList, setCustomParametersList] = useState([]);

  const mergedSiskeudesParams = useMemo(
    () => buildMergedSiskeudesParams(customParametersList),
    [customParametersList]
  );

  // State Modal Tambah / Edit Parameter Siskeudes (Sub Bidang & Kegiatan)
  const [showParamModal, setShowParamModal] = useState(false);
  const [editingParamTarget, setEditingParamTarget] = useState(null); // { jenis, oldCode, isDefault }
  const [paramForm, setParamForm] = useState({
    jenis: 'kegiatan',
    bidangCode: '01',
    subBidangCode: '01.01',
    code: '',
    nama: ''
  });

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
  const [showExcelSyncModal, setShowExcelSyncModal] = useState(false);
  const [isImportingExcel, setIsImportingExcel] = useState(false);
  const [newYearInput, setNewYearInput] = useState('2027');
  const [newYearOptions, setNewYearOptions] = useState({
    carryOverSilpa: true,
    carryOverArusKas: false,
    lockPreviousYear: true
  });
  const [bookTransition, setBookTransition] = useState({
    show: false,
    fromYear: '',
    toYear: '',
    phase: 'turning',
    subtitle: ''
  });
  const bookTimerRef = useRef([]);

  const clearBookTimers = () => {
    bookTimerRef.current.forEach((t) => clearTimeout(t));
    bookTimerRef.current = [];
  };

  const startBookTransition = (fromYear, toYear, subtitle = '') => {
    clearBookTimers();
    setBookTransition({
      show: true,
      fromYear: String(fromYear || ''),
      toYear: String(toYear || ''),
      phase: 'turning',
      subtitle
    });
  };

  const finishBookTransition = () => {
    clearBookTimers();
    setBookTransition(prev => (prev.show ? { ...prev, phase: 'opened' } : prev));
    const t1 = setTimeout(() => {
      setBookTransition(prev => (prev.show ? { ...prev, phase: 'fading' } : prev));
      const t2 = setTimeout(() => {
        setBookTransition({ show: false, fromYear: '', toYear: '', phase: 'turning', subtitle: '' });
      }, 360);
      bookTimerRef.current.push(t2);
    }, 850);
    bookTimerRef.current.push(t1);
  };

  const cancelBookTransition = () => {
    clearBookTimers();
    setBookTransition({ show: false, fromYear: '', toYear: '', phase: 'turning', subtitle: '' });
  };

  const isViewingArchive = Boolean(selectedYear && activeYear && String(selectedYear) !== String(activeYear));
  const canEdit = isAdmin && !isViewingArchive && !isViewedYearLocked;

  const [notification, setNotification] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: null });

  const triggerNotification = (message, type = 'success') => {
    setNotification({ message, type });
    if (notificationTimerRef.current) clearTimeout(notificationTimerRef.current);
    notificationTimerRef.current = setTimeout(() => setNotification(null), 3000);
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
  const [filterBidang, setFilterBidang] = useState('');
  const [filterSubBidang, setFilterSubBidang] = useState('');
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
  const [showBcaInfoSaldo, setShowBcaInfoSaldo] = useState(false);
  const [tempProfil, setTempProfil] = useState({ ...profilDesa });
  const [isSavingTheme, setIsSavingTheme] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('siskeudes_theme_dark_v2') === 'true'; } catch { return false; }
  });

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

  // Helper membersihkan seluruh cache lokal multi-tahun
  const clearFrontendYearCaches = () => {
    akLoadedYearRef.current = null;
    try {
      [localStorage, sessionStorage].forEach(store => {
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
    const newBidang = (response.bidang || []).map(b => ({ ...b, code: normalizeKodeTeks(b.code) }));
    const newRekening = (response.rekening || []).map(r => ({ ...r, code: normalizeKodeTeks(r.code) }));
    const newKegiatan = (response.kegiatan || []).map(k => ({ ...k, code: normalizeKodeTeks(k.code) }));

    setSumberDanaList(newSumber);
    setBidangList(newBidang);
    setKodeRekeningList(newRekening);
    setKegiatanList(newKegiatan);
    setAnggaranMasuk(response.anggaran_masuk || []);
    setBelanjaList(response.belanja || []);
    setPenyesuaianList(response.penyesuaian || []);
    setPelaksanaList(response.pelaksana || []);
    setCustomParametersList(
      Array.isArray(response.parameter_siskeudes)
        ? response.parameter_siskeudes.map((p) => ({
            ...p,
            code: normalizeKodeTeks(p.code),
            bidangCode: normalizeKodeTeks(p.bidangCode),
            subBidangCode: normalizeKodeTeks(p.subBidangCode)
          }))
        : []
    );

    const resolvedViewYear = String(response.tahun_dilihat || response.tahun_aktif || '2026');

    if (Array.isArray(response.arus_kas)) {
      setAk_transactions(response.arus_kas);
      akLoadedYearRef.current = resolvedViewYear;
      setAk_isLoading(false);
    }

    if (response.tahun_aktif) {
      setActiveYear(String(response.tahun_aktif));
    }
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

  const loadAllDataFromSheets = (forceRefresh = false, targetYear = '', customLoadingMsg = '', silentBackground = false, onComplete = null) => {
    // Batalkan request sebelumnya bila user cepat berganti tahun anggaran
    if (activeLoadControllerRef.current) {
      activeLoadControllerRef.current.abort();
    }
    const controller = new AbortController();
    activeLoadControllerRef.current = controller;

    const cacheKey = targetYear ? `siskeudes_main_cache_${targetYear}` : 'siskeudes_main_cache_active';
    const cachedStr = localStorage.getItem(cacheKey);
    if (customLoadingMsg) {
      setLoadingMessage(customLoadingMsg);
    } else {
      setLoadingMessage(targetYear ? `Memuat data Tahun Anggaran ${targetYear}...` : 'Menghubungkan ke database Google Sheets...');
    }

    let servedFreshCache = false;
    if (cachedStr && !forceRefresh) {
      try {
        const parsedCache = JSON.parse(cachedStr);
        const payloadData = parsedCache && parsedCache.__cachedAt ? parsedCache.data : parsedCache;
        const cachedAt = parsedCache && parsedCache.__cachedAt ? parsedCache.__cachedAt : 0;
        applyMainData(payloadData);
        setIsLoading(false);
        if (cachedAt && Date.now() - cachedAt < CACHE_FRESH_MS) {
          // Cache lokal masih sangat segar -> hindari network round-trip berulang
          servedFreshCache = true;
          setIsSyncing(false);
        } else {
          setIsSyncing(true);
        }
      } catch (e) {
        console.error("Cache error", e);
        localStorage.removeItem(cacheKey);
        if (!silentBackground) setIsLoading(true);
      }
    } else if (silentBackground) {
      setIsSyncing(true);
    } else {
      setIsLoading(true);
    }

    if (servedFreshCache) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    // Lazy-load Arus Kas (includeArusKas = false) agar loading database awal jauh lebih ringan
    const handled = runBackendFunction(
      "getSiskeudesData",
      [targetYear ? String(targetYear) : "", false],
      (response) => {
        if (controller.signal.aborted) return;
        try {
          if (response && response.status === "success") {
            const actualKey = `siskeudes_main_cache_${response.tahun_dilihat || 'active'}`;
            const wrapped = JSON.stringify({ __cachedAt: Date.now(), data: response });
            try {
              localStorage.setItem(actualKey, wrapped);
              if (!targetYear) {
                localStorage.setItem('siskeudes_main_cache_active', wrapped);
              }
            } catch (storageErr) { }
            applyMainData(response);
          } else {
            triggerNotification(response ? response.message : "Gagal sinkronisasi data.", "error");
          }
        } catch (e) {
          console.error("Gagal parsing data: ", e);
          triggerNotification("Kesalahan pemrosesan data: " + e.message, "error");
        } finally {
          setIsLoading(false);
          setIsSyncing(false);
          if (typeof onComplete === 'function') onComplete();
        }
      },
      (error) => {
        if (controller.signal.aborted) return;
        triggerNotification("Koneksi gagal: " + error.message, "error");
        setIsLoading(false);
        setIsSyncing(false);
        if (typeof onComplete === 'function') onComplete();
      },
      { signal: controller.signal }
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
        const storedPenyesuaian = localStorage.getItem('s_penyesuaian');
        setPenyesuaianList(storedPenyesuaian ? JSON.parse(storedPenyesuaian) : []);
        const storedCustomParams = localStorage.getItem('s_parameter_siskeudes');
        setCustomParametersList(storedCustomParams ? JSON.parse(storedCustomParams) : []);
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
    const resolvedYear = targetYear || selectedYear || '';
    const cacheKey = resolvedYear ? `siskeudes_ak_cache_${resolvedYear}` : 'siskeudes_ak_cache_active';
    const cachedAkStr = localStorage.getItem(cacheKey);

    if (cachedAkStr && !forceRefresh) {
      try {
        const parsed = JSON.parse(cachedAkStr);
        const list = parsed && parsed.__cachedAt ? parsed.data : parsed;
        const cachedAt = parsed && parsed.__cachedAt ? parsed.__cachedAt : 0;
        setAk_transactions(Array.isArray(list) ? list : []);
        akLoadedYearRef.current = resolvedYear || 'active';
        setAk_isLoading(false);
        if (cachedAt && Date.now() - cachedAt < CACHE_FRESH_MS) {
          setIsSyncing(false);
          return;
        }
        setIsSyncing(true);
      } catch (e) {
        localStorage.removeItem(cacheKey);
        setLoadingMessage('Memuat transaksi Arus Kas...');
        setAk_isLoading(true);
      }
    } else {
      setLoadingMessage('Memuat transaksi Arus Kas...');
      setAk_isLoading(true);
    }

    const handled = runBackendFunction(
      "ak_getTransactions",
      resolvedYear ? [String(resolvedYear)] : [],
      (data) => {
        const safeData = Array.isArray(data) ? data : [];
        try {
          localStorage.setItem(cacheKey, JSON.stringify({ __cachedAt: Date.now(), data: safeData }));
        } catch (e) { }
        setAk_transactions(safeData);
        akLoadedYearRef.current = resolvedYear || 'active';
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
        akLoadedYearRef.current = resolvedYear || 'active';
        setAk_isLoading(false);
        setIsSyncing(false);
      }, 300);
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
    if (activeTab === 'arus_kas' || activeTab === 'penyesuaian') {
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

    const applyLocalMutation = () => {
      const lookupVal = (keyValue !== undefined && keyValue !== null && String(keyValue) !== "")
        ? String(keyValue)
        : (payload ? String(payload[keyField]) : "");
      const updateList = (prev) => {
        if (action === "add") return [...prev, payload];
        if (action === "add_pair" && Array.isArray(payload)) return [...prev, ...payload];
        if (action === "upsert") {
          const exists = prev.some(item => String(item[keyField]) === lookupVal);
          return exists
            ? prev.map(item => String(item[keyField]) === lookupVal ? payload : item)
            : [...prev, payload];
        }
        if (action === "upsert_batch" && Array.isArray(payload)) {
          let next = [...prev];
          payload.forEach((p) => {
            const pKey = String(p[keyField]);
            const idx = next.findIndex(item => String(item[keyField]) === pKey);
            if (idx !== -1) next[idx] = p;
            else next.push(p);
          });
          return next;
        }
        if (action === "edit") return prev.map(item => String(item[keyField]) === lookupVal ? payload : item);
        if (action === "delete") {
          return prev.filter(item => String(item[keyField]) !== lookupVal);
        }
        return prev;
      };
      if (sheetName === 'sumber_dana') {
        setSumberDanaList(updateList);
        // Cascade rename kode akun sumber dana di state lokal jika kode berubah
        if (action === "edit" && keyValue && payload?.code && String(keyValue) !== String(payload.code)) {
          const oldCode = String(keyValue);
          const newCode = String(payload.code);
          setKegiatanList(prev => prev.map(k => String(k.sumberCode) === oldCode ? { ...k, sumberCode: newCode } : k));
          setAnggaranMasuk(prev => prev.map(a => String(a.sumberCode) === oldCode ? { ...a, sumberCode: newCode } : a));
          setPenyesuaianList(prev => prev.map(p => String(p.sumberCode) === oldCode ? { ...p, sumberCode: newCode } : p));
          setSelectedSumberProteksi(prev => String(prev) === oldCode ? newCode : prev);
        }
      }
      else if (sheetName === 'bidang') setBidangList(updateList);
      else if (sheetName === 'rekening') setKodeRekeningList(updateList);
      else if (sheetName === 'kegiatan') setKegiatanList(updateList);
      else if (sheetName === 'anggaran_masuk') setAnggaranMasuk(updateList);
      else if (sheetName === 'belanja') setBelanjaList(updateList);
      else if (sheetName === 'penyesuaian') setPenyesuaianList(updateList);
      else if (sheetName === 'pelaksana') setPelaksanaList(updateList);
      else if (sheetName === 'parameter_siskeudes') setCustomParametersList(updateList);
    };

    setLoadingMessage(action === "delete" ? "Menghapus data di Google Sheets..." : "Menyimpan perubahan ke Google Sheets...");
    setIsLoading(true);
    const handled = runBackendFunction(
      "writeSiskeudesData",
      [action, sheetName, payload, keyField, keyValue, adminUsername, adminPassword],
      (response) => {
        if (response.status === "success") {
          // Update state segera agar UI langsung responsif tanpa blocking reload penuh
          applyLocalMutation();
          setIsLoading(false);
          triggerNotification(response.message);
          clearFrontendYearCaches();
          loadAllDataFromSheets(true, selectedYear, '', true);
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
          penyesuaian: 's_penyesuaian',
          profil_desa: 's_profil_desa',
          pelaksana: 's_pelaksana',
          parameter_siskeudes: 's_parameter_siskeudes'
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
          if (sheetName === 'penyesuaian') list = penyesuaianList;
          if (sheetName === 'pelaksana') list = pelaksanaList;
          if (sheetName === 'parameter_siskeudes') list = customParametersList;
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
        } else if (action === "add_pair" && Array.isArray(payload)) {
          list = [...list, ...payload];
        } else if (action === "upsert") {
          const lookupVal = (keyValue !== undefined && keyValue !== null && String(keyValue) !== "")
            ? String(keyValue)
            : String(payload[keyField]);
          const exists = list.some(item => String(item[keyField]) === lookupVal);
          list = exists
            ? list.map(item => String(item[keyField]) === lookupVal ? payload : item)
            : [...list, payload];
        } else if (action === "upsert_batch" && Array.isArray(payload)) {
          const next = [...list];
          payload.forEach((p) => {
            const pKey = String(p[keyField]);
            const idx = next.findIndex(item => String(item[keyField]) === pKey);
            if (idx !== -1) next[idx] = p;
            else next.push(p);
          });
          list = next;
        } else if (action === "edit") {
          const lookupVal = (keyValue !== undefined && keyValue !== null && String(keyValue) !== "")
            ? String(keyValue)
            : String(payload[keyField]);
          list = list.map(item => item[keyField].toString() === lookupVal ? payload : item);
          if (sheetName === 'sumber_dana' && keyValue && payload?.code && String(keyValue) !== String(payload.code)) {
            const oldCode = String(keyValue);
            const newCode = String(payload.code);
            const updatedKeg = kegiatanList.map(k => String(k.sumberCode) === oldCode ? { ...k, sumberCode: newCode } : k);
            const updatedMasuk = anggaranMasuk.map(a => String(a.sumberCode) === oldCode ? { ...a, sumberCode: newCode } : a);
            localStorage.setItem('s_kegiatan', JSON.stringify(updatedKeg));
            localStorage.setItem('s_anggaran_masuk', JSON.stringify(updatedMasuk));
            setKegiatanList(updatedKeg);
            setAnggaranMasuk(updatedMasuk);
            setSelectedSumberProteksi(prev => String(prev) === oldCode ? newCode : prev);
          }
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
        if (sheetName === 'penyesuaian') setPenyesuaianList(list);
        if (sheetName === 'pelaksana') setPelaksanaList(list);
        if (sheetName === 'parameter_siskeudes') setCustomParametersList(list);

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
    const prevYear = String(selectedYear || activeYear || '');
    const isMovingToNewer = prevYear && Number(clean) > Number(prevYear);

    setSelectedYear(clean);
    setCurrentPage(1);
    setCurrentPageKegiatan(1);
    setAk_currentPage(1);

    if (isMovingToNewer) {
      startBookTransition(prevYear, clean, `Membuka Buku Kas & APBDes TA ${clean}...`);
      loadAllDataFromSheets(false, clean, `Memuat data Tahun Anggaran ${clean}...`, false, () => {
        finishBookTransition();
      });
    } else {
      loadAllDataFromSheets(false, clean, `Memuat data Tahun Anggaran ${clean}...`);
    }

    if (String(clean) !== String(activeYear)) {
      triggerNotification(`Menampilkan Arsip TA ${clean} (Mode Baca). Website Desa tetap menampilkan TA ${activeYear}.`);
    } else {
      triggerNotification(`Menampilkan Tahun Aktif TA ${clean}.`);
    }
  };

  const handleConfirmExcelImport = (payload) => {
    if (!canEdit) {
      triggerNotification("Akses Admin pada tahun aktif yang tidak dikunci diperlukan untuk Import Excel!", "error");
      return;
    }
    const targetYr = String(selectedYear || activeYear || '2026').trim();
    setIsImportingExcel(true);
    const handled = runBackendFunction(
      "importSimpleExcelYear",
      [targetYr, payload, adminUsername, adminPassword],
      (response) => {
        setIsImportingExcel(false);
        if (response && response.status === "success") {
          clearFrontendYearCaches();
          setShowExcelSyncModal(false);
          triggerNotification(response.message || `Import Excel TA ${targetYr} berhasil!`);
          if (response.initial_data && response.initial_data.status === "success") {
            try {
              const wrapped = JSON.stringify({ __cachedAt: Date.now(), data: response.initial_data });
              localStorage.setItem(`siskeudes_main_cache_${targetYr}`, wrapped);
              if (String(targetYr) === String(activeYear)) {
                localStorage.setItem('siskeudes_main_cache_active', wrapped);
              }
            } catch (e) {}
            applyMainData(response.initial_data);
          } else {
            loadAllDataFromSheets(true, targetYr, `Menyinkronkan data TA ${targetYr}...`);
          }
        } else {
          triggerNotification(response ? response.message : "Gagal meng-import data Excel.", "error");
        }
      },
      (err) => {
        setIsImportingExcel(false);
        triggerNotification("Gagal Import Excel: " + err.message, "error");
      }
    );

    if (!handled) {
      // Fallback Simulasi Lokal
      setTimeout(() => {
        if (Array.isArray(payload.newPelaksana) && payload.newPelaksana.length > 0) {
          setPelaksanaList((prev) => [...prev, ...payload.newPelaksana]);
        }
        if (Array.isArray(payload.sumberDana) && payload.sumberDana.length > 0) {
          setSumberDanaList(payload.sumberDana);
        }
        if (Array.isArray(payload.kegiatan) && payload.kegiatan.length > 0) {
          setKegiatanList(payload.kegiatan);
        }
        if (payload.includeTransactions) {
          setAnggaranMasuk(payload.anggaranMasuk || []);
          setBelanjaList(payload.belanja || []);
          setPenyesuaianList(payload.penyesuaian || []);
        }
        setIsImportingExcel(false);
        setShowExcelSyncModal(false);
        triggerNotification(`Simulasi: Import Excel TA ${targetYr} berhasil diterapkan!`);
      }, 600);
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
        startBookTransition(
          activeYear,
          cleanYear,
          `Menyimpan arsip TA ${activeYear}, menggabungkan SiLPA, dan membuka buku TA ${cleanYear}...`
        );
        setLoadingMessage(`Menyiapkan Tahun Anggaran ${cleanYear}...`);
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
              if (response.initial_data && response.initial_data.status === "success") {
                try {
                  const wrapped = JSON.stringify({ __cachedAt: Date.now(), data: response.initial_data });
                  localStorage.setItem(`siskeudes_main_cache_${cleanYear}`, wrapped);
                  localStorage.setItem('siskeudes_main_cache_active', wrapped);
                } catch (e) {}
                applyMainData(response.initial_data);
                setIsLoading(false);
                finishBookTransition();
              } else {
                loadAllDataFromSheets(true, cleanYear, `Memuat data Tahun Anggaran ${cleanYear}...`, false, () => {
                  finishBookTransition();
                });
              }
            } else {
              cancelBookTransition();
              triggerNotification(response ? response.message : "Gagal membuka Tahun Anggaran baru.", "error");
              setIsLoading(false);
            }
          },
          (err) => {
            cancelBookTransition();
            triggerNotification("Gagal membuka Tahun Anggaran baru: " + err.message, "error");
            setIsLoading(false);
          }
        );

        if (!handled) {
          // Simulasi lokal bila tidak terhubung GAS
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
            finishBookTransition();
          }, 1200);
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
      `Tahun Anggaran aktif global akan dialihkan ke TA ${cleanTarget} (data TA ${activeYear} tetap tersimpan aman di arsip). Aplikasi ini dan Website Desa akan otomatis menampilkan TA ${cleanTarget}. Lanjutkan?`,
      () => {
        setShowTahunModal(false);
        startBookTransition(
          activeYear,
          cleanTarget,
          `Mempublikasikan & membuka Buku TA ${cleanTarget} ke Website Desa...`
        );
        setLoadingMessage(`Mempublikasikan TA ${cleanTarget} ke Website Desa...`);
        setIsLoading(true);
        const handled = runBackendFunction(
          "publishFiscalYear",
          [cleanTarget, adminUsername, adminPassword],
          (response) => {
            if (response && response.status === "success") {
              clearFrontendYearCaches();
              setActiveYear(cleanTarget);
              setSelectedYear(cleanTarget);
              triggerNotification(response.message);
              loadAllDataFromSheets(true, cleanTarget, `Menyinkronkan tampilan TA ${cleanTarget}...`, false, () => {
                finishBookTransition();
              });
            } else {
              cancelBookTransition();
              triggerNotification(response ? response.message : "Gagal mengganti Tahun Aktif.", "error");
              setIsLoading(false);
            }
          },
          (err) => {
            cancelBookTransition();
            triggerNotification("Gagal mempublikasikan Tahun Anggaran: " + err.message, "error");
            setIsLoading(false);
          }
        );

        if (!handled) {
          setDaftarTahun(prev => prev.map(y => ({ ...y, status: String(y.tahun) === cleanTarget ? 'aktif' : 'arsip' })));
          setActiveYear(cleanTarget);
          setSelectedYear(cleanTarget);
          setIsLoading(false);
          triggerNotification(`Simulasi: TA ${cleanTarget} sekarang menjadi Tahun Aktif!`);
          finishBookTransition();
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

    const persistAkCache = (safeData) => {
      try {
        const wrapped = JSON.stringify({ __cachedAt: Date.now(), data: safeData });
        localStorage.setItem(`siskeudes_ak_cache_${selectedYear}`, wrapped);
      } catch (e) { }
      akLoadedYearRef.current = selectedYear || 'active';
    };

    let handled = false;
    if (ak_editingId) {
      handled = runBackendFunction(
        "ak_editTransaction",
        [transactionPayload],
        (updatedData) => {
          const safeData = updatedData || [];
          persistAkCache(safeData);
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
          persistAkCache(safeData);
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
            try {
              localStorage.setItem(`siskeudes_ak_cache_${selectedYear}`, JSON.stringify({ __cachedAt: Date.now(), data: safeData }));
            } catch (e) { }
            akLoadedYearRef.current = selectedYear || 'active';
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
        try {
          localStorage.setItem(`siskeudes_ak_cache_${selectedYear}`, JSON.stringify({ __cachedAt: Date.now(), data: safeData }));
        } catch (e) { }
        akLoadedYearRef.current = selectedYear || 'active';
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
      if (cleanCode !== String(isEditingSumber).trim().toUpperCase() &&
          sumberDanaList.some(s => String(s.code).trim().toUpperCase() === cleanCode)) {
        triggerNotification(`Kode Akun ${cleanCode} sudah digunakan oleh Sumber Dana lain!`, "error");
        return;
      }
      mutateData("edit", "sumber_dana", payload, "code", isEditingSumber);
    } else {
      if (sumberDanaList.some(s => String(s.code).trim().toUpperCase() === cleanCode)) {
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

  // Sinkronkan 5 Bidang Resmi Siskeudes Banyuwangi (01–05) tanpa memutus relasi kegiatan yang sudah ada
  const handleSyncBidangSiskeudes = () => {
    if (!canEdit) {
      triggerNotification("Akses Admin pada Tahun Anggaran aktif diperlukan.", "error");
      return;
    }

    const actions = [];
    SISKEUDES_BIDANG.forEach((std) => {
      const existing = bidangList.find((b) => extractBidangCode(b.code) === std.code);
      if (!existing) {
        actions.push({
          type: 'add',
          payload: { id: `bid-${std.code}`, code: std.code, nama: std.nama }
        });
      } else if (existing.code !== std.code || existing.nama !== std.nama) {
        actions.push({
          type: 'edit',
          payload: { id: existing.id, code: std.code, nama: std.nama }
        });
      }
    });

    if (actions.length === 0) {
      triggerNotification("Ke-5 Bidang (01–05) sudah sesuai persis dengan Parameter Resmi Siskeudes Banyuwangi!");
      return;
    }

    const summary = actions
      .map((a) => `${a.type === 'add' ? '+ Tambah' : '✎ Standarisasi'} ${a.payload.code} - ${a.payload.nama}`)
      .join('\n');

    openConfirmModal(
      "Sinkronkan 5 Bidang Siskeudes?",
      `Perubahan berikut akan diterapkan tanpa menghapus kegiatan yang sudah ada:\n\n${summary}`,
      async () => {
        setIsLoading(true);
        let updatedBidang = [...bidangList];
        try {
          for (let i = 0; i < actions.length; i++) {
            const act = actions[i];
            setLoadingMessage(`Menyinkronkan Bidang Siskeudes (${i + 1}/${actions.length}): ${act.payload.code}...`);
            await new Promise((resolve, reject) => {
              const handled = runBackendFunction(
                "writeSiskeudesData",
                [act.type, "bidang", act.payload, "id", "", adminUsername, adminPassword],
                (res) => {
                  if (res && res.status === "success") resolve(res);
                  else reject(new Error(res?.message || "Gagal menyimpan bidang."));
                },
                (err) => reject(err)
              );
              if (!handled) {
                setTimeout(() => resolve({ status: "success" }), 120);
              }
            });

            if (act.type === 'add') {
              updatedBidang = [...updatedBidang, act.payload];
            } else {
              updatedBidang = updatedBidang.map((b) => (b.id === act.payload.id ? act.payload : b));
            }
          }

          setBidangList(updatedBidang);
          try {
            if (!isGasEnvironment) {
              localStorage.setItem('s_bidang', JSON.stringify(updatedBidang));
            }
          } catch (e) { }
          clearFrontendYearCaches();
          setIsLoading(false);
          triggerNotification(`Selesai! ${actions.length} bidang telah disinkronkan ke standar Siskeudes Banyuwangi.`);
          loadAllDataFromSheets(true, selectedYear, '', true);
        } catch (err) {
          setIsLoading(false);
          triggerNotification(`Gagal sinkronisasi bidang: ${err.message}`, "error");
        }
      }
    );
  };

  // Pakai langsung 1 Parameter Kegiatan Siskeudes dari Tab Referensi ke Modal Tambah Kegiatan
  const handleUseParameterKegiatan = (param) => {
    if (!param) return;
    const matchedBidang = bidangList.find((b) => extractBidangCode(b.code) === param.bidangCode);
    const targetBidangId = matchedBidang?.id || bidangList[0]?.id || '';

    setNewKegiatan({
      code: param.code,
      nama: param.nama,
      bidangId: targetBidangId,
      sumberCode: sumberDanaList[0]?.code || '',
      kodeRekeningId: '',
      pagu: '',
      pelaksanaId: pelaksanaList[0]?.id || '',
      bulanMulai: '',
      bulanSelesai: ''
    });
    setIsEditingKegiatan(null);
    setActiveTab('kegiatan');
    setShowKegiatanModal(true);
  };

  // =========================================================
  // CRUD PARAMETER SISKEUDES (SUB BIDANG & KEGIATAN -> GOOGLE SHEETS)
  // =========================================================
  const handleOpenAddParam = (jenis = 'kegiatan', presetBidang = '01', presetSub = '') => {
    const bCode = normalizeSiskeudesCode(presetBidang) || '01';
    const subOptions = mergedSiskeudesParams.subBidangs.filter((sb) => sb.bidangCode === bCode);
    const resolvedSub = jenis === 'sub_bidang'
      ? ''
      : (presetSub || subOptions[0]?.code || `${bCode}.01`);

    // Saran kode otomatis agar mudah (Sub Bidang -> XX.next, Kegiatan -> XX.YY.9X)
    let suggestedCode = '';
    if (jenis === 'sub_bidang') {
      const nums = subOptions.map((s) => parseInt(s.code.split('.')[1] || '0', 10)).filter((n) => !isNaN(n));
      const nextNum = (nums.length > 0 ? Math.max(...nums) : 0) + 1;
      suggestedCode = `${bCode}.${String(nextNum).padStart(2, '0')}`;
    } else if (resolvedSub) {
      const existingKeg = mergedSiskeudesParams.kegiatanParams.filter((k) => k.subBidangCode === resolvedSub);
      const localNums = existingKeg
        .map((k) => parseInt(k.code.split('.')[2] || '0', 10))
        .filter((n) => !isNaN(n) && n >= 90);
      const nextNum = localNums.length > 0 ? Math.max(...localNums) + 1 : 90;
      suggestedCode = `${resolvedSub}.${String(nextNum).padStart(2, '0')}`;
    }

    setEditingParamTarget(null);
    setParamForm({
      jenis,
      bidangCode: bCode,
      subBidangCode: resolvedSub,
      code: suggestedCode,
      nama: ''
    });
    setShowParamModal(true);
  };

  const handleOpenEditParam = (jenis, item) => {
    if (!item) return;
    setEditingParamTarget({
      jenis,
      oldCode: item.code,
      isDefault: Boolean(item.isDefault)
    });
    setParamForm({
      jenis,
      bidangCode: item.bidangCode || extractBidangCode(item.code) || '01',
      subBidangCode: jenis === 'sub_bidang' ? '' : (item.subBidangCode || extractSubBidangCode(item.code) || ''),
      code: item.code,
      nama: item.nama
    });
    setShowParamModal(true);
  };

  const handleSaveParamSiskeudes = (e) => {
    e.preventDefault();
    const jenis = paramForm.jenis === 'sub_bidang' ? 'sub_bidang' : 'kegiatan';
    const cleanCode = normalizeSiskeudesCode(paramForm.code);
    const cleanNama = String(paramForm.nama || '').trim();
    if (!cleanCode || !cleanNama) {
      triggerNotification("Lengkapi Kode dan Nama Parameter terlebih dahulu.", "error");
      return;
    }

    const bCode = normalizeSiskeudesCode(paramForm.bidangCode) || extractBidangCode(cleanCode) || '01';
    const subCode = jenis === 'sub_bidang'
      ? ''
      : (normalizeSiskeudesCode(paramForm.subBidangCode) || extractSubBidangCode(cleanCode));

    if (jenis === 'kegiatan' && !subCode) {
      triggerNotification("Pilih Sub Bidang untuk Parameter Kegiatan.", "error");
      return;
    }

    const idPrefix = jenis === 'sub_bidang' ? 'sub' : 'keg';
    const newId = `${idPrefix}-${cleanCode}`;
    const newRow = {
      id: newId,
      jenis,
      code: cleanCode,
      bidangCode: bCode,
      subBidangCode: subCode,
      nama: cleanNama,
      status: 'aktif'
    };

    // Jika sedang edit dan kodenya berubah -> nonaktifkan kode lama & simpan kode baru dalam 1 transaksi atomik
    if (editingParamTarget && editingParamTarget.oldCode && editingParamTarget.oldCode !== cleanCode) {
      const oldId = `${idPrefix}-${editingParamTarget.oldCode}`;
      const hideOldRow = {
        id: oldId,
        jenis,
        code: editingParamTarget.oldCode,
        bidangCode: bCode,
        subBidangCode: subCode,
        nama: cleanNama,
        status: 'hapus'
      };
      mutateData("upsert_batch", "parameter_siskeudes", [hideOldRow, newRow], "id");
    } else {
      mutateData("upsert", "parameter_siskeudes", newRow, "id", newId);
    }

    setShowParamModal(false);
    setEditingParamTarget(null);
  };

  const handleDeleteParamSiskeudes = (jenis, item) => {
    if (!item) return;
    const labelJenis = jenis === 'sub_bidang' ? 'Sub Bidang' : 'Parameter Kegiatan';
    const idPrefix = jenis === 'sub_bidang' ? 'sub' : 'keg';
    const targetId = `${idPrefix}-${item.code}`;

    openConfirmModal(
      `Hapus ${labelJenis} ${item.code}?`,
      `Parameter "${item.code} - ${item.nama}" akan dihapus dari daftar Parameter Siskeudes. Kegiatan APBDes yang sudah ada TIDAK akan terhapus.`,
      () => {
        if (item.isDefault) {
          // Item bawaan PDF: tandai status 'hapus' di sheet agar tidak muncul lagi
          mutateData("upsert", "parameter_siskeudes", {
            id: targetId,
            jenis,
            code: item.code,
            bidangCode: item.bidangCode || extractBidangCode(item.code),
            subBidangCode: jenis === 'sub_bidang' ? '' : (item.subBidangCode || extractSubBidangCode(item.code)),
            nama: item.nama,
            status: 'hapus'
          }, "id", targetId);
        } else {
          // Item tambahan murni: hapus baris dari Google Sheets
          mutateData("delete", "parameter_siskeudes", null, "id", targetId);
        }
      }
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

  // ==========================================
  // OPERASI CRUD TAB PENYESUAIAN (NON-SPP)
  // ==========================================
  const handleSavePenyesuaian = (payload, editingId) => {
    if (editingId) {
      mutateData("edit", "penyesuaian", payload, "id", editingId);
    } else {
      mutateData("add", "penyesuaian", payload);
    }
  };

  const handleSavePenyesuaianPair = (pairPayload) => {
    mutateData("add_pair", "penyesuaian", pairPayload);
  };

  const handleDeletePenyesuaian = (id) => {
    openConfirmModal(
      "Hapus Catatan Penyesuaian",
      "Apakah Anda yakin ingin menghapus catatan penyesuaian ini?",
      () => mutateData("delete", "penyesuaian", null, "id", id)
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

  // Simpan warna tema, transparansi, & latar Glass secara permanen ke Google Sheets (profil_desa)
  const handleSaveGlobalTheme = (themePayload) => {
    if (!isAdmin) {
      triggerNotification("Masuk sebagai Admin untuk menyimpan tema permanen ke semua perangkat!", "error");
      return;
    }
    setIsSavingTheme(true);
    const handled = runBackendFunction(
      "updateProfilDesa",
      [themePayload, adminUsername, adminPassword],
      (response) => {
        setIsSavingTheme(false);
        if (response && response.status === "success") {
          setProfilDesa(prev => ({ ...prev, ...themePayload }));
          clearFrontendYearCaches();
          triggerNotification("Tema & warna berhasil disimpan permanen ke database untuk semua perangkat!");
        } else {
          triggerNotification(response ? response.message : "Gagal menyimpan tema.", "error");
        }
      },
      (error) => {
        setIsSavingTheme(false);
        triggerNotification("Gagal menyimpan tema: " + error.message, "error");
      }
    );

    if (!handled) {
      const merged = { ...profilDesa, ...themePayload };
      localStorage.setItem('s_profil_desa', JSON.stringify(merged));
      setProfilDesa(merged);
      setIsSavingTheme(false);
      triggerNotification("Tema disimpan permanen (Simulasi)!");
    }
  };

  // ==========================================
  // REAL-TIME ANALYTICAL METRICS
  // ==========================================
  const totalTargetPendapatan = useMemo(() => {
    return sumberDanaList.reduce((acc, curr) => acc + Number(curr.paguTarget || 0), 0);
  }, [sumberDanaList]);

  const totalKasMasuk = useMemo(() => {
    const masukRkd = anggaranMasuk.reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);
    const adjMasuk = penyesuaianList
      .filter(p => String(p.tipe || '').toLowerCase() === 'masuk')
      .reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);
    return masukRkd + adjMasuk;
  }, [anggaranMasuk, penyesuaianList]);

  const totalKasKeluar = useMemo(() => {
    const sppKeluar = belanjaList.reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);
    const adjPotong = penyesuaianList
      .filter(p => String(p.tipe || '').toLowerCase() === 'potong')
      .reduce((acc, curr) => acc + Number(curr.jumlah || 0), 0);
    return sppKeluar + adjPotong;
  }, [belanjaList, penyesuaianList]);

  const sisaSaldoKas = useMemo(() => {
    return totalKasMasuk - totalKasKeluar;
  }, [totalKasMasuk, totalKasKeluar]);

  const totalPaguBelanjaKegiatan = useMemo(() => {
    return kegiatanList.reduce((acc, curr) => acc + Number(curr.pagu || 0), 0);
  }, [kegiatanList]);

  const selisihKeseimbangan = useMemo(() => {
    return totalTargetPendapatan - totalPaguBelanjaKegiatan;
  }, [totalTargetPendapatan, totalPaguBelanjaKegiatan]);

  const realisasiKegiatanMap = useMemo(() => {
    const map = {};
    kegiatanList.forEach(keg => { map[keg.id] = 0; });
    belanjaList.forEach(bel => {
      if (map[bel.kegiatanId] !== undefined) {
        map[bel.kegiatanId] += Number(bel.jumlah || 0);
      }
    });
    // Sertakan Penyesuaian Potong yang ditautkan ke suatu Kegiatan
    penyesuaianList.forEach(p => {
      if (String(p.tipe || '').toLowerCase() === 'potong' && p.kegiatanId && map[p.kegiatanId] !== undefined) {
        map[p.kegiatanId] += Number(p.jumlah || 0);
      }
    });
    return map;
  }, [kegiatanList, belanjaList, penyesuaianList]);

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
    // Sertakan Penyesuaian Potong yang TIDAK ditautkan ke kegiatan agar tidak double-count
    penyesuaianList.forEach(p => {
      const isPotong = String(p.tipe || '').toLowerCase() === 'potong';
      const linkedToValidKeg = p.kegiatanId && realisasiKegiatanMap[p.kegiatanId] !== undefined;
      if (isPotong && !linkedToValidKeg && map[p.sumberCode] !== undefined) {
        map[p.sumberCode] += Number(p.jumlah || 0);
      }
    });
    return map;
  }, [sumberDanaList, kegiatanList, realisasiKegiatanMap, penyesuaianList]);

  const kasMasukSumberMap = useMemo(() => {
    const map = {};
    sumberDanaList.forEach(s => { map[s.code] = 0; });
    anggaranMasuk.forEach(inm => {
      if (map[inm.sumberCode] !== undefined) {
        map[inm.sumberCode] += Number(inm.jumlah || 0);
      }
    });
    penyesuaianList.forEach(p => {
      if (String(p.tipe || '').toLowerCase() === 'masuk' && map[p.sumberCode] !== undefined) {
        map[p.sumberCode] += Number(p.jumlah || 0);
      }
    });
    return map;
  }, [sumberDanaList, anggaranMasuk, penyesuaianList]);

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
      const isBalanced = Math.abs(selisih) < 0.01;
      return {
        code: s.code,
        nama: s.nama,
        target: Number(s.paguTarget || 0),
        terencana,
        selisih: isBalanced ? 0 : selisih,
        status: isBalanced ? 'BALANCED' : selisih > 0 ? 'SURPLUS' : 'DEFICIT'
      };
    }).filter(item => item.status !== 'BALANCED');
  }, [sumberDanaList, rekapSumberDana]);

  // APBDes dikatakan Berimbang apabila Target APBDes per Sumber Dana SAMA PERSIS dengan total pagu kegiatan pada sumber dana tersebut
  const statusKeseimbangan = useMemo(() => {
    const hasDeficitSource = unmatchedSumberDana.some(item => item.status === 'DEFICIT');
    if (hasDeficitSource || selisihKeseimbangan < -0.005) return 'DEFICIT';
    if (unmatchedSumberDana.length > 0 || selisihKeseimbangan > 0.005) return 'SURPLUS';
    return 'BALANCED';
  }, [selisihKeseimbangan, unmatchedSumberDana]);

  // Deferred values agar mengetik di kolom pencarian selalu mulus tanpa lag
  const deferredFilterNama = useDeferredValue(filterNama);
  const deferredBelanjaSearch = useDeferredValue(belanjaSearch);
  const deferredAkSearch = useDeferredValue(ak_searchQuery);

  // Reset pagination otomatis saat kata kunci / filter berubah
  useEffect(() => { setCurrentPage(1); }, [deferredBelanjaSearch]);
  useEffect(() => { setCurrentPageKegiatan(1); }, [filterSumber, filterPelaksana, deferredFilterNama]);
  useEffect(() => { setAk_currentPage(1); }, [deferredAkSearch, ak_filterType, ak_filterCategory, ak_filterStatus]);

  // Map lookup O(1) untuk menghindari kegiatanList.find() berulang O(N*M)
  const kegiatanByIdMap = useMemo(() => {
    const map = {};
    for (let i = 0; i < kegiatanList.length; i++) {
      map[kegiatanList[i].id] = kegiatanList[i];
    }
    return map;
  }, [kegiatanList]);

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
        const keg = kegiatanByIdMap[bel.kegiatanId];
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
    return [...masuk, ...keluar].sort((a, b) => (a.tanggal < b.tanggal ? -1 : a.tanggal > b.tanggal ? 1 : 0));
  }, [selectedSumberProteksi, anggaranMasuk, belanjaList, kegiatanByIdMap]);

  const selectedSimulasiKegiatan = useMemo(() => {
    return kegiatanByIdMap[selectedSimulasiKegiatanId] || null;
  }, [kegiatanByIdMap, selectedSimulasiKegiatanId]);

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

    const getTxMonthIndex = (rawTgl) => {
      if (!rawTgl) return -1;
      const str = String(rawTgl).trim();
      if (!str) return -1;
      // YYYY-MM-DD (hindari pergeseran timezone)
      const ymd = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (ymd) return Number(ymd[2]) - 1;
      // DD/MM/YYYY atau DD-MM-YYYY
      const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if (dmy) return Number(dmy[2]) - 1;
      // ISO timestamp dari Google Sheets -> konversi ke bulan lokal browser (WIB)
      const dt = new Date(str);
      return isNaN(dt.getTime()) ? -1 : dt.getMonth();
    };

    // Kumpulkan kegiatan yang sudah dibuatkan SPP / realisasi pada bulan berjalan atau bulan depan
    const realizedCurrentMonthSet = new Set();
    const realizedNextMonthSet = new Set();

    (belanjaList || []).forEach((b) => {
      if (!b || !b.kegiatanId) return;
      const mIdx = getTxMonthIndex(b.tanggal);
      if (mIdx === currentMonthIdx) realizedCurrentMonthSet.add(String(b.kegiatanId));
      if (mIdx === nextMonthIdx) realizedNextMonthSet.add(String(b.kegiatanId));
    });

    (penyesuaianList || []).forEach((p) => {
      if (!p || !p.kegiatanId || String(p.tipe || '').toLowerCase() !== 'potong') return;
      const mIdx = getTxMonthIndex(p.tanggal);
      if (mIdx === currentMonthIdx) realizedCurrentMonthSet.add(String(p.kegiatanId));
      if (mIdx === nextMonthIdx) realizedNextMonthSet.add(String(p.kegiatanId));
    });

    const bulanIni = [];
    const bulanDepan = [];

    kegiatanList.forEach(keg => {
      const startIdx = getMonthIndex(keg.bulanMulai);
      const endIdx = getMonthIndex(keg.bulanSelesai);
      if (startIdx === -1 || endIdx === -1) return;

      // Sembunyikan jika total pagu kegiatan sudah terealisasi 100% (lunas)
      const pagu = Number(keg.pagu || 0);
      const totalReal = Number(realisasiKegiatanMap[keg.id] || 0);
      if (pagu > 0 && totalReal >= pagu) return;

      const kegId = String(keg.id);

      if (currentMonthIdx >= startIdx && currentMonthIdx <= endIdx) {
        // Jangan tampilkan lagi jika sudah dibuatkan SPP / realisasi pada bulan berjalan
        if (!realizedCurrentMonthSet.has(kegId)) {
          bulanIni.push(keg);
        }
      } else if (startIdx === nextMonthIdx) {
        if (!realizedNextMonthSet.has(kegId)) {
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
  }, [kegiatanList, belanjaList, penyesuaianList, realisasiKegiatanMap]);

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
    const query = deferredAkSearch.trim().toLowerCase();
    return ak_transactions.filter(t => {
      const matchesSearch = !query ||
        (t.uraian && t.uraian.toLowerCase().includes(query)) ||
        (t.category && t.category.toLowerCase().includes(query)) ||
        (t.keterangan && t.keterangan.toLowerCase().includes(query));
      const matchesType = ak_filterType === 'semua' || t.type === ak_filterType;
      const matchesCategory = ak_filterCategory === 'semua' || t.category === ak_filterCategory;
      const matchesStatus = ak_filterStatus === 'semua' || t.status === ak_filterStatus;
      return matchesSearch && matchesType && matchesCategory && matchesStatus;
    }).sort((a, b) => {
      if (ak_sortBy === 'tanggal-desc') return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
      if (ak_sortBy === 'tanggal-asc') return a.date > b.date ? 1 : a.date < b.date ? -1 : 0;
      if (ak_sortBy === 'nominal-desc') return b.amount - a.amount;
      if (ak_sortBy === 'nominal-asc') return a.amount - b.amount;
      return 0;
    });
  }, [ak_transactions, deferredAkSearch, ak_filterType, ak_filterCategory, ak_filterStatus, ak_sortBy]);

  const ak_totalPages = useMemo(() => {
    return Math.ceil(ak_filteredTransactions.length / ak_itemsPerPage) || 1;
  }, [ak_filteredTransactions]);

  const ak_paginatedTransactions = useMemo(() => {
    const startIndex = (ak_currentPage - 1) * ak_itemsPerPage;
    return ak_filteredTransactions.slice(startIndex, startIndex + ak_itemsPerPage);
  }, [ak_filteredTransactions, ak_currentPage]);

  const filteredBelanjaList = useMemo(() => {
    const query = deferredBelanjaSearch.trim().toLowerCase();
    if (!query) return belanjaList;
    return belanjaList.filter(bel => {
      const kegiatan = kegiatanByIdMap[bel.kegiatanId];
      const namaKeg = kegiatan ? kegiatan.nama : '';
      const noSpp = bel.nomorSpp ? bel.nomorSpp.toLowerCase() : '';
      return (
        (bel.keterangan && bel.keterangan.toLowerCase().includes(query)) ||
        (bel.penerima && bel.penerima.toLowerCase().includes(query)) ||
        namaKeg.toLowerCase().includes(query) ||
        noSpp.includes(query)
      );
    });
  }, [belanjaList, kegiatanByIdMap, deferredBelanjaSearch]);

  const paginatedBelanjaList = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredBelanjaList.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredBelanjaList, currentPage]);

  const totalPages = useMemo(() => {
    return Math.ceil(filteredBelanjaList.length / ITEMS_PER_PAGE) || 1;
  }, [filteredBelanjaList]);

  const filteredKegiatanListForTab = useMemo(() => {
    const qNama = deferredFilterNama.trim().toLowerCase();
    const filterBidangObj = filterBidang ? bidangList.find(b => b.id === filterBidang) : null;
    const filterBidangCode = filterBidangObj ? extractBidangCode(filterBidangObj.code) : '';

    return kegiatanList.filter(keg => {
      const matchesBidang = !filterBidang
        ? true
        : (keg.bidangId === filterBidang || (filterBidangCode && extractBidangCode(keg.code) === filterBidangCode));
      const matchesSubBidang = !filterSubBidang
        ? true
        : extractSubBidangCode(keg.code) === filterSubBidang;
      const matchesSumber = filterSumber ? keg.sumberCode === filterSumber : true;
      const matchesPelaksana = filterPelaksana ? keg.pelaksanaId === filterPelaksana : true;
      const matchesNama = qNama
        ? (
          String(keg.nama || '').toLowerCase().includes(qNama) ||
          String(keg.code || '').toLowerCase().includes(qNama)
        )
        : true;
      return matchesBidang && matchesSubBidang && matchesSumber && matchesPelaksana && matchesNama;
    });
  }, [kegiatanList, bidangList, filterBidang, filterSubBidang, filterSumber, filterPelaksana, deferredFilterNama]);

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

  const pageMetaMap = {
    dashboard: {
      title: 'Dashboard Keuangan Desa',
      subtitle: `Ringkasan struktur APBDes, realisasi penerimaan, dan penyerapan anggaran Desa ${profilDesa.nama_desa}.`
    },
    referensi: {
      title: 'Master Referensi',
      subtitle: 'Kelola Sumber Dana, Klasifikasi Bidang, Parameter Resmi Siskeudes, dan Pelaksana Kegiatan (PKA).'
    },
    pagu_sumber: {
      title: 'Penerimaan Kas Masuk',
      subtitle: 'Pencatatan realisasi pencairan dana masuk per sumber anggaran desa.'
    },
    kegiatan: {
      title: 'Kegiatan & Anggaran',
      subtitle: 'Perencanaan pagu kegiatan, alokasi sumber dana, dan jadwal pelaksanaan bulanan.'
    },
    simulasi: {
      title: 'Sandbox Simulasi APBDes',
      subtitle: 'Uji skenario perubahan anggaran secara aman sebelum diterapkan ke data utama.'
    },
    proteksi_kas: {
      title: 'Proteksi Kas Ganda',
      subtitle: 'Pemantauan ketahanan saldo kas riil per sumber dana agar tidak terjadi over-budget.'
    },
    transaksi: {
      title: 'SPP & Realisasi Kegiatan',
      subtitle: 'Input dan verifikasi Surat Permintaan Pembayaran (SPP) serta realisasi belanja riil.'
    },
    penyesuaian: {
      title: 'Penyesuaian Anggaran & Potongan BPKD',
      subtitle: 'Catat penyesuaian dana masuk (non-RKD) dan pemotongan/pengurangan langsung tanpa menambah nomor urut SPP.'
    },
    laporan: {
      title: 'Laporan APBDes',
      subtitle: 'Rekapitulasi resmi laporan pertanggungjawaban anggaran siap cetak.'
    }
  };

  const currentPageMeta = pageMetaMap[activeTab] || pageMetaMap.dashboard;

  const sidebarGroups = [
    {
      heading: 'MENU UTAMA',
      items: [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'referensi', label: 'Referensi' },
        { id: 'pagu_sumber', label: 'Kas Masuk' }
      ]
    },
    {
      heading: 'PERENCANAAN & KAS',
      items: [
        { id: 'kegiatan', label: 'Kegiatan' },
        { id: 'simulasi', label: 'Sandbox' },
        { id: 'proteksi_kas', label: 'Proteksi Kas' }
      ]
    },
    {
      heading: 'PENATAUSAHAAN',
      items: [
        { id: 'transaksi', label: 'SPP Kegiatan' },
        ...(isAdmin ? [{ id: 'penyesuaian', label: 'Penyesuaian' }] : []),
        { id: 'laporan', label: 'Laporan' }
      ]
    }
  ];

  const handleSelectNavTab = (tabId) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handleDashboardQuickAction = (type) => {
    if (type === 'laporan') {
      setActiveTab('laporan');
    } else if (type === 'kas_masuk') {
      setActiveTab('pagu_sumber');
      setNewAnggaranMasuk({
        tanggal: getDefaultDateForYear(selectedYear),
        sumberCode: sumberDanaList[0]?.code || '',
        jumlah: '',
        keterangan: ''
      });
      setIsEditingAnggaranMasuk(null);
      setShowAnggaranMasukModal(true);
    } else if (type === 'spp') {
      setActiveTab('transaksi');
      const tahunAktif = selectedYear || '2026';
      let nextSpp = `0001/SPP/HB/${tahunAktif}`;
      if (belanjaList.length > 0) {
        let maxNum = 0;
        let templateSpp = '';
        let padding = 4;
        belanjaList.forEach(b => {
          const match = String(b.nomorSpp || '').match(/^(\d+)(.*)/);
          if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) {
              maxNum = num;
              padding = match[1].length;
              templateSpp = match[2];
            }
          }
        });
        if (maxNum > 0) {
          nextSpp = (maxNum + 1).toString().padStart(padding, '0') + templateSpp;
        }
      }
      setNewBelanja({
        nomorSpp: nextSpp,
        tanggal: getDefaultDateForYear(tahunAktif),
        kegiatanId: kegiatanList[0]?.id || '',
        jumlah: '',
        keterangan: '',
        penerima: ''
      });
      setIsEditingBelanja(null);
      setShowBelanjaModal(true);
    }
  };

  const showGlassSkeleton = isLoading && (
    loadingMessage.startsWith('Menghubungkan') ||
    loadingMessage.startsWith('Memuat data')
  );

  const mobilePrimaryTabs = [
    { id: 'dashboard', label: 'Home' },
    { id: 'pagu_sumber', label: 'Kas' },
    { id: 'transaksi', label: 'SPP' }
  ];
  const isMoreTabActive = !mobilePrimaryTabs.some((t) => t.id === activeTab);

  return (
    <div className="min-h-screen theme-app-bg flex flex-col font-sans text-slate-800 antialiased">

      {/* TOP BACKGROUND SYNC PROGRESS BAR (SAAT DATA CACHE SUDAH TAMPIL) */}
      {isSyncing && !(isLoading || ak_isLoading) && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-emerald-950/30 z-[95] overflow-hidden print:hidden">
          <div className="h-full w-1/2 bg-gradient-to-r from-amber-300 via-white to-amber-300 animate-progress-shimmer rounded-full"></div>
        </div>
      )}

      {/* OVERLAY LOADING GLOBAL (HANYA UNTUK AKSI SIMPAN/HAPUS; MUAT AWAL PAKAI GLASS SKELETON) */}
      <LoadingOverlay
        visible={(isLoading && !showGlassSkeleton) || ak_isLoading}
        message={loadingMessage}
        selectedYear={selectedYear}
      />

      {/* NOTIFIKASI POPUP (AMAN DI ATAS BOTTOM NAV + FAB PADA HP) */}
      {notification && (
        <div className={`fixed bottom-24 lg:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-[80] p-3.5 rounded-xl shadow-lg flex items-center space-x-3 sm:max-w-sm border ${notification.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-950' : 'bg-white border-emerald-200 text-slate-800'
          }`}>
          <div className={`p-1.5 rounded-lg shrink-0 ${notification.type === 'error' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-700'}`}>
            {notification.type === 'error' ? <span className="font-extrabold text-xs px-1">!</span> : <Icons.Dashboard />}
          </div>
          <p className="text-xs font-bold leading-tight">{notification.message}</p>
        </div>
      )}

      {/* MODAL DIALOG CONFIRMATION KUSTOM */}
      {confirmModal.show && (
        <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-[90] p-4">
          <div className="modal-surface animate-modal-in bg-white rounded-2xl shadow-xl max-w-sm w-full overflow-hidden border border-slate-200">
            <div className="p-5 space-y-3">
              <h4 className="text-sm font-black text-slate-800 flex items-center space-x-2">
                <span className="p-1.5 rounded-lg bg-amber-100 text-amber-700"><Icons.Lock /></span>
                <span>{confirmModal.title}</span>
              </h4>
              <p className="text-xs font-medium leading-relaxed text-slate-500 whitespace-pre-line">{confirmModal.message}</p>
            </div>
            <div className="bg-slate-50 p-3 flex justify-end space-x-2 border-t">
              <button onClick={() => setConfirmModal(prev => ({ ...prev, show: false }))} className="bg-white hover:bg-slate-100 border text-slate-600 font-bold py-2 px-4 rounded-xl text-xs">Batal</button>
              <button onClick={confirmModal.onConfirm} className="theme-primary-btn font-bold py-2 px-4 rounded-xl text-xs shadow-sm">Konfirmasi</button>
            </div>
          </div>
        </div>
      )}

      {/* TOP NAVBAR (DESKTOP: SOFT FROSTED GLASS | MOBILE: CLEAN WHITE GAYA PROYEK KEUANGAN) */}
      <header className="arch-header bca-mobile-header fixed top-0 left-0 right-0 h-[56px] lg:h-[62px] z-40 flex items-center print:hidden">
        {/* Left Brand Area (Desktop: Siskeudes v5.0 | Mobile: SISKEUDES mobile Clean White) */}
        <div className={`h-full flex items-center justify-between px-3.5 lg:px-4 transition-all duration-200 shrink-0 ${sidebarCollapsed ? 'lg:w-[72px] lg:justify-center' : 'lg:w-[260px]'}`}>
          <div className={`flex items-center space-x-2 lg:space-x-2.5 min-w-0 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
            {profilDesa.logo_desa ? (
              <div className="w-8 h-8 rounded-xl keu-bca-soft-btn lg:bg-white/90 lg:border-white/90 p-1 lg:p-0.5 flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
                <img src={profilDesa.logo_desa} alt="Logo Desa" className="w-full h-full object-contain" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-xl header-brand-icon flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.3} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            )}
            <div className="leading-none truncate flex items-baseline gap-1">
              <span className="lg:hidden text-[15px] sm:text-[17px] font-black tracking-tight keu-bca-brand-dark">SISKEUDES</span>
              <span className="lg:hidden text-[11.5px] sm:text-[13px] font-medium italic keu-bca-brand-light">mobile</span>
              <span className="hidden lg:inline text-base lg:text-lg font-extrabold tracking-tight header-brand-text">Siskeudes</span>
              <span className="hidden lg:inline-block ml-1 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md header-version-badge align-middle">v5.0</span>
            </div>
          </div>

          {/* Desktop Sidebar Collapse Toggle */}
          <button
            type="button"
            onClick={() => setSidebarCollapsed(prev => !prev)}
            className="hidden lg:flex w-8 h-8 rounded-xl header-pill items-center justify-center transition-colors shrink-0"
            title="Buka / Tutup Menu Samping"
            aria-label="Toggle Sidebar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Center & Right Header Controls */}
        <div className="flex-1 h-full flex items-center justify-end lg:justify-between px-3 lg:px-5 gap-1.5 sm:gap-2 min-w-0">
          {/* Desktop Quick Inline Menu Pills */}
          <div className="hidden lg:flex items-center gap-1.5 md:gap-2 overflow-x-auto no-scrollbar">
            {/* Pemilih Tahun Anggaran (Desktop) */}
            <div className="header-pill flex items-center space-x-1 px-2.5 py-1 rounded-xl transition-colors shrink-0">
              <span className="text-[10px] font-extrabold uppercase header-ta-label tracking-wider">TA</span>
              <select
                value={selectedYear}
                onChange={(e) => handleSelectViewYear(e.target.value)}
                className="bg-transparent font-mono font-bold text-xs focus:outline-none cursor-pointer pr-0.5"
                title="Pilih Tahun Anggaran untuk dilihat di aplikasi ini (tidak mengubah tampilan Website Desa)"
              >
                {daftarTahun.map((item) => (
                  <option key={item.tahun} value={item.tahun} className="text-slate-900 bg-white font-bold">
                    {item.tahun}{String(item.tahun) === String(activeYear) ? ' ★ Aktif' : ' (Arsip)'}{item.locked ? ' 🔒' : ''}
                  </option>
                ))}
              </select>
            </div>

            {isSyncing && (
              <span className="inline-flex items-center header-pill text-[11px] font-semibold px-2.5 py-1 rounded-xl shrink-0">
                <svg className="animate-spin -ml-0.5 mr-1.5 h-3 w-3 theme-primary-text" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sync...
              </span>
            )}

            {isAdmin && (
              <>
                <button
                  onClick={handleOpenTahunModal}
                  className="inline-flex items-center space-x-1.5 header-pill font-semibold text-xs px-3 py-1 rounded-xl transition-colors shrink-0"
                  title="Buka Tahun Anggaran Baru, Tutup Buku, dan Sinkronisasi Website Desa"
                >
                  <span>📅</span> <span>Tahun</span>
                </button>
                <button
                  onClick={handleSyncRapbdesAll}
                  className="inline-flex items-center space-x-1.5 header-pill font-semibold text-xs px-3 py-1 rounded-xl transition-colors shrink-0"
                  title="Sinkronkan manual data TA 2026 ke sheet 'all' Spreadsheet RAPBDes 2027"
                >
                  <span>🔄</span> <span>Sync RAPBDes</span>
                </button>
                <button
                  onClick={() => { setTempProfil({ ...profilDesa }); setShowProfilModal(true); }}
                  className="inline-flex items-center space-x-1.5 header-pill font-semibold text-xs px-3 py-1 rounded-xl transition-colors shrink-0"
                >
                  <span>⚙️</span> <span>Profil Desa</span>
                </button>
              </>
            )}
          </div>

          {/* Right Controls: Mobile Clean White Controls + Desktop Profile & Auth */}
          <div className="flex items-center gap-1 lg:gap-2 shrink-0">
            {/* Lampu Status Hijau Kotak Rounded Khas KEUDES/UPJA Mobile */}
            <button
              type="button"
              onClick={() => setShowBcaInfoSaldo(true)}
              className="lg:hidden flex items-center justify-center p-1 active:scale-90 transition-transform"
              title={
                isSyncing
                  ? 'Sedang sinkronisasi database...'
                  : (isViewingArchive || isViewedYearLocked)
                  ? `Mode Arsip / Read-Only TA ${selectedYear}`
                  : `Terkoneksi Aktif TA ${selectedYear} — Ketuk untuk Info Saldo`
              }
              aria-label="Indikator Status & Info Saldo"
            >
              <span
                className={`keu-status-lamp ${
                  isSyncing ? 'is-amber' : (isViewingArchive || isViewedYearLocked) ? 'is-red' : ''
                }`}
              />
            </button>

            {/* Pemilih Tahun Anggaran Kompak (Mobile) */}
            <select
              value={selectedYear}
              onChange={(e) => handleSelectViewYear(e.target.value)}
              aria-label="Pilih Tahun Anggaran HP"
              className="lg:hidden h-7 px-1.5 rounded-lg keu-bca-soft-btn text-[10.5px] font-extrabold font-mono outline-none cursor-pointer"
            >
              {daftarTahun.map((item) => (
                <option key={item.tahun} value={item.tahun} className="text-slate-900 bg-white font-bold">
                  TA {item.tahun}{item.locked ? ' 🔒' : ''}
                </option>
              ))}
            </select>

            {/* Toggle Dark Mode Cepat (Mobile, persis KEUDES mobile) */}
            <button
              type="button"
              onClick={() => setDarkMode(v => !v)}
              className="lg:hidden w-7 h-7 rounded-lg keu-bca-soft-btn flex items-center justify-center text-[11px]"
              title={darkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            <ThemeSwitcher
              isAdmin={isAdmin}
              profilDesa={profilDesa}
              onSaveGlobalTheme={handleSaveGlobalTheme}
              isSavingTheme={isSavingTheme}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
            />

            {/* Desktop User Profile */}
            <div className="hidden lg:flex items-center space-x-2 pl-2 border-l border-slate-400/35">
              <div className="w-8 h-8 rounded-full header-avatar-badge font-black text-xs flex items-center justify-center shrink-0">
                {isAdmin ? 'AD' : 'PB'}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold header-brand-text">{isAdmin ? 'Administrator' : 'Mode Publik'}</p>
                <p className="text-[10px] header-sub-text font-semibold">Desa {profilDesa.nama_desa}</p>
              </div>
            </div>

            {isAdmin ? (
              <>
                {/* Mobile Logout Icon Button (Persis KEUDES mobile) */}
                <button
                  type="button"
                  onClick={handleLogoutAdmin}
                  className="lg:hidden w-7 h-7 rounded-lg keu-bca-soft-btn hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center"
                  title="Keluar Admin"
                  aria-label="Keluar Admin"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
                {/* Desktop Logout Pill */}
                <button
                  onClick={handleLogoutAdmin}
                  className="hidden lg:flex header-pill hover:!bg-rose-600 hover:!text-white font-bold text-xs px-3 py-1.5 rounded-xl transition-colors items-center space-x-1"
                >
                  <span>Keluar</span>
                </button>
              </>
            ) : (
              <>
                {/* Mobile Login Icon Button */}
                <button
                  type="button"
                  onClick={() => { setLoginInputUsername(''); setLoginInputPassword(''); setShowLoginModal(true); }}
                  className="lg:hidden h-7 px-2 rounded-lg theme-primary-btn font-extrabold text-[10.5px] flex items-center gap-1 shadow-xs"
                  title="Masuk Admin"
                >
                  <Icons.Lock />
                  <span>Masuk</span>
                </button>
                {/* Desktop Login Button */}
                <button
                  onClick={() => { setLoginInputUsername(''); setLoginInputPassword(''); setShowLoginModal(true); }}
                  className="hidden lg:flex header-login-btn font-bold text-xs px-3.5 py-1.5 rounded-xl items-center space-x-1.5 shadow-xs"
                >
                  <Icons.Lock /> <span>Masuk Admin</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* MOBILE SIDEBAR BACKDROP */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/35 z-40 lg:hidden print:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* FROSTED LIGHT GLASS SIDEBAR (DESKTOP + MOBILE DRAWER) */}
      <aside
        className={`arch-sidebar fixed top-0 lg:top-[62px] bottom-0 left-0 z-50 lg:z-30 flex flex-col transition-transform duration-200 print:hidden ${
          mobileSidebarOpen ? 'translate-x-0 w-[275px]' : '-translate-x-full lg:translate-x-0'
        } ${sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-[260px]'}`}
      >
        {/* Mobile Drawer Header */}
        <div className="lg:hidden px-4 py-3.5 border-b border-slate-200/70 flex items-center justify-between theme-modal-header">
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-white truncate">Desa {profilDesa.nama_desa}</p>
            <p className="text-[10px] text-white/80 font-semibold">Siskeudes Digital v5.0 • TA {selectedYear}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center font-bold text-sm"
            aria-label="Tutup Menu"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          {sidebarGroups.map((group) => (
            <div key={group.heading} className="pb-1">
              {!sidebarCollapsed && (
                <div className="arch-nav-heading">{group.heading}</div>
              )}
              <div className="space-y-1">
                {group.items.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectNavTab(tab.id)}
                      title={tab.label}
                      className={`arch-nav-item ${active ? 'is-active' : ''} ${sidebarCollapsed ? 'lg:justify-center lg:px-0' : ''}`}
                    >
                      <span className="arch-nav-ico scale-90">{renderTabIcon(tab.id)}</span>
                      <span className={`truncate ${sidebarCollapsed ? 'lg:hidden' : ''}`}>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Mobile Quick Admin Controls inside Drawer */}
          {isAdmin && (
            <div className="md:hidden pt-3 mt-3 border-t border-slate-200/70 space-y-1">
              <div className="arch-nav-heading !pt-1">PENGATURAN ADMIN</div>
              <button onClick={() => { setMobileSidebarOpen(false); handleOpenTahunModal(); }} className="arch-nav-item">
                <span>📅</span> <span>Kelola Tahun Anggaran</span>
              </button>
              <button onClick={() => { setMobileSidebarOpen(false); handleSyncRapbdesAll(); }} className="arch-nav-item">
                <span>🔄</span> <span>Sync RAPBDes</span>
              </button>
              <button onClick={() => { setMobileSidebarOpen(false); setTempProfil({ ...profilDesa }); setShowProfilModal(true); }} className="arch-nav-item">
                <span>⚙️</span> <span>Profil Desa</span>
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Bottom Compact Status Card + Quick Dark Mode Toggle (Hanya saat Admin Login) */}
        {!sidebarCollapsed && (
          <div className="p-3 border-t border-slate-200/60 space-y-2.5">
            {isAdmin && (
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  <span>{darkMode ? '🌙' : '☀️'}</span>
                  <span>Dark Mode</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDarkMode(v => !v)}
                  role="switch"
                  aria-checked={darkMode}
                  aria-label="Toggle Dark Mode"
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                    darkMode ? 'theme-primary-bar justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-xs block" />
                </button>
              </div>
            )}

            <div className="flex items-center justify-between text-[10px] font-bold px-1">
              <span className="text-slate-400 uppercase tracking-wider">Status Akses</span>
              {canEdit ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold uppercase">Full Access</span>
              ) : isAdmin && (isViewingArchive || isViewedYearLocked) ? (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-extrabold uppercase">Read-Only</span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-600 font-extrabold uppercase">Publik</span>
              )}
            </div>
            <div className="glass-subcard rounded-xl p-2.5 shadow-xs">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Saldo Kas Aktif</p>
              <p className="text-sm font-black theme-primary-text font-mono mt-0.5">
                <AnimatedNumber value={sisaSaldoKas} duration={900} />
              </p>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5 truncate">
                {isGasEnvironment ? 'Google Sheets Live' : 'Database Aktif'} • TA {selectedYear}
              </p>
            </div>
          </div>
        )}
      </aside>

      {/* MAIN CONTENT SHELL (OFFSET BY TOPBAR + SIDEBAR + MOBILE BOTTOM NAV) */}
      <div className={`arch-main-shell flex-1 flex flex-col pt-[56px] lg:pt-[62px] pb-24 lg:pb-0 transition-all duration-200 ${sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'}`}>

        {/* MOBILE SUB-PAGE HEADER BAR STICKY (PERSIS PROYEK KEUANGAN: ‹ Beranda | Judul | +) */}
        {activeTab !== 'dashboard' && (
          <div className="lg:hidden keu-subpage-bar sticky top-[56px] z-30 px-3.5 py-2 flex items-center justify-between gap-2 print:hidden">
            <button
              type="button"
              onClick={() => handleSelectNavTab('dashboard')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl keu-bca-soft-btn text-[11.5px] font-extrabold active:scale-95 transition-transform shrink-0"
              aria-label="Kembali ke Beranda"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Beranda</span>
            </button>
            <span className="text-[13.5px] font-extrabold text-slate-900 truncate flex-1 text-center">
              {currentPageMeta.title}
            </span>
            <button
              type="button"
              onClick={() => {
                if (canEdit) {
                  if (activeTab === 'pagu_sumber') handleDashboardQuickAction('kas_masuk');
                  else handleDashboardQuickAction('spp');
                } else {
                  setShowBcaInfoSaldo(true);
                }
              }}
              className="w-8 h-8 rounded-xl keu-bca-soft-btn flex items-center justify-center active:scale-95 transition-transform shrink-0"
              title={canEdit ? 'Catat Transaksi Cepat' : 'Info Saldo Kas'}
              aria-label={canEdit ? 'Catat Cepat' : 'Info Saldo'}
            >
              {canEdit ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 5v14m7-7H5" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              )}
            </button>
          </div>
        )}

        {/* PAGE TITLE STRIP (DI MOBILE BERANDA DIGANTIKAN CLEAN WHITE HUB) */}
        <div className={`arch-page-title px-3.5 sm:px-4 md:px-7 py-2 lg:py-4 print:hidden ${activeTab === 'dashboard' ? 'hidden lg:block' : ''}`}>
          <div className="max-w-7xl mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 lg:gap-3">
            <div key={`title-${activeTab}`} className="hidden lg:flex items-center gap-3 min-w-0">
              <div className="arch-title-icon animate-tab-enter">
                {renderTabIcon(activeTab)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h2 className="text-sm sm:text-base md:text-lg font-extrabold text-slate-800 tracking-tight truncate animate-text-reveal">
                    {currentPageMeta.title}
                  </h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full theme-badge-ta font-mono animate-text-reveal">
                    TA {selectedYear}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-1 animate-text-reveal-delay">
                  {currentPageMeta.subtitle}
                </p>
              </div>
            </div>

            {/* Ringkasan Kas Cepat di tab non-dashboard */}
            {activeTab !== 'dashboard' && (
              <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2.5">
                <div className="glass-subcard px-2.5 sm:px-3 py-1.5 rounded-xl min-w-0 shadow-xs">
                  <span className="block text-[8.5px] sm:text-[9px] font-bold uppercase text-slate-500 truncate">Kas Masuk</span>
                  <span className="text-[11px] sm:text-xs font-extrabold text-emerald-700 font-mono block truncate">
                    <AnimatedNumber value={totalKasMasuk} duration={700} />
                  </span>
                </div>
                <div className="glass-subcard px-2.5 sm:px-3 py-1.5 rounded-xl min-w-0 shadow-xs">
                  <span className="block text-[8.5px] sm:text-[9px] font-bold uppercase text-slate-500 truncate">Belanja</span>
                  <span className="text-[11px] sm:text-xs font-extrabold text-rose-600 font-mono block truncate">
                    <AnimatedNumber value={totalKasKeluar} duration={700} />
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBcaInfoSaldo(true)}
                  className="text-left quick-saldo-pill px-2.5 sm:px-3.5 py-1.5 rounded-xl min-w-0 shadow-xs active:scale-95 transition-transform"
                >
                  <span className="block text-[8.5px] sm:text-[9px] font-bold uppercase opacity-85 truncate">Saldo Kas</span>
                  <span className="text-[11px] sm:text-xs font-black font-mono block truncate">
                    <AnimatedNumber value={sisaSaldoKas} duration={700} />
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* BANNER STATUS ARSIP / KUNCI TAHUN ANGGARAN */}
        {(isViewingArchive || isViewedYearLocked) && (
          <div className={`border-b px-4 md:px-7 py-2.5 print:hidden ${isViewingArchive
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
                    className="bg-[#3f6ad8] hover:bg-blue-700 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow-sm"
                  >
                    Kembali ke TA Aktif ({activeYear})
                  </button>
                )}
                {isAdmin && isViewingArchive && (
                  <button
                    type="button"
                    onClick={() => handlePublishYear(selectedYear)}
                    className="bg-[#3ac47d] hover:bg-emerald-600 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow-sm"
                  >
                    🌐 Publikasikan TA {selectedYear} ke Website
                  </button>
                )}
                {isAdmin && !isViewingArchive && isViewedYearLocked && (
                  <button
                    type="button"
                    onClick={handleOpenTahunModal}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow-sm"
                  >
                    🔓 Kelola / Buka Kunci
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTAINER DENGAN GLASS SKELETON & ANIMASI PERGANTIAN TAB */}
        <main className="arch-main-content flex-grow max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-7 py-4 md:py-5">
        {showGlassSkeleton ? (
          <GlassSkeleton message={loadingMessage} selectedYear={selectedYear} />
        ) : (
        <div key={`tab-${activeTab}-${selectedYear}`} className="animate-tab-enter">
        {activeTab === 'dashboard' && (
          <>
            {/* VERSI MOBILE ALA BCA MOBILE (< lg) */}
            <div className="lg:hidden">
              <BcaMobileHome
                statusKeseimbangan={statusKeseimbangan}
                totalTargetPendapatan={totalTargetPendapatan}
                totalKasMasuk={totalKasMasuk}
                totalKasKeluar={totalKasKeluar}
                sisaSaldoKas={sisaSaldoKas}
                selisihKeseimbangan={selisihKeseimbangan}
                unmatchedSumberDana={unmatchedSumberDana}
                kegiatanList={kegiatanList}
                pelaksanaList={pelaksanaList}
                notifikasiJadwal={notifikasiJadwal}
                profilDesa={profilDesa}
                selectedYear={selectedYear}
                isAdmin={isAdmin}
                canEdit={canEdit}
                onSelectTab={handleSelectNavTab}
                onQuickAction={handleDashboardQuickAction}
                onOpenInfoSaldo={() => setShowBcaInfoSaldo(true)}
                onOpenTahunModal={handleOpenTahunModal}
                onOpenProfilModal={() => { setTempProfil({ ...profilDesa }); setShowProfilModal(true); }}
                onOpenLoginModal={() => { setLoginInputUsername(''); setLoginInputPassword(''); setShowLoginModal(true); }}
              />
            </div>

            {/* VERSI DESKTOP (>= lg) */}
            <div className="hidden lg:block">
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
                profilDesa={profilDesa}
                canEdit={canEdit}
                onQuickAction={handleDashboardQuickAction}
              />
            </div>
          </>
        )}

        <Suspense fallback={<TabFallback />}>
        {activeTab === 'referensi' && (
          <ReferensiTab
            refSubTab={refSubTab}
            setRefSubTab={setRefSubTab}
            isAdmin={canEdit}
            bidangList={bidangList}
            sumberDanaList={sumberDanaList}
            kodeRekeningList={kodeRekeningList}
            pelaksanaList={pelaksanaList}
            kegiatanList={kegiatanList}
            mergedSubBidangs={mergedSiskeudesParams.subBidangs}
            mergedKegiatanParams={mergedSiskeudesParams.kegiatanParams}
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
            onSyncBidangSiskeudes={handleSyncBidangSiskeudes}
            onUseParameterKegiatan={handleUseParameterKegiatan}
            onOpenAddParam={handleOpenAddParam}
            onOpenEditParam={handleOpenEditParam}
            onDeleteParam={handleDeleteParamSiskeudes}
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
            filteredKegiatanList={filteredKegiatanListForTab}
            paginatedKegiatanList={paginatedKegiatanList}
            currentPageKegiatan={currentPageKegiatan}
            setCurrentPageKegiatan={setCurrentPageKegiatan}
            totalPagesKegiatan={totalPagesKegiatan}
            ITEMS_PER_PAGE={ITEMS_PER_PAGE}
            filterBidang={filterBidang}
            setFilterBidang={setFilterBidang}
            filterSubBidang={filterSubBidang}
            setFilterSubBidang={setFilterSubBidang}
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
            mergedSubBidangs={mergedSiskeudesParams.subBidangs}
            mergedSubBidangMap={mergedSiskeudesParams.subBidangMap}
            mergedKegiatanMap={mergedSiskeudesParams.kegiatanMap}
            onOpenExcelSync={() => setShowExcelSyncModal(true)}
            onOpenParameterCatalog={() => {
              setRefSubTab('parameter_siskeudes');
              setActiveTab('referensi');
            }}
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

        {activeTab === 'penyesuaian' && isAdmin && (
          <PenyesuaianTab
            isAdmin={canEdit}
            penyesuaianList={penyesuaianList}
            sumberDanaList={sumberDanaList}
            kegiatanList={kegiatanList}
            selectedYear={selectedYear}
            onSavePenyesuaian={handleSavePenyesuaian}
            onSavePenyesuaianPair={handleSavePenyesuaianPair}
            onDeletePenyesuaian={handleDeletePenyesuaian}
          />
        )}

        {activeTab === 'laporan' && (
          <LaporanTab
            profilDesa={profilDesa}
            sumberDanaList={sumberDanaList}
            anggaranMasukList={anggaranMasuk}
            penyesuaianList={penyesuaianList}
            kasMasukSumberMap={kasMasukSumberMap}
            totalTargetPendapatan={totalTargetPendapatan}
            totalKasMasuk={totalKasMasuk}
            bidangList={bidangList}
            kodeRekeningList={kodeRekeningList}
            kegiatanList={kegiatanList}
            belanjaList={belanjaList}
            pelaksanaList={pelaksanaList}
            realisasiKegiatanMap={realisasiKegiatanMap}
            totalPaguBelanjaKegiatan={totalPaguBelanjaKegiatan}
            totalKasKeluar={totalKasKeluar}
            sisaSaldoKas={sisaSaldoKas}
            selectedYear={selectedYear}
          />
        )}
        </Suspense>
        </div>
        )}
        </main>

        {/* CLEAN FOOTER */}
        <footer className="bg-white text-slate-500 border-t border-slate-200/80 py-4 px-4 md:px-7 text-xs print:hidden mt-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1.5 text-center sm:text-left">
            <p className="font-semibold text-slate-600">
              <span className="font-bold theme-primary-text">Siskeudes Digital v5.0</span> &bull; TA {selectedYear} &bull; Proteksi Kas Ganda
            </p>
            <p className="text-[11px] text-slate-400">
              Desa {profilDesa.nama_desa}, Kec. {profilDesa.kecamatan}, Kab. {profilDesa.kabupaten} &copy; {new Date().getFullYear()}
            </p>
          </div>
        </footer>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR PUTIH BERSIH + SQUIRCLE MELAYANG (PERSIS PROYEK KEUANGAN MOBILE) */}
      <nav className="jc-bottom-nav fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 items-end px-1 lg:hidden print:hidden" aria-label="Navigasi Utama HP">
        {/* 1. Home */}
        <button
          type="button"
          onClick={() => handleSelectNavTab('dashboard')}
          className={`jc-bnav-btn ${activeTab === 'dashboard' ? 'is-active' : ''}`}
        >
          <span className="scale-90">{renderTabIcon('dashboard')}</span>
          <span>Home</span>
        </button>

        {/* 2. Kas Masuk */}
        <button
          type="button"
          onClick={() => handleSelectNavTab('pagu_sumber')}
          className={`jc-bnav-btn ${activeTab === 'pagu_sumber' ? 'is-active' : ''}`}
        >
          <span className="scale-90">{renderTabIcon('pagu_sumber')}</span>
          <span>Kas</span>
        </button>

        {/* 3. Tombol Squircle Tengah Melayang (Persis KEUDES / UPJA Mobile) */}
        <button
          type="button"
          onClick={() => {
            if (canEdit) {
              handleDashboardQuickAction('spp');
            } else {
              setShowBcaInfoSaldo(true);
            }
          }}
          className="flex flex-col items-center justify-end pb-1.5 relative"
          aria-label={canEdit ? 'Catat SPP Baru' : 'Cek Info Saldo'}
        >
          <span className="jc-center-fab">
            {canEdit ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.7} d="M12 5v14m7-7H5" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            )}
          </span>
          <span className="text-[10px] font-extrabold theme-primary-text -mt-3 leading-none">
            {canEdit ? 'Catat' : 'Saldo'}
          </span>
        </button>

        {/* 4. SPP Belanja */}
        <button
          type="button"
          onClick={() => handleSelectNavTab('transaksi')}
          className={`jc-bnav-btn ${activeTab === 'transaksi' ? 'is-active' : ''}`}
        >
          <span className="scale-90">{renderTabIcon('transaksi')}</span>
          <span>SPP</span>
        </button>

        {/* 5. Menu Lengkap */}
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(prev => !prev)}
          className={`jc-bnav-btn ${mobileSidebarOpen || isMoreTabActive ? 'is-active' : ''}`}
          aria-label="Semua Menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span>Menu</span>
        </button>
      </nav>

      {/* POPUP m-INFO SALDO KAS ALA BCA MOBILE */}
      <BcaInfoSaldoModal
        show={showBcaInfoSaldo}
        onClose={() => setShowBcaInfoSaldo(false)}
        selectedYear={selectedYear}
        profilDesa={profilDesa}
        sisaSaldoKas={sisaSaldoKas}
        totalTargetPendapatan={totalTargetPendapatan}
        totalKasMasuk={totalKasMasuk}
        totalKasKeluar={totalKasKeluar}
        sumberDanaList={sumberDanaList}
        kasCairPerSumberMap={kasCairPerSumberMap}
        onGoProteksi={() => handleSelectNavTab('proteksi_kas')}
      />

      {/* GLOBAL MODALS */}
      <LoginModal
        show={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSubmit={handleLoginAdmin}
        username={loginInputUsername}
        setUsername={setLoginInputUsername}
        password={loginInputPassword}
        setPassword={setLoginInputPassword}
        profilDesa={profilDesa}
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
        mergedSubBidangs={mergedSiskeudesParams.subBidangs}
        mergedKegiatanParams={mergedSiskeudesParams.kegiatanParams}
        mergedKegiatanMap={mergedSiskeudesParams.kegiatanMap}
      />

      <ParameterSiskeudesModal
        show={showParamModal}
        onClose={() => { setShowParamModal(false); setEditingParamTarget(null); }}
        onSubmit={handleSaveParamSiskeudes}
        form={paramForm}
        setForm={setParamForm}
        isEditing={Boolean(editingParamTarget)}
        mergedSubBidangs={mergedSiskeudesParams.subBidangs}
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

      {showExcelSyncModal && (
        <Suspense fallback={null}>
          <ExcelSyncModal
            show={showExcelSyncModal}
            onClose={() => !isImportingExcel && setShowExcelSyncModal(false)}
            canEdit={canEdit}
            selectedYear={selectedYear}
            profilDesa={profilDesa}
            sumberDanaList={sumberDanaList}
            bidangList={bidangList}
            kodeRekeningList={kodeRekeningList}
            pelaksanaList={pelaksanaList}
            kegiatanList={kegiatanList}
            anggaranMasukList={anggaranMasuk}
            belanjaList={belanjaList}
            penyesuaianList={penyesuaianList}
            realisasiKegiatanMap={realisasiKegiatanMap}
            onConfirmImport={handleConfirmExcelImport}
            isImporting={isImportingExcel}
          />
        </Suspense>
      )}

      {bookTransition.show && (
        <BookYearTransition
          show={bookTransition.show}
          fromYear={bookTransition.fromYear}
          toYear={bookTransition.toYear}
          phase={bookTransition.phase}
          subtitle={bookTransition.subtitle}
        />
      )}

    </div>
  );
}

export default App;
