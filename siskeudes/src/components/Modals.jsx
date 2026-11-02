import React from 'react';
import { ElegantDropdown } from './ElegantDropdown';

// 1. LOGIN ADMIN MODAL
export const LoginModal = ({ show, onClose, onSubmit, username, setUsername, password, setPassword }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950 bg-opacity-70 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200">
        <div className="bg-emerald-900 text-white p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider flex items-center space-x-2">
            <span>🔑</span> <span>Otorisasi Akses Admin</span>
          </h4>
          <p className="text-[11px] text-emerald-200 font-semibold">Gunakan sandi pengaman untuk mengaktifkan fitur edit data.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Username Admin</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-slate-50 focus:bg-white text-xs mb-3"
              placeholder="Masukkan username admin..."
            />
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Password Admin</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl font-bold bg-slate-50 focus:bg-white text-xs"
              placeholder="Masukkan password admin..."
            />
            <p className="text-[9px] text-slate-400 font-semibold mt-1">Akun demo: <span className="font-black text-slate-650">admin / admin123</span></p>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-605 font-bold px-3 py-2 rounded-xl transition-all"
            >
              Kembali
            </button>
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm transition-all"
            >
              Aktifkan Akses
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
    <div className="fixed inset-0 bg-slate-950 bg-opacity-65 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Sumber Dana" : "Tambah Sumber Dana"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Konfigurasi target penerimaan pagu APBDes dan kode akun rekening pembantu.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kode Akun</label>
              <input
                type="text"
                required
                disabled={isEditing !== null}
                value={newSumber.code}
                onChange={(e) => setNewSumber({ ...newSumber, code: e.target.value })}
                className="w-full p-2 border rounded-xl bg-slate-50 focus:bg-white text-xs uppercase"
                placeholder="Contoh: DD, ADD"
              />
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

          <div className="grid grid-cols-2 gap-2">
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
    <div className="fixed inset-0 bg-slate-950 bg-opacity-65 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Bidang" : "Tambah Bidang Pembangunan"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Tentukan kode klasifikasi utama bidang pemerintahan desa.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kode Urusan Bidang</label>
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
    <div className="fixed inset-0 bg-slate-950 bg-opacity-65 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white p-5 space-y-1">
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
    <div className="fixed inset-0 bg-slate-950 bg-opacity-65 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white p-5 space-y-1">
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
    <div className="fixed inset-0 bg-slate-950 bg-opacity-65 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Ubah Mutasi Masuk" : "Catat Kas Masuk Baru"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Bukukan transaksi pencairan dana nyata ke rekening kas desa.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div className="grid grid-cols-2 gap-2">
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

// 7. BUAT KEGIATAN BARU MODAL
export const KegiatanModal = ({ show, onClose, onSubmit, newKegiatan, setNewKegiatan, isEditing, bidangList, kodeRekeningList, pelaksanaList, sumberDanaList, BULAN_LIST }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950 bg-opacity-65 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Rencana Kegiatan" : "Buat Rencana Kegiatan Baru"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Rumuskan rencana alokasi pagu anggaran pembangunan desa secara rinci.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Klasifikasi Bidang</label>
              <select
                value={newKegiatan.bidangId}
                onChange={(e) => setNewKegiatan({ ...newKegiatan, bidangId: e.target.value })}
                className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
              >
                {bidangList.map(b => <option key={b.id} value={b.id}>{b.code} - {b.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Rekening Belanja Siskeudes</label>
              <select
                value={newKegiatan.kodeRekeningId}
                onChange={(e) => setNewKegiatan({ ...newKegiatan, kodeRekeningId: e.target.value })}
                className="w-full p-2 border rounded-xl bg-white text-xs font-bold"
              >
                {kodeRekeningList.map(r => <option key={r.id} value={r.id}>{r.code} - {r.nama}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-1">
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Kode Kegiatan</label>
              <input
                type="text"
                required
                value={newKegiatan.code}
                onChange={(e) => setNewKegiatan({ ...newKegiatan, code: e.target.value })}
                className="w-full p-2 border rounded-xl text-xs font-mono font-bold"
                placeholder="02.01"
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
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nama Program Kerja / Rencana Kegiatan</label>
            <textarea
              required
              value={newKegiatan.nama}
              onChange={(e) => setNewKegiatan({ ...newKegiatan, nama: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-xs font-semibold"
              placeholder="Contoh: Pembangunan Jalan Rabat Beton Kampung Krajan Utama"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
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
            <div className="grid grid-cols-2 gap-2">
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
export const BelanjaModal = ({ show, onClose, onSubmit, newBelanja, setNewBelanja, isEditing, kegiatanList, pelaksanaList, ak_transactions, triggerNotification, formatRupiah }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950 bg-opacity-65 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            {isEditing ? "Edit Pembayaran Kas (SPP)" : "Pencatatan Buku Kas (SPP)"}
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Catat realisasi pencairan kas nyata untuk pembayaran kegiatan desa.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3 text-xs font-bold">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nomor SPP / No. Kuitansi</label>
              <input
                type="text"
                required
                value={newBelanja.nomorSpp}
                onChange={(e) => setNewBelanja({ ...newBelanja, nomorSpp: e.target.value })}
                className="w-full p-2 border rounded-xl text-xs font-mono font-bold"
                placeholder="Contoh: 0001/SPP/DD-HB/I/2026"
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

          <div className="grid grid-cols-2 gap-2">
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
    <div className="fixed inset-0 bg-slate-950 bg-opacity-65 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white p-5 space-y-1">
          <h4 className="text-sm font-black uppercase tracking-wider">
            ⚙️ Pengaturan Profil Desa & Tanda Tangan
          </h4>
          <p className="text-[11px] text-slate-400 font-semibold">Ubah identitas administratif pemerintahan desa untuk lembar laporan fisik.</p>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-3.5 text-xs font-bold">
          
          <div className="grid grid-cols-3 gap-2">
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <p className="text-[10px] text-slate-400 uppercase">Kepala Desa (Kades)</p>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">Nama Lengkap</label>
                  <input type="text" value={tempProfil.nama_kades} onChange={(e) => setTempProfil({ ...tempProfil, nama_kades: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">NIP / Nomor Identitas</label>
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
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">NIP / Nomor Identitas</label>
                  <input type="text" value={tempProfil.nip_sekdes} onChange={(e) => setTempProfil({ ...tempProfil, nip_sekdes: e.target.value })} className="w-full p-2 border rounded-xl text-xs font-mono" />
                </div>
              </div>
            </div>
            
            <div className="mt-3">
              <p className="text-[10px] text-slate-400 uppercase">Kaur Keuangan (Bendahara Desa)</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">Nama Lengkap</label>
                  <input type="text" value={tempProfil.nama_kaur_keuangan} onChange={(e) => setTempProfil({ ...tempProfil, nama_kaur_keuangan: e.target.value })} className="w-full p-2 border rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 uppercase mb-0.5">NIP / Nomor Identitas</label>
                  <input type="text" value={tempProfil.nip_kaur_keuangan} onChange={(e) => setTempProfil({ ...tempProfil, nip_kaur_keuangan: e.target.value })} className="w-full p-2 border rounded-xl text-xs font-mono" />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-3 mt-1">
            <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider mb-2">🔑 Kredensial Sandi Admin</p>
            <div className="grid grid-cols-2 gap-3">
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
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-4 py-2 rounded-xl shadow-sm"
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
export const RealizeModal = ({ show, onClose, onSubmit, realizeForm, setRealizeForm, totalSimulasiBelanja, formatRupiah }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-slate-950 bg-opacity-65 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200">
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
              placeholder="000x/SPP/DD-HB/I/2026"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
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
