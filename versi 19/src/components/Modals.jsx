import React, { useState, useMemo, useEffect } from 'react';
import { ElegantDropdown } from './ElegantDropdown';
import {
  SISKEUDES_BIDANG,
  SISKEUDES_SUB_BIDANG,
  SISKEUDES_KEGIATAN_PARAMS,
  normalizeSiskeudesCode,
  extractBidangCode,
  extractSubBidangCode,
  getParamKegiatanInfo
} from '../data/siskeudesParameters';

// 1. LOGIN ADMIN MODAL (ADAPTIF MENGIKUTI TEMA AKTIF: WARNA, GLASS, DARK MODE & BACKGROUND)
export const LoginModal = ({ show, onClose, onSubmit, username, setUsername, password, setPassword, profilDesa = null }) => {
  const [showPass, setShowPass] = useState(false);
  if (!show) return null;
  const namaDesa = profilDesa?.nama_desa || 'Desa';
  const logoDesa = profilDesa?.logo_desa || '';

  return (
    <div
      className="login-modal-backdrop fixed inset-0 flex justify-center items-center z-50 p-4 animate-fadeIn"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="login-modal-surface animate-modal-in rounded-2xl md:rounded-3xl max-w-sm w-full max-h-[92vh] overflow-y-auto overflow-hidden">
        {/* Header Mengikuti Warna Tema Aktif */}
        <div className="theme-modal-header text-white p-5 space-y-2 relative overflow-hidden">
          <div className="flex items-center gap-3 relative z-10">
            {logoDesa ? (
              <div className="w-10 h-10 rounded-xl bg-white/90 p-1 flex items-center justify-center shrink-0 shadow-sm">
                <img src={logoDesa} alt="Logo Desa" className="w-full h-full object-contain" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center shrink-0 text-lg">
                🔐
              </div>
            )}
            <div className="min-w-0">
              <h4 className="text-sm font-black uppercase tracking-wider truncate">
                Otorisasi Akses Admin
              </h4>
              <p className="text-[11px] text-white/85 font-semibold truncate">
                Siskeudes Digital &bull; Desa {namaDesa}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-white/80 font-medium leading-snug relative z-10">
            Masukkan akun administrator untuk mengaktifkan fitur kelola data, penyesuaian, dan pengaturan tema.
          </p>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4 text-xs font-semibold">
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Username Admin
              </label>
              <input
                type="text"
                required
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="login-input w-full px-3 py-2.5 border border-slate-200 rounded-xl font-bold bg-white/80 text-slate-800 text-xs transition-all"
                placeholder="Masukkan username admin..."
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Password Admin
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="login-input w-full px-3 py-2.5 pr-10 border border-slate-200 rounded-xl font-bold bg-white/80 text-slate-800 text-xs transition-all"
                  placeholder="Masukkan password admin..."
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs px-1"
                  title={showPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end items-center gap-2 pt-3 border-t border-slate-200/70">
            <button
              type="button"
              onClick={onClose}
              className="login-cancel-btn font-bold px-3.5 py-2.5 rounded-xl transition-all text-xs"
            >
              Kembali
            </button>
            <button
              type="submit"
              className="theme-primary-btn font-extrabold px-5 py-2.5 rounded-xl text-xs"
            >
              Masuk Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 2. SUMBER DANA MODAL
export const SumberDanaModal = ({ show, onClose, onSubmit, newSumber, setNewSumber, isEditing }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4">
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-md w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="theme-modal-header text-white p-4 sm:p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Sumber Dana" : "Tambah Sumber Dana"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Konfigurasi target penerimaan pagu APBDes dan kode akun rekening pembantu.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kode Akun</label>
              <input
                type="text"
                required
                value={newSumber.code}
                onChange={(e) => setNewSumber({ ...newSumber, code: e.target.value })}
                className="w-full p-2 border rounded-xl bg-slate-50 focus:bg-white text-xs uppercase"
                placeholder="Contoh: DD, ADD"
              />
              {isEditing !== null && (
                <p className="text-[9.5px] text-emerald-700 font-semibold mt-1">
                  Otomatis memperbarui relasi di Kegiatan &amp; Kas Masuk.
                </p>
              )}
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Skema Warna UI</label>
              <select
                value={newSumber.warna}
                onChange={(e) => setNewSumber({ ...newSumber, warna: e.target.value })}
                className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
              >
                <option value="emerald">Hijau (Emerald)</option>
                <option value="blue">Biru</option>
                <option value="amber">Kuning (Amber)</option>
                <option value="purple">Ungu</option>
                <option value="rose">Merah (Rose)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nama Anggaran Pendapatan</label>
            <input
              type="text"
              required
              value={newSumber.nama}
              onChange={(e) => setNewSumber({ ...newSumber, nama: e.target.value })}
              className="w-full p-2 border rounded-xl focus:bg-white text-xs"
              placeholder="Contoh: Dana Desa (DD) APBN"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kode Rekening Siskeudes</label>
              <input
                type="text"
                required
                value={newSumber.kodeRekening}
                onChange={(e) => setNewSumber({ ...newSumber, kodeRekening: e.target.value })}
                className="w-full p-2 border rounded-xl focus:bg-white text-xs font-mono"
                placeholder="4.2.1.01"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Target Pagu APBDes</label>
              <input
                type="number"
                required
                value={newSumber.paguTarget}
                onChange={(e) => setNewSumber({ ...newSumber, paguTarget: e.target.value })}
                className="w-full p-2 border rounded-xl focus:bg-white text-xs text-right font-bold"
                placeholder="Rp"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-605 font-bold px-3 py-2 rounded-xl transition-all"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm transition-all"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 3. KLASIFIKASI BIDANG MODAL
export const BidangModal = ({ show, onClose, onSubmit, newBidang, setNewBidang, isEditing }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4">
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-sm w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="theme-modal-header text-white p-4 sm:p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Bidang" : "Tambah Bidang Pembangunan"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Tentukan kode klasifikasi utama bidang pemerintahan desa.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kode Bidang</label>
            <input
              type="text"
              required
              value={newBidang.code}
              onChange={(e) => setNewBidang({ ...newBidang, code: e.target.value })}
              className="w-full p-2.5 border rounded-xl focus:bg-white text-xs font-mono"
              placeholder="Contoh: 01, 02"
            />
          </div>
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nama Bidang Klasifikasi</label>
            <input
              type="text"
              required
              value={newBidang.nama}
              onChange={(e) => setNewBidang({ ...newBidang, nama: e.target.value })}
              className="w-full p-2.5 border rounded-xl focus:bg-white text-xs"
              placeholder="Contoh: Bidang Pelaksanaan Pembangunan Desa"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-655 text-slate-600 font-bold px-3 py-2 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 4. REKENING BELANJA MODAL
export const KodeRekeningModal = ({ show, onClose, onSubmit, newRekening, setNewRekening, isEditing, bidangList }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4">
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-sm w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="theme-modal-header text-white p-4 sm:p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Kode Rekening" : "Tambah Kode Rekening"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Petakan sub-rekening pos belanja di bawah urusan bidang terkait.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Hubungkan ke Urusan Bidang</label>
            <select
              value={newRekening.bidangId}
              onChange={(e) => setNewRekening({ ...newRekening, bidangId: e.target.value })}
              className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
            >
              {bidangList.map(b => <option key={b.id} value={b.id}>{b.code} - {b.nama}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kode Rekening Pos Belanja</label>
            <input
              type="text"
              required
              value={newRekening.code}
              onChange={(e) => setNewRekening({ ...newRekening, code: e.target.value })}
              className="w-full p-2.5 border rounded-xl focus:bg-white text-xs font-mono"
              placeholder="Contoh: 5.2.1.01"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nama Urusan Belanja / Belanja Detail</label>
            <input
              type="text"
              required
              value={newRekening.nama}
              onChange={(e) => setNewRekening({ ...newRekening, nama: e.target.value })}
              className="w-full p-2.5 border rounded-xl focus:bg-white text-xs"
              placeholder="Contoh: Belanja Pengerasan Jalan Lingkungan"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-655 text-slate-600 font-bold px-3 py-2 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 5. PELAKSANA KEGIATAN MODAL
export const PelaksanaModal = ({ show, onClose, onSubmit, newPelaksana, setNewPelaksana, isEditing }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4">
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-sm w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="theme-modal-header text-white p-4 sm:p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Pelaksana (PKA)" : "Tambah Pelaksana (PKA)"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Kelola penugasan pejabat teknis pengelola anggaran desa.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nama Lengkap Aparatur / Pejabat</label>
            <input
              type="text"
              required
              value={newPelaksana.nama}
              onChange={(e) => setNewPelaksana({ ...newPelaksana, nama: e.target.value })}
              className="w-full p-2.5 border rounded-xl focus:bg-white text-xs"
              placeholder="Contoh: Joko Susilo, S.E."
            />
          </div>
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Jabatan Fungsional Teknis</label>
            <input
              type="text"
              required
              value={newPelaksana.jabatan}
              onChange={(e) => setNewPelaksana({ ...newPelaksana, jabatan: e.target.value })}
              className="w-full p-2.5 border rounded-xl focus:bg-white text-xs"
              placeholder="Contoh: Kasi Kesejahteraan Rakyat"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-655 text-slate-600 font-bold px-3 py-2 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 6. CATAT ANGGARAN MASUK MODAL
export const AnggaranMasukModal = ({ show, onClose, onSubmit, newAnggaranMasuk, setNewAnggaranMasuk, isEditing, sumberDanaList }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4">
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-sm w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="theme-modal-header text-white p-4 sm:p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Ubah Mutasi Masuk" : "Catat Kas Masuk Baru"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Bukukan transaksi pencairan dana nyata ke rekening kas desa.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Tanggal Transaksi</label>
              <input
                type="date"
                required
                value={newAnggaranMasuk.tanggal}
                onChange={(e) => setNewAnggaranMasuk({ ...newAnggaranMasuk, tanggal: e.target.value })}
                className="w-full p-2 border rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Sumber Anggaran</label>
              <select
                value={newAnggaranMasuk.sumberCode}
                onChange={(e) => setNewAnggaranMasuk({ ...newAnggaranMasuk, sumberCode: e.target.value })}
                className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
              >
                {sumberDanaList.map(s => <option key={s.code} value={s.code}>{s.code} - {s.nama}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nominal Kas yang Cair (Rp)</label>
            <input
              type="number"
              required
              value={newAnggaranMasuk.jumlah}
              onChange={(e) => setNewAnggaranMasuk({ ...newAnggaranMasuk, jumlah: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-xs text-right font-black"
              placeholder="Rp"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Keterangan / Bukti Transaksi</label>
            <textarea
              required
              value={newAnggaranMasuk.keterangan}
              onChange={(e) => setNewAnggaranMasuk({ ...newAnggaranMasuk, keterangan: e.target.value })}
              placeholder="Contoh: Pencairan Dana Desa Tahap I s/d No Bukti SP2D-0192"
              rows={2.5}
              className="w-full p-2.5 border rounded-xl text-xs font-semibold"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-655 text-slate-605 font-bold px-3 py-2 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm"
            >
              Buku Kas Masuk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 7. BUAT KEGIATAN BARU MODAL (TERINTEGRASI PARAMETER RESMI SISKEUDES: BIDANG -> SUB BIDANG -> KEGIATAN)
export const KegiatanModal = ({
  show,
  onClose,
  onSubmit,
  newKegiatan,
  setNewKegiatan,
  isEditing,
  bidangList,
  kodeRekeningList,
  pelaksanaList,
  sumberDanaList,
  BULAN_LIST,
  mergedSubBidangs = SISKEUDES_SUB_BIDANG,
  mergedKegiatanParams = SISKEUDES_KEGIATAN_PARAMS,
  mergedKegiatanMap = null
}) => {
  const [selectedSubBidang, setSelectedSubBidang] = useState('');
  const [paramQuery, setParamQuery] = useState('');
  const [showQuickResults, setShowQuickResults] = useState(false);
  const [lastAutoFilledNama, setLastAutoFilledNama] = useState('');

  // Sinkronkan Sub Bidang otomatis saat modal dibuka / kode berubah
  useEffect(() => {
    if (!show) return;
    setParamQuery('');
    setShowQuickResults(false);
    setLastAutoFilledNama('');
    const derivedSub = extractSubBidangCode(newKegiatan.code);
    if (derivedSub && mergedSubBidangs.some((sb) => sb.code === derivedSub)) {
      setSelectedSubBidang(derivedSub);
    } else {
      const selectedBidangObj = bidangList.find((b) => b.id === newKegiatan.bidangId);
      const bCode = extractBidangCode(selectedBidangObj?.code);
      const firstSub = mergedSubBidangs.find((sb) => sb.bidangCode === bCode);
      setSelectedSubBidang(firstSub ? firstSub.code : '');
    }
  }, [show, isEditing]);

  // Kode Bidang aktif berdasarkan bidangId terpilih
  const activeBidangCode = useMemo(() => {
    const obj = bidangList.find((b) => b.id === newKegiatan.bidangId);
    return extractBidangCode(obj?.code) || extractBidangCode(newKegiatan.code);
  }, [bidangList, newKegiatan.bidangId, newKegiatan.code]);

  // Sub Bidang sesuai Bidang aktif
  const subBidangOptions = useMemo(() => {
    if (!activeBidangCode) return mergedSubBidangs;
    const filtered = mergedSubBidangs.filter((sb) => sb.bidangCode === activeBidangCode);
    return filtered.length > 0 ? filtered : mergedSubBidangs;
  }, [activeBidangCode, mergedSubBidangs]);

  // Parameter Kegiatan sesuai Sub Bidang terpilih
  const kegiatanParamOptions = useMemo(() => {
    if (selectedSubBidang) {
      return mergedKegiatanParams.filter((k) => k.subBidangCode === selectedSubBidang);
    }
    if (activeBidangCode) {
      return mergedKegiatanParams.filter((k) => k.bidangCode === activeBidangCode);
    }
    return mergedKegiatanParams;
  }, [selectedSubBidang, activeBidangCode, mergedKegiatanParams]);

  // Pencarian cepat lintas seluruh parameter Siskeudes
  const quickSearchResults = useMemo(() => {
    const q = paramQuery.trim().toLowerCase();
    if (!q) return [];
    return mergedKegiatanParams.filter(
      (k) => k.code.toLowerCase().includes(q) || k.nama.toLowerCase().includes(q)
    ).slice(0, 12);
  }, [paramQuery, mergedKegiatanParams]);

  const applySiskeudesParam = (param) => {
    if (!param) return;
    // Cari bidangId yang kodenya cocok (misal '01', '02', ...)
    const matchedBidang = bidangList.find(
      (b) => extractBidangCode(b.code) === param.bidangCode
    );
    const nextBidangId = matchedBidang ? matchedBidang.id : newKegiatan.bidangId;
    setSelectedSubBidang(param.subBidangCode);

    // JANGAN ubah nama kegiatan yang sudah ada (saat edit maupun jika user sudah mengisi nama sendiri)
    const currentNama = String(newKegiatan.nama || '').trim();
    const shouldFillNama = !isEditing && (!currentNama || currentNama === lastAutoFilledNama);
    if (shouldFillNama) {
      setLastAutoFilledNama(param.nama);
    }

    setNewKegiatan({
      ...newKegiatan,
      bidangId: nextBidangId,
      code: param.code,
      nama: shouldFillNama ? param.nama : newKegiatan.nama
    });
    setParamQuery('');
    setShowQuickResults(false);
  };

  if (!show) return null;

  const matchedParamInfo = getParamKegiatanInfo(newKegiatan.code, mergedKegiatanMap);

  return (
    <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4">
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="theme-modal-header text-white p-4 sm:p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Rencana Kegiatan" : "Buat Rencana Kegiatan Baru"}
          </h4>
          <p className="text-[11px] text-white/80 font-semibold">
            Pilih dari Parameter Resmi Siskeudes Banyuwangi (Bidang &rarr; Sub Bidang &rarr; Kegiatan) atau isi manual.
          </p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          {/* PENCARIAN CEPAT 252 PARAMETER SISKEUDES */}
          <div className="relative bg-blue-50/75 border border-blue-200/80 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[10px] font-black text-blue-800 uppercase tracking-wider">
                🔍 Cari Cepat Parameter Siskeudes ({mergedKegiatanParams.length} Kegiatan)
              </label>
              {matchedParamInfo && (
                <span className="text-[9.5px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  ✓ Standar {matchedParamInfo.code}
                </span>
              )}
            </div>
            <input
              type="text"
              value={paramQuery}
              onFocus={() => setShowQuickResults(true)}
              onChange={(e) => {
                setParamQuery(e.target.value);
                setShowQuickResults(true);
              }}
              placeholder="Ketik kode/nama: misal 01.01, Siltap, Posyandu, Jalan, KDMP..."
              className="w-full px-3 py-2 border border-blue-200 rounded-xl bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {showQuickResults && quickSearchResults.length > 0 && (
              <div className="absolute left-3 right-3 top-[74px] z-50 bg-white border border-blue-200 rounded-xl shadow-xl max-h-52 overflow-y-auto divide-y divide-slate-100">
                {quickSearchResults.map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => applySiskeudesParam(p)}
                    className="w-full text-left px-3 py-2 hover:bg-blue-50 transition-colors flex items-start gap-2"
                  >
                    <span className="font-mono text-[10.5px] font-black text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                      {p.code}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-snug">{p.nama}</span>
                  </button>
                ))}
              </div>
            )}
            {showQuickResults && paramQuery.trim() && quickSearchResults.length === 0 && (
              <p className="text-[10.5px] text-slate-500 italic">Tidak ditemukan pada parameter standar — Anda tetap bisa mengisi manual di bawah.</p>
            )}
          </div>

          {/* PEMILIH BERTINGKAT ALA SISKEUDES: BIDANG -> SUB BIDANG -> PARAMETER KEGIATAN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">1. Klasifikasi Bidang</label>
              <select
                value={newKegiatan.bidangId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  const bObj = bidangList.find((b) => b.id === nextId);
                  const bCode = extractBidangCode(bObj?.code);
                  const firstSub = mergedSubBidangs.find((sb) => sb.bidangCode === bCode);
                  setSelectedSubBidang(firstSub ? firstSub.code : '');
                  setNewKegiatan({
                    ...newKegiatan,
                    bidangId: nextId
                  });
                }}
                className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
              >
                {bidangList.map(b => <option key={b.id} value={b.id}>{b.code} - {b.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">2. Sub Bidang Siskeudes</label>
              <select
                value={selectedSubBidang}
                onChange={(e) => setSelectedSubBidang(e.target.value)}
                className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
              >
                <option value="">-- Semua Sub Bidang --</option>
                {subBidangOptions.map(sb => (
                  <option key={sb.code} value={sb.code}>{sb.code} - {sb.nama}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">
              {isEditing
                ? '3. Pilih Parameter Kegiatan Siskeudes (Hanya Ubah Kode — Nama Kegiatan Tetap Aman)'
                : '3. Pilih Parameter Kegiatan Siskeudes'}
            </label>
            <select
              value={normalizeSiskeudesCode(newKegiatan.code)}
              onChange={(e) => {
                const chosen = mergedKegiatanParams.find((k) => k.code === e.target.value);
                if (chosen) applySiskeudesParam(chosen);
              }}
              className="w-full p-2 border border-blue-200 rounded-xl bg-blue-50/40 text-xs font-bold text-slate-800"
            >
              <option value="">-- Pilih dari Daftar Parameter Siskeudes ({kegiatanParamOptions.length}) --</option>
              {kegiatanParamOptions.map((k) => (
                <option key={k.code} value={k.code}>{k.code} - {k.nama}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-1">
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kode Kegiatan</label>
              <input
                type="text"
                inputMode="text"
                autoComplete="off"
                required
                value={newKegiatan.code}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewKegiatan({ ...newKegiatan, code: val });
                  const sub = extractSubBidangCode(val);
                  if (sub && mergedSubBidangs.some((sb) => sb.code === sub)) {
                    setSelectedSubBidang(sub);
                  }
                }}
                className="w-full p-2 border rounded-xl text-xs font-mono font-bold"
                placeholder="01.01.01"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">PKA Pelaksana Teknis</label>
              <select
                value={newKegiatan.pelaksanaId}
                onChange={(e) => setNewKegiatan({ ...newKegiatan, pelaksanaId: e.target.value })}
                className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
              >
                {pelaksanaList.map(p => <option key={p.id} value={p.id}>{p.nama} ({p.jabatan})</option>)}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider">Nama Program Kerja / Rencana Kegiatan</label>
              {matchedParamInfo && String(newKegiatan.nama || '').trim() !== matchedParamInfo.nama && (
                <button
                  type="button"
                  onClick={() => {
                    setLastAutoFilledNama(matchedParamInfo.nama);
                    setNewKegiatan({ ...newKegiatan, nama: matchedParamInfo.nama });
                  }}
                  className="text-[10px] font-bold text-blue-600 hover:underline"
                  title="Opsional: ganti dengan nama standar dari PDF Parameter Siskeudes"
                >
                  ↺ Pakai Nama Standar
                </button>
              )}
            </div>
            <textarea
              required
              value={newKegiatan.nama}
              onChange={(e) => setNewKegiatan({ ...newKegiatan, nama: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-xs font-semibold"
              placeholder="Nama kegiatan (tidak akan ditimpa otomatis jika sudah diisi)"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Alokasi Sumber Dana</label>
              <select
                value={newKegiatan.sumberCode}
                onChange={(e) => setNewKegiatan({ ...newKegiatan, sumberCode: e.target.value })}
                className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
              >
                {sumberDanaList.map(s => <option key={s.code} value={s.code}>{s.code} - {s.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Rencana Pagu APBDes (Rp)</label>
              <input
                type="number"
                required
                value={newKegiatan.pagu}
                onChange={(e) => setNewKegiatan({ ...newKegiatan, pagu: e.target.value })}
                className="w-full p-2 border rounded-xl text-xs font-black text-right"
                placeholder="Rp"
              />
            </div>
          </div>

          <div className="border-t pt-3 mb-2">
            <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider mb-2">⏰ Jadwal Pelaksanaan Kegiatan (Timeline Protection)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Bulan Mulai</label>
                <select
                  value={newKegiatan.bulanMulai}
                  onChange={(e) => setNewKegiatan({ ...newKegiatan, bulanMulai: e.target.value })}
                  className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
                >
                  <option value="">-- Pilih Bulan --</option>
                  {BULAN_LIST.map((b, idx) => <option key={idx} value={b.toLowerCase()}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Bulan Selesai</label>
                <select
                  value={newKegiatan.bulanSelesai}
                  onChange={(e) => setNewKegiatan({ ...newKegiatan, bulanSelesai: e.target.value })}
                  className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
                >
                  <option value="">-- Pilih Bulan --</option>
                  {BULAN_LIST.map((b, idx) => <option key={idx} value={b.toLowerCase()}>{b}</option>)}
                </select>
              </div>
            </div>
            <p className="text-[9px] text-slate-500 mt-1 italic">SPP untuk kegiatan ini hanya bisa dibuat dalam rentang bulan ini.</p>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-650 font-bold px-3 py-2 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm"
            >
              Simpan Kegiatan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 8. BUKU KAS BARU (SPP) MODAL
export const BelanjaModal = ({ show, onClose, onSubmit, newBelanja, setNewBelanja, isEditing, kegiatanList, pelaksanaList, ak_transactions, triggerNotification, formatRupiah, selectedYear }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4">
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-md w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="theme-modal-header text-white p-4 sm:p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Pembayaran Kas (SPP)" : "Pencatatan Buku Kas (SPP)"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Catat realisasi pencairan kas nyata untuk pembayaran kegiatan desa.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nomor SPP / No. Kuitansi</label>
              <input
                type="text"
                required
                value={newBelanja.nomorSpp}
                onChange={(e) => setNewBelanja({ ...newBelanja, nomorSpp: e.target.value })}
                className="w-full p-2 border rounded-xl text-xs font-mono font-bold"
                placeholder={`Contoh: 0001/SPP/DD-HB/I/${selectedYear || '2026'}`}
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Tanggal Bayar</label>
              <input
                type="date"
                required
                value={newBelanja.tanggal}
                onChange={(e) => setNewBelanja({ ...newBelanja, tanggal: e.target.value })}
                className="w-full p-2 border rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="relative z-40">
            <ElegantDropdown
              label="Pilih Program Kerja Siskeudes"
              options={kegiatanList.map(k => ({
                value: k.id,
                label: `${k.code} - ${k.nama} [${k.sumberCode}]`
              }))}
              selectedValue={newBelanja.kegiatanId}
              onChange={(val) => {
                setNewBelanja({ ...newBelanja, kegiatanId: val });
                const keg = kegiatanList.find(k => k.id === val);
                if (keg) {
                   const hutang = ak_transactions.filter(t => t.category === keg.nama && t.status === 'hutang').reduce((a,b)=>a+Number(b.amount),0);
                   if (hutang > 0) {
                       triggerNotification(`Pemberitahuan: Kegiatan ini memiliki tanggungan/hutang sebesar ${formatRupiah(hutang)}!`, 'error');
                   }
                }
              }}
              placeholder="Ketik untuk mencari program kegiatan..."
            />
            {(() => {
              const sKeg = kegiatanList.find(k => k.id === newBelanja.kegiatanId);
              if (!sKeg) return null;
              const hutang = ak_transactions
                .filter(t => t.category === sKeg.nama && t.status === 'hutang')
                .reduce((sum, t) => sum + Number(t.amount), 0);
              if (hutang > 0) {
                return (
                  <div className="mt-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-[10px] font-bold text-rose-800 animate-pulse flex items-start space-x-2">
                    <span className="text-sm">⚠️</span>
                    <span>Pemberitahuan: Terdapat tanggungan/hutang terdaftar pada Arus Kas sebesar <span className="font-black text-rose-900 font-mono text-[11px]">{formatRupiah(hutang)}</span> untuk kegiatan ini. Harap diprioritaskan untuk segera diselesaikan!</span>
                  </div>
                );
              }
              return null;
            })()}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nominal Pembayaran SPP (Rp)</label>
              <input
                type="number"
                required
                value={newBelanja.jumlah}
                onChange={(e) => setNewBelanja({ ...newBelanja, jumlah: e.target.value })}
                className="w-full p-2 border rounded-xl text-xs font-black text-right"
                placeholder="Rp"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Penerima / Aparatur PKA</label>
              <input
                type="text"
                disabled
                value={(() => {
                  const sK = kegiatanList.find(k => k.id === newBelanja.kegiatanId);
                  const pka = sK ? pelaksanaList.find(p => p.id === sK.pelaksanaId) : null;
                  return pka ? `${pka.nama} (${pka.jabatan})` : 'PKA Belum Dipetakan';
                })()}
                className="w-full p-2 border rounded-xl text-xs text-slate-500 bg-slate-50 font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Uraian / Keterangan Belanja Detail</label>
            <textarea
              required
              value={newBelanja.keterangan}
              onChange={(e) => setNewBelanja({ ...newBelanja, keterangan: e.target.value })}
              placeholder="Contoh: Pembelian Semen Padang 20 Sak and Besi Ulir Rabat Dusun Krajan"
              rows={2}
              className="w-full p-2.5 border rounded-xl text-xs font-semibold"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-650 font-bold px-3 py-2 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm"
            >
              Bukukan Pembayaran
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 9. SETTING PROFIL DESA MODAL
export const ProfilModal = ({ show, onClose, onSubmit, tempProfil, setTempProfil }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4">
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="theme-modal-header text-white p-4 sm:p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            ⚙️ Pengaturan Profil Desa & Tanda Tangan
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Ubah identitas administratif pemerintahan desa untuk lembar laporan fisik.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3.5 text-xs font-bold">
          {/* UPLOAD / PILIH LOGO DESA SENDIRI */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] theme-primary-text font-extrabold uppercase tracking-wider">🏛️ Logo Desa / Lambang Kabupaten</span>
              {tempProfil.logo_desa && (
                <button
                  type="button"
                  onClick={() => setTempProfil({ ...tempProfil, logo_desa: '' })}
                  className="text-[10px] font-bold text-rose-600 hover:underline"
                >
                  Hapus Logo
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-xs p-1">
                {tempProfil.logo_desa ? (
                  <img src={tempProfil.logo_desa} alt="Logo Desa" className="w-full h-full object-contain" />
                ) : (
                  <span className="text-[10px] text-slate-400 text-center leading-tight">Belum ada logo</span>
                )}
              </div>
              <div className="flex-1 space-y-1.5 min-w-0">
                <label className="inline-flex items-center gap-1.5 theme-primary-btn text-[11px] font-bold px-3 py-1.5 rounded-xl cursor-pointer">
                  <span>📤 Upload Gambar Logo</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(ev) => {
                      const file = ev.target.files && ev.target.files[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (loadEvt) => {
                        const img = new Image();
                        img.onload = () => {
                          const maxDim = 160;
                          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
                          const w = Math.max(1, Math.round(img.width * scale));
                          const h = Math.max(1, Math.round(img.height * scale));
                          const canvas = document.createElement('canvas');
                          canvas.width = w;
                          canvas.height = h;
                          const ctx = canvas.getContext('2d');
                          ctx.clearRect(0, 0, w, h);
                          ctx.drawImage(img, 0, 0, w, h);
                          // Kompresi PNG/WebP ringan agar muat jauh di bawah batas 50KB sel Google Sheets
                          let dataUrl = canvas.toDataURL('image/webp', 0.85);
                          if (!dataUrl.startsWith('data:image/webp') || dataUrl.length > 35000) {
                            dataUrl = canvas.toDataURL('image/png');
                          }
                          if (dataUrl.length > 42000) {
                            dataUrl = canvas.toDataURL('image/jpeg', 0.78);
                          }
                          setTempProfil((prev) => ({ ...prev, logo_desa: dataUrl }));
                        };
                        img.src = loadEvt.target.result;
                      };
                      reader.readAsDataURL(file);
                      ev.target.value = '';
                    }}
                  />
                </label>
                <p className="text-[10px] text-slate-400 font-medium leading-snug">
                  Pilih PNG/JPG/WEBP (otomatis dikompres ringan &amp; tampil di Header, Dashboard, dan Kop Laporan).
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nama Desa</label>
              <input type="text" value={tempProfil.nama_desa} onChange={(e) => setTempProfil({ ...tempProfil, nama_desa: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kecamatan</label>
              <input type="text" value={tempProfil.kecamatan} onChange={(e) => setTempProfil({ ...tempProfil, kecamatan: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kabupaten</label>
              <input type="text" value={tempProfil.kabupaten} onChange={(e) => setTempProfil({ ...tempProfil, kabupaten: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
            </div>
          </div>

          <div className="border-t pt-3 mt-1">
            <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider mb-2">Penandatangan Laporan (SPP / Buku Kas)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <p className="text-[10px] text-slate-400 uppercase">Kepala Desa (Kades)</p>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">Nama Lengkap</label>
                  <input type="text" value={tempProfil.nama_kades} onChange={(e) => setTempProfil({ ...tempProfil, nama_kades: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">NIAP / Nomor Identitas</label>
                  <input type="text" value={tempProfil.nip_kades} onChange={(e) => setTempProfil({ ...tempProfil, nip_kades: e.target.value })} className="w-full p-2 border rounded-xl text-xs font-mono" />
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-[10px] text-slate-400 uppercase">Sekretaris Desa (Sekdes)</p>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">Nama Lengkap</label>
                  <input type="text" value={tempProfil.nama_sekdes} onChange={(e) => setTempProfil({ ...tempProfil, nama_sekdes: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">NIAP / Nomor Identitas</label>
                  <input type="text" value={tempProfil.nip_sekdes} onChange={(e) => setTempProfil({ ...tempProfil, nip_sekdes: e.target.value })} className="w-full p-2 border rounded-xl text-xs font-mono" />
                </div>
              </div>
            </div>
            
            <div className="mt-3">
              <p className="text-[10px] text-slate-400 uppercase">Kaur Keuangan (Bendahara Desa)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">Nama Lengkap</label>
                  <input type="text" value={tempProfil.nama_kaur_keuangan} onChange={(e) => setTempProfil({ ...tempProfil, nama_kaur_keuangan: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">NIAP / Nomor Identitas</label>
                  <input type="text" value={tempProfil.nip_kaur_keuangan} onChange={(e) => setTempProfil({ ...tempProfil, nip_kaur_keuangan: e.target.value })} className="w-full p-2 border rounded-xl text-xs font-mono" />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-3 mt-1">
            <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider mb-2">🔑 Kredensial Sandi Admin</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] text-slate-400 uppercase mb-0.5">Username Admin Baru</label>
                <input type="text" value={tempProfil.admin_username} onChange={(e) => setTempProfil({ ...tempProfil, admin_username: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
              </div>
              <div>
                <label className="block text-[9px] text-slate-400 uppercase mb-0.5">Password Admin Baru</label>
                <input type="password" value={tempProfil.admin_password} onChange={(e) => setTempProfil({ ...tempProfil, admin_password: e.target.value })} className="w-full p-2 border rounded-xl text-xs font-mono" />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-650 font-bold px-3 py-2 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="theme-primary-btn font-black px-4 py-2 rounded-xl shadow-sm"
            >
              Simpan Profil
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 10. REALISASIKAN DRAF SIMULASI SANDBOX KE BUKU KAS BELANJA MODAL
export const RealizeModal = ({ show, onClose, onSubmit, realizeForm, setRealizeForm, totalSimulasiBelanja, formatRupiah, selectedYear }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4">
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-sm w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="bg-emerald-900 text-white p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider flex items-center space-x-1">
            <span>⚡</span> <span>Konversi Draf ke Buku Kas</span>
          </h4>
          <p className="text-[11px] text-emerald-200 font-semibold">Konversi detail draf simulasi ini menjadi pengeluaran kas belanja riil (SPP).</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3.5 text-xs font-bold">
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nomor Transaksi SPP Riil</label>
            <input
              type="text"
              required
              value={realizeForm.nomorSpp}
              onChange={(e) => setRealizeForm({ ...realizeForm, nomorSpp: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-xs font-mono font-bold"
              placeholder={`000x/SPP/DD-HB/I/${selectedYear || '2026'}`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Tanggal Bayar</label>
              <input
                type="date"
                required
                value={realizeForm.tanggal}
                onChange={(e) => setRealizeForm({ ...realizeForm, tanggal: e.target.value })}
                className="w-full p-2 border rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Total Belanja</label>
              <input
                type="text"
                disabled
                value={formatRupiah(totalSimulasiBelanja)}
                className="w-full p-2 border rounded-xl text-xs text-slate-500 bg-slate-50 font-black text-right font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Aparatur Penerima Sesuai PKA</label>
            <input
              type="text"
              required
              value={realizeForm.penerima}
              onChange={(e) => setRealizeForm({ ...realizeForm, penerima: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-xs text-slate-800 font-bold"
              placeholder="Nama Pelaksana Kegiatan"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-650 font-bold px-3 py-2 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm"
            >
              Konversi Sekarang
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 11. MANAJEMEN MULTI-TAHUN ANGGARAN & SINKRONISASI WEBSITE DESA MODAL
export const TahunAnggaranModal = ({
  show,
  onClose,
  activeYear,
  selectedYear,
  daftarTahun,
  newYearInput,
  setNewYearInput,
  newYearOptions,
  setNewYearOptions,
  onCreateNewYear,
  onSelectViewYear,
  onPublishYear,
  onToggleLockYear,
  onDeleteYear,
  sisaSaldoKas,
  akSaldoAktif,
  silpaCarryOverPlan,
  formatRupiah
}) => {
  if (!show) return null;
  const isViewingActive = String(selectedYear) === String(activeYear);

  return (
    <div className="fixed inset-0 bg-slate-950 bg-opacity-70 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="modal-surface animate-modal-in bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col">
        <div className="bg-emerald-900 text-white p-5 flex justify-between items-start gap-4">
          <div className="space-y-1">
            <h4 className="text-sm md:text-base font-black uppercase tracking-wider flex items-center space-x-2">
              <span>📅</span> <span>Manajemen Tahun Anggaran &amp; Website Desa</span>
            </h4>
            <p className="text-[11px] text-emerald-200 font-semibold leading-relaxed">
              Kelola tutup buku tahunan, lihat arsip tanpa mengganggu website desa, atau publikasikan tahun aktif ke tab utama Spreadsheet.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-emerald-200 hover:text-white bg-emerald-800 hover:bg-emerald-700 px-2.5 py-1 rounded-xl text-xs font-black"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto text-xs">
          {/* STATUS SINKRONISASI WEBSITE DESA */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                  Tahun Aktif / Tampil di Website Desa
                </span>
              </div>
              <p className="text-base font-black text-emerald-950">
                Tahun Anggaran {activeYear}
              </p>
              <p className="text-[11px] text-emerald-700 font-medium">
                Tab utama Google Sheets saat ini memuat data TA {activeYear}. Setiap aplikasi eksternal atau Website Desa otomatis menampilkan TA {activeYear}.
              </p>
            </div>
            {!isViewingActive && (
              <button
                type="button"
                onClick={() => { onSelectViewYear(activeYear); onClose(); }}
                className="shrink-0 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-[11px] px-3 py-2 rounded-xl shadow-sm"
              >
                Kembali ke TA {activeYear}
              </button>
            )}
          </div>

          {/* DAFTAR TAHUN ANGGARAN TERSIMPAN */}
          <div className="space-y-2.5">
            <h5 className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Daftar Tahun Anggaran Tersimpan ({daftarTahun.length})
            </h5>
            <div className="space-y-2">
              {daftarTahun.map((item) => {
                const isActive = String(item.tahun) === String(activeYear);
                const isViewed = String(item.tahun) === String(selectedYear);
                const isLocked = Boolean(item.locked);

                return (
                  <div
                    key={item.tahun}
                    className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                      isActive
                        ? 'bg-emerald-50/50 border-emerald-300'
                        : 'bg-slate-50/70 border-slate-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-black text-slate-900 font-mono">TA {item.tahun}</span>
                        {isActive ? (
                          <span className="bg-emerald-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                            ● Aktif &amp; Website Desa
                          </span>
                        ) : (
                          <span className="bg-slate-200 text-slate-700 text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                            Arsip
                          </span>
                        )}
                        {isLocked && (
                          <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                            🔒 Terkunci
                          </span>
                        )}
                        {isViewed && (
                          <span className="bg-blue-100 text-blue-800 text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                            Sedang Dilihat
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 font-semibold">
                        {item.keterangan || `Data APBDes Tahun Anggaran ${item.tahun}`}
                        {item.createdAt ? ` • Dibuat ${item.createdAt}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {!isViewed && (
                        <button
                          type="button"
                          onClick={() => { onSelectViewYear(item.tahun); onClose(); }}
                          className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-[10px] px-2.5 py-1.5 rounded-xl transition-all"
                          title="Lihat data tahun ini di aplikasi Siskeudes tanpa mengubah tampilan Website Desa"
                        >
                          👁️ Lihat Arsip
                        </button>
                      )}
                      {!isActive && (
                        <button
                          type="button"
                          onClick={() => onPublishYear(item.tahun)}
                          className="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-[10px] px-2.5 py-1.5 rounded-xl shadow-sm transition-all"
                          title="Jadikan Tahun Aktif pada Tab Utama Spreadsheet agar Website Desa ikut menampilkan tahun ini"
                        >
                          🌐 Publikasikan
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleLockYear(item.tahun)}
                        className={`font-bold text-[10px] px-2.5 py-1.5 rounded-xl border transition-all ${
                          isLocked
                            ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-800'
                            : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-600'
                        }`}
                      >
                        {isLocked ? '🔓 Buka Kunci' : '🔒 Kunci'}
                      </button>
                      {!isActive && !isViewed && daftarTahun.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteYear(item.tahun)}
                          className="bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 hover:border-rose-600 font-bold text-[10px] px-2.5 py-1.5 rounded-xl transition-all"
                          title={`Hapus permanen Tahun Anggaran ${item.tahun} beserta seluruh data arsipnya`}
                        >
                          🗑️ Hapus
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* FORM BUKA TAHUN ANGGARAN BARU (TUTUP BUKU) */}
          <form onSubmit={onCreateNewYear} className="bg-slate-900 text-white rounded-2xl p-4 space-y-3.5">
            <div>
              <h5 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
                <span>✨</span> <span>Buka Tahun Anggaran Baru (Tutup Buku TA {activeYear})</span>
              </h5>
              <p className="text-[11px] text-slate-300 font-medium mt-1 leading-relaxed">
                Data TA {activeYear} akan diarsipkan utuh. Master data (Profil Desa, Bidang, Rekening, Pelaksana) tetap terbawa, dan Website Desa otomatis berpindah ke tahun baru.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Tahun Anggaran Baru
                </label>
                <input
                  type="number"
                  min="2020"
                  max="2099"
                  required
                  value={newYearInput}
                  onChange={(e) => setNewYearInput(e.target.value)}
                  placeholder="Contoh: 2027"
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono font-black text-sm focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="sm:col-span-2 space-y-2 text-[11px]">
                <label className="flex items-start space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newYearOptions.carryOverSilpa}
                    onChange={(e) => setNewYearOptions({ ...newYearOptions, carryOverSilpa: e.target.checked })}
                    className="mt-0.5 rounded accent-emerald-500"
                  />
                  <span className="text-slate-200 font-semibold">
                    Bawa otomatis <strong>SiLPA APBDes</strong> ke tahun baru (digabung per jenis SiLPA)
                    {isViewingActive && (silpaCarryOverPlan?.totalSilpa || sisaSaldoKas) > 0 ? (
                      <span className="text-emerald-400 font-mono"> ({formatRupiah(silpaCarryOverPlan?.totalSilpa || sisaSaldoKas)})</span>
                    ) : null}
                  </span>
                </label>

                <label className="flex items-start space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newYearOptions.lockPreviousYear}
                    onChange={(e) => setNewYearOptions({ ...newYearOptions, lockPreviousYear: e.target.checked })}
                    className="mt-0.5 rounded accent-emerald-500"
                  />
                  <span className="text-slate-200 font-semibold">
                    Kunci arsip <strong>TA {activeYear}</strong> menjadi Read-Only setelah tutup buku
                  </span>
                </label>
              </div>
            </div>

            {newYearOptions.carryOverSilpa && isViewingActive && (
              <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 space-y-2 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                    🔀 Pratinjau Penggabungan Saldo Akhir ke SiLPA
                  </span>
                  <span className="text-[10px] font-mono font-bold text-slate-300">
                    Total: {formatRupiah(silpaCarryOverPlan?.totalSilpa || 0)}
                  </span>
                </div>
                {silpaCarryOverPlan && silpaCarryOverPlan.items.length > 0 ? (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {silpaCarryOverPlan.items.map((item) => (
                      <div
                        key={item.targetCode}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-slate-900/70 border border-slate-700/80 rounded-lg px-2.5 py-1.5"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-amber-300 truncate">{item.targetNama}</p>
                          <p className="text-[10px] text-slate-400 truncate">
                            Gabungan: {item.sources.map((s) => `${s.nama} (${formatRupiah(s.sisa)})`).join(' + ')}
                          </p>
                        </div>
                        <span className="font-mono font-black text-emerald-400 shrink-0">
                          {formatRupiah(item.total)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-400">
                    Belum ada sisa saldo kas per Sumber Dana yang positif pada TA {activeYear}.
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                type="submit"
                className="bg-gradient-to-r from-orange-500 via-amber-500 to-red-500 hover:from-orange-400 hover:via-amber-400 hover:to-red-500 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-[0_0_20px_rgba(249,115,22,0.45)] hover:shadow-[0_0_28px_rgba(249,115,22,0.75)] transition-all"
              >
                🔥 Buka TA {newYearInput || '...'} &amp; Sinkronkan Website
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// 12. MODAL TAMBAH / EDIT PARAMETER SISKEUDES (SUB BIDANG & KEGIATAN)
export const ParameterSiskeudesModal = ({
  show,
  onClose,
  onSubmit,
  form,
  setForm,
  isEditing,
  mergedSubBidangs = SISKEUDES_SUB_BIDANG
}) => {
  const subBidangByBidang = useMemo(() => {
    if (!form?.bidangCode) return mergedSubBidangs;
    return mergedSubBidangs.filter((sb) => sb.bidangCode === form.bidangCode);
  }, [form?.bidangCode, mergedSubBidangs]);

  if (!show || !form) return null;

  const isSubBidang = form.jenis === 'sub_bidang';

  return (
    <div
      className="fixed inset-0 bg-slate-950/55 flex justify-center items-center z-50 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-surface animate-modal-in bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-md w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="theme-modal-header text-white p-4 sm:p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing
              ? (isSubBidang ? 'Edit Parameter Sub Bidang' : 'Edit Parameter Kegiatan')
              : (isSubBidang ? 'Tambah Parameter Sub Bidang' : 'Tambah Parameter Kegiatan')}
          </h4>
          <p className="text-[11px] text-white/80 font-semibold">
            Perubahan disimpan permanen ke Google Sheets (<span className="font-mono">parameter_siskeudes</span>) &amp; langsung aktif di form Kegiatan.
          </p>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-3.5 text-xs font-bold">
          {/* Jenis Parameter (Hanya bisa dipilih saat Tambah Baru) */}
          {!isEditing && (
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Jenis Parameter</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const bCode = form.bidangCode || '01';
                    const firstSub = mergedSubBidangs.find((sb) => sb.bidangCode === bCode)?.code || `${bCode}.01`;
                    setForm({ ...form, jenis: 'kegiatan', bidangCode: bCode, subBidangCode: firstSub });
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-extrabold transition-colors ${
                    !isSubBidang
                      ? 'theme-primary-btn border-transparent'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  📋 Parameter Kegiatan
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, jenis: 'sub_bidang', subBidangCode: '' })}
                  className={`py-2 px-3 rounded-xl border text-xs font-extrabold transition-colors ${
                    isSubBidang
                      ? 'theme-primary-btn border-transparent'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  🗂️ Sub Bidang
                </button>
              </div>
            </div>
          )}

          {/* Pilih Bidang */}
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Klasifikasi Bidang (01 – 05)</label>
            <select
              value={form.bidangCode}
              onChange={(e) => {
                const nextB = e.target.value;
                const firstSub = mergedSubBidangs.find((sb) => sb.bidangCode === nextB)?.code || '';
                setForm({
                  ...form,
                  bidangCode: nextB,
                  subBidangCode: isSubBidang ? '' : firstSub
                });
              }}
              className="w-full p-2.5 border rounded-xl bg-white text-xs font-bold"
            >
              {SISKEUDES_BIDANG.map((b) => (
                <option key={b.code} value={b.code}>{b.code} - {b.nama}</option>
              ))}
            </select>
          </div>

          {/* Pilih Sub Bidang (Khusus Parameter Kegiatan) */}
          {!isSubBidang && (
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Sub Bidang Siskeudes</label>
              <select
                required
                value={form.subBidangCode}
                onChange={(e) => setForm({ ...form, subBidangCode: e.target.value })}
                className="w-full p-2.5 border rounded-xl bg-white text-xs font-bold"
              >
                <option value="">-- Pilih Sub Bidang --</option>
                {subBidangByBidang.map((sb) => (
                  <option key={sb.code} value={sb.code}>{sb.code} - {sb.nama}</option>
                ))}
              </select>
            </div>
          )}

          {/* Kode Parameter */}
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">
              {isSubBidang ? 'Kode Sub Bidang (format XX.XX)' : 'Kode Parameter Kegiatan (format XX.XX.XX)'}
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-xs font-mono font-bold"
              placeholder={isSubBidang ? `${form.bidangCode || '01'}.06` : `${form.subBidangCode || '01.01'}.92`}
            />
            <p className="text-[10px] text-slate-400 font-medium mt-1">
              {isSubBidang
                ? 'Contoh: 01.06 atau 02.09 (otomatis disimpan sebagai teks agar tidak berubah menjadi tanggal).'
                : 'Contoh: 01.01.92 atau 02.03.98 (kode tambahan daerah biasanya memakai angka 90–99).'}
            </p>
          </div>

          {/* Nama Parameter */}
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">
              {isSubBidang ? 'Nama Sub Bidang' : 'Nama Parameter Kegiatan'}
            </label>
            <textarea
              required
              rows={2}
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-xs font-semibold"
              placeholder={isSubBidang ? 'Contoh: Sub Bidang Digitalisasi Desa' : 'Contoh: Pengadaan Peralatan Pendukung Pelayanan Desa'}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-3.5 py-2 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm"
            >
              Simpan Parameter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
