// =========================================================
// GOOGLE APPS SCRIPT - BACKEND APBDes SISKEUDES DIGITAL v5.0
// INTEGRASI TIMELINE PROTECTION, MENU "ARUS KAS", & LOCK SERVICE
// =========================================================

// ID Spreadsheet milik Anda yang dihubungkan secara khusus
const SPREADSHEET_ID = "1lQtwes4ScNIZWlX8E2Z4YDogfauo6twWzXulJfx8YAU";

// Konfigurasi Multi-Tahun Anggaran (Pola 1 Kolom 'tahun' — TANPA menambah tab sheet baru tiap ganti tahun!)
const DEFAULT_FISCAL_YEAR = "2026";
const REGISTRY_SHEET_NAME = "daftar_tahun";
const ANNUAL_SHEETS = [
  "sumber_dana",
  "kegiatan",
  "anggaran_masuk",
  "belanja",
  "penyesuaian",
  "simulasi_belanja"
];
const MASTER_SHEETS = [
  "profil_desa",
  "bidang",
  "rekening",
  "pelaksana",
  "parameter_siskeudes"
];
const PARAMETER_SISKEUDES_HEADERS = ["id", "jenis", "code", "bidangCode", "subBidangCode", "nama", "status"];
const ANNUAL_SHEET_HEADERS = {
  sumber_dana: ["code", "nama", "kodeRekening", "paguTarget", "warna", "tahun"],
  kegiatan: ["id", "code", "nama", "bidangId", "sumberCode", "kodeRekeningId", "pagu", "pelaksanaId", "bulanMulai", "bulanSelesai", "tahun"],
  anggaran_masuk: ["id", "tanggal", "sumberCode", "jumlah", "keterangan", "tahun"],
  belanja: ["id", "nomorSpp", "tanggal", "kegiatanId", "jumlah", "keterangan", "penerima", "tahun"],
  penyesuaian: ["id", "tanggal", "tipe", "sumberCode", "kegiatanId", "jumlah", "keterangan", "nomorBukti", "tahun"],
  simulasi_belanja: ["id", "kegiatanId", "namaBarang", "volume", "satuan", "hargaSatuan", "total", "tahun"]
};

function isAnnualSheet_(sheetName) {
  return ANNUAL_SHEETS.indexOf(sheetName) !== -1;
}

function rowMatchesYear_(rawTahun, targetYear) {
  const t = (rawTahun !== undefined && rawTahun !== null && String(rawTahun).trim() !== "")
    ? String(rawTahun).trim()
    : DEFAULT_FISCAL_YEAR;
  return t === String(targetYear).trim();
}

function filterRowsByYear_(rows, targetYear) {
  if (!Array.isArray(rows) || !targetYear) return rows || [];
  return rows.filter(r => rowMatchesYear_(r && r.tahun, targetYear));
}

function ensureTahunColumn_(sheet, fallbackYear) {
  if (!sheet) return -1;
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow === 0 || lastCol === 0) return -1;
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  let idx = headers.indexOf("tahun");
  if (idx !== -1) return idx;
  const newCol = lastCol + 1;
  sheet.getRange(1, newCol).setValue("tahun");
  if (lastRow > 1) {
    const fillYr = String(fallbackYear || DEFAULT_FISCAL_YEAR).trim();
    const fillVals = [];
    for (let i = 1; i < lastRow; i++) fillVals.push([fillYr]);
    const rng = sheet.getRange(2, newCol, lastRow - 1, 1);
    rng.setNumberFormat("@");
    rng.setValues(fillVals);
  }
  return newCol - 1;
}

/**
 * Helper untuk membuka Spreadsheet berdasarkan ID secara aman
 */
function getSpreadsheet() {
  try {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (error) {
    throw new Error("Gagal membuka Spreadsheet. Pastikan ID Spreadsheet benar, telah membagikan akses, dan skrip ini memiliki izin akses (otorisasi). Detail: " + error.toString());
  }
}

/**
 * Menyajikan halaman utama index.html ke web browser
 */
function doGet() {
  // Inisialisasi lembar kerja otomatis jika tabel-tabel sheet belum terbentuk
  const props = PropertiesService.getScriptProperties();
  const initKey = "db_initialized_" + SPREADSHEET_ID;
  if (props.getProperty(initKey) !== 'true') {
    initDatabase();
    props.setProperty(initKey, 'true');
  }

  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('Siskeudes Digital v5.0')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Memvalidasi username dan sandi admin dari frontend
 */
function checkAdminLogin(username, password, ssOpt) {
  try {
    let rowsData = null;
    if (!ssOpt) {
      const cache = CacheService.getScriptCache();
      const cached = cacheGetLargeString_(cache, "sh_v2_profil_desa");
      if (cached) {
        try { rowsData = JSON.parse(cached); } catch (e) { rowsData = null; }
      }
    }

    let currentUsername = "admin";
    let currentPassword = "admin123";

    if (Array.isArray(rowsData) && rowsData.length > 0) {
      for (let i = 0; i < rowsData.length; i++) {
        if (rowsData[i].key === "admin_username" && rowsData[i].value) {
          currentUsername = String(rowsData[i].value);
        }
        if (rowsData[i].key === "admin_password" && rowsData[i].value) {
          currentPassword = String(rowsData[i].value);
        }
      }
    } else {
      const ss = ssOpt || getSpreadsheet();
      const sheet = ss.getSheetByName("profil_desa");
      if (!sheet) return { status: "error", message: "Database profil desa belum diinisialisasi." };
      const rows = sheet.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][0] === "admin_username") {
          currentUsername = rows[i][1] ? rows[i][1].toString() : "admin";
        }
        if (rows[i][0] === "admin_password") {
          currentPassword = rows[i][1] ? rows[i][1].toString() : "admin123";
        }
      }
    }

    if (username === currentUsername && password === currentPassword) {
      return { status: "success", message: "Login berhasil!" };
    } else {
      return { status: "error", message: "Username atau Sandi Admin yang Anda masukkan salah." };
    }
  } catch (error) {
    return { status: "error", message: error.toString() };
  }
}

/**
 * Helper internal untuk mencocokkan username dan password admin sebelum menulis data
 */
function verifyAdmin(username, password, ssOpt) {
  const loginCheck = checkAdminLogin(username, password, ssOpt);
  if (loginCheck.status !== "success") {
    throw new Error("Akses ditolak: Verifikasi Admin gagal. Silakan masuk terlebih dahulu dengan username dan password yang benar.");
  }
}

/**
 * HELPER: Konversi bulan (string/number) ke nomor bulan (1-12)
 */
function parseMonth(monthValue) {
  if (!monthValue) return null;
  
  const monthMap = {
    'januari': 1, 'februari': 2, 'maret': 3, 'april': 4, 'mei': 5, 'juni': 6,
    'juli': 7, 'agustus': 8, 'september': 9, 'oktober': 10, 'november': 11, 'desember': 12
  };
  
  const str = String(monthValue).toLowerCase().trim();
  
  // Jika sudah angka
  if (/^\d+$/.test(str)) {
    const num = parseInt(str);
    return (num >= 1 && num <= 12) ? num : null;
  }
  
  return monthMap[str] || null;
}

/**
 * VALIDASI TIMELINE: Cek apakah bulan dari tanggal transaksi sesuai dengan jadwal kegiatan
 */
function validateTimelineProtection(tanggalBelanja, kegiatanId, kegiatanList) {
  if (!tanggalBelanja || !kegiatanId) return true; // Fail-safe jika data tidak lengkap
  
  const belanja = new Date(tanggalBelanja);
  if (isNaN(belanja.getTime())) return true; // Fail-safe jika format tanggal invalid

  const bulanBelanja = belanja.getMonth() + 1; // 1-12
  
  const kegiatan = kegiatanList.find(k => k.id && k.id.toString() === kegiatanId.toString());
  if (!kegiatan) {
    throw new Error("Kegiatan dengan ID tersebut tidak ditemukan di database.");
  }
  
  const bulanMulai = parseMonth(kegiatan.bulanMulai);
  const bulanSelesai = parseMonth(kegiatan.bulanSelesai);
  
  // Jika tidak ada batasan jadwal mulai, lanjutkan
  if (!bulanMulai) {
    return true;
  }
  
  // Jika bulan SPP lebih awal dari bulan mulai, tolak. Keterlambatan (lewat bulan selesai) diizinkan.
  if (bulanBelanja < bulanMulai) {
    const namaBulanBelanja = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][bulanBelanja-1];
    const namaBulanMulai = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][bulanMulai-1];
    
    throw new Error(
      "⏰ PROTEKSI TIMELINE DITOLAK!\n\n" +
      "Tanggal SPP: " + namaBulanBelanja + " " + belanja.getFullYear() + "\n" +
      "Mulai Kegiatan: " + namaBulanMulai + "\n\n" +
      "Transaksi belanja tidak boleh mendahului jadwal rencana dimulainya kegiatan."
    );
  }
  
  return true;
}

/**
 * Helper: Parsing baris sheet Transaksi (Arus Kas) menjadi array object terurut
 */
function parseTransaksiSheet(sheet) {
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const lastCol = Math.min(sheet.getLastColumn(), 11);
  if (lastCol <= 0) return [];
  const data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  if (data.length <= 1) return [];

  const transactions = new Array(data.length - 1);
  let idx = 0;
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const rawDate = row[3];
    let dateStr;
    if (rawDate instanceof Date) {
      const m = rawDate.getMonth() + 1;
      const d = rawDate.getDate();
      dateStr = rawDate.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (d < 10 ? '0' + d : d);
    } else {
      dateStr = rawDate ? String(rawDate) : "";
    }

    transactions[idx++] = {
      id: row[0] !== undefined && row[0] !== null ? String(row[0]) : "",
      type: row[1] ? String(row[1]) : "",
      category: row[2] ? String(row[2]) : "",
      date: dateStr,
      uraian: row[4] ? String(row[4]) : "",
      qty: Number(row[5]) || 1,
      satuan: row[6] ? String(row[6]) : "",
      harga: Number(row[7]) || 0,
      amount: Number(row[8]) || 0,
      keterangan: row[9] ? String(row[9]) : "",
      status: row[10] ? String(row[10]) : ""
    };
  }

  // Bandingkan string YYYY-MM-DD langsung (jauh lebih cepat daripada new Date() berulang)
  transactions.sort(function(a, b) {
    if (a.date === b.date) return 0;
    return a.date < b.date ? 1 : -1;
  });
  return transactions;
}

// =========================================================
// FAST COMPRESSED & CHUNKED CACHE LAYER (ANTI-100KB LIMIT)
// =========================================================
const CACHE_TTL_SECONDS = 21600; // 6 jam
const CACHE_CHUNK_SIZE = 85000;  // aman di bawah batas 100KB per key CacheService

function getCacheVersion_(cache) {
  const ver = cache.get("siskeudes_cache_ver");
  if (ver) return ver;
  const fresh = String(Date.now());
  try { cache.put("siskeudes_cache_ver", fresh, CACHE_TTL_SECONDS); } catch (e) {}
  return fresh;
}

function bumpCacheVersion_() {
  try {
    CacheService.getScriptCache().put("siskeudes_cache_ver", String(Date.now()), CACHE_TTL_SECONDS);
  } catch (e) {}
}

function cachePutLargeString_(cache, key, str, ttlSeconds) {
  const ttl = ttlSeconds || CACHE_TTL_SECONDS;
  try {
    // Jika ukuran kecil (< 80KB), simpan langsung tanpa overhead gzip
    if (str.length <= 80000) {
      cache.put(key, "R:" + str, ttl);
      return true;
    }
    // Kompresi GZIP + Base64 untuk data besar agar tetap masuk CacheService
    const gzBytes = Utilities.gzip(Utilities.newBlob(str, "application/json")).getBytes();
    const b64 = Utilities.base64Encode(gzBytes);
    if (b64.length <= CACHE_CHUNK_SIZE) {
      cache.put(key, "G:" + b64, ttl);
      return true;
    }
    // Chunking jika hasil kompresi masih > 85KB
    const totalChunks = Math.ceil(b64.length / CACHE_CHUNK_SIZE);
    if (totalChunks > 12) return false; // batas wajar
    const batch = {};
    batch[key] = "C:" + totalChunks;
    for (let i = 0; i < totalChunks; i++) {
      batch[key + "__" + i] = b64.substring(i * CACHE_CHUNK_SIZE, (i + 1) * CACHE_CHUNK_SIZE);
    }
    cache.putAll(batch, ttl);
    return true;
  } catch (e) {
    Logger.log("cachePutLargeString_ error (" + key + "): " + e.toString());
    return false;
  }
}

function cacheGetLargeString_(cache, key) {
  try {
    const raw = cache.get(key);
    if (!raw) return null;
    const prefix = raw.substring(0, 2);
    if (prefix === "R:") {
      return raw.substring(2);
    }
    if (prefix === "G:") {
      const bytes = Utilities.base64Decode(raw.substring(2));
      return Utilities.ungzip(Utilities.newBlob(bytes, "application/x-gzip")).getDataAsString("UTF-8");
    }
    if (prefix === "C:") {
      const totalChunks = parseInt(raw.substring(2), 10);
      if (!totalChunks || totalChunks < 1) return null;
      const chunkKeys = [];
      for (let i = 0; i < totalChunks; i++) chunkKeys.push(key + "__" + i);
      const chunksMap = cache.getAll(chunkKeys);
      let b64 = "";
      for (let i = 0; i < totalChunks; i++) {
        const part = chunksMap[chunkKeys[i]];
        if (!part) return null; // salah satu chunk ter-evict -> cache miss bersih
        b64 += part;
      }
      const bytes = Utilities.base64Decode(b64);
      return Utilities.ungzip(Utilities.newBlob(bytes, "application/x-gzip")).getDataAsString("UTF-8");
    }
    // Kompatibilitas cache format lama (plain JSON tanpa prefix)
    return raw;
  } catch (e) {
    Logger.log("cacheGetLargeString_ error (" + key + "): " + e.toString());
    return null;
  }
}

/**
 * Helper: Ambil metadata registry tahun dari CacheService tanpa membuka Spreadsheet jika cache hangat
 */
function getTahunRegistryCached() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get("registry_meta_v1");
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.activeYear && Array.isArray(parsed.years)) {
        return { reg: parsed, ss: null };
      }
    } catch (e) {
      Logger.log("Failed parsing registry cache: " + e.toString());
    }
  }

  const ss = getSpreadsheet();
  const reg = ensureTahunRegistry(ss);
  try {
    cache.put("registry_meta_v1", JSON.stringify(reg), CACHE_TTL_SECONDS);
  } catch (e) {
    Logger.log("Failed caching registry: " + e.toString());
  }
  return { reg: reg, ss: ss };
}

/**
 * Jalur super cepat khusus doPost: mengembalikan JSON string siap kirim langsung dari cache
 * tanpa parse & stringify ulang.
 */
function getSiskeudesDataRawJson_(tahun, includeArusKas) {
  try {
    const cache = CacheService.getScriptCache();
    const ver = getCacheVersion_(cache);
    const reqKey = (tahun !== undefined && tahun !== null && String(tahun).trim() !== "")
      ? String(tahun).trim()
      : "ACTIVE";
    const akFlag = includeArusKas === false ? "noak" : "ak";
    const payloadKey = "pl_v3_" + ver + "_" + reqKey + "_" + akFlag;

    const cachedPayload = cacheGetLargeString_(cache, payloadKey);
    if (cachedPayload) {
      return cachedPayload;
    }

    const obj = getSiskeudesData(tahun, includeArusKas);
    const jsonStr = JSON.stringify(obj);
    if (obj && obj.status === "success") {
      cachePutLargeString_(cache, payloadKey, jsonStr, CACHE_TTL_SECONDS);
    }
    return jsonStr;
  } catch (error) {
    return JSON.stringify({ status: "error", message: error.toString() });
  }
}

/**
 * Mengambil data utama Siskeudes dari tab spreadsheet.
 * Dioptimalkan dengan:
 * - Single Spreadsheet open (tanpa double openById)
 * - Gzip + Chunked CacheService (tahan terhadap sheet >100KB)
 * - Parameter opsional `includeArusKas` (false = lazy load Arus Kas untuk percepatan awal)
 * - Tidak membaca tab simulasi_belanja yang sudah ditangani lokal di frontend
 */
function getSiskeudesData(tahun, includeArusKas) {
  try {
    const withArusKas = includeArusKas !== false;
    const regResult = getTahunRegistryCached();
    const reg = regResult.reg;
    let ss = regResult.ss;

    const activeYear = reg.activeYear;
    const requested = (tahun !== undefined && tahun !== null && String(tahun).trim() !== "")
      ? String(tahun).trim()
      : activeYear;

    const validYearObj = reg.years.find(y => String(y.tahun) === requested);
    const viewYear = validYearObj ? String(validYearObj.tahun) : activeYear;
    const activeMeta = validYearObj || reg.years.find(y => String(y.tahun) === activeYear);

    const sheetMap = {
      sumber_dana: "sumber_dana",
      bidang: "bidang",
      rekening: "rekening",
      kegiatan: "kegiatan",
      anggaran_masuk: "anggaran_masuk",
      belanja: "belanja",
      penyesuaian: "penyesuaian",
      profil_desa: "profil_desa",
      pelaksana: "pelaksana",
      parameter_siskeudes: "parameter_siskeudes"
    };

    const cache = CacheService.getScriptCache();
    const propNames = Object.keys(sheetMap);
    const cacheKeys = propNames.map(p => "sh_v2_" + sheetMap[p]);
    let cachedBatch = {};
    try {
      cachedBatch = cache.getAll ? cache.getAll(cacheKeys) : {};
    } catch (e) {
      cachedBatch = {};
    }

    const resultData = {};

    for (let i = 0; i < propNames.length; i++) {
      const prop = propNames[i];
      const targetSheetName = sheetMap[prop];
      const cKey = "sh_v2_" + targetSheetName;
      const rawEntry = cachedBatch ? cachedBatch[cKey] : null;
      let parsedFromCache = null;

      if (rawEntry) {
        try {
          const prefix = rawEntry.substring(0, 2);
          if (prefix === "R:") {
            parsedFromCache = JSON.parse(rawEntry.substring(2));
          } else if (prefix === "G:") {
            const bytes = Utilities.base64Decode(rawEntry.substring(2));
            parsedFromCache = JSON.parse(Utilities.ungzip(Utilities.newBlob(bytes, "application/x-gzip")).getDataAsString("UTF-8"));
          } else if (prefix === "C:") {
            const fullStr = cacheGetLargeString_(cache, cKey);
            if (fullStr) parsedFromCache = JSON.parse(fullStr);
          } else {
            parsedFromCache = JSON.parse(rawEntry);
          }
        } catch (e) {
          parsedFromCache = null;
        }
      }

      if (parsedFromCache !== null) {
        resultData[prop] = parsedFromCache;
        continue;
      }

      // Cache miss -> buka Spreadsheet secara lazy (hanya SEKALI)
      if (!ss) ss = getSpreadsheet();
      const parsedData = getSheetData(ss.getSheetByName(targetSheetName));

      resultData[prop] = parsedData;
      try {
        cachePutLargeString_(cache, cKey, JSON.stringify(parsedData), CACHE_TTL_SECONDS);
      } catch (e) {}
    }

    // Filter seluruh sheet tahunan berdasarkan kolom 'tahun' (tanpa perlu tab arsip *_TAHUN)
    const responseObj = {
      status: "success",
      tahun_aktif: activeYear,
      tahun_dilihat: viewYear,
      is_locked: activeMeta ? String(activeMeta.locked).toLowerCase() === "true" : false,
      daftar_tahun: reg.years,
      sumber_dana: filterRowsByYear_(resultData.sumber_dana, viewYear),
      bidang: resultData.bidang,
      rekening: resultData.rekening,
      kegiatan: filterRowsByYear_(resultData.kegiatan, viewYear),
      anggaran_masuk: filterRowsByYear_(resultData.anggaran_masuk, viewYear),
      belanja: filterRowsByYear_(resultData.belanja, viewYear),
      penyesuaian: filterRowsByYear_(resultData.penyesuaian || [], viewYear),
      profil_desa: resultData.profil_desa,
      pelaksana: resultData.pelaksana,
      parameter_siskeudes: resultData.parameter_siskeudes || [],
      simulasi_belanja: []
    };
    if (withArusKas) {
      responseObj.arus_kas = [];
    }
    return responseObj;
  } catch (error) {
    return { status: "error", message: error.toString() };
  }
}

/**
 * Memproses modifikasi data dari React (Tambah/Edit/Hapus) ke Google Sheets
 * Dengan TIMELINE PROTECTION untuk validasi bulan pelaksanaan kegiatan
 */
function writeSiskeudesData(action, sheetName, payload, keyField, keyValue, adminUsername, adminPassword) {
  // LOCK SERVICE: Mencegah tabrakan tulis data antar pengguna
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000); // Tunggu hingga 15 detik jika ada proses lain yang sedang menulis

    const ss = getSpreadsheet();
    // PROTEKSI BACKEND: Verifikasi username & password admin sebelum mutasi (pakai ss yang sama / cache)
    verifyAdmin(adminUsername, adminPassword, ss);

    const activeYear = assertActiveYearUnlocked(ss, sheetName);
    const annualMode = isAnnualSheet_(sheetName);

    // VALIDASI KEAMANAN ANGGARAN BACKEND: Mencegah total pagu kegiatan melebihi kapasitas Sumber Dana (pada tahun aktif)
    if (sheetName === "kegiatan" && (action === "add" || action === "edit")) {
      const targetSumberCode = payload.sumberCode;
      const inputPagu = Number(payload.pagu) || 0;
      const sumberData = filterRowsByYear_(getSheetDataCached(ss, "sumber_dana"), activeYear);
      const kegiatanData = filterRowsByYear_(getSheetDataCached(ss, "kegiatan"), activeYear);

      const matchSumber = sumberData.find(s => s.code === targetSumberCode);
      if (matchSumber) {
        const limitPagu = Number(matchSumber.paguTarget) || 0;
        const currentId = payload.id ? payload.id.toString() : "";

        const totalTerpakaiLain = kegiatanData
          .filter(k => k.sumberCode === targetSumberCode && k.id && k.id.toString() !== currentId)
          .reduce((acc, curr) => acc + (Number(curr.pagu) || 0), 0);

        if (totalTerpakaiLain + inputPagu > limitPagu) {
          const sisaTersedia = limitPagu - totalTerpakaiLain;
          throw new Error("Penyimpanan Ditolak! Total rencana kegiatan untuk Sumber Dana " + targetSumberCode + " melebihi kapasitas batas pagu APBDes. Sisa pagu maksimal yang tersedia adalah Rp " + sisaTersedia.toLocaleString("id-ID") + ".");
        }
      }
    }

    // =========================================================================
    // VALIDASI TIMELINE + PAGU + KAS CAIR PER SUMBER DANA (SINGLE READ & O(1) MAP — PER TAHUN AKTIF)
    // =========================================================================
    if (sheetName === "belanja" && (action === "add" || action === "edit")) {
      const kegiatans = filterRowsByYear_(getSheetDataCached(ss, "kegiatan"), activeYear);
      validateTimelineProtection(payload.tanggal, payload.kegiatanId, kegiatans);

      const anggaranMasuks = filterRowsByYear_(getSheetDataCached(ss, "anggaran_masuk"), activeYear);
      const belanjas = filterRowsByYear_(getSheetData(ss.getSheetByName("belanja")), activeYear);

      const kegMap = {};
      for (let i = 0; i < kegiatans.length; i++) {
        if (kegiatans[i].id) kegMap[String(kegiatans[i].id)] = kegiatans[i];
      }

      const currentKegId = payload.kegiatanId ? String(payload.kegiatanId) : "";
      const currentKeg = kegMap[currentKegId];

      if (currentKeg) {
        const sDana = currentKeg.sumberCode;
        const inputBelanja = Number(payload.jumlah) || 0;
        const currentBelanjaId = payload.id ? String(payload.id) : "";

        const paguKegiatan = Number(currentKeg.pagu) || 0;
        let totalBelanjaKegiatanLain = 0;
        let totalBelanjaSumberLain = 0;

        for (let i = 0; i < belanjas.length; i++) {
          const b = belanjas[i];
          const bId = b.id ? String(b.id) : "";
          if (bId === currentBelanjaId) continue;
          const bKegId = b.kegiatanId ? String(b.kegiatanId) : "";
          const bJumlah = Number(b.jumlah) || 0;
          if (bKegId === currentKegId) totalBelanjaKegiatanLain += bJumlah;
          const bKeg = kegMap[bKegId];
          if (bKeg && bKeg.sumberCode === sDana) totalBelanjaSumberLain += bJumlah;
        }

        const sisaPagu = paguKegiatan - totalBelanjaKegiatanLain;
        if (inputBelanja > sisaPagu) {
          throw new Error(
            "PENYIMPANAN DITOLAK SISTEM! Nominal SPP melampaui batas Sisa Pagu Anggaran untuk kegiatan ini.\n\n" +
            "- Pagu Kegiatan: Rp " + paguKegiatan.toLocaleString("id-ID") + "\n" +
            "- Realisasi Sebelumnya: Rp " + totalBelanjaKegiatanLain.toLocaleString("id-ID") + "\n" +
            "- Sisa Pagu Maksimal: Rp " + sisaPagu.toLocaleString("id-ID")
          );
        }

        let totalCair = 0;
        for (let i = 0; i < anggaranMasuks.length; i++) {
          if (anggaranMasuks[i].sumberCode === sDana) {
            totalCair += Number(anggaranMasuks[i].jumlah) || 0;
          }
        }

        // Perhitungkan jurnal penyesuaian (dana masuk + & potong/kurangi -) dalam proteksi kas backend
        const penyesuaians = filterRowsByYear_(getSheetDataCached(ss, "penyesuaian"), activeYear);
        for (let i = 0; i < penyesuaians.length; i++) {
          const p = penyesuaians[i];
          const pJml = Number(p.jumlah) || 0;
          const pTipe = String(p.tipe || "").toLowerCase();
          if (p.sumberCode === sDana) {
            if (pTipe === "masuk") totalCair += pJml;
            else if (pTipe === "potong") totalBelanjaSumberLain += pJml;
          }
          if (pTipe === "potong" && p.kegiatanId && String(p.kegiatanId) === currentKegId) {
            totalBelanjaKegiatanLain += pJml;
          }
        }

        const sisaPaguAfterAdj = paguKegiatan - totalBelanjaKegiatanLain;
        if (inputBelanja > sisaPaguAfterAdj) {
          throw new Error(
            "PENYIMPANAN DITOLAK SISTEM! Nominal SPP melampaui batas Sisa Pagu Anggaran (termasuk Penyesuaian) untuk kegiatan ini.\n\n" +
            "- Pagu Kegiatan: Rp " + paguKegiatan.toLocaleString("id-ID") + "\n" +
            "- Realisasi & Penyesuaian Sebelumnya: Rp " + totalBelanjaKegiatanLain.toLocaleString("id-ID") + "\n" +
            "- Sisa Pagu Maksimal: Rp " + sisaPaguAfterAdj.toLocaleString("id-ID")
          );
        }

        if (totalBelanjaSumberLain + inputBelanja > totalCair) {
          const sisaKasTersedia = totalCair - totalBelanjaSumberLain;
          throw new Error(
            "PENCAIRAN DITOLAK OLEH SISTEM! Nilai belanja baru melampaui sisa kas riil yang sudah dicairkan untuk Sumber Dana " + sDana + ".\n\n" +
            "- Total Kas Cair (" + sDana + "): Rp " + totalCair.toLocaleString("id-ID") + "\n" +
            "- Realisasi Sebelumnya: Rp " + totalBelanjaSumberLain.toLocaleString("id-ID") + "\n" +
            "- Maksimal SPP Baru yang Diizinkan: Rp " + sisaKasTersedia.toLocaleString("id-ID") + "\n\n" +
            "Harap catat transaksi penerimaan kas masuk terlebih dahulu untuk " + sDana + " sebelum melanjutkan belanja!"
          );
        }
      }
    }

    let sheet = ss.getSheetByName(sheetName);
    if (!sheet && sheetName === "penyesuaian") {
      sheet = ss.insertSheet("penyesuaian");
      sheet.getRange(1, 1, 1, ANNUAL_SHEET_HEADERS.penyesuaian.length).setValues([ANNUAL_SHEET_HEADERS.penyesuaian]);
    }
    if (!sheet && sheetName === "parameter_siskeudes") {
      sheet = ss.insertSheet("parameter_siskeudes");
      sheet.getRange(1, 1, 1, PARAMETER_SISKEUDES_HEADERS.length).setValues([PARAMETER_SISKEUDES_HEADERS]);
    }
    if (!sheet) throw new Error("Lembar kerja tidak ditemukan: " + sheetName);

    if (annualMode) {
      ensureTahunColumn_(sheet, activeYear);
    }

    keyField = keyField || "id";
    const yearScope = annualMode ? activeYear : null;

    // CASCADE RENAME KODE AKUN SUMBER DANA (hanya pada tahun aktif)
    let cascadeRenamed = false;
    let oldSumberCode = "";
    let newSumberCode = "";
    if (sheetName === "sumber_dana" && action === "edit") {
      oldSumberCode = String(keyValue || payload.code || "").trim();
      newSumberCode = String(payload.code || "").trim().toUpperCase();
      payload.code = newSumberCode;

      if (oldSumberCode && newSumberCode && oldSumberCode !== newSumberCode) {
        const existingSumber = filterRowsByYear_(getSheetData(sheet), activeYear);
        const isDuplicate = existingSumber.some(
          s => String(s.code || "").trim().toUpperCase() === newSumberCode &&
               String(s.code || "").trim() !== oldSumberCode
        );
        if (isDuplicate) {
          throw new Error("Kode Akun '" + newSumberCode + "' sudah digunakan oleh Sumber Dana lain di TA " + activeYear + "!");
        }
        cascadeRenamed = true;
      }
    }

    // Pastikan kolom 'tahun' selalu ikut terisi saat menulis ke sheet tahunan
    if (annualMode) {
      if (Array.isArray(payload)) {
        payload = payload.map(item => Object.assign({}, item, { tahun: item.tahun || activeYear }));
      } else if (payload && typeof payload === "object") {
        payload = Object.assign({}, payload, { tahun: payload.tahun || activeYear });
      }
    }

    if (action === "add") {
      addRowData(sheet, payload);
    } else if (action === "add_pair" && Array.isArray(payload)) {
      for (let pi = 0; pi < payload.length; pi++) {
        addRowData(sheet, payload[pi]);
      }
    } else if (action === "upsert") {
      upsertRowData(sheet, payload, keyField, keyValue, yearScope);
    } else if (action === "upsert_batch" && Array.isArray(payload)) {
      for (let ui = 0; ui < payload.length; ui++) {
        const item = payload[ui];
        upsertRowData(sheet, item, keyField, item[keyField], yearScope);
      }
    } else if (action === "edit") {
      editRowData(sheet, payload, keyField, keyValue, yearScope);
      if (cascadeRenamed) {
        cascadeRenameSumberCode_(ss, oldSumberCode, newSumberCode, activeYear);
      }
    } else if (action === "delete") {
      deleteRowData(sheet, keyValue, keyField, yearScope);
    }

    // Pastikan antrean perintah ditulis ke sheet sebelum melepas Lock
    SpreadsheetApp.flush();
    clearSheetCache(sheetName);
    if (cascadeRenamed) {
      clearSheetCache("kegiatan");
      clearSheetCache("anggaran_masuk");
      clearSheetCache("penyesuaian");
      return {
        status: "success",
        message: "Kode Akun berhasil diubah dari '" + oldSumberCode + "' menjadi '" + newSumberCode + "' dan seluruh relasi Kegiatan, Kas Masuk & Penyesuaian telah diperbarui!"
      };
    }
    return { status: "success", message: "Data berhasil diperbarui di Google Sheets!" };
  } catch (error) {
    return { status: "error", message: error.toString() };
  } finally {
    // Selalu lepaskan lock apapun yang terjadi
    lock.releaseLock();
  }
}

/**
 * Mengonversi seluruh item simulasi untuk Kegiatan tertentu menjadi transaksi belanja riil (SPP)
 */
function convertSimulationToRealBelanja(kegiatanId, nomorSpp, tanggal, penerima, adminUsername, adminPassword) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    verifyAdmin(adminUsername, adminPassword);
    
    const ss = getSpreadsheet();
    const activeYear = assertActiveYearUnlocked(ss, "belanja");
    const simulasiSheet = ss.getSheetByName("simulasi_belanja");
    const belanjaSheet = ss.getSheetByName("belanja");
    const kegiatanSheet = ss.getSheetByName("kegiatan");
    const anggaranMasukSheet = ss.getSheetByName("anggaran_masuk");

    if (!simulasiSheet || !belanjaSheet || !kegiatanSheet || !anggaranMasukSheet) {
      throw new Error("Sheet database tidak lengkap.");
    }
    ensureTahunColumn_(belanjaSheet, activeYear);

    const kegiatans = filterRowsByYear_(getSheetData(kegiatanSheet), activeYear);
    const targetKeg = kegiatans.find(k => k.id && k.id.toString() === kegiatanId.toString());
    if (!targetKeg) throw new Error("Kegiatan tidak ditemukan pada TA " + activeYear + ".");

    // TIMELINE PROTECTION: Validasi bulan pelaksanaan
    validateTimelineProtection(tanggal, kegiatanId, kegiatans);

    const sDana = targetKeg.sumberCode;
    const simulasiRows = simulasiSheet.getDataRange().getValues();
    if (simulasiRows.length <= 1) throw new Error("Tidak ada data simulasi.");

    const simulasiHeaders = simulasiRows[0];
    const kegIdIdx = simulasiHeaders.indexOf("kegiatanId");
    const namaIdx = simulasiHeaders.indexOf("namaBarang");
    const volIdx = simulasiHeaders.indexOf("volume");
    const satIdx = simulasiHeaders.indexOf("satuan");
    const hargaIdx = simulasiHeaders.indexOf("hargaSatuan");
    const totalIdx = simulasiHeaders.indexOf("total");
    const simTahunIdx = simulasiHeaders.indexOf("tahun");
    
    let totalBiaya = 0;
    let deskripsiDetail = [];
    let rowsToRemove = [];
    
    for (let i = simulasiRows.length - 1; i >= 1; i--) {
      const row = simulasiRows[i];
      if (simTahunIdx !== -1 && !rowMatchesYear_(row[simTahunIdx], activeYear)) continue;
      if (row[kegIdIdx] && row[kegIdIdx].toString() === kegiatanId.toString()) {
        const totalItem = Number(row[totalIdx]) || 0;
        totalBiaya += totalItem;
        
        const formatRupiah = Number(row[hargaIdx]).toLocaleString('id-ID');
        const itemDesc = `${row[namaIdx]} (${row[volIdx]} ${row[satIdx]} @Rp${formatRupiah})`;
        deskripsiDetail.push(itemDesc);
        
        rowsToRemove.push(i + 1); 
      }
    }
    
    if (rowsToRemove.length === 0) {
      throw new Error("Tidak ditemukan item rincian simulasi belanja untuk Kegiatan ID tersebut.");
    }
    
    // VALIDASI KAS MASUK UNTUK KONVERSI SIMULASI (TA AKTIF)
    const anggaranMasuks = filterRowsByYear_(getSheetData(anggaranMasukSheet), activeYear);
    const belanjas = filterRowsByYear_(getSheetData(belanjaSheet), activeYear);

    const totalCair = anggaranMasuks
      .filter(inm => inm.sumberCode === sDana)
      .reduce((acc, curr) => acc + (Number(curr.jumlah) || 0), 0);

    const totalBelanjaLain = belanjas
      .filter(b => {
        const bKeg = kegiatans.find(k => k.id && k.id.toString() === (b.kegiatanId ? b.kegiatanId.toString() : ""));
        return bKeg && bKeg.sumberCode === sDana;
      })
      .reduce((acc, curr) => acc + (Number(curr.jumlah) || 0), 0);

    if (totalBelanjaLain + totalBiaya > totalCair) {
      const sisaKasTersedia = totalCair - totalBelanjaLain;
      throw new Error(
        "REALISASI SIMULASI DITOLAK! Total biaya paket draf Rp " + totalBiaya.toLocaleString("id-ID") + " melebihi sisa kas cair nyata " + sDana + " yang tersedia.\n\n" +
        "- Kas Cair " + sDana + " Terdaftar: Rp " + totalCair.toLocaleString("id-ID") + "\n" +
        "- Realisasi Kas Terpakai: Rp " + totalBelanjaLain.toLocaleString("id-ID") + "\n" +
        "- Sisa Kas Maksimal yang Siap Dibelanjakan: Rp " + sisaKasTersedia.toLocaleString("id-ID") + "\n\n" +
        "Silakan tambahkan data kas masuk terlebih dahulu!"
      );
    }

    const gabunganKeterangan = "SPP Rincian Kegiatan: " + deskripsiDetail.reverse().join(", ");
    const newBelanjaId = "bel-" + Utilities.getUuid().substring(0, 8);
    
    const payloadBelanja = {
      "id": newBelanjaId,
      "nomorSpp": nomorSpp,
      "tanggal": tanggal,
      "kegiatanId": kegiatanId,
      "jumlah": totalBiaya,
      "keterangan": gabunganKeterangan,
      "penerima": penerima,
      "tahun": activeYear
    };
    
    addRowData(belanjaSheet, payloadBelanja);
    
    // Hapus baris dari bawah ke atas agar index tidak bergeser
    rowsToRemove.sort((a, b) => b - a).forEach(rowNum => {
      simulasiSheet.deleteRow(rowNum);
    });
    
    SpreadsheetApp.flush();
    clearSheetCache("belanja");
    clearSheetCache("simulasi_belanja");
    return { 
      status: "success", 
      message: `Berhasil merealisasikan draf simulasi menjadi transaksi SPP riil senilai Rp ${totalBiaya.toLocaleString('id-ID')} pada kas ${sDana}!` 
    };
  } catch (error) {
    return { status: "error", message: error.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Optimasi satu kali panggilan untuk menyimpan profil kades/sekdes/kaur
 */
function updateProfilDesa(payload, adminUsername, adminPassword) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    verifyAdmin(adminUsername, adminPassword);

    const ss = getSpreadsheet();
    const sheet = ss.getSheetByName("profil_desa");
    if (!sheet) throw new Error("Lembar kerja profil_desa tidak ditemukan.");

    const rows = sheet.getDataRange().getValues();
    const headers = rows[0];
    const keyIndex = headers.indexOf("key");
    const valueIndex = headers.indexOf("value");

    if (keyIndex === -1 || valueIndex === -1) {
      throw new Error("Struktur kolom key atau value pada profil_desa tidak valid.");
    }

    const existingKeys = rows.map(row => row[keyIndex] ? row[keyIndex].toString() : "");

    for (let key in payload) {
      if (key === "tahun_anggaran") continue; // Dikelola khusus oleh modul Multi-Tahun Anggaran
      let val = payload[key];
      let keyRowIdx = existingKeys.indexOf(key);

      if (keyRowIdx !== -1 && keyRowIdx > 0) {
        sheet.getRange(keyRowIdx + 1, valueIndex + 1).setValue(val);
      } else {
        sheet.appendRow([key, val]);
        // Update existing keys memory so next iterations don't append duplicates
        existingKeys.push(key); 
      }
    }
    
    SpreadsheetApp.flush();
    clearSheetCache("profil_desa");
    return { status: "success", message: "Konfigurasi profil desa berhasil disimpan!" };
  } catch (error) {
    return { status: "error", message: error.toString() };
  } finally {
    lock.releaseLock();
  }
}

// Kolom kode/identitas yang WAJIB disimpan sebagai teks polos ('@') agar Google Sheets
// tidak otomatis mengubah kode seperti "01.01.01" menjadi tanggal "2001-01-01".
function isTextCodeHeader_(header) {
  const h = String(header || "").trim();
  return h === "code" || h === "bidangCode" || h === "subBidangCode" || h === "kodeRekening" || h === "kode_rekening" || h === "nomorSpp" || h === "nip" || h === "nik" || h === "id";
}

function recoverCodeFromDate_(dateObj, tz) {
  const zone = tz || Session.getScriptTimeZone();
  const dd = Utilities.formatDate(dateObj, zone, "dd");
  const mm = Utilities.formatDate(dateObj, zone, "MM");
  const yy = Utilities.formatDate(dateObj, zone, "yy");
  return dd + "." + mm + "." + yy;
}

// --- HELPER UNTUK MEMBACA DATA SHEET MENJADI ARRAY OF OBJECTS (DIOPTIMALKAN) ---
function getSheetData(sheet) {
  if (!sheet) return [];
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return [];

  const headers = rows[0];
  const colCount = headers.length;
  const isTextCol = new Array(colCount);
  for (let c = 0; c < colCount; c++) {
    isTextCol[c] = isTextCodeHeader_(headers[c]);
  }
  const tz = Session.getScriptTimeZone();
  const data = new Array(rows.length - 1);

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const obj = {};
    for (let c = 0; c < colCount; c++) {
      let val = row[c];
      if (val instanceof Date) {
        if (isTextCol[c]) {
          val = recoverCodeFromDate_(val, tz);
        } else {
          val = Utilities.formatDate(val, tz, "yyyy-MM-dd");
        }
      } else if (isTextCol[c] && val !== undefined && val !== null && val !== "") {
        val = String(val);
      }
      obj[headers[c]] = val !== undefined ? val : "";
    }
    data[i - 1] = obj;
  }
  return data;
}

/**
 * Helper: Ambil data dari sheet dengan CacheService (kompresi otomatis untuk sheet besar)
 */
function getSheetDataCached(ss, sheetName) {
  const cache = CacheService.getScriptCache();
  const cacheKey = "sh_v2_" + sheetName;
  const cached = cacheGetLargeString_(cache, cacheKey);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      Logger.log("Failed parsing cache for " + sheetName + ": " + e.toString());
    }
  }

  const sheet = ss.getSheetByName(sheetName);
  const data = getSheetData(sheet);

  try {
    cachePutLargeString_(cache, cacheKey, JSON.stringify(data), CACHE_TTL_SECONDS);
  } catch (e) {
    Logger.log("Failed to cache sheet " + sheetName + ": " + e.toString());
  }
  return data;
}

/**
 * Helper: Hapus cache untuk sheet tertentu sekaligus invalidate payload gabungan secara atomik
 */
function clearSheetCache(sheetName) {
  try {
    const cache = CacheService.getScriptCache();
    cache.removeAll(["sheet_data_" + sheetName, "sh_v2_" + sheetName]);
    bumpCacheVersion_();
  } catch (e) {
    Logger.log("Failed to clear cache for " + sheetName + ": " + e.toString());
  }
}

// --- HELPER UNTUK MENAMBAH BARIS DATA BARU (AMAN FORMAT TEKS '@' UNTUK KODE & TAHUN) ---
function addRowData(sheet, payload) {
  const headers = sheet.getDataRange().getValues()[0];
  const nextRow = sheet.getLastRow() + 1;
  const newRow = headers.map(header => {
    const v = payload[header] !== undefined ? payload[header] : "";
    return (isTextCodeHeader_(header) || header === "tahun") && v !== "" ? String(v) : v;
  });

  // Set format kolom teks polos '@' sebelum setValues agar Google Sheets tidak mengonversi 01.01.01 jadi tanggal
  headers.forEach((header, colIdx) => {
    if (isTextCodeHeader_(header) || header === "tahun") {
      sheet.getRange(nextRow, colIdx + 1).setNumberFormat("@");
    }
  });
  sheet.getRange(nextRow, 1, 1, headers.length).setValues([newRow]);
}

// --- HELPER BATCH APPEND (1x setValues untuk banyak baris, jauh lebih cepat daripada loop addRowData) ---
function addRowsBatch_(sheet, payloads) {
  if (!payloads || payloads.length === 0) return;
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) return;
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const startRow = sheet.getLastRow() + 1;
  const numRows = payloads.length;

  const matrix = payloads.map(payload => headers.map(header => {
    const v = payload[header] !== undefined ? payload[header] : "";
    return (isTextCodeHeader_(header) || header === "tahun") && v !== "" ? String(v) : v;
  }));

  // Set format teks polos '@' sekaligus per kolom (bukan per sel!)
  headers.forEach((header, colIdx) => {
    if (isTextCodeHeader_(header) || header === "tahun") {
      sheet.getRange(startRow, colIdx + 1, numRows, 1).setNumberFormat("@");
    }
  });

  sheet.getRange(startRow, 1, numRows, headers.length).setValues(matrix);
}

// --- HELPER UNTUK MENGEDIT BARIS DATA BERDASARKAN KUNCI + FILTER TAHUN (MENDUKUNG RENAME KEY) ---
function editRowData(sheet, payload, keyField, keyValue, yearFilter) {
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  const keyIndex = headers.indexOf(keyField);
  const tahunIndex = headers.indexOf("tahun");

  if (keyIndex === -1) throw new Error("Kolom kunci identitas tidak ditemukan");

  const lookupKey = (keyValue !== undefined && keyValue !== null && String(keyValue) !== "")
    ? String(keyValue)
    : String(payload[keyField]);

  for (let i = 1; i < rows.length; i++) {
    if (yearFilter && tahunIndex !== -1 && !rowMatchesYear_(rows[i][tahunIndex], yearFilter)) continue;
    if (rows[i][keyIndex] !== undefined && rows[i][keyIndex] !== null && rows[i][keyIndex].toString() === lookupKey) {
      const rowNum = i + 1;
      const range = sheet.getRange(rowNum, 1, 1, headers.length);
      const updatedRow = headers.map((header, colIdx) => {
        let v = payload[header] !== undefined ? payload[header] : rows[i][colIdx];
        if (isTextCodeHeader_(header) || header === "tahun") {
          sheet.getRange(rowNum, colIdx + 1).setNumberFormat("@");
          if (v instanceof Date && isTextCodeHeader_(header)) v = recoverCodeFromDate_(v);
          return v !== undefined && v !== null && v !== "" ? String(v) : "";
        }
        return v;
      });
      range.setValues([updatedRow]);
      return;
    }
  }
  throw new Error("Data dengan " + keyField + " tersebut tidak ditemukan.");
}

// --- HELPER UPSERT (EDIT JIKA ADA, TAMBAH JIKA BELUM ADA — UNTUK OVERRIDE PARAMETER SISKEUDES) ---
function upsertRowData(sheet, payload, keyField, keyValue, yearFilter) {
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  const keyIndex = headers.indexOf(keyField);
  const tahunIndex = headers.indexOf("tahun");
  if (keyIndex === -1) throw new Error("Kolom kunci identitas tidak ditemukan");

  const lookupKey = (keyValue !== undefined && keyValue !== null && String(keyValue) !== "")
    ? String(keyValue)
    : String(payload[keyField]);

  for (let i = 1; i < rows.length; i++) {
    if (yearFilter && tahunIndex !== -1 && !rowMatchesYear_(rows[i][tahunIndex], yearFilter)) continue;
    if (rows[i][keyIndex] !== undefined && rows[i][keyIndex] !== null && rows[i][keyIndex].toString() === lookupKey) {
      editRowData(sheet, payload, keyField, lookupKey, yearFilter);
      return;
    }
  }
  addRowData(sheet, payload);
}

// --- HELPER CASCADE UPDATE KODE SUMBER DANA KE TABEL KEGIATAN, ANGGARAN MASUK & PENYESUAIAN (PER TAHUN AKTIF) ---
function cascadeRenameSumberCode_(ss, oldCode, newCode, yearFilter) {
  const targetSheets = ["kegiatan", "anggaran_masuk", "penyesuaian"];
  for (let sIdx = 0; sIdx < targetSheets.length; sIdx++) {
    const sh = ss.getSheetByName(targetSheets[sIdx]);
    if (!sh || sh.getLastRow() < 2) continue;
    const rows = sh.getDataRange().getValues();
    const headers = rows[0];
    const colIdx = headers.indexOf("sumberCode");
    const tahunIdx = headers.indexOf("tahun");
    if (colIdx === -1) continue;

    let changed = false;
    const updatedCol = new Array(rows.length - 1);
    for (let r = 1; r < rows.length; r++) {
      const sameYear = !yearFilter || tahunIdx === -1 || rowMatchesYear_(rows[r][tahunIdx], yearFilter);
      const cur = rows[r][colIdx] !== undefined && rows[r][colIdx] !== null ? String(rows[r][colIdx]) : "";
      if (sameYear && cur === oldCode) {
        updatedCol[r - 1] = [newCode];
        changed = true;
      } else {
        updatedCol[r - 1] = [rows[r][colIdx]];
      }
    }
    if (changed) {
      const colRange = sh.getRange(2, colIdx + 1, rows.length - 1, 1);
      colRange.setNumberFormat("@");
      colRange.setValues(updatedCol);
    }
  }
}

/**
 * Utilitas opsional (bisa dijalankan 1x di editor Apps Script):
 * Memperbaiki seluruh sel kolom 'code' yang terlanjur berubah menjadi Date di sheet kegiatan/bidang/kode_rekening.
 */
function perbaikiFormatKodeKegiatan() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const targetSheets = ["kegiatan", "bidang", "kode_rekening", "sumber_dana"];
  let fixedCount = 0;

  targetSheets.forEach(name => {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return;
    const rows = sh.getDataRange().getValues();
    const headers = rows[0];
    headers.forEach((header, colIdx) => {
      if (!isTextCodeHeader_(header)) return;
      const colRange = sh.getRange(2, colIdx + 1, rows.length - 1, 1);
      colRange.setNumberFormat("@");
      const newColValues = [];
      for (let r = 1; r < rows.length; r++) {
        let val = rows[r][colIdx];
        if (val instanceof Date) {
          val = recoverCodeFromDate_(val);
          fixedCount++;
        } else if (val !== undefined && val !== null && val !== "") {
          val = String(val);
        } else {
          val = "";
        }
        newColValues.push([val]);
      }
      colRange.setValues(newColValues);
    });
    clearSheetCache(name);
  });

  SpreadsheetApp.flush();
  Logger.log("Selesai! Sel kode yang diperbaiki dari format tanggal: " + fixedCount);
  return { fixedCount: fixedCount };
}

// --- HELPER UNTUK MENGHAPUS BARIS DATA (MENDUKUNG FILTER TAHUN) ---
function deleteRowData(sheet, keyValue, keyField, yearFilter) {
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  const keyIndex = headers.indexOf(keyField);
  const tahunIndex = headers.indexOf("tahun");

  if (keyIndex === -1) throw new Error("Kolom kunci identitas tidak ditemukan");

  for (let i = 1; i < rows.length; i++) {
    if (yearFilter && tahunIndex !== -1 && !rowMatchesYear_(rows[i][tahunIndex], yearFilter)) continue;
    if (rows[i][keyIndex] && rows[i][keyIndex].toString() === keyValue.toString()) {
      sheet.deleteRow(i + 1);
      return;
    }
  }
  throw new Error("Gagal menghapus: data tidak ditemukan.");
}

// =========================================================
// INTEGRASI MODUL BACKEND ARUS KAS
// =========================================================

/**
 * Fungsi pembantu terisolasi untuk menginisialisasi atau mendapatkan sheet bernama "Transaksi" (Arus Kas).
 */
function ak_getSpreadsheet(ssOpt) {
  try {
    const ss = ssOpt || getSpreadsheet();
    let sheet = ss.getSheetByName('Transaksi');
    
    if (!sheet) {
      sheet = ss.insertSheet('Transaksi');
      sheet.appendRow([
        'ID', 
        'Tipe', 
        'Kategori', 
        'Tanggal', 
        'Uraian', 
        'Qty', 
        'Satuan', 
        'Harga Satuan', 
        'Jumlah Total', 
        'Keterangan', 
        'Status'
      ]);
      sheet.getRange(1, 1, 1, 11).setFontWeight('bold');
    }
    return sheet;
  } catch (error) {
    throw new Error("Gagal memuat Database Arus Kas: " + error.toString());
  }
}

/**
 * Mengambil semua baris data dari Google Sheet Transaksi
 * Mendukung parameter opsional `tahun` untuk membaca arsip tanpa mengubah tab utama
 */
function ak_getTransactions(tahun) {
  try {
    const regResult = getTahunRegistryCached();
    const reg = regResult.reg;
    let ss = regResult.ss;

    const activeYear = reg.activeYear;
    const requested = (tahun !== undefined && tahun !== null && String(tahun).trim() !== "")
      ? String(tahun).trim()
      : activeYear;
    const validYearObj = reg.years.find(y => String(y.tahun) === requested);
    const viewYear = validYearObj ? String(validYearObj.tahun) : activeYear;
    const targetSheetName = resolveSheetNameForYear("Transaksi", viewYear, activeYear);

    const cache = CacheService.getScriptCache();
    const cacheKey = "sh_v2_" + targetSheetName;
    const cached = cacheGetLargeString_(cache, cacheKey);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        Logger.log("Failed parsing Transaksi cache: " + e.toString());
      }
    }

    if (!ss) ss = getSpreadsheet();
    const sheet = ss.getSheetByName("Transaksi");
    if (!sheet) return [];
    const sortedTrans = parseTransaksiSheet(sheet);

    try {
      cachePutLargeString_(cache, cacheKey, JSON.stringify(sortedTrans), CACHE_TTL_SECONDS);
    } catch (e) {
      Logger.log("Failed to cache Transaksi: " + e.toString());
    }

    return sortedTrans;
  } catch (e) {
    Logger.log("Error mengambil data Arus Kas: " + e.toString());
    return [];
  }
}

/**
 * Menyisipkan data transaksi baru di spreadsheet Transaksi
 */
function ak_addTransaction(trans) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    assertActiveYearUnlocked(getSpreadsheet(), "Transaksi");
    const sheet = ak_getSpreadsheet();
    sheet.appendRow([
      trans.id,
      trans.type,
      trans.category,
      trans.date,
      trans.uraian,
      trans.qty,
      trans.satuan,
      trans.harga,
      trans.amount,
      trans.keterangan,
      trans.status
    ]);
    SpreadsheetApp.flush();
    clearSheetCache("Transaksi");
    return ak_getTransactions();
  } catch (e) {
    throw new Error("Gagal menyimpan transaksi Arus Kas: " + e.toString());
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mencari baris berdasarkan ID unik lalu mengeditnya di sheet Transaksi
 */
function ak_editTransaction(trans) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    assertActiveYearUnlocked(getSpreadsheet(), "Transaksi");
    const sheet = ak_getSpreadsheet();
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(trans.id)) {
        const range = sheet.getRange(i + 1, 1, 1, 11);
        range.setValues([[
          trans.id,
          trans.type,
          trans.category,
          trans.date,
          trans.uraian,
          trans.qty,
          trans.satuan,
          trans.harga,
          trans.amount,
          trans.keterangan,
          trans.status
        ]]);
        SpreadsheetApp.flush();
        clearSheetCache("Transaksi");
        return ak_getTransactions();
      }
    }
    throw new Error("Transaksi dengan ID " + trans.id + " tidak ditemukan.");
  } catch (e) {
    throw new Error("Gagal mengubah transaksi Arus Kas: " + e.toString());
  } finally {
    lock.releaseLock();
  }
}

/**
 * Menghapus transaksi berdasarkan ID
 */
function ak_deleteTransaction(transId) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    assertActiveYearUnlocked(getSpreadsheet(), "Transaksi");
    const sheet = ak_getSpreadsheet();
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(transId)) {
        sheet.deleteRow(i + 1);
        SpreadsheetApp.flush();
        clearSheetCache("Transaksi");
        return ak_getTransactions();
      }
    }
    throw new Error("Transaksi dengan ID " + transId + " tidak ditemukan.");
  } catch (e) {
    throw new Error("Gagal menghapus transaksi Arus Kas: " + e.toString());
  } finally {
    lock.releaseLock();
  }
}

// =========================================================
// INISIALISASI STRUKTUR TABEL & DATA CONTOH
// =========================================================
function initDatabase() {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const ss = getSpreadsheet();
    
    const sheetsDef = [
      {
        name: "sumber_dana",
        headers: ["code", "nama", "kodeRekening", "paguTarget", "warna", "tahun"],
        defaults: [
          ["DD", "Dana Desa (DD)", "4.2.1.01", 1025000000, "emerald", DEFAULT_FISCAL_YEAR],
          ["ADD", "Alokasi Dana Desa (ADD)", "4.2.2.01", 680000000, "blue", DEFAULT_FISCAL_YEAR],
          ["SilpaDD", "SiLPA Dana Desa", "4.2.8.01", 45200000, "amber", DEFAULT_FISCAL_YEAR],
          ["PAD", "Pendapatan Asli Desa (PAD)", "4.1.1.01", 35000000, "purple", DEFAULT_FISCAL_YEAR]
        ]
      },
      {
        name: "bidang",
        headers: ["id", "code", "nama"],
        defaults: [
          ["bid-1", "01", "Penyelenggaraan Pemerintahan Desa"],
          ["bid-2", "02", "Pelaksanaan Pembangunan Desa"],
          ["bid-3", "03", "Pembinaan Kemasyarakatan Desa"],
          ["bid-4", "04", "Pemberdayaan Kemasyarakatan Desa"],
          ["bid-5", "05", "Penanggulangan Bencana, Darurat & Mendesak"]
        ]
      },
      {
        name: "rekening",
        headers: ["id", "code", "nama", "bidangId"],
        defaults: [
          ["rek-5", "5.1.1.01", "Belanja Penghasilan Tetap Kepala Desa & Perangkat", "bid-1"],
          ["rek-6", "5.2.1.01", "Belanja Modal Pengerasan Jalan & Jembatan", "bid-2"],
          ["rek-7", "5.2.2.01", "Belanja Modal Jaringan Pipa Air Bersih", "bid-2"],
          ["rek-8", "5.4.1.01", "Belanja Pembinaan PMT & Operasional Posyandu", "bid-4"],
          ["rek-9", "5.5.1.01", "Belanja Jaminan Sosial Bantuan Langsung Tunai (BLT)", "bid-5"]
        ]
      },
      {
        name: "kegiatan",
        headers: ["id", "code", "nama", "bidangId", "sumberCode", "kodeRekeningId", "pagu", "pelaksanaId", "bulanMulai", "bulanSelesai", "tahun"],
        defaults: [
          ["keg-1", "1.1.01", "Pembayaran Siltap Aparatur Pemerintah Desa", "bid-1", "ADD", "rek-5", 280000000, "pka-4", "januari", "desember", DEFAULT_FISCAL_YEAR],
          ["keg-2", "2.1.01", "Pembangunan Jalan Rabat Beton Dusun Krajan", "bid-2", "DD", "rek-6", 350000000, "pka-2", "februari", "agustus", DEFAULT_FISCAL_YEAR],
          ["keg-3", "5.1.01", "Penyaluran BLT Dana Desa Miskin Ekstrem", "bid-5", "DD", "rek-9", 180000000, "pka-2", "januari", "juli", DEFAULT_FISCAL_YEAR],
          ["keg-4", "4.1.01", "Pelatihan & Pembinaan Kader Kesehatan Posyandu", "bid-4", "DD", "rek-8", 45000000, "pka-3", "maret", "september", DEFAULT_FISCAL_YEAR],
          ["keg-5", "2.2.01", "Penyediaan Pipa & Sumur Air Bersih Dusun Kidul", "bid-2", "SilpaDD", "rek-7", 45200000, "pka-2", "april", "oktober", DEFAULT_FISCAL_YEAR]
        ]
      },
      {
        name: "anggaran_masuk",
        headers: ["id", "tanggal", "sumberCode", "jumlah", "keterangan", "tahun"],
        defaults: [
          ["in-1", "2026-01-15", "DD", 410000000, "Pencairan Dana Desa (DD) Tahap I", DEFAULT_FISCAL_YEAR],
          ["in-2", "2026-01-20", "ADD", 170000000, "Pencairan Alokasi Dana Desa (ADD) Triwulan I", DEFAULT_FISCAL_YEAR],
          ["in-3", "2026-01-22", "SilpaDD", 45200000, "Pemasukan Kas SiLPA Tahun Lalu", DEFAULT_FISCAL_YEAR],
          ["in-4", "2026-03-15", "PAD", 15000000, "Penerimaan Hasil Usaha BUMDes Mandiri", DEFAULT_FISCAL_YEAR]
        ]
      },
      {
        name: "belanja",
        headers: ["id", "nomorSpp", "tanggal", "kegiatanId", "jumlah", "keterangan", "penerima", "tahun"],
        defaults: [
          ["bel-1", "0001/SPP/DD-HB/I/2026", "2026-02-05", "keg-1", 24500000, "Siltap Aparatur Bulan Januari", "Perangkat Desa", DEFAULT_FISCAL_YEAR],
          ["bel-2", "0002/SPP/DD-HB/I/2026", "2026-02-12", "keg-2", 145000000, "Pembelian Semen & Pasir Material Rabat", "UD Sinar Bangunan", DEFAULT_FISCAL_YEAR],
          ["bel-3", "0003/SPP/DD-HB/I/2026", "2026-02-25", "keg-3", 45000000, "BLT Dana Desa Bulan Jan-Mar (60 KPM)", "Warga KPM Terdaftar", DEFAULT_FISCAL_YEAR],
          ["bel-4", "0004/SPP/DD-HB/I/2026", "2026-03-02", "keg-4", 18500000, "Honorarium Pengurus Posyandu & PMT", "Kader Posyandu", DEFAULT_FISCAL_YEAR],
          ["bel-5", "0005/SPP/DD-HB/I/2026", "2026-03-20", "keg-5", 35000000, "Instalasi Pipa Saluran Air Dusun Kidul", "CV Multi Teknik", DEFAULT_FISCAL_YEAR]
        ]
      },
      {
        name: "profil_desa",
        headers: ["key", "value"],
        defaults: [
          ["nama_desa", "Harapan Bangsa"],
          ["kecamatan", "Bakti Luhur"],
          ["kabupaten", "Harapan Luhur"],
          ["nama_kades", "Budi Santoso, S.Sos."],
          ["nip_kades", "19741020 200312 1 002"],
          ["nama_sekdes", "Siti Aminah"],
          ["nip_sekdes", "19850212 200804 2 001"],
          ["nama_kaur_keuangan", "Slamet Rahardjo"],
          ["nip_kaur_keuangan", "19900514 201510 1 003"],
          ["admin_username", "admin"],
          ["admin_password", "admin123"],
          ["tahun_anggaran", DEFAULT_FISCAL_YEAR]
        ]
      },
      {
        name: "pelaksana",
        headers: ["id", "nama", "jabatan"],
        defaults: [
          ["pka-1", "Herman Susilo", "Kasi Pemerintahan"],
          ["pka-2", "Rinawati", "Kasi Kesejahteraan"],
          ["pka-3", "Dewi Lestari", "Kasi Pelayanan"],
          ["pka-4", "Joko Prasetyo", "Kaur Pembangunan"]
        ]
      },
      {
        name: "simulasi_belanja",
        headers: ["id", "kegiatanId", "namaBarang", "volume", "satuan", "hargaSatuan", "total"],
        defaults: [
          ["sim-1", "keg-2", "Semen Gresik Portland", 50, "Sack", 72000, 3600000],
          ["sim-2", "keg-2", "Pasir Pasang Cor", 8, "M3", 220000, 1760000],
          ["sim-3", "keg-2", "Batu Kali Belah", 15, "M3", 250000, 3750000],
          ["sim-4", "keg-4", "Cetak Banner Kegiatan Kesehatan", 2, "Pcs", 80000, 160000],
          ["sim-5", "keg-4", "PMT Kudapan Balita Sehat (Susu & Biskuit)", 100, "Paket", 15000, 1500000]
        ]
      }
    ];

    sheetsDef.forEach(def => {
      let sheet = ss.getSheetByName(def.name);
      if (!sheet) {
        sheet = ss.insertSheet(def.name);
        sheet.appendRow(def.headers);
        def.defaults.forEach(row => sheet.appendRow(row));
      } else {
        if (def.name === "kegiatan") {
          const currentHeaders = sheet.getDataRange().getValues()[0];
          if (!currentHeaders.includes("bulanMulai") && !currentHeaders.includes("bulanSelesai")) {
            sheet.getRange(1, currentHeaders.length + 1).setValue("bulanMulai");
            sheet.getRange(1, currentHeaders.length + 2).setValue("bulanSelesai");
          }
        }
      }
    });

    let defaultSheet = ss.getSheetByName("Sheet1");
    if (defaultSheet && defaultSheet.getLastRow() === 0) {
      ss.deleteSheet(defaultSheet);
    }

    ensureTahunRegistry(ss);
    SpreadsheetApp.flush();
  } catch(e) {
    Logger.log("Init Database Error: " + e.toString());
  } finally {
    lock.releaseLock();
  }
}

/**
 * OTOMATISASI GENERATOR DOKUMEN DATABASE GOOGLE DOCS (DOCX)
 */
function generateGoogleDocDatabase(adminUsername, adminPassword) {
  try {
    verifyAdmin(adminUsername, adminPassword);

    const doc = DocumentApp.create("Siskeudes Digital v5.0 - Struktur Database & Skema Tabel");
    const body = doc.getBody();
    
    body.setMarginTop(54).setMarginBottom(54).setMarginLeft(54).setMarginRight(54);

    const title = body.appendParagraph("DOKUMEN SPESIFIKASI DATABASE SISKEUDES DIGITAL v5.0");
    title.setFontFamily("Arial").setFontSize(18).setBold(true).setColor("#065F46").setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    
    const ss = getSpreadsheet();
    const reg = ensureTahunRegistry(ss);
    const activeYear = reg.activeYear || DEFAULT_FISCAL_YEAR;

    const sub = body.appendParagraph("Sistem Integrasi Basis Data Google Sheets & Apps Script\nTahun Anggaran " + activeYear);
    sub.setFontFamily("Arial").setFontSize(10).setItalic(true).setColor("#475569").setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    
    body.appendHorizontalRule();
    body.appendParagraph("\nDokumen spesifikasi ini di-generate secara otomatis oleh sistem Siskeudes Digital.");

    const sheets = ss.getSheets().filter(s => {
      const n = s.getName();
      if (n === REGISTRY_SHEET_NAME) return false;
      if (/_\d{4}$/.test(n)) return false;
      return true;
    });

    sheets.forEach(sheet => {
      const name = sheet.getName();
      const data = sheet.getDataRange().getValues();
      
      body.appendParagraph("\nTABEL: " + name.toUpperCase()).setFontFamily("Arial").setFontSize(13).setBold(true).setColor("#0F172A");
      body.appendParagraph("Nama Tab Sheet: '" + name + "' | Total Rekaman: " + (data.length - 1) + " baris data.").setFontFamily("Arial").setFontSize(9).setColor("#64748B");
      
      if (data.length > 0) {
        const table = body.appendTable(data);
        table.setBorderWidth(1).setBorderColor("#CBD5E1");
        
        const headerRow = table.getRow(0);
        for (let c = 0; c < headerRow.getNumCells(); c++) {
          const cell = headerRow.getCell(c);
          cell.setBackgroundColor("#F1F5F9").setBold(true);
        }
      }
    });

    body.appendParagraph("\n\n--- AKHIR DARI DOKUMEN SPESIFIKASI DATABASE ---").setAlignment(DocumentApp.HorizontalAlignment.CENTER).setFontSize(9).setItalic(true).setColor("#94A3B8");
    
    return { status: "success", url: doc.getUrl() };
  } catch (error) {
    return { status: "error", message: error.toString() };
  }
}

/**
 * Menangani request POST dari luar Google Apps Script (untuk aplikasi yang di-hosting)
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        message: "Request body kosong atau tidak valid."
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    const request = JSON.parse(e.postData.contents);
    const action = request.action;
    const args = request.args || [];
    
    let result;
    
    switch (action) {
      case "checkAdminLogin":
        result = checkAdminLogin(args[0], args[1]);
        break;
      case "getSiskeudesData":
        // Fast-path: langsung kembalikan JSON string dari cache tanpa parse/stringify ulang
        return ContentService.createTextOutput(getSiskeudesDataRawJson_(args[0], args[1]))
          .setMimeType(ContentService.MimeType.JSON);
      case "writeSiskeudesData":
        result = writeSiskeudesData(args[0], args[1], args[2], args[3], args[4], args[5], args[6]);
        break;
      case "convertSimulationToRealBelanja":
        result = convertSimulationToRealBelanja(args[0], args[1], args[2], args[3], args[4], args[5]);
        break;
      case "updateProfilDesa":
        result = updateProfilDesa(args[0], args[1], args[2]);
        break;
      case "createNewFiscalYear":
        result = createNewFiscalYear(args[0], args[1], args[2], args[3]);
        break;
      case "publishFiscalYear":
        result = publishFiscalYear(args[0], args[1], args[2]);
        break;
      case "toggleLockFiscalYear":
        result = toggleLockFiscalYear(args[0], args[1], args[2]);
        break;
      case "deleteFiscalYear":
        result = deleteFiscalYear(args[0], args[1], args[2]);
        break;
      case "importSimpleExcelYear":
        result = importSimpleExcelYear(args[0], args[1], args[2], args[3]);
        break;
      case "ak_getTransactions":
        result = ak_getTransactions(args[0]);
        break;
      case "ak_addTransaction":
        result = ak_addTransaction(args[0]);
        break;
      case "ak_editTransaction":
        result = ak_editTransaction(args[0]);
        break;
      case "ak_deleteTransaction":
        result = ak_deleteTransaction(args[0]);
        break;
      case "ak_toggleStatus":
        result = ak_toggleStatus(args[0]);
        break;
      case "generateGoogleDocDatabase":
        result = generateGoogleDocDatabase(args[0], args[1]);
        break;
      default:
        throw new Error("Aksi backend '" + action + "' tidak didukung atau tidak ditemukan.");
    }
    
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: "Terjadi kesalahan di Server Apps Script: " + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Mengubah status realisasi Arus Kas (Lunas <=> Hutang)
 */
function ak_toggleStatus(id) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    assertActiveYearUnlocked(getSpreadsheet(), "Transaksi");
    const sheet = ak_getSpreadsheet();
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(id)) {
        const range = sheet.getRange(i + 1, 11); // Kolom ke-11 (K) adalah status
        const currentStatus = String(data[i][10] || "");
        const newStatus = currentStatus === "lunas" ? "hutang" : "lunas";
        range.setValue(newStatus);
        SpreadsheetApp.flush();
        clearSheetCache("Transaksi");
        return ak_getTransactions();
      }
    }
    throw new Error("Transaksi dengan ID " + id + " tidak ditemukan.");
  } catch (e) {
    throw new Error("Gagal mengubah status transaksi Arus Kas: " + e.toString());
  } finally {
    lock.releaseLock();
  }
}

// =========================================================
// MANAJEMEN MULTI-TAHUN ANGGARAN & SINKRONISASI WEBSITE DESA
// =========================================================

function getArchiveSheetName(baseName, tahun) {
  return baseName + "_" + String(tahun).trim();
}

function resolveSheetNameForYear(baseName, requestedYear, activeYear) {
  if (!requestedYear || String(requestedYear).trim() === "" || String(requestedYear).trim() === String(activeYear).trim()) {
    return baseName;
  }
  return getArchiveSheetName(baseName, requestedYear);
}

function getProfilKeyValue(ss, key, fallback) {
  const sheet = ss.getSheetByName("profil_desa");
  if (!sheet) return fallback;
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(key)) {
      return rows[i][1] !== undefined && rows[i][1] !== "" ? String(rows[i][1]) : fallback;
    }
  }
  return fallback;
}

function setProfilKeyValue(ss, key, value) {
  const sheet = ss.getSheetByName("profil_desa");
  if (!sheet) return;
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(key)) {
      sheet.getRange(i + 1, 2).setValue(value);
      clearSheetCache("profil_desa");
      return;
    }
  }
  sheet.appendRow([key, value]);
  clearSheetCache("profil_desa");
}

function copySheetValues(srcSheet, dstSheet, fallbackHeaders) {
  dstSheet.clearContents();
  if (srcSheet && srcSheet.getLastRow() > 0 && srcSheet.getLastColumn() > 0) {
    const values = srcSheet.getDataRange().getValues();
    if (values.length > 0 && values[0].length > 0) {
      dstSheet.getRange(1, 1, values.length, values[0].length).setValues(values);
      return;
    }
  }
  if (fallbackHeaders && fallbackHeaders.length > 0) {
    dstSheet.getRange(1, 1, 1, fallbackHeaders.length).setValues([fallbackHeaders]);
  }
}

function ensureTahunRegistry(ss) {
  let sheet = ss.getSheetByName(REGISTRY_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(REGISTRY_SHEET_NAME);
    sheet.appendRow(["tahun", "status", "locked", "createdAt", "keterangan"]);
    try { sheet.hideSheet(); } catch (e) {}
  }

  let rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) {
    const initialYear = getProfilKeyValue(ss, "tahun_anggaran", DEFAULT_FISCAL_YEAR);
    const todayStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    sheet.appendRow([initialYear, "aktif", "false", todayStr, "Tahun Anggaran Berjalan"]);
    setProfilKeyValue(ss, "tahun_anggaran", initialYear);
    rows = sheet.getDataRange().getValues();
  }

  const years = [];
  let activeYear = "";
  for (let i = 1; i < rows.length; i++) {
    const t = String(rows[i][0] || "").trim();
    if (!t) continue;
    const status = String(rows[i][1] || "arsip").trim().toLowerCase();
    const locked = String(rows[i][2] || "false").trim().toLowerCase() === "true";
    let createdAt = rows[i][3];
    if (createdAt instanceof Date) {
      createdAt = Utilities.formatDate(createdAt, Session.getScriptTimeZone(), "yyyy-MM-dd");
    } else {
      createdAt = String(createdAt || "");
    }
    const keterangan = String(rows[i][4] || "");
    if (status === "aktif" && !activeYear) {
      activeYear = t;
    }
    years.push({
      tahun: t,
      status: status,
      locked: locked,
      createdAt: createdAt,
      keterangan: keterangan
    });
  }

  if (!activeYear && years.length > 0) {
    activeYear = years[0].tahun;
    years[0].status = "aktif";
  }
  if (!activeYear) {
    activeYear = DEFAULT_FISCAL_YEAR;
  }

  // Pastikan profil_desa selalu selaras dengan tahun aktif untuk website desa
  const currentProfilYear = getProfilKeyValue(ss, "tahun_anggaran", "");
  if (currentProfilYear !== activeYear) {
    setProfilKeyValue(ss, "tahun_anggaran", activeYear);
  }

  years.sort((a, b) => Number(b.tahun) - Number(a.tahun));
  return { activeYear: activeYear, years: years };
}

function assertActiveYearUnlocked(ss, sheetName) {
  const reg = ensureTahunRegistry(ss);
  if (ANNUAL_SHEETS.indexOf(sheetName) === -1) return reg.activeYear;
  const activeMeta = reg.years.find(y => String(y.tahun) === String(reg.activeYear));
  if (activeMeta && activeMeta.locked) {
    throw new Error(
      "Tahun Anggaran " + reg.activeYear + " sedang dikunci (Read-Only). " +
      "Buka kunci terlebih dahulu di menu Manajemen Tahun Anggaran untuk mengubah data."
    );
  }
  return reg.activeYear;
}

// Pola baru 1 kolom 'tahun': tidak lagi membuat/menggandakan tab *_TAHUN
function snapshotActiveToArchive(ss, activeYear) {
  ANNUAL_SHEETS.forEach(baseName => {
    const sh = ss.getSheetByName(baseName);
    if (sh) ensureTahunColumn_(sh, activeYear);
  });
}

function restoreArchiveToActive(ss, targetYear) {
  // Tidak perlu copy sheet: data seluruh tahun sudah berada di 1 sheet dengan kolom 'tahun'
}

function clearAllFiscalCaches(yearsList) {
  const keys = [REGISTRY_SHEET_NAME];
  MASTER_SHEETS.forEach(n => keys.push(n));
  ANNUAL_SHEETS.forEach(n => keys.push(n));
  if (yearsList && yearsList.length > 0) {
    yearsList.forEach(y => {
      const yr = typeof y === "string" ? y : y.tahun;
      ANNUAL_SHEETS.forEach(n => keys.push(getArchiveSheetName(n, yr)));
    });
  }
  const cacheKeys = ["registry_meta_v1"];
  keys.forEach(k => {
    cacheKeys.push("sheet_data_" + k);
    cacheKeys.push("sh_v2_" + k);
  });
  try {
    const cache = CacheService.getScriptCache();
    cache.removeAll(cacheKeys);
    bumpCacheVersion_();
  } catch (e) {
    cacheKeys.forEach(k => {
      try { CacheService.getScriptCache().remove(k); } catch (err) {}
    });
    bumpCacheVersion_();
  }
}

const SILPA_MERGE_RULES = [
  {
    targetNama: "Silpa Alokasi Dana Desa",
    defaultCode: "SilpaADD",
    defaultRekening: "6.1.1.01",
    warna: "amber",
    matchNames: ["alokasi dana desa", "silpa alokasi dana desa", "silpa add"],
    matchCodes: ["add", "silpaadd", "silpa add"]
  },
  {
    targetNama: "Silpa Dana Desa",
    defaultCode: "SilpaDD",
    defaultRekening: "6.1.1.01",
    warna: "amber",
    matchNames: ["dana desa", "silpa dana desa", "silpa dd"],
    matchCodes: ["dd", "silpadd", "silpa dd"]
  },
  {
    targetNama: "Silpa Bagi Hasil Pajak Daerah",
    defaultCode: "SilpaBHPD",
    defaultRekening: "6.1.1.01",
    warna: "amber",
    matchNames: ["bagi hasil pajak daerah", "silpa bagi hasil pajak daerah", "pajak daerah", "silpa pajak daerah"],
    matchCodes: ["bhpd", "silpabhpd", "pajak"]
  },
  {
    targetNama: "Silpa Bagi Hasil Retribusi Daerah",
    defaultCode: "SilpaBHRD",
    defaultRekening: "6.1.1.01",
    warna: "amber",
    matchNames: ["bagi hasil retribusi daerah", "silpa bagi hasil retribusi daerah", "retribusi daerah", "silpa retribusi daerah"],
    matchCodes: ["bhrd", "silpabhrd", "retribusi"]
  },
  {
    targetNama: "Silpa Pendapatan Asli Desa",
    defaultCode: "SilpaPAD",
    defaultRekening: "6.1.1.01",
    warna: "amber",
    matchNames: [
      "kios desa",
      "tanah kas desa",
      "bagi hasil bumdesma",
      "bagi hasil bumdes",
      "pendapatan asli desa",
      "silpa pendapatan asli desa",
      "silpa pad"
    ],
    matchCodes: ["pad", "silpapad", "silpa pad", "kios", "tkd", "bumdesma", "bumdes"]
  },
  {
    targetNama: "SILPA LAIN-LAIN",
    defaultCode: "SilpaLain",
    defaultRekening: "6.1.1.01",
    warna: "amber",
    matchNames: ["bunga bank", "silpa lain lain", "silpa lain"],
    matchCodes: ["silpalain", "silpa lain"]
  }
];

function normalizeSumberName(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findExistingSumberByRule(oldSumberDana, rule) {
  const targetNorm = normalizeSumberName(rule.targetNama);
  const defaultCodeNorm = normalizeSumberName(rule.defaultCode);
  let found = oldSumberDana.find(s => normalizeSumberName(s.nama) === targetNorm);
  if (!found) {
    found = oldSumberDana.find(s => normalizeSumberName(s.code) === defaultCodeNorm);
  }
  return found || null;
}

function resolveSilpaTargetForSumber(sumber, oldSumberDana) {
  const normNama = normalizeSumberName(sumber.nama);
  const normCode = normalizeSumberName(sumber.code);

  // 1. Cek kecocokan persis terhadap tabel aturan penggabungan SiLPA
  for (let i = 0; i < SILPA_MERGE_RULES.length; i++) {
    const rule = SILPA_MERGE_RULES[i];
    const nameMatched = rule.matchNames.some(m => normNama === m || normNama.indexOf(m) !== -1);
    const codeMatched = rule.matchCodes.some(c => normCode === c);
    if (nameMatched || codeMatched) {
      const existing = findExistingSumberByRule(oldSumberDana, rule);
      if (existing) {
        return {
          targetCode: String(existing.code).trim(),
          targetNama: String(existing.nama || existing.code).trim(),
          kodeRekening: existing.kodeRekening || rule.defaultRekening,
          warna: existing.warna || rule.warna,
          existsInOld: true
        };
      }
      return {
        targetCode: rule.defaultCode,
        targetNama: rule.targetNama,
        kodeRekening: rule.defaultRekening,
        warna: rule.warna,
        existsInOld: false
      };
    }
  }

  // 2. Jika sumber dana sudah berlabel SiLPA custom, pertahankan ke dirinya sendiri
  if (normNama.indexOf("silpa") !== -1 || normCode.indexOf("silpa") !== -1) {
    return {
      targetCode: String(sumber.code).trim(),
      targetNama: String(sumber.nama || sumber.code).trim(),
      kodeRekening: sumber.kodeRekening || "6.1.1.01",
      warna: sumber.warna || "amber",
      existsInOld: true
    };
  }

  // 3. Cek apakah ada akun "Silpa <nama sumber>" di daftar sumber_dana
  const autoSilpaNorm = "silpa " + normNama;
  const autoExisting = oldSumberDana.find(s => normalizeSumberName(s.nama) === autoSilpaNorm);
  if (autoExisting) {
    return {
      targetCode: String(autoExisting.code).trim(),
      targetNama: String(autoExisting.nama || autoExisting.code).trim(),
      kodeRekening: autoExisting.kodeRekening || "6.1.1.01",
      warna: autoExisting.warna || "amber",
      existsInOld: true
    };
  }

  // 4. Fallback terakhir: gabungkan ke SILPA LAIN-LAIN
  const fallbackRule = SILPA_MERGE_RULES[SILPA_MERGE_RULES.length - 1];
  const fallbackExisting = findExistingSumberByRule(oldSumberDana, fallbackRule);
  if (fallbackExisting) {
    return {
      targetCode: String(fallbackExisting.code).trim(),
      targetNama: String(fallbackExisting.nama || fallbackExisting.code).trim(),
      kodeRekening: fallbackExisting.kodeRekening || fallbackRule.defaultRekening,
      warna: fallbackExisting.warna || fallbackRule.warna,
      existsInOld: true
    };
  }
  return {
    targetCode: fallbackRule.defaultCode,
    targetNama: fallbackRule.targetNama,
    kodeRekening: fallbackRule.defaultRekening,
    warna: fallbackRule.warna,
    existsInOld: false
  };
}

function buildSilpaCarryOverPlan(oldSumberDana, oldKegiatan, oldAnggaranMasuk, oldBelanja, oldPenyesuaian) {
  const kegiatanSumberMap = {};
  (oldKegiatan || []).forEach(k => {
    const id = String(k.id || "").trim();
    const sc = String(k.sumberCode || "").trim();
    if (id && sc) kegiatanSumberMap[id] = sc;
  });

  const masukPerSumber = {};
  (oldAnggaranMasuk || []).forEach(r => {
    const sc = String(r.sumberCode || "").trim();
    if (!sc) return;
    masukPerSumber[sc] = (masukPerSumber[sc] || 0) + (Number(r.jumlah) || 0);
  });

  const belanjaPerSumber = {};
  (oldBelanja || []).forEach(r => {
    const kid = String(r.kegiatanId || "").trim();
    const sc = kegiatanSumberMap[kid];
    if (!sc) return;
    belanjaPerSumber[sc] = (belanjaPerSumber[sc] || 0) + (Number(r.jumlah) || 0);
  });

  (oldPenyesuaian || []).forEach(p => {
    const sc = String(p.sumberCode || "").trim();
    if (!sc) return;
    const jml = Number(p.jumlah) || 0;
    const tp = String(p.tipe || "").toLowerCase();
    if (tp === "masuk") {
      masukPerSumber[sc] = (masukPerSumber[sc] || 0) + jml;
    } else if (tp === "potong") {
      belanjaPerSumber[sc] = (belanjaPerSumber[sc] || 0) + jml;
    }
  });

  const groupedMap = {};
  const orderedKeys = [];

  (oldSumberDana || []).forEach(s => {
    const codeStr = String(s.code || "").trim();
    if (!codeStr) return;
    const masuk = masukPerSumber[codeStr] || 0;
    const belanja = belanjaPerSumber[codeStr] || 0;
    const sisa = Math.max(0, masuk - belanja);
    if (sisa <= 0) return;

    const target = resolveSilpaTargetForSumber(s, oldSumberDana);
    const key = target.targetCode;
    if (!groupedMap[key]) {
      groupedMap[key] = {
        targetCode: target.targetCode,
        targetNama: target.targetNama,
        kodeRekening: target.kodeRekening,
        warna: target.warna,
        existsInOld: target.existsInOld,
        total: 0,
        sources: []
      };
      orderedKeys.push(key);
    }
    groupedMap[key].total += sisa;
    groupedMap[key].sources.push({
      code: codeStr,
      nama: String(s.nama || codeStr).trim(),
      sisa: sisa
    });
  });

  const items = orderedKeys.map(k => groupedMap[k]).filter(item => item.total > 0);
  const totalSilpa = items.reduce((acc, item) => acc + item.total, 0);
  return { items: items, totalSilpa: totalSilpa };
}

/**
 * Membuka Tahun Anggaran Baru (Tutup Buku — Pola 1 Kolom 'tahun' TANPA Menambah Sheet):
 * 1. Memastikan seluruh data tahun lama memiliki kolom 'tahun = oldYear' (tetap utuh di sheet yang sama)
 * 2. Menghitung & menggabungkan SiLPA per Sumber Dana (Dana Desa + SiLPA DD, ADD + SiLPA ADD, dll.)
 * 3. Menambahkan (append) baris sumber_dana & Saldo Awal SiLPA anggaran_masuk untuk tahun baru (tahun = cleanYear)
 * 4. Memperbarui daftar_tahun & profil_desa (Website Desa otomatis pindah ke tahun baru) + opsional kunci tahun lama
 */
function createNewFiscalYear(newYear, options, adminUsername, adminPassword) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    verifyAdmin(adminUsername, adminPassword);

    const cleanYear = String(newYear || "").trim();
    if (!/^\d{4}$/.test(cleanYear)) {
      throw new Error("Format Tahun Anggaran harus 4 digit angka (contoh: 2027).");
    }

    const opts = options || {};
    const carryOverSilpa = opts.carryOverSilpa !== false;
    const lockPreviousYear = opts.lockPreviousYear !== false;

    const ss = getSpreadsheet();
    const reg = ensureTahunRegistry(ss);
    if (reg.years.some(y => String(y.tahun) === cleanYear)) {
      throw new Error("Tahun Anggaran " + cleanYear + " sudah terdaftar di database.");
    }

    const oldYear = reg.activeYear;

    // 1. Pastikan semua sheet tahunan memiliki kolom 'tahun' (isi oldYear pada data lama jika belum ada)
    ANNUAL_SHEETS.forEach(baseName => {
      const sh = ss.getSheetByName(baseName);
      if (sh) ensureTahunColumn_(sh, oldYear);
    });

    // 2. Hitung SiLPA APBDes per Sumber Dana dari data tahun lama (tahun === oldYear) & gabungkan sesuai aturan SiLPA
    const oldSumberDana = filterRowsByYear_(getSheetData(ss.getSheetByName("sumber_dana")), oldYear);
    const oldKegiatan = filterRowsByYear_(getSheetData(ss.getSheetByName("kegiatan")), oldYear);
    const oldAnggaranMasuk = filterRowsByYear_(getSheetData(ss.getSheetByName("anggaran_masuk")), oldYear);
    const oldBelanja = filterRowsByYear_(getSheetData(ss.getSheetByName("belanja")), oldYear);
    const oldPenyesuaian = filterRowsByYear_(getSheetData(ss.getSheetByName("penyesuaian")), oldYear);

    const silpaPlan = buildSilpaCarryOverPlan(oldSumberDana, oldKegiatan, oldAnggaranMasuk, oldBelanja, oldPenyesuaian);
    const sisaSaldoOld = silpaPlan.totalSilpa;
    const silpaTargetTotals = {};
    silpaPlan.items.forEach(item => {
      silpaTargetTotals[item.targetCode] = item.total;
    });

    // 3. Tambahkan (BATCH APPEND) baris sumber_dana untuk tahun baru (1x write, data tahun lama utuh!)
    const sumberSheet = ss.getSheetByName("sumber_dana") || ss.insertSheet("sumber_dana");
    if (sumberSheet.getLastRow() === 0) {
      sumberSheet.getRange(1, 1, 1, ANNUAL_SHEET_HEADERS.sumber_dana.length).setValues([ANNUAL_SHEET_HEADERS.sumber_dana]);
    }
    const addedCodes = {};
    const newSumberPayloads = [];

    oldSumberDana.forEach(s => {
      const codeStr = String(s.code || "").trim();
      if (!codeStr || addedCodes[codeStr]) return;
      const target = (carryOverSilpa && silpaTargetTotals[codeStr]) ? silpaTargetTotals[codeStr] : 0;
      addedCodes[codeStr] = true;
      newSumberPayloads.push({
        code: codeStr,
        nama: s.nama || codeStr,
        kodeRekening: s.kodeRekening || "4.2.1.01",
        paguTarget: target,
        warna: s.warna || "emerald",
        tahun: cleanYear
      });
    });

    if (carryOverSilpa) {
      silpaPlan.items.forEach(item => {
        if (item.total > 0 && !addedCodes[item.targetCode]) {
          addedCodes[item.targetCode] = true;
          newSumberPayloads.push({
            code: item.targetCode,
            nama: item.targetNama,
            kodeRekening: item.kodeRekening || "6.1.1.01",
            paguTarget: item.total,
            warna: item.warna || "amber",
            tahun: cleanYear
          });
        }
      });
    }
    addRowsBatch_(sumberSheet, newSumberPayloads);

    // 4. Tambahkan (BATCH APPEND) Saldo Awal masing-masing SiLPA hasil penggabungan ke anggaran_masuk tahun baru
    const masukSheet = ss.getSheetByName("anggaran_masuk") || ss.insertSheet("anggaran_masuk");
    if (masukSheet.getLastRow() === 0) {
      masukSheet.getRange(1, 1, 1, ANNUAL_SHEET_HEADERS.anggaran_masuk.length).setValues([ANNUAL_SHEET_HEADERS.anggaran_masuk]);
    }
    if (carryOverSilpa && silpaPlan.items.length > 0) {
      const newMasukPayloads = silpaPlan.items.map((item, idx) => {
        const rincian = item.sources
          .map(src => src.nama + " (Rp " + src.sisa.toLocaleString("id-ID") + ")")
          .join(" + ");
        return {
          id: "in-silpa-" + cleanYear + "-" + (idx + 1),
          tanggal: cleanYear + "-01-01",
          sumberCode: item.targetCode,
          jumlah: item.total,
          keterangan: "Saldo Awal SiLPA TA " + oldYear + (rincian ? " — Gabungan: " + rincian : ""),
          tahun: cleanYear
        };
      });
      addRowsBatch_(masukSheet, newMasukPayloads);
    }

    // 5. Perbarui daftar_tahun (arsipkan tahun lama & aktifkan tahun baru)
    const regSheet = ss.getSheetByName(REGISTRY_SHEET_NAME);
    const regRows = regSheet.getDataRange().getValues();
    for (let i = 1; i < regRows.length; i++) {
      if (String(regRows[i][0]).trim() === String(oldYear)) {
        regSheet.getRange(i + 1, 2, 1, 4).setValues([[
          "arsip",
          lockPreviousYear ? "true" : "false",
          regRows[i][3] || "",
          "Arsip Tutup Buku TA " + oldYear
        ]]);
      }
    }
    const todayStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    regSheet.appendRow([cleanYear, "aktif", "false", todayStr, "Tahun Anggaran " + cleanYear]);

    // 6. Perbarui profil_desa tahun_anggaran
    setProfilKeyValue(ss, "tahun_anggaran", cleanYear);

    SpreadsheetApp.flush();
    clearAllFiscalCaches(reg.years.concat([{ tahun: cleanYear }]));

    // Kembalikan data awal tahun baru langsung dalam 1x respons agar frontend tidak perlu muat ulang 2x
    let initialData = null;
    try {
      initialData = getSiskeudesData(cleanYear, false);
    } catch (e) {}

    let msg = "Tahun Anggaran " + cleanYear + " berhasil dibuka & diaktifkan tanpa menambah tab sheet (Website Desa otomatis menampilkan TA " + cleanYear + ")!";
    if (carryOverSilpa && sisaSaldoOld > 0) {
      msg += " SiLPA sebesar Rp " + sisaSaldoOld.toLocaleString("id-ID") + " telah digabungkan otomatis ke " + silpaPlan.items.length + " akun SiLPA.";
    }
    return {
      status: "success",
      tahun_aktif: cleanYear,
      silpa: carryOverSilpa ? sisaSaldoOld : 0,
      silpa_rincian: carryOverSilpa ? silpaPlan.items : [],
      ak_saldo: 0,
      initial_data: initialData,
      message: msg
    };
  } catch (error) {
    return { status: "error", message: error.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mengganti Tahun Aktif Global (Publikasi ke Website Desa) — Instan tanpa copy/swap sheet!
 */
function publishFiscalYear(targetYear, adminUsername, adminPassword) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    verifyAdmin(adminUsername, adminPassword);

    const cleanTarget = String(targetYear || "").trim();
    const ss = getSpreadsheet();
    const reg = ensureTahunRegistry(ss);
    const targetMeta = reg.years.find(y => String(y.tahun) === cleanTarget);

    if (!targetMeta) {
      throw new Error("Tahun Anggaran " + cleanTarget + " tidak ditemukan di daftar tahun.");
    }

    const oldActive = reg.activeYear;
    if (String(oldActive) === cleanTarget) {
      return {
        status: "success",
        tahun_aktif: cleanTarget,
        message: "Tahun Anggaran " + cleanTarget + " sudah menjadi Tahun Aktif saat ini."
      };
    }

    // 1. Perbarui status di daftar_tahun (tanpa menyalin/menukar tab sheet!)
    const regSheet = ss.getSheetByName(REGISTRY_SHEET_NAME);
    const regRows = regSheet.getDataRange().getValues();
    for (let i = 1; i < regRows.length; i++) {
      const rowYr = String(regRows[i][0]).trim();
      if (rowYr === cleanTarget) {
        regSheet.getRange(i + 1, 2).setValue("aktif");
      } else if (rowYr === String(oldActive)) {
        regSheet.getRange(i + 1, 2).setValue("arsip");
      }
    }

    // 2. Perbarui profil_desa tahun_anggaran
    setProfilKeyValue(ss, "tahun_anggaran", cleanTarget);

    SpreadsheetApp.flush();
    clearAllFiscalCaches(reg.years);

    return {
      status: "success",
      tahun_aktif: cleanTarget,
      message: "Tahun Anggaran " + cleanTarget + " sekarang menjadi Tahun Aktif & tersinkronisasi ke Website Desa!"
    };
  } catch (error) {
    return { status: "error", message: error.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mengunci atau membuka kunci (Read-Only) sebuah Tahun Anggaran
 */
function toggleLockFiscalYear(targetYear, adminUsername, adminPassword) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    verifyAdmin(adminUsername, adminPassword);

    const cleanTarget = String(targetYear || "").trim();
    const ss = getSpreadsheet();
    const reg = ensureTahunRegistry(ss);
    const regSheet = ss.getSheetByName(REGISTRY_SHEET_NAME);
    const regRows = regSheet.getDataRange().getValues();

    let found = false;
    let newLocked = false;
    for (let i = 1; i < regRows.length; i++) {
      if (String(regRows[i][0]).trim() === cleanTarget) {
        const currentLocked = String(regRows[i][2]).trim().toLowerCase() === "true";
        newLocked = !currentLocked;
        regSheet.getRange(i + 1, 3).setValue(newLocked ? "true" : "false");
        found = true;
        break;
      }
    }

    if (!found) {
      throw new Error("Tahun Anggaran " + cleanTarget + " tidak ditemukan.");
    }

    SpreadsheetApp.flush();
    clearAllFiscalCaches(reg.years);

    return {
      status: "success",
      tahun: cleanTarget,
      locked: newLocked,
      message: newLocked
        ? "Tahun Anggaran " + cleanTarget + " berhasil DIKUNCI (Mode Arsip Read-Only)."
        : "Kunci Tahun Anggaran " + cleanTarget + " berhasil DIBUKA."
    };
  } catch (error) {
    return { status: "error", message: error.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Menghapus Tahun Anggaran arsip beserta seluruh tab arsipnya secara permanen.
 * Dilarang menghapus Tahun Aktif (yang sedang tampil di Website Desa) atau satu-satunya tahun tersisa.
 */
function deleteFiscalYear(targetYear, adminUsername, adminPassword) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    verifyAdmin(adminUsername, adminPassword);

    const cleanTarget = String(targetYear || "").trim();
    const ss = getSpreadsheet();
    const reg = ensureTahunRegistry(ss);

    const exists = reg.years.some(y => String(y.tahun) === cleanTarget);
    if (!exists) {
      throw new Error("Tahun Anggaran " + cleanTarget + " tidak ditemukan di database.");
    }
    if (String(reg.activeYear) === cleanTarget) {
      throw new Error(
        "Tidak dapat menghapus Tahun Anggaran " + cleanTarget + " karena sedang berstatus AKTIF (ditampilkan di Website Desa). " +
        "Publikasikan tahun lain terlebih dahulu jika ingin menghapus tahun ini."
      );
    }
    if (reg.years.length <= 1) {
      throw new Error("Tidak dapat menghapus satu-satunya Tahun Anggaran yang tersisa.");
    }

    // 1. Hapus seluruh baris milik tahun target dari 6 sheet tahunan (berdasarkan kolom 'tahun')
    ANNUAL_SHEETS.forEach(baseName => {
      const sh = ss.getSheetByName(baseName);
      if (sh && sh.getLastRow() > 1) {
        const rows = sh.getDataRange().getValues();
        const headers = rows[0];
        const tahunIdx = headers.indexOf("tahun");
        if (tahunIdx !== -1) {
          for (let r = rows.length - 1; r >= 1; r--) {
            if (rowMatchesYear_(rows[r][tahunIdx], cleanTarget)) {
              sh.deleteRow(r + 1);
            }
          }
        }
      }
      // Bersihkan pula tab arsip lama (*_TAHUN) jika masih ada sisa legacy
      const archSheet = ss.getSheetByName(getArchiveSheetName(baseName, cleanTarget));
      if (archSheet) {
        ss.deleteSheet(archSheet);
      }
    });

    // 2. Hapus baris tahun target dari daftar_tahun
    const regSheet = ss.getSheetByName(REGISTRY_SHEET_NAME);
    const regRows = regSheet.getDataRange().getValues();
    for (let i = regRows.length - 1; i >= 1; i--) {
      if (String(regRows[i][0]).trim() === cleanTarget) {
        regSheet.deleteRow(i + 1);
      }
    }

    SpreadsheetApp.flush();
    clearAllFiscalCaches(reg.years);

    return {
      status: "success",
      deleted_year: cleanTarget,
      message: "Tahun Anggaran " + cleanTarget + " beserta seluruh data arsipnya berhasil dihapus permanen."
    };
  } catch (error) {
    return { status: "error", message: error.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Helper internal: ganti hanya baris pada tahun target secara 1x batch setValues
 * (baris tahun lain tetap utuh 100%, format kolom kode tetap teks '@')
 */
function replaceYearRowsBatch_(sheet, fallbackHeaders, cleanYear, newPayloads, keepExistingPredicate) {
  let lastRow = sheet.getLastRow();
  let lastCol = sheet.getLastColumn();
  if (lastRow === 0 || lastCol === 0) {
    sheet.getRange(1, 1, 1, fallbackHeaders.length).setValues([fallbackHeaders]);
    lastRow = 1;
    lastCol = fallbackHeaders.length;
  }
  ensureTahunColumn_(sheet, DEFAULT_FISCAL_YEAR);
  lastRow = sheet.getLastRow();
  lastCol = sheet.getLastColumn();

  const allValues = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  const headers = allValues[0].map(h => String(h || "").trim());
  const tahunIdx = headers.indexOf("tahun");

  const keptOtherYears = [];
  const keptProtectedSameYear = [];

  for (let i = 1; i < allValues.length; i++) {
    const rawRow = allValues[i];
    const isSameYear = tahunIdx !== -1 && rowMatchesYear_(rawRow[tahunIdx], cleanYear);
    if (!isSameYear) {
      // Pastikan kolom teks pada tahun lain tidak berubah menjadi Date
      const cleanOther = rawRow.map((val, cIdx) => {
        const h = headers[cIdx];
        if (val instanceof Date && isTextCodeHeader_(h)) return recoverCodeFromDate_(val);
        if ((isTextCodeHeader_(h) || h === "tahun") && val !== "" && val !== null && val !== undefined) return String(val);
        return val;
      });
      keptOtherYears.push(cleanOther);
    } else if (typeof keepExistingPredicate === "function" && keepExistingPredicate(rawRow, headers)) {
      const cleanSame = rawRow.map((val, cIdx) => {
        const h = headers[cIdx];
        if (val instanceof Date && isTextCodeHeader_(h)) return recoverCodeFromDate_(val);
        if ((isTextCodeHeader_(h) || h === "tahun") && val !== "" && val !== null && val !== undefined) return String(val);
        return val;
      });
      keptProtectedSameYear.push(cleanSame);
    }
  }

  const incomingRows = (newPayloads || []).map(obj => headers.map(h => {
    const v = obj[h] !== undefined && obj[h] !== null ? obj[h] : "";
    if ((isTextCodeHeader_(h) || h === "tahun") && v !== "") return String(v);
    return v;
  }));

  const finalRows = keptOtherYears.concat(incomingRows).concat(keptProtectedSameYear);

  // Bersihkan seluruh baris data lama (mulai baris 2) lalu tulis sekaligus dalam 1x setValues
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, headers.length).clearContent();
  }

  if (finalRows.length > 0) {
    headers.forEach((h, cIdx) => {
      if (isTextCodeHeader_(h) || h === "tahun") {
        sheet.getRange(2, cIdx + 1, finalRows.length, 1).setNumberFormat("@");
      }
    });
    sheet.getRange(2, 1, finalRows.length, headers.length).setValues(finalRows);
  }

  return {
    writtenCount: incomingRows.length + keptProtectedSameYear.length,
    protectedPreservedCount: keptProtectedSameYear.length
  };
}

/**
 * Import Excel Simpel 2-Sheet (Sumber Dana + Kegiatan) untuk 1 Tahun Anggaran secara 1x Batch.
 * - TIDAK menyentuh sheet transaksi (anggaran_masuk, belanja, penyesuaian, arus_kas).
 * - TIDAK menyentuh tahun anggaran lain.
 * - Secara otomatis melindungi kegiatan yang sudah memiliki SPP agar tidak terputus.
 */
function importSimpleExcelYear(targetYear, payloadObj, adminUsername, adminPassword) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    verifyAdmin(adminUsername, adminPassword);

    const cleanYear = String(targetYear || "").trim();
    if (!/^\d{4}$/.test(cleanYear)) {
      throw new Error("Tahun Anggaran target tidak valid.");
    }

    const ss = getSpreadsheet();
    const reg = ensureTahunRegistry(ss);
    const meta = reg.years.find(y => String(y.tahun) === cleanYear);
    if (!meta) {
      throw new Error("Tahun Anggaran " + cleanYear + " belum terdaftar di database.");
    }
    if (String(meta.locked).toLowerCase() === "true") {
      throw new Error("Tahun Anggaran " + cleanYear + " sedang dikunci. Buka kunci terlebih dahulu sebelum Import Excel.");
    }

    const data = payloadObj || {};
    const sumberListIn = Array.isArray(data.sumberDana) ? data.sumberDana : [];
    const kegiatanListIn = Array.isArray(data.kegiatan) ? data.kegiatan : [];
    const newPelaksanaIn = Array.isArray(data.newPelaksana) ? data.newPelaksana : [];
    const includeTransactions = Boolean(data.includeTransactions);
    const masukListIn = Array.isArray(data.anggaranMasuk) ? data.anggaranMasuk : [];
    const belanjaListIn = Array.isArray(data.belanja) ? data.belanja : [];
    const penyListIn = Array.isArray(data.penyesuaian) ? data.penyesuaian : [];

    if (sumberListIn.length === 0 && kegiatanListIn.length === 0 && !includeTransactions) {
      throw new Error("File Excel tidak memiliki baris Sumber Dana maupun Kegiatan untuk di-import.");
    }

    // 1. Daftarkan Pelaksana (PKA) baru secara otomatis bila ada nama PKA baru di Excel
    let addedPkaCount = 0;
    if (newPelaksanaIn.length > 0) {
      const pkaSheet = ss.getSheetByName("pelaksana") || ss.insertSheet("pelaksana");
      if (pkaSheet.getLastRow() === 0) {
        pkaSheet.getRange(1, 1, 1, 3).setValues([["id", "nama", "jabatan"]]);
      }
      const existingPkas = getSheetData(pkaSheet);
      const existingIds = {};
      const existingNames = {};
      existingPkas.forEach(p => {
        if (p.id) existingIds[String(p.id).trim()] = true;
        if (p.nama) existingNames[String(p.nama).trim().toLowerCase()] = true;
      });
      const toInsertPka = newPelaksanaIn.filter(p => {
        const nm = String(p.nama || "").trim().toLowerCase();
        const pid = String(p.id || "").trim();
        if (!nm || !pid || existingIds[pid] || existingNames[nm]) return false;
        existingIds[pid] = true;
        existingNames[nm] = true;
        return true;
      });
      if (toInsertPka.length > 0) {
        addRowsBatch_(pkaSheet, toInsertPka);
        addedPkaCount = toInsertPka.length;
      }
    }

    // 2. Kumpulkan ID kegiatan yang sudah memiliki transaksi SPP / Penyesuaian di tahun target (wajib dilindungi)
    const protectedKegIds = {};
    const belanjaSheet = ss.getSheetByName("belanja");
    if (belanjaSheet) {
      filterRowsByYear_(getSheetData(belanjaSheet), cleanYear).forEach(b => {
        if (b && b.kegiatanId) protectedKegIds[String(b.kegiatanId).trim()] = true;
      });
    }
    const penySheet = ss.getSheetByName("penyesuaian");
    if (penySheet) {
      filterRowsByYear_(getSheetData(penySheet), cleanYear).forEach(p => {
        if (p && p.kegiatanId && String(p.tipe || "").toLowerCase() === "potong") {
          protectedKegIds[String(p.kegiatanId).trim()] = true;
        }
      });
    }

    // 3. Batch Replace Sumber Dana khusus tahun target (bila ada di Excel)
    let sumberWritten = 0;
    if (sumberListIn.length > 0) {
      const sumberSheet = ss.getSheetByName("sumber_dana") || ss.insertSheet("sumber_dana");
      const cleanSumbers = sumberListIn.map(s => ({
        code: String(s.code || "").trim(),
        nama: String(s.nama || s.code || "").trim(),
        kodeRekening: String(s.kodeRekening || "04.02.01").trim(),
        paguTarget: Number(s.paguTarget || 0),
        warna: String(s.warna || "emerald").trim(),
        tahun: cleanYear
      })).filter(s => s.code !== "");

      const resS = replaceYearRowsBatch_(
        sumberSheet,
        ANNUAL_SHEET_HEADERS.sumber_dana,
        cleanYear,
        cleanSumbers,
        null
      );
      sumberWritten = resS.writtenCount;
    }

    // 4. Batch Replace Kegiatan khusus tahun target (dengan proteksi otomatis kegiatan yang sudah ada SPP)
    let kegWritten = 0;
    let protectedPreserved = 0;
    if (kegiatanListIn.length > 0) {
      const kegSheet = ss.getSheetByName("kegiatan") || ss.insertSheet("kegiatan");
      const incomingIdSet = {};
      const cleanKegs = kegiatanListIn.map((k, idx) => {
        const kid = String(k.id || ("keg-" + cleanYear + String(idx + 1).padStart(4, "0"))).trim();
        incomingIdSet[kid] = true;
        return {
          id: kid,
          code: String(k.code || "").trim(),
          nama: String(k.nama || "").trim(),
          bidangId: String(k.bidangId || "bid-1").trim(),
          sumberCode: String(k.sumberCode || "").trim(),
          kodeRekeningId: String(k.kodeRekeningId || "").trim(),
          pagu: Number(k.pagu || 0),
          pelaksanaId: String(k.pelaksanaId || "").trim(),
          bulanMulai: String(k.bulanMulai || "").trim().toLowerCase(),
          bulanSelesai: String(k.bulanSelesai || "").trim().toLowerCase(),
          tahun: cleanYear
        };
      }).filter(k => k.nama !== "");

      const resK = replaceYearRowsBatch_(
        kegSheet,
        ANNUAL_SHEET_HEADERS.kegiatan,
        cleanYear,
        cleanKegs,
        includeTransactions ? null : (rawRow, headers) => {
          const idIdx = headers.indexOf("id");
          const oldId = idIdx !== -1 ? String(rawRow[idIdx] || "").trim() : "";
          return Boolean(oldId && protectedKegIds[oldId] && !incomingIdSet[oldId]);
        }
      );
      kegWritten = resK.writtenCount;
      protectedPreserved = resK.protectedPreservedCount;
    }

    // 5. Opsional Restore Transaksi (Hanya jika user sengaja mencentang includeTransactions)
    let masukWritten = 0;
    let belanjaWritten = 0;
    let penyWritten = 0;
    if (includeTransactions) {
      const masukSheet = ss.getSheetByName("anggaran_masuk") || ss.insertSheet("anggaran_masuk");
      const cleanMasuk = masukListIn.map((m, idx) => ({
        id: String(m.id || ("in-" + cleanYear + "-" + (idx + 1))).trim(),
        tanggal: String(m.tanggal || (cleanYear + "-01-01")).trim(),
        sumberCode: String(m.sumberCode || "").trim(),
        jumlah: Number(m.jumlah || 0),
        keterangan: String(m.keterangan || "").trim(),
        tahun: cleanYear
      })).filter(m => m.sumberCode !== "");
      masukWritten = replaceYearRowsBatch_(masukSheet, ANNUAL_SHEET_HEADERS.anggaran_masuk, cleanYear, cleanMasuk, null).writtenCount;

      const belSheet = ss.getSheetByName("belanja") || ss.insertSheet("belanja");
      const cleanBel = belanjaListIn.map((b, idx) => ({
        id: String(b.id || ("bel-" + cleanYear + "-" + (idx + 1))).trim(),
        nomorSpp: String(b.nomorSpp || ("SPP-" + (idx + 1))).trim(),
        tanggal: String(b.tanggal || (cleanYear + "-01-01")).trim(),
        kegiatanId: String(b.kegiatanId || "").trim(),
        jumlah: Number(b.jumlah || 0),
        keterangan: String(b.keterangan || "").trim(),
        penerima: String(b.penerima || "").trim(),
        tahun: cleanYear
      }));
      belanjaWritten = replaceYearRowsBatch_(belSheet, ANNUAL_SHEET_HEADERS.belanja, cleanYear, cleanBel, null).writtenCount;

      const pSheet = ss.getSheetByName("penyesuaian") || ss.insertSheet("penyesuaian");
      const cleanPeny = penyListIn.map((p, idx) => ({
        id: String(p.id || ("peny-" + cleanYear + "-" + (idx + 1))).trim(),
        tanggal: String(p.tanggal || (cleanYear + "-01-01")).trim(),
        tipe: String(p.tipe || "potong").trim().toLowerCase(),
        sumberCode: String(p.sumberCode || "").trim(),
        kegiatanId: String(p.kegiatanId || "").trim(),
        jumlah: Number(p.jumlah || 0),
        keterangan: String(p.keterangan || "").trim(),
        nomorBukti: String(p.nomorBukti || "").trim(),
        tahun: cleanYear
      }));
      penyWritten = replaceYearRowsBatch_(pSheet, ANNUAL_SHEET_HEADERS.penyesuaian, cleanYear, cleanPeny, null).writtenCount;
    }

    SpreadsheetApp.flush();
    clearAllFiscalCaches(reg.years);

    let initialData = null;
    try {
      initialData = getSiskeudesData(cleanYear, false);
    } catch (e) {}

    let msg = "Import Excel TA " + cleanYear + " berhasil! (" + sumberWritten + " Sumber Dana, " + kegWritten + " Kegiatan";
    if (includeTransactions) msg += ", " + masukWritten + " Kas Masuk, " + belanjaWritten + " SPP, " + penyWritten + " Penyesuaian";
    if (addedPkaCount > 0) msg += ", +" + addedPkaCount + " PKA baru";
    if (protectedPreserved > 0) msg += ", " + protectedPreserved + " kegiatan ber-SPP dipertahankan aman";
    msg += ").";

    return {
      status: "success",
      tahun: cleanYear,
      sumber_count: sumberWritten,
      kegiatan_count: kegWritten,
      masuk_count: masukWritten,
      belanja_count: belanjaWritten,
      penyesuaian_count: penyWritten,
      new_pka_count: addedPkaCount,
      protected_preserved_count: protectedPreserved,
      initial_data: initialData,
      message: msg
    };
  } catch (error) {
    return { status: "error", message: error.toString() };
  } finally {
    lock.releaseLock();
  }
}