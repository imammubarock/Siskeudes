import React from 'react';
import { Icons } from '../components/Icons';
import { ElegantDropdown } from '../components/ElegantDropdown';
import { formatRupiah } from '../utils/helpers';

export const ArusKasTab = React.memo(({
  isAdmin,
  ak_totalPemasukanLunas,
  ak_totalPengeluaranLunas,
  ak_saldoKasAktif,
  ak_totalPiutang,
  ak_totalHutang,
  ak_editingId,
  ak_formType,
  setAk_formType,
  ak_formCategory,
  setAk_formCategory,
  ak_formDate,
  setAk_formDate,
  ak_formStatus,
  setAk_formStatus,
  ak_formUraian,
  setAk_formUraian,
  ak_formQty,
  setAk_formQty,
  ak_formSatuan,
  setAk_formSatuan,
  ak_formHarga,
  setAk_formHarga,
  ak_formKeterangan,
  setAk_formKeterangan,
  ak_liveJumlah,
  ak_handleAddTransaction,
  ak_resetForm,
  ak_searchQuery,
  setAk_searchQuery,
  ak_filterType,
  setAk_filterType,
  ak_filterStatus,
  setAk_filterStatus,
  ak_paginatedTransactions,
  ak_currentPage,
  setAk_currentPage,
  ak_totalPages,
  ak_itemsPerPage,
  kegiatanList,
  handleExportCSV,
  ak_handleToggleStatus,
  ak_handleEditTransactionInit,
  ak_handleDeleteTransaction,
  triggerNotification
}) => {
  return (
    <div className="space-y-6 animate-fadeIn text-xs md:text-sm">
      {/* RINGKASAN METRIK ARUS KAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Arus Kas Masuk (Lunas)</p>
          <p className="text-lg font-black text-emerald-600 mt-1">{formatRupiah(ak_totalPemasukanLunas)}</p>
          <p className="text-[9px] text-slate-500 mt-2">Penerimaan kas terealisasi</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Arus Kas Keluar (Lunas)</p>
          <p className="text-lg font-black text-rose-600 mt-1">{formatRupiah(ak_totalPengeluaranLunas)}</p>
          <p className="text-[9px] text-slate-500 mt-2">Pengeluaran kas terealisasi</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border-2 border-emerald-600 shadow-md hover:shadow-lg transition-all">
          <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Saldo Kas Aktif (Riil)</p>
          <p className="text-xl font-black text-emerald-700 mt-1">{formatRupiah(ak_saldoKasAktif)}</p>
          <p className="text-[9px] text-emerald-600 mt-2 font-bold">Dana tunai siap digunakan</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Piutang Belum Cair</p>
          <p className="text-lg font-black text-blue-600 mt-1">{formatRupiah(ak_totalPiutang)}</p>
          <p className="text-[9px] text-slate-500 mt-2">Status tunda penerimaan</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Hutang / Kewajiban</p>
          <p className="text-lg font-black text-amber-605 text-amber-600 mt-1">{formatRupiah(ak_totalHutang)}</p>
          <p className="text-[9px] text-slate-500 mt-2">Beban komitmen bayar</p>
        </div>
      </div>

      {/* LAYOUT UTAMA ARUS KAS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* FORM INPUT & EDIT TRANSAKSI */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 sticky top-24">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  {ak_editingId ? "Edit Transaksi" : "Pencatatan Arus Kas"}
                </h3>
                <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                  {ak_editingId ? "Ubah rincian transaksi terpilih" : "Tambah data mutasi kas masuk/keluar"}
                </p>
              </div>
              {ak_editingId && (
                <span className="bg-amber-105 bg-amber-100 text-amber-800 text-[9px] font-black uppercase px-2 py-1 rounded-lg animate-pulse">
                  Mode Edit
                </span>
              )}
            </div>

            <form onSubmit={ak_handleAddTransaction} className="space-y-4">
              {/* Tipe Transaksi */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Tipe Arus Kas</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { if(isAdmin) { setAk_formType('masuk'); } else { triggerNotification("Otoritas Admin diperlukan!", "error"); } }}
                    className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all ${
                      ak_formType === 'masuk'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-black shadow-sm'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    Kas Masuk (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => { if(isAdmin) { setAk_formType('keluar'); } else { triggerNotification("Otoritas Admin diperlukan!", "error"); } }}
                    className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all ${
                      ak_formType === 'keluar'
                        ? 'bg-rose-50 border-rose-500 text-rose-800 font-black shadow-sm'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    Kas Keluar (-)
                  </button>
                </div>
              </div>

              {/* Kategori Anggaran */}
              <div className="relative z-30">
                <ElegantDropdown
                  label="Kegiatan / Kategori Anggaran"
                  options={[
                    ...kegiatanList.map(k => ({
                      value: k.nama,
                      label: `${k.code} - ${k.nama}`
                    })),
                    {
                      value: "Lain Lain / Dana Khusus (Non-APBDes)",
                      label: "Lain Lain / Dana Khusus (Non-APBDes)"
                    }
                  ]}
                  selectedValue={ak_formCategory}
                  onChange={(val) => setAk_formCategory(val)}
                  disabled={!isAdmin}
                  placeholder="Pilih Kegiatan..."
                />
              </div>

              {/* Tanggal & Status */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={ak_formDate}
                    onChange={(e) => setAk_formDate(e.target.value)}
                    disabled={!isAdmin}
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status Realisasi</label>
                  <select
                    value={ak_formStatus}
                    onChange={(e) => setAk_formStatus(e.target.value)}
                    disabled={!isAdmin}
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
                  >
                    <option value="lunas">Lunas / Cair</option>
                    <option value="hutang">Hutang / Tunda</option>
                  </select>
                </div>
              </div>

              {/* Uraian Transaksi */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Uraian Transaksi</label>
                <textarea
                  value={ak_formUraian}
                  onChange={(e) => setAk_formUraian(e.target.value)}
                  disabled={!isAdmin}
                  placeholder="Contoh: Pembelian Semen Padang 200 Sak"
                  rows={2}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
                />
              </div>

              {/* Kuantitas, Satuan, Harga */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Volume</label>
                  <input
                    type="number"
                    value={ak_formQty}
                    onChange={(e) => setAk_formQty(e.target.value)}
                    disabled={!isAdmin}
                    placeholder="1"
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Satuan</label>
                  <input
                    type="text"
                    value={ak_formSatuan}
                    onChange={(e) => setAk_formSatuan(e.target.value)}
                    disabled={!isAdmin}
                    placeholder="Sak"
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Harga Satuan</label>
                  <input
                    type="number"
                    value={ak_formHarga}
                    onChange={(e) => setAk_formHarga(e.target.value)}
                    disabled={!isAdmin}
                    placeholder="Rp"
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold text-right focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Keterangan Tambahan */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Keterangan / Penerima</label>
                <input
                  type="text"
                  value={ak_formKeterangan}
                  onChange={(e) => setAk_formKeterangan(e.target.value)}
                  disabled={!isAdmin}
                  placeholder="Nama Toko atau Penerima Manfaat"
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
                />
              </div>

              {/* Live Total Kalkulator */}
              <div className="bg-slate-50 p-3 rounded-2xl border flex justify-between items-center text-xs">
                <span className="font-bold text-slate-500">Total Nominal:</span>
                <span className="font-black text-emerald-700 font-mono text-sm">{formatRupiah(ak_liveJumlah)}</span>
              </div>

              {/* Button Form Aksi */}
              {isAdmin ? (
                <div className="grid grid-cols-1 gap-2 pt-2">
                  <button
                    type="submit"
                    className={`w-full py-2.5 rounded-xl font-black text-xs text-white shadow-sm flex items-center justify-center space-x-1.5 transition-all ${
                      ak_editingId 
                        ? 'bg-amber-600 hover:bg-amber-700' 
                        : 'bg-emerald-700 hover:bg-emerald-800'
                    }`}
                  >
                    <Icons.Plus /> 
                    <span>{ak_editingId ? "Simpan Perubahan" : "Catat Transaksi"}</span>
                  </button>
                  {ak_editingId && (
                    <button
                      type="button"
                      onClick={ak_resetForm}
                      className="w-full py-2 rounded-xl font-bold text-xs bg-slate-105 bg-slate-100 hover:bg-slate-205 hover:bg-slate-200 text-slate-600 transition-all border"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-center text-amber-900 font-bold text-[11px] leading-relaxed">
                  🔒 Formulir dikunci. Masuk sebagai Admin untuk melakukan pencatatan atau edit transaksi.
                </div>
              )}
            </form>
          </div>
        </div>

        {/* KANAN: DAFTAR HISTORI TRANSAKSI ARUS KAS */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            
            {/* Filter dan Pencarian */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs">
              <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Cari transaksi arus kas..."
                    value={ak_searchQuery}
                    onChange={(e) => setAk_searchQuery(e.target.value)}
                    className="w-full p-2.5 pl-8 border border-slate-200 rounded-xl font-bold bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs"
                  />
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400 absolute left-2.5 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={ak_filterType}
                    onChange={(e) => setAk_filterType(e.target.value)}
                    className="p-2 border border-slate-200 rounded-xl font-bold bg-white focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="semua">Semua Tipe</option>
                    <option value="masuk">Kas Masuk</option>
                    <option value="keluar">Kas Keluar</option>
                  </select>
                  <select
                    value={ak_filterStatus}
                    onChange={(e) => setAk_filterStatus(e.target.value)}
                    className="p-2 border border-slate-200 rounded-xl font-bold bg-white focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="semua">Semua Status</option>
                    <option value="lunas">Lunas</option>
                    <option value="hutang">Hutang</option>
                  </select>
                </div>
              </div>
              <button
                onClick={() => handleExportCSV('arus_kas')}
                className="bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-emerald-800 font-black px-3 py-2.5 rounded-xl shadow-sm flex items-center justify-center space-x-2 transition-all w-full md:w-auto shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Export Excel</span>
              </button>
            </div>

            {/* Tabel Data Arus Kas */}
            <div className="overflow-x-auto border rounded-2xl shadow-sm">
              <table className="w-full text-left text-xs min-w-[600px]">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b">
                  <tr>
                    <th className="p-3 w-12 text-center font-bold">No</th>
                    <th className="p-3 w-24">Tanggal</th>
                    <th className="p-3 w-20 text-center">Tipe</th>
                    <th className="p-3">Uraian / Kategori</th>
                    <th className="p-3 text-right w-32">Nominal (Rp)</th>
                    <th className="p-3 text-center w-24">Status</th>
                    {isAdmin && <th className="p-3 text-center w-28">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                  {ak_paginatedTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={isAdmin ? 7 : 6} className="text-center py-12 text-slate-400 italic font-bold">
                        Belum ada transaksi arus kas terdaftar.
                      </td>
                    </tr>
                  ) : (
                    ak_paginatedTransactions.map((t, idx) => (
                      <tr key={t.id} className={`hover:bg-slate-50 transition-colors ${ak_editingId === t.id ? 'bg-amber-50/40' : ''}`}>
                        <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/20">
                          {(ak_currentPage - 1) * ak_itemsPerPage + idx + 1}
                        </td>
                        <td className="p-3 text-slate-505 text-slate-500 font-bold">{t.date}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                            t.type === 'masuk' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {t.type === 'masuk' ? 'Masuk' : 'Keluar'}
                          </span>
                        </td>
                        <td className="p-3 space-y-1">
                          <p className="font-extrabold text-slate-800 leading-normal">{t.uraian}</p>
                          <p className="text-[10px] text-slate-450 font-bold truncate max-w-xs">{t.category}</p>
                          {t.keterangan && <p className="text-[10px] text-slate-500 font-medium italic">Keterangan: {t.keterangan}</p>}
                        </td>
                        <td className={`p-3 text-right font-black font-mono text-sm ${
                          t.type === 'masuk' ? 'text-emerald-700' : 'text-rose-700'
                        }`}>
                          {t.type === 'masuk' ? '+' : '-'}{formatRupiah(t.amount)}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => { if(isAdmin) { ak_handleToggleStatus(t.id); } }}
                            disabled={!isAdmin}
                            className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase transition-all ${
                              t.status === 'lunas'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-205 border-emerald-200'
                                : 'bg-amber-55 bg-amber-50 text-amber-808 text-amber-800 border border-amber-205 border-amber-200'
                            }`}
                          >
                            {t.status === 'lunas' ? 'Lunas' : 'Hutang'}
                          </button>
                        </td>
                        {isAdmin && (
                          <td className="p-3 text-center">
                            <div className="flex justify-center items-center gap-1.5">
                              <button
                                onClick={() => ak_handleEditTransactionInit(t)}
                                className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors"
                                title="Edit Catatan"
                              >
                                <Icons.Edit />
                              </button>
                              <button
                                onClick={() => ak_handleDeleteTransaction(t.id)}
                                className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                                title="Hapus Transaksi"
                              >
                                <Icons.Trash />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginasi Arus Kas */}
            {ak_totalPages > 1 && (
              <div className="flex justify-between items-center pt-3 text-xs font-bold text-slate-500">
                <span>Halaman {ak_currentPage} dari {ak_totalPages}</span>
                <div className="flex items-center space-x-1">
                  <button
                    disabled={ak_currentPage === 1}
                    onClick={() => setAk_currentPage(ak_currentPage - 1)}
                    className="px-2.5 py-1.5 border rounded-lg bg-white hover:bg-slate-50 disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <button
                    disabled={ak_currentPage === ak_totalPages}
                    onClick={() => setAk_currentPage(ak_currentPage + 1)}
                    className="px-2.5 py-1.5 border rounded-lg bg-white hover:bg-slate-50 disabled:opacity-40"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
});
export default ArusKasTab;
