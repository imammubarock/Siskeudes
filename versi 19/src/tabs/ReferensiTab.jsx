import React from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah, getWarnaBg } from '../utils/helpers';

export const ReferensiTab = React.memo(({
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
    <div className="space-y-4 md:space-y-6 animate-fadeIn text-xs md:text-sm">
      <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 shadow-sm space-y-4 md:space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b pb-4">
          <div>
            <h2 className="text-base md:text-2xl font-black text-slate-800 flex items-center space-x-2">
              <span className="arch-title-icon !w-9 !h-9"><Icons.Referensi /></span>
              <span>Master Data &amp; Referensi Siskeudes</span>
            </h2>
            <p className="text-[11px] md:text-xs text-slate-500 mt-0.5">Konfigurasi dasar rekening APBDes, klasifikasi bidang, pelaksana, dan sumber pendanaan.</p>
          </div>
        </div>

        {/* Sub-Navigasi Menu Referensi (Scrollable mulus di HP) */}
        <div className="flex overflow-x-auto no-scrollbar gap-1.5 border-b pb-3 -mx-1 px-1">
          {[
            { id: 'sumber_dana', label: 'Sumber Pendanaan' },
            { id: 'bidang', label: 'Klasifikasi Bidang' },
            { id: 'rekening', label: 'Rekening Belanja' },
            { id: 'pelaksana', label: 'Pelaksana (PKA)' }
          ].map(sub => (
            <button
              key={sub.id}
              onClick={() => setRefSubTab(sub.id)}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                refSubTab === sub.id
                  ? 'theme-primary-btn'
                  : 'bg-slate-100 hover:bg-slate-200/70 text-slate-600'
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
                  className="theme-primary-btn font-bold text-[11px] px-3 py-2 rounded-xl flex items-center space-x-1"
                >
                  <Icons.Plus /> <span>Tambah Sumber Dana</span>
                </button>
              )}
            </div>

            {/* TAMPILAN KARTU KHUSUS HP (SUMBER DANA) */}
            <div className="md:hidden space-y-2.5">
              {sumberDanaList.map((s) => (
                <div key={`m-${s.code}`} className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase text-white ${getWarnaBg(s.warna)}`}>
                        {s.code}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-slate-500">{s.kodeRekening}</span>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setNewSumber({ code: s.code, nama: s.nama, kodeRekening: s.kodeRekening, paguTarget: s.paguTarget, warna: s.warna });
                            setIsEditingSumber(s.code);
                            setShowSumberDanaModal(true);
                          }}
                          className="text-emerald-700 bg-white border border-slate-200 p-1.5 rounded-lg"
                        >
                          <Icons.Edit />
                        </button>
                        <button
                          onClick={() => handleDeleteSumberDana(s.code)}
                          className="text-rose-600 bg-white border border-slate-200 p-1.5 rounded-lg"
                        >
                          <Icons.Trash />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-extrabold text-slate-800">{s.nama}</p>
                    <p className="font-mono text-xs font-black text-emerald-700 shrink-0">{formatRupiah(s.paguTarget)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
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
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Daftar Bidang Penyelenggaraan Desa</h3>
              {isAdmin && (
                <button
                  onClick={() => {
                    setNewBidang({ code: '', nama: '' });
                    setIsEditingBidang(null);
                    setShowBidangModal(true);
                  }}
                  className="theme-primary-btn font-bold text-[11px] px-3 py-2 rounded-xl flex items-center space-x-1"
                >
                  <Icons.Plus /> <span>Tambah Bidang</span>
                </button>
              )}
            </div>

            {/* TAMPILAN KARTU KHUSUS HP (BIDANG) */}
            <div className="md:hidden space-y-2">
              {bidangList.map((b) => (
                <div key={`m-${b.id}`} className="bg-slate-50/70 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[10.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                      {b.code}
                    </span>
                    <p className="text-xs font-bold text-slate-800 mt-1 leading-snug">{b.nama}</p>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setNewBidang({ code: b.code, nama: b.nama });
                          setIsEditingBidang(b.id);
                          setShowBidangModal(true);
                        }}
                        className="text-emerald-700 bg-white border border-slate-200 p-1.5 rounded-lg"
                      >
                        <Icons.Edit />
                      </button>
                      <button
                        onClick={() => handleDeleteBidang(b.id)}
                        className="text-rose-600 bg-white border border-slate-200 p-1.5 rounded-lg"
                      >
                        <Icons.Trash />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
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
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Kode Rekening Klasifikasi Belanja</h3>
              {isAdmin && (
                <button
                  onClick={() => {
                    setNewRekening({ code: '', nama: '', bidangId: bidangList[0]?.id || '' });
                    setIsEditingRekening(null);
                    setShowKodeRekeningModal(true);
                  }}
                  className="theme-primary-btn font-bold text-[11px] px-3 py-2 rounded-xl flex items-center space-x-1"
                >
                  <Icons.Plus /> <span>Tambah Rekening</span>
                </button>
              )}
            </div>

            {/* TAMPILAN KARTU KHUSUS HP (REKENING) */}
            <div className="md:hidden space-y-2">
              {kodeRekeningList.map((r) => {
                const bName = bidangList.find(b => b.id === r.bidangId)?.nama || '-';
                return (
                  <div key={`m-${r.id}`} className="bg-slate-50/70 border border-slate-200 rounded-xl p-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[10.5px] font-bold text-slate-600">{r.code}</span>
                      <p className="text-xs font-bold text-slate-800 mt-0.5 leading-snug">{r.nama || r.text}</p>
                      <p className="text-[10.5px] text-slate-500 mt-0.5 truncate">{bName}</p>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setNewRekening({ code: r.code, nama: r.nama || r.text, bidangId: r.bidangId });
                            setIsEditingRekening(r.id);
                            setShowKodeRekeningModal(true);
                          }}
                          className="text-emerald-700 bg-white border border-slate-200 p-1.5 rounded-lg"
                        >
                          <Icons.Edit />
                        </button>
                        <button
                          onClick={() => handleDeleteRekening(r.id)}
                          className="text-rose-600 bg-white border border-slate-200 p-1.5 rounded-lg"
                        >
                          <Icons.Trash />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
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
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Aparatur Pelaksana Kegiatan Anggaran (PKA)</h3>
              {isAdmin && (
                <button
                  onClick={() => {
                    setNewPelaksana({ nama: '', jabatan: '' });
                    setIsEditingPelaksana(null);
                    setShowPelaksanaModal(true);
                  }}
                  className="theme-primary-btn font-bold text-[11px] px-3 py-2 rounded-xl flex items-center space-x-1"
                >
                  <Icons.Plus /> <span>Tambah Pelaksana</span>
                </button>
              )}
            </div>

            {/* TAMPILAN KARTU KHUSUS HP (PELAKSANA) */}
            <div className="md:hidden space-y-2">
              {pelaksanaList.map((p) => (
                <div key={`m-${p.id}`} className="bg-slate-50/70 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800">{p.nama}</p>
                    <p className="text-[11px] text-slate-500">{p.jabatan}</p>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setNewPelaksana({ nama: p.nama, jabatan: p.jabatan });
                          setIsEditingPelaksana(p.id);
                          setShowPelaksanaModal(true);
                        }}
                        className="text-emerald-700 bg-white border border-slate-200 p-1.5 rounded-lg"
                      >
                        <Icons.Edit />
                      </button>
                      <button
                        onClick={() => handleDeletePelaksana(p.id)}
                        className="text-rose-600 bg-white border border-slate-200 p-1.5 rounded-lg"
                      >
                        <Icons.Trash />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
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
});
export default ReferensiTab;
