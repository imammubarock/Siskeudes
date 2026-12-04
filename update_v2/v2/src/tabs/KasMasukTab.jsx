import React from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah, getWarnaBg, getDefaultDateForYear } from '../utils/helpers';

export const KasMasukTab = ({
  isAdmin,
  anggaranMasuk,
  sumberDanaList,
  totalTargetPendapatan,
  totalKasMasuk,
  setNewAnggaranMasuk,
  setIsEditingAnggaranMasuk,
  setShowAnggaranMasukModal,
  handleDeleteKasMasuk,
  selectedYear
}) => {
  return (
    <div className="space-y-6 animate-fadeIn text-xs md:text-sm">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-black text-slate-850 flex items-center space-x-2">
              <span className="p-1.5 bg-emerald-700 rounded-xl text-white"><Icons.Pagu /></span>
              <span>Kas Masuk & Penerimaan Pagu Desa</span>
            </h2>
            <p className="text-xs text-slate-500">Pencatatan realisasi mutasi pencairan kas negara/daerah ke rekening kas desa.</p>
          </div>
          {isAdmin && (
            <button
              onClick={() => {
                setNewAnggaranMasuk({
                  tanggal: getDefaultDateForYear(selectedYear),
                  sumberCode: sumberDanaList[0]?.code || '',
                  jumlah: '',
                  keterangan: ''
                });
                setIsEditingAnggaranMasuk(null);
                setShowAnggaranMasukModal(true);
              }}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-sm flex items-center space-x-1 transition-all"
            >
              <Icons.Plus /> <span>Catat Kas Masuk Baru</span>
            </button>
          )}
        </div>

        {/* KARTU MONITORING PENERIMAAN KAS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-50 p-4 border rounded-2xl flex flex-col justify-between shadow-sm border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Target Pagu APBDes</span>
            <strong className="text-xl font-mono text-slate-805 mt-2">{formatRupiah(totalTargetPendapatan)}</strong>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Total Kas Masuk (Cair)</span>
            <strong className="text-xl font-mono text-emerald-700 mt-2">{formatRupiah(totalKasMasuk)}</strong>
          </div>
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Sisa Belum Cair</span>
            <strong className="text-xl font-mono text-amber-700 mt-2">{formatRupiah(totalTargetPendapatan - totalKasMasuk)}</strong>
          </div>
        </div>

        {/* TABEL MUTASI MASUK */}
        <div className="overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase">
              <tr>
                <th className="p-3 w-12 text-center font-bold">No</th>
                <th className="p-3 w-28">Tanggal Cair</th>
                <th className="p-3 w-24">Sumber Dana</th>
                <th className="p-3">Rincian Transaksi / Bukti Transfer</th>
                <th className="p-3 text-right w-36">Jumlah Cair (Rp)</th>
                {isAdmin && <th className="p-3 text-center w-24">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
              {anggaranMasuk.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="text-center py-12 text-slate-400 italic font-bold">
                    Belum ada mutasi penerimaan kas masuk terdaftar.
                  </td>
                </tr>
              ) : (
                anggaranMasuk.map((inm, idx) => {
                  const refWarna = sumberDanaList.find(s => s.code === inm.sumberCode)?.warna || 'slate';
                  return (
                    <tr key={inm.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/30">{idx + 1}</td>
                      <td className="p-3 text-slate-500 font-bold font-mono">{inm.tanggal}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase text-white shadow-sm ${getWarnaBg(refWarna)}`}>
                          {inm.sumberCode}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-slate-800">{inm.keterangan}</td>
                      <td className="p-3 text-right font-black text-emerald-700 font-mono">{formatRupiah(inm.jumlah)}</td>
                      {isAdmin && (
                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setNewAnggaranMasuk({
                                  tanggal: inm.tanggal,
                                  sumberCode: inm.sumberCode,
                                  jumlah: inm.jumlah,
                                  keterangan: inm.keterangan
                                });
                                setIsEditingAnggaranMasuk(inm.id);
                                setShowAnggaranMasukModal(true);
                              }}
                              className="text-emerald-700 hover:bg-emerald-50 p-1 rounded transition-all duration-150"
                            >
                              <Icons.Edit />
                            </button>
                            <button
                              onClick={() => handleDeleteKasMasuk(inm.id)}
                              className="text-rose-600 hover:bg-rose-50 p-1 rounded transition-all duration-150"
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
      </div>
    </div>
  );
};
export default KasMasukTab;
