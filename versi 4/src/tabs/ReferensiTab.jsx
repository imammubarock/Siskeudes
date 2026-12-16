import React from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah, getWarnaBg } from '../utils/helpers';

export const ReferensiTab = ({
  refSubTab,
  setRefSubTab,
  isAdmin,
  bidangList,
  sumberDanaList,
  kodeRekeningList,
  pelaksanaList,
  setNewSumber,
  setIsEditingSumber,
  setShowSumberDanaModal,
  handleDeleteSumberDana,
  setNewBidang,
  setIsEditingBidang,
  setShowBidangModal,
  handleDeleteBidang,
  setNewRekening,
  setIsEditingRekening,
  setShowKodeRekeningModal,
  handleDeleteRekening,
  setNewPelaksana,
  setIsEditingPelaksana,
  setShowPelaksanaModal,
  handleDeletePelaksana
}) => {
  return (
    <div className="space-y-6 animate-fadeIn text-xs md:text-sm">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
          <div>
            <h2 className="text-xl md:text-2xl font-black text-slate-805 flex items-center space-x-2">
              <span className="p-1.5 bg-emerald-700 rounded-xl text-white"><Icons.Referensi /></span>
              <span>Master Data & Referensi Siskeudes</span>
            </h2>
            <p className="text-xs text-slate-500">Konfigurasi dasar rekening APBDes, klasifikasi bidang, pelaksana, dan sumber pendanaan.</p>
          </div>
        </div>

        {/* Sub-Navigasi Menu Referensi */}
        <div className="flex flex-wrap gap-1.5 border-b pb-3">
          {[
            { id: 'sumber_dana', label: 'Sumber Pendanaan' },
            { id: 'bidang', label: 'Klasifikasi Bidang' },
            { id: 'rekening', label: 'Rekening Belanja' },
            { id: 'pelaksana', label: 'Pelaksana Kegiatan (PKA)' }
          ].map(sub => (
            <button
              key={sub.id}
              onClick={() => setRefSubTab(sub.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                refSubTab === sub.id
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>

        {/* SUBTAB: SUMBER DANA */}
        {refSubTab === 'sumber_dana' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Daftar Sumber Pendanaan Desa</h3>
              {isAdmin && (
                <button
                  onClick={() => {
                    setNewSumber({ code: '', nama: '', kodeRekening: '', paguTarget: '', warna: 'emerald' });
                    setIsEditingSumber(null);
                    setShowSumberDanaModal(true);
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] px-3 py-2 rounded-xl flex items-center space-x-1 transition-all"
                >
                  <Icons.Plus /> <span>Tambah Sumber Dana</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase">
                  <tr>
                    <th className="p-3 w-12 text-center font-bold">No</th>
                    <th className="p-3 w-24">Kode Akun</th>
                    <th className="p-3">Nama Anggaran / Sumber Pendapatan</th>
                    <th className="p-3">Kode Rekening</th>
                    <th className="p-3 text-right">Target Pagu APBDes</th>
                    {isAdmin && <th className="p-3 text-center w-24">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                  {sumberDanaList.map((s, idx) => (
                    <tr key={s.code} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/30">{idx + 1}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase text-white shadow-sm ${getWarnaBg(s.warna)}`}>
                          {s.code}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-slate-800">{s.nama}</td>
                      <td className="p-3 font-mono text-slate-500 font-bold">{s.kodeRekening}</td>
                      <td className="p-3 text-right font-black text-emerald-700 font-mono">{formatRupiah(s.paguTarget)}</td>
                      {isAdmin && (
                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setNewSumber({ code: s.code, nama: s.nama, kodeRekening: s.kodeRekening, paguTarget: s.paguTarget, warna: s.warna });
                                setIsEditingSumber(s.code);
                                setShowSumberDanaModal(true);
                              }}
                              className="text-emerald-700 hover:bg-emerald-50 p-1 rounded"
                            >
                              <Icons.Edit />
                            </button>
                            <button
                              onClick={() => handleDeleteSumberDana(s.code)}
                              className="text-rose-600 hover:bg-rose-50 p-1 rounded"
                            >
                              <Icons.Trash />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUBTAB: BIDANG */}
        {refSubTab === 'bidang' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Daftar Bidang Penyelenggaraan Desa</h3>
              {isAdmin && (
                <button
                  onClick={() => {
                    setNewBidang({ code: '', nama: '' });
                    setIsEditingBidang(null);
                    setShowBidangModal(true);
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] px-3 py-2 rounded-xl flex items-center space-x-1 transition-all"
                >
                  <Icons.Plus /> <span>Tambah Bidang Baru</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase">
                  <tr>
                    <th className="p-3 w-12 text-center font-bold">No</th>
                    <th className="p-3 w-28">Kode Bidang</th>
                    <th className="p-3">Kategori Bidang</th>
                    {isAdmin && <th className="p-3 text-center w-24">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                  {bidangList.map((b, idx) => (
                    <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/30">{idx + 1}</td>
                      <td className="p-3 font-mono font-bold text-slate-500">{b.code}</td>
                      <td className="p-3 font-bold text-slate-800">{b.nama}</td>
                      {isAdmin && (
                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setNewBidang({ code: b.code, nama: b.nama });
                                setIsEditingBidang(b.id);
                                setShowBidangModal(true);
                              }}
                              className="text-emerald-700 hover:bg-emerald-50 p-1 rounded"
                            >
                              <Icons.Edit />
                            </button>
                            <button
                              onClick={() => handleDeleteBidang(b.id)}
                              className="text-rose-600 hover:bg-rose-50 p-1 rounded"
                            >
                              <Icons.Trash />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUBTAB: REKENING */}
        {refSubTab === 'rekening' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Kode Rekening Klasifikasi Belanja</h3>
              {isAdmin && (
                <button
                  onClick={() => {
                    setNewRekening({ code: '', nama: '', bidangId: bidangList[0]?.id || '' });
                    setIsEditingRekening(null);
                    setShowKodeRekeningModal(true);
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] px-3 py-2 rounded-xl flex items-center space-x-1 transition-all"
                >
                  <Icons.Plus /> <span>Tambah Rekening</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase">
                  <tr>
                    <th className="p-3 w-12 text-center font-bold">No</th>
                    <th className="p-3 w-28">Kode Rekening</th>
                    <th className="p-3">Nama Urusan / Rekening Belanja</th>
                    <th className="p-3">Urusan Bidang</th>
                    {isAdmin && <th className="p-3 text-center w-24">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                  {kodeRekeningList.map((r, idx) => {
                    const bName = bidangList.find(b => b.id === r.bidangId)?.nama || '-';
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/30">{idx + 1}</td>
                        <td className="p-3 font-mono font-bold text-slate-500">{r.code}</td>
                        <td className="p-3 font-bold text-slate-800">{r.nama || r.text}</td>
                        <td className="p-3 text-slate-500 font-medium truncate max-w-xs">{bName}</td>
                        {isAdmin && (
                          <td className="p-3 text-center">
                            <div className="flex justify-center gap-1.5">
                              <button
                                onClick={() => {
                                  setNewRekening({ code: r.code, nama: r.nama || r.text, bidangId: r.bidangId });
                                  setIsEditingRekening(r.id);
                                  setShowKodeRekeningModal(true);
                                }}
                                className="text-emerald-700 hover:bg-emerald-50 p-1 rounded"
                              >
                                <Icons.Edit />
                              </button>
                              <button
                                onClick={() => handleDeleteRekening(r.id)}
                                className="text-rose-600 hover:bg-rose-50 p-1 rounded"
                              >
                                <Icons.Trash />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUBTAB: PELAKSANA */}
        {refSubTab === 'pelaksana' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Aparatur Pelaksana Kegiatan Anggaran (PKA)</h3>
              {isAdmin && (
                <button
                  onClick={() => {
                    setNewPelaksana({ nama: '', jabatan: '' });
                    setIsEditingPelaksana(null);
                    setShowPelaksanaModal(true);
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] px-3 py-2 rounded-xl flex items-center space-x-1 transition-all"
                >
                  <Icons.Plus /> <span>Tambah Pelaksana</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-605 text-slate-600 font-bold uppercase">
                  <tr>
                    <th className="p-3 w-12 text-center font-bold">No</th>
                    <th className="p-3">Nama Lengkap Pejabat Pelaksana</th>
                    <th className="p-3">Jabatan / Tanggung Jawab Teknis</th>
                    {isAdmin && <th className="p-3 text-center w-24">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                  {pelaksanaList.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/30">{idx + 1}</td>
                      <td className="p-3 font-bold text-slate-800">{p.nama}</td>
                      <td className="p-3 text-slate-500 font-bold">{p.jabatan}</td>
                      {isAdmin && (
                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setNewPelaksana({ nama: p.nama, jabatan: p.jabatan });
                                setIsEditingPelaksana(p.id);
                                setShowPelaksanaModal(true);
                              }}
                              className="text-emerald-700 hover:bg-emerald-50 p-1 rounded"
                            >
                              <Icons.Edit />
                            </button>
                            <button
                              onClick={() => handleDeletePelaksana(p.id)}
                              className="text-rose-600 hover:bg-rose-50 p-1 rounded"
                            >
                              <Icons.Trash />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default ReferensiTab;
