import React from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah, getWarnaBg, getDefaultDateForYear } from '../utils/helpers';
import EmptyState from '../components/EmptyState';

export const SppKegiatanTab = React.memo(({
  isAdmin,
  kegiatanList,
  sumberDanaList,
  belanjaList,
  paginatedBelanjaList,
  currentPage,
  setCurrentPage,
  totalPages,
  ITEMS_PER_PAGE,
  belanjaSearch,
  setBelanjaSearch,
  setNewBelanja,
  setIsEditingBelanja,
  setShowBelanjaModal,
  handleDeleteBelanja,
  handleExportCSV,
  selectedYear
}) => {
  return (
    <div className="space-y-4 md:space-y-6 animate-fadeIn text-xs md:text-sm">
      <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base md:text-2xl font-black text-slate-800 flex items-center space-x-2">
              <span className="arch-title-icon !w-9 !h-9"><Icons.Transaksi /></span>
              <span>Buku Pembantu Kas Umum: Belanja Desa (SPP)</span>
            </h2>
            <p className="text-[11px] md:text-xs text-slate-500 mt-0.5">Mencatat, melacak, dan menatausahakan transaksi realisasi riil belanja program kegiatan desa.</p>
          </div>
          
          {isAdmin && (
            <button
              onClick={() => {
                // LOGIKA OTOMATIS: Pencarian Nomor Urut SPP Terbesar
                const tahunAktif = selectedYear || '2026';
                let nextSpp = `0001/SPP/HB/${tahunAktif}`; // Default Fallback
                if (belanjaList.length > 0) {
                  let maxNum = 0;
                  let templateSpp = '';
                  let padding = 4;
                  
                  belanjaList.forEach(b => {
                    const match = b.nomorSpp.match(/^(\d+)(.*)/);
                    if (match) {
                      const num = parseInt(match[1], 10);
                      if (num > maxNum) {
                        maxNum = num;
                        padding = match[1].length;
                        templateSpp = match[2]; // menyimpan sisa string belakang
                      }
                    }
                  });

                  if (maxNum > 0) {
                    nextSpp = (maxNum + 1).toString().padStart(padding, '0') + templateSpp;
                  } else {
                     const lastSpp = belanjaList[belanjaList.length - 1].nomorSpp;
                     nextSpp = lastSpp + ' (Copy)'; 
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
              }}
              className="w-full md:w-auto justify-center theme-primary-btn font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center space-x-1.5 self-start md:self-auto shrink-0"
            >
              <Icons.Plus /> <span>Buat Buku Kas Baru (SPP)</span>
            </button>
          )}
        </div>

        {/* FILTER & PENCARIAN TRANSAKSI BELANJA */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={belanjaSearch}
              onChange={(e) => setBelanjaSearch(e.target.value)}
              placeholder="Cari transaksi berdasarkan No SPP, uraian belanja, atau nama pelaksana..."
              className="w-full p-2.5 pl-8 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-sm transition-all"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400 absolute left-2.5 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <button
            onClick={() => handleExportCSV('transaksi')}
            className="bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-emerald-800 font-black text-xs px-4 py-2.5 rounded-xl shadow-sm flex items-center justify-center space-x-2 transition-all shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Export Excel</span>
          </button>
        </div>

        {/* TAMPILAN KARTU KHUSUS HP (SPP) */}
        <div className="md:hidden space-y-3">
          {paginatedBelanjaList.length === 0 ? (
            <EmptyState
              icon="wallet"
              title="Belum ada transaksi SPP"
              subtitle="Belum ada realisasi belanja terdaftar atau tidak cocok dengan pencarian."
            />
          ) : (
            paginatedBelanjaList.map((bel) => {
              const kegiatan = kegiatanList.find(k => k.id === bel.kegiatanId);
              const subSDana = kegiatan ? kegiatan.sumberCode : 'ADD';
              const subWarna = sumberDanaList.find(s => s.code === subSDana)?.warna || 'slate';

              return (
                <div key={`m-${bel.id}`} className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[9.5px] font-black uppercase px-2 py-0.5 rounded text-white ${getWarnaBg(subWarna)}`}>
                          {subSDana}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-slate-700 truncate">{bel.nomorSpp}</span>
                      </div>
                      <p className="text-[10.5px] font-mono text-slate-400 mt-0.5">{bel.tanggal}</p>
                    </div>
                    <span className="font-mono text-sm font-black text-rose-600 shrink-0">
                      {formatRupiah(bel.jumlah)}
                    </span>
                  </div>

                  <p className="text-xs font-extrabold text-slate-800 leading-snug">
                    {kegiatan ? kegiatan.nama : 'Belanja Umum'}
                  </p>
                  {bel.keterangan && (
                    <p className="text-[11px] text-slate-500 leading-relaxed">{bel.keterangan}</p>
                  )}

                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/80">
                    <span className="text-[11px] text-slate-500 truncate pr-2">
                      Penerima: <strong className="text-slate-700">{bel.penerima || '-'}</strong>
                    </span>
                    {isAdmin && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            setNewBelanja({
                              nomorSpp: bel.nomorSpp,
                              tanggal: bel.tanggal,
                              kegiatanId: bel.kegiatanId,
                              jumlah: bel.jumlah,
                              keterangan: bel.keterangan,
                              penerima: bel.penerima
                            });
                            setIsEditingBelanja(bel.id);
                            setShowBelanjaModal(true);
                          }}
                          className="text-emerald-700 bg-white border border-slate-200 p-1.5 rounded-lg"
                        >
                          <Icons.Edit />
                        </button>
                        <button
                          onClick={() => handleDeleteBelanja(bel.id)}
                          className="text-rose-600 bg-white border border-slate-200 p-1.5 rounded-lg"
                        >
                          <Icons.Trash />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* TABEL BUKU KAS BELANJA UTAMA (DESKTOP / TABLET) */}
        <div className="hidden md:block overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3 w-12 text-center font-bold">No</th>
                <th className="p-3 w-28">No. Transaksi SPP</th>
                <th className="p-3 w-24">Tanggal</th>
                <th className="p-3">Program Kegiatan / Belanja</th>
                <th className="p-3 w-40">Pelaksana / Penerima</th>
                <th className="p-3 text-right w-38">Nominal (Rp) / Porsi Pagu</th>
                {isAdmin && <th className="p-3 text-center w-24">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
              {paginatedBelanjaList.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="text-center py-12 text-slate-400 italic font-bold">
                    Belum ada transaksi pengeluaran belanja riil terdaftar atau pencarian tidak ditemukan.
                  </td>
                </tr>
              ) : (
                paginatedBelanjaList.map((bel, idx) => {
                  const kegiatan = kegiatanList.find(k => k.id === bel.kegiatanId);
                  const subSDana = kegiatan ? kegiatan.sumberCode : 'ADD';
                  const subWarna = sumberDanaList.find(s => s.code === subSDana)?.warna || 'slate';
                  const paguKegiatan = kegiatan ? Number(kegiatan.pagu) : 0;
                  const persenSpp = paguKegiatan > 0 ? (Number(bel.jumlah) / paguKegiatan) * 100 : 0;
                  
                  return (
                    <tr key={bel.id} className="hover:bg-slate-50/55 transition-colors duration-150 border-b border-slate-100">
                      <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/30">
                        {(currentPage - 1) * ITEMS_PER_PAGE + idx + 1}
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-800" title={bel.nomorSpp}>
                        {bel.nomorSpp}
                      </td>
                      <td className="p-3 text-slate-500 font-bold font-mono">
                        {bel.tanggal}
                      </td>
                      <td className="p-3 space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className={`inline-block text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${getWarnaBg(subWarna)} text-white shadow-sm`}>
                            {subSDana}
                          </span>
                          <p className="font-extrabold text-slate-805 truncate max-w-sm" title={kegiatan ? kegiatan.nama : 'Belanja Umum'}>
                            {kegiatan ? kegiatan.nama : 'Belanja Umum'}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-normal" title={bel.keterangan}>
                          {bel.keterangan}
                        </p>
                      </td>
                      <td className="p-3 text-slate-600 text-[11px] font-bold">
                        {bel.penerima || '-'}
                      </td>

                      <td className="p-3 text-right space-y-1.5 w-40">
                        <span className="font-black text-rose-600 text-sm font-mono">
                          {formatRupiah(bel.jumlah)}
                        </span>
                        {paguKegiatan > 0 && (
                          <div className="flex items-center justify-end space-x-1.5">
                            <span className="text-[9px] text-slate-400 font-bold">Porsi Pagu:</span>
                            <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden inline-block border border-slate-200" title={`Pagu Kegiatan: ${formatRupiah(paguKegiatan)}`}>
                              <div className="bg-amber-500 h-full transition-all duration-300" style={{ width: `${Math.min(persenSpp, 100)}%` }}></div>
                            </div>
                            <span className="text-[10px] font-bold text-amber-600 font-mono">{persenSpp.toFixed(1)}%</span>
                          </div>
                        )}
                      </td>

                      {isAdmin && (
                        <td className="p-3 text-center">
                          <div className="flex justify-center items-center gap-1.5">
                            <button
                              onClick={() => {
                                setNewBelanja({
                                  nomorSpp: bel.nomorSpp,
                                  tanggal: bel.tanggal,
                                  kegiatanId: bel.kegiatanId,
                                  jumlah: bel.jumlah,
                                  keterangan: bel.keterangan,
                                  penerima: bel.penerima
                                });
                                setIsEditingBelanja(bel.id);
                                setShowBelanjaModal(true);
                              }}
                              className="text-emerald-700 hover:text-emerald-800 p-1 bg-emerald-50 hover:bg-emerald-100 rounded"
                              title="Edit Catatan"
                            >
                              <Icons.Edit />
                            </button>
                            <button
                              onClick={() => handleDeleteBelanja(bel.id)}
                              className="text-rose-600 hover:text-rose-750 p-1 bg-rose-50 hover:bg-rose-100 rounded"
                              title="Hapus Transaksi"
                            >
                              <Icons.Trash />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINASI BUKU KAS */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center pt-3 text-xs font-bold text-slate-500">
            <span>Menampilkan Halaman {currentPage} dari {totalPages}</span>
            <div className="flex items-center space-x-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="px-2.5 py-1.5 border rounded-lg bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                Kembali
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="px-2.5 py-1.5 border rounded-lg bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
export default SppKegiatanTab;
