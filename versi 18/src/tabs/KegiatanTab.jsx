import React from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah, getWarnaBg, formatBulanName } from '../utils/helpers';
import EmptyState from '../components/EmptyState';

export const KegiatanTab = React.memo(({
  isAdmin,
  bidangList,
  sumberDanaList,
  kodeRekeningList,
  pelaksanaList,
  paginatedKegiatanList,
  currentPageKegiatan,
  setCurrentPageKegiatan,
  totalPagesKegiatan,
  ITEMS_PER_PAGE,
  filterSumber,
  setFilterSumber,
  filterPelaksana,
  setFilterPelaksana,
  filterNama,
  setFilterNama,
  setNewKegiatan,
  setIsEditingKegiatan,
  setShowKegiatanModal,
  handleDeleteKegiatan,
  realisasiKegiatanMap
}) => {
  return (
    <div className="space-y-4 md:space-y-6 animate-fadeIn text-xs md:text-sm">
      <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 shadow-sm space-y-4 md:space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <h2 className="text-base md:text-2xl font-black text-slate-800 flex items-center space-x-2">
              <span className="arch-title-icon !w-9 !h-9"><Icons.Kegiatan /></span>
              <span>Program Kerja &amp; Kegiatan APBDes</span>
            </h2>
            <p className="text-[11px] md:text-xs text-slate-500 mt-0.5">Pemetaan rencana kerja pembangunan desa dengan alokasi target pagu per kegiatan.</p>
          </div>
          {isAdmin && (
            <button
              onClick={() => {
                setNewKegiatan({
                  code: '',
                  nama: '',
                  bidangId: bidangList[0]?.id || '',
                  sumberCode: sumberDanaList[0]?.code || '',
                  kodeRekeningId: kodeRekeningList[0]?.id || '',
                  pagu: '',
                  pelaksanaId: pelaksanaList[0]?.id || '',
                  bulanMulai: '',
                  bulanSelesai: ''
                });
                setIsEditingKegiatan(null);
                setShowKegiatanModal(true);
              }}
              className="w-full md:w-auto justify-center theme-primary-btn font-black text-xs px-4 py-2.5 rounded-xl flex items-center space-x-1.5"
            >
              <Icons.Plus /> <span>Buat Kegiatan Baru</span>
            </button>
          )}
        </div>

        {/* FORM FILTER KEGIATAN */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border text-xs border-slate-200 shadow-inner">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wide mb-1">Filter Sumber Dana</label>
            <select
              value={filterSumber}
              onChange={(e) => setFilterSumber(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">Semua Sumber Dana</option>
              {sumberDanaList.map(s => <option key={s.code} value={s.code}>{s.code} - {s.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wide mb-1">Filter PKA Pelaksana</label>
            <select
              value={filterPelaksana}
              onChange={(e) => setFilterPelaksana(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">Semua Pelaksana</option>
              {pelaksanaList.map(p => <option key={p.id} value={p.id}>{p.nama} ({p.pemerintahan || p.jabatan})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wide mb-1">Pencarian Nama Program</label>
            <input
              type="text"
              placeholder="Ketik kata kunci kegiatan..."
              value={filterNama}
              onChange={(e) => setFilterNama(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* TAMPILAN KARTU KHUSUS HP (TANPA SCROLL SAMPING) */}
        <div className="md:hidden space-y-3">
          {paginatedKegiatanList.length === 0 ? (
            <EmptyState
              icon="search"
              title="Kegiatan tidak ditemukan"
              subtitle="Belum ada program kegiatan atau ubah kata kunci filter pencarian."
            />
          ) : (
            paginatedKegiatanList.map((keg) => {
              const realisasi = realisasiKegiatanMap[keg.id] || 0;
              const sisa = keg.pagu - realisasi;
              const persenRealisasi = keg.pagu > 0 ? (realisasi / keg.pagu) * 100 : 0;
              const subWarna = sumberDanaList.find(s => s.code === keg.sumberCode)?.warna || 'slate';
              const pkaName = pelaksanaList.find(p => p.id === keg.pelaksanaId)?.nama || 'Internal';

              return (
                <div key={`m-${keg.id}`} className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded text-white ${getWarnaBg(subWarna)}`}>
                        {keg.sumberCode}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-slate-500">{keg.code}</span>
                      {keg.bulanMulai && keg.bulanSelesai && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          {formatBulanName(keg.bulanMulai).substring(0, 3)}–{formatBulanName(keg.bulanSelesai).substring(0, 3)}
                        </span>
                      )}
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setNewKegiatan({
                              code: keg.code,
                              nama: keg.nama,
                              bidangId: keg.bidangId,
                              sumberCode: keg.sumberCode,
                              kodeRekeningId: keg.kodeRekeningId,
                              pagu: keg.pagu,
                              pelaksanaId: keg.pelaksanaId,
                              bulanMulai: keg.bulanMulai || '',
                              bulanSelesai: keg.bulanSelesai || ''
                            });
                            setIsEditingKegiatan(keg.id);
                            setShowKegiatanModal(true);
                          }}
                          className="text-emerald-700 bg-white border border-slate-200 p-1.5 rounded-lg"
                        >
                          <Icons.Edit />
                        </button>
                        <button
                          onClick={() => handleDeleteKegiatan(keg.id)}
                          className="text-rose-600 bg-white border border-slate-200 p-1.5 rounded-lg"
                        >
                          <Icons.Trash />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-extrabold text-slate-800 leading-snug">{keg.nama}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">PKA: <strong className="text-slate-700">{pkaName}</strong></p>
                  </div>

                  <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(persenRealisasi, 100)}%` }} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-[10.5px]">
                    <div className="bg-white rounded-lg p-2 border border-slate-200/80">
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Pagu</span>
                      <span className="font-mono font-extrabold text-slate-800 block truncate">{formatRupiah(keg.pagu)}</span>
                    </div>
                    <div className="bg-white rounded-lg p-2 border border-slate-200/80">
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Realisasi ({persenRealisasi.toFixed(0)}%)</span>
                      <span className="font-mono font-extrabold text-rose-600 block truncate">{formatRupiah(realisasi)}</span>
                    </div>
                    <div className="bg-white rounded-lg p-2 border border-slate-200/80">
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Sisa</span>
                      <span className={`font-mono font-extrabold block truncate ${sisa < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>{formatRupiah(sisa)}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* TABEL KEGIATAN UTAMA (DESKTOP / TABLET) */}
        <div className="hidden md:block overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead className="bg-slate-100/80 border-b border-slate-200 text-slate-600 font-bold uppercase">
              <tr>
                <th className="p-3 w-12 text-center font-bold">No</th>
                <th className="p-3 w-28">Kode Sub</th>
                <th className="p-3">Program / Rencana Kegiatan</th>
                <th className="p-3 w-32">Sumber & Pelaksana</th>
                <th className="p-3 text-right w-32">Pagu Anggaran</th>
                <th className="p-3 text-center w-40">Realisasi (SPP) / Progres</th>
                <th className="p-3 text-right w-32">Sisa Kegiatan</th>
                {isAdmin && <th className="p-3 text-center w-24">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
              {paginatedKegiatanList.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 8 : 7} className="text-center py-12 text-slate-400 italic font-bold">
                    Tidak ada rencana program kegiatan yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                paginatedKegiatanList.map((keg, idx) => {
                  const realisasi = realisasiKegiatanMap[keg.id] || 0;
                  const sisa = keg.pagu - realisasi;
                  const persenRealisasi = keg.pagu > 0 ? (realisasi / keg.pagu) * 100 : 0;
                  const subWarna = sumberDanaList.find(s => s.code === keg.sumberCode)?.warna || 'slate';
                  const pkaName = pelaksanaList.find(p => p.id === keg.pelaksanaId)?.nama || 'Internal';

                  return (
                    <tr key={keg.id} className="hover:bg-slate-50/55 transition-colors duration-150 border-b border-slate-100">
                      <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/30">
                        {(currentPageKegiatan - 1) * ITEMS_PER_PAGE + idx + 1}
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-500">{keg.code}</td>
                      <td className="p-3 space-y-1">
                        <p className="font-extrabold text-slate-800 leading-normal">{keg.nama}</p>
                        <div className="flex flex-wrap gap-1 items-center">
                          <p className="text-[10px] text-slate-400 font-bold">
                            Rek Belanja: {kodeRekeningList.find(r => r.id === keg.kodeRekeningId)?.code || '5.x.x.xx'}
                          </p>
                          {keg.bulanMulai && keg.bulanSelesai && (
                            <span className="inline-block text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-805 whitespace-nowrap">
                              ⏰ {formatBulanName(keg.bulanMulai).substring(0,3)} - {formatBulanName(keg.bulanSelesai).substring(0,3)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 space-y-1">
                        <span className={`inline-block text-[9px] font-black uppercase px-1.5 py-0.5 rounded text-white shadow-sm ${getWarnaBg(subWarna)}`}>
                          {keg.sumberCode}
                        </span>
                        <p className="text-[10px] text-slate-500 font-bold truncate max-w-[120px]">{pkaName}</p>
                      </td>
                      <td className="p-3 text-right font-black text-slate-800 font-mono">{formatRupiah(keg.pagu)}</td>
                      
                      <td className="p-3 text-right space-y-1.5 w-40">
                        <span className="font-black text-rose-600 font-mono">-{formatRupiah(realisasi)}</span>
                        <div className="flex items-center justify-end space-x-1.5">
                          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden inline-block border border-slate-200">
                            <div className="bg-rose-500 h-full transition-all duration-305" style={{ width: `${Math.min(persenRealisasi, 100)}%` }}></div>
                          </div>
                          <span className="text-[10px] font-bold text-rose-605 font-mono">{persenRealisasi.toFixed(0)}%</span>
                        </div>
                      </td>

                      <td className={`p-3 text-right font-black font-mono ${sisa < 0 ? 'text-rose-900 bg-rose-50' : 'text-emerald-700'}`}>
                        {formatRupiah(sisa)}
                      </td>
                      {isAdmin && (
                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setNewKegiatan({
                                  code: keg.code,
                                  nama: keg.nama,
                                  bidangId: keg.bidangId,
                                  sumberCode: keg.sumberCode,
                                  kodeRekeningId: keg.kodeRekeningId,
                                  pagu: keg.pagu,
                                  pelaksanaId: keg.pelaksanaId,
                                  bulanMulai: keg.bulanMulai || '',
                                  bulanSelesai: keg.bulanSelesai || ''
                                });
                                setIsEditingKegiatan(keg.id);
                                setShowKegiatanModal(true);
                              }}
                              className="text-emerald-700 hover:bg-emerald-50 p-1 rounded"
                            >
                              <Icons.Edit />
                            </button>
                            <button
                              onClick={() => handleDeleteKegiatan(keg.id)}
                              className="text-rose-600 hover:bg-rose-50 p-1 rounded"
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

        {/* PAGINASI TABEL KEGIATAN */}
        {totalPagesKegiatan > 1 && (
          <div className="flex justify-between items-center pt-3 text-xs font-bold text-slate-500">
            <span>Menampilkan Halaman {currentPageKegiatan} dari {totalPagesKegiatan}</span>
            <div className="flex items-center space-x-1">
              <button
                disabled={currentPageKegiatan === 1}
                onClick={() => setCurrentPageKegiatan(currentPageKegiatan - 1)}
                className="px-2.5 py-1.5 border rounded-lg bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                Kembali
              </button>
              <button
                disabled={currentPageKegiatan === totalPagesKegiatan}
                onClick={() => setCurrentPageKegiatan(currentPageKegiatan + 1)}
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
export default KegiatanTab;
