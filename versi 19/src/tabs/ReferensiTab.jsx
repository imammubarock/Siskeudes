import React, { useState, useMemo } from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah, getWarnaBg } from '../utils/helpers';
import {
  SISKEUDES_PARAM_META,
  SISKEUDES_BIDANG,
  SISKEUDES_SUB_BIDANG,
  SISKEUDES_KEGIATAN_PARAMS,
  SISKEUDES_CODE_GUIDE,
  SISKEUDES_REKENING_GUIDE,
  normalizeSiskeudesCode
} from '../data/siskeudesParameters';

export const ReferensiTab = React.memo(({
  refSubTab,
  setRefSubTab,
  isAdmin,
  bidangList,
  sumberDanaList,
  kodeRekeningList,
  pelaksanaList,
  kegiatanList = [],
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
  handleDeletePelaksana,
  onSyncBidangSiskeudes,
  onUseParameterKegiatan
}) => {
  const [paramSearch, setParamSearch] = useState('');
  const [paramBidangFilter, setParamBidangFilter] = useState('');
  const [paramSubFilter, setParamSubFilter] = useState('');
  const [paramOnlyUsed, setParamOnlyUsed] = useState(false);
  const [showCodeGuide, setShowCodeGuide] = useState(false);

  // Set kode kegiatan yang sudah dipakai pada APBDes aktif
  const usedKegiatanCodes = useMemo(() => {
    const set = new Set();
    for (let i = 0; i < kegiatanList.length; i++) {
      const norm = normalizeSiskeudesCode(kegiatanList[i].code);
      if (norm) {
        set.add(norm);
        const parts = norm.split('.');
        if (parts.length >= 3) {
          set.add(`${parts[0].padStart(2, '0')}.${parts[1].padStart(2, '0')}.${parts[2].padStart(2, '0')}`);
        }
      }
    }
    return set;
  }, [kegiatanList]);

  // Cek apakah 5 Bidang resmi Siskeudes sudah lengkap di database
  const missingBidangCount = useMemo(() => {
    const existingCodes = new Set(bidangList.map((b) => normalizeSiskeudesCode(b.code)));
    return SISKEUDES_BIDANG.filter((sb) => !existingCodes.has(sb.code)).length;
  }, [bidangList]);

  const availableParamSubBidangs = useMemo(() => {
    if (!paramBidangFilter) return SISKEUDES_SUB_BIDANG;
    return SISKEUDES_SUB_BIDANG.filter((sb) => sb.bidangCode === paramBidangFilter);
  }, [paramBidangFilter]);

  // Filter hierarki Parameter Siskeudes (Bidang -> Sub Bidang -> Kegiatan)
  const filteredParamTree = useMemo(() => {
    const q = paramSearch.trim().toLowerCase();
    const matchedKeg = SISKEUDES_KEGIATAN_PARAMS.filter((k) => {
      if (paramBidangFilter && k.bidangCode !== paramBidangFilter) return false;
      if (paramSubFilter && k.subBidangCode !== paramSubFilter) return false;
      if (paramOnlyUsed && !usedKegiatanCodes.has(k.code)) return false;
      if (!q) return true;
      return (
        k.code.toLowerCase().includes(q) ||
        k.nama.toLowerCase().includes(q)
      );
    });

    const kegBySub = {};
    for (let i = 0; i < matchedKeg.length; i++) {
      const k = matchedKeg[i];
      if (!kegBySub[k.subBidangCode]) kegBySub[k.subBidangCode] = [];
      kegBySub[k.subBidangCode].push(k);
    }

    const tree = [];
    for (let bIdx = 0; bIdx < SISKEUDES_BIDANG.length; bIdx++) {
      const b = SISKEUDES_BIDANG[bIdx];
      if (paramBidangFilter && b.code !== paramBidangFilter) continue;
      const subNodes = [];
      for (let sIdx = 0; sIdx < SISKEUDES_SUB_BIDANG.length; sIdx++) {
        const sb = SISKEUDES_SUB_BIDANG[sIdx];
        if (sb.bidangCode !== b.code) continue;
        if (paramSubFilter && sb.code !== paramSubFilter) continue;
        const items = kegBySub[sb.code] || [];
        // Juga cocokkan pencarian pada nama sub bidang
        const subNameMatch = q && (sb.code.toLowerCase().includes(q) || sb.nama.toLowerCase().includes(q));
        const finalItems = items.length > 0
          ? items
          : (subNameMatch && !paramOnlyUsed
            ? SISKEUDES_KEGIATAN_PARAMS.filter((k) => k.subBidangCode === sb.code)
            : []);
        if (finalItems.length > 0) {
          subNodes.push({ ...sb, items: finalItems });
        }
      }
      if (subNodes.length > 0) {
        const totalItems = subNodes.reduce((acc, s) => acc + s.items.length, 0);
        tree.push({ ...b, subBidangs: subNodes, totalItems });
      }
    }
    return { tree, totalMatched: tree.reduce((acc, b) => acc + b.totalItems, 0) };
  }, [paramSearch, paramBidangFilter, paramSubFilter, paramOnlyUsed, usedKegiatanCodes]);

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
            { id: 'parameter_siskeudes', label: 'Parameter Siskeudes (252)' },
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
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Daftar Bidang Penyelenggaraan Desa</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Standar resmi Siskeudes {SISKEUDES_PARAM_META.kabupaten}: Kode <span className="font-mono font-bold">01</span> s/d <span className="font-mono font-bold">05</span> ({SISKEUDES_SUB_BIDANG.length} Sub Bidang).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {isAdmin && onSyncBidangSiskeudes && (
                  <button
                    type="button"
                    onClick={onSyncBidangSiskeudes}
                    className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-[11px] px-3 py-2 rounded-xl flex items-center space-x-1 transition-colors"
                    title="Sesuaikan & lengkapi 5 Bidang resmi (01–05) sesuai Parameter Siskeudes Banyuwangi"
                  >
                    <span>⚡</span>
                    <span>{missingBidangCount > 0 ? `Lengkapi ${missingBidangCount} Bidang Siskeudes` : 'Standarisasi 5 Bidang Siskeudes'}</span>
                  </button>
                )}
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
            </div>

            {/* TAMPILAN KARTU KHUSUS HP (BIDANG) */}
            <div className="md:hidden space-y-2">
              {bidangList.map((b) => {
                const normCode = normalizeSiskeudesCode(b.code);
                const subCount = SISKEUDES_SUB_BIDANG.filter((sb) => sb.bidangCode === normCode).length;
                const kegParamCount = SISKEUDES_KEGIATAN_PARAMS.filter((k) => k.bidangCode === normCode).length;
                return (
                <div key={`m-${b.id}`} className="bg-slate-50/70 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-[10.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                        {b.code}
                      </span>
                      {subCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setParamBidangFilter(normCode);
                            setParamSubFilter('');
                            setRefSubTab('parameter_siskeudes');
                          }}
                          className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded"
                        >
                          {subCount} Sub Bidang · {kegParamCount} Param &rsaquo;
                        </button>
                      )}
                    </div>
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
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto border border-slate-150 rounded-2xl shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase">
                  <tr>
                    <th className="p-3 w-12 text-center font-bold">No</th>
                    <th className="p-3 w-28">Kode Bidang</th>
                    <th className="p-3">Kategori Bidang</th>
                    <th className="p-3 w-52">Parameter Siskeudes</th>
                    {isAdmin && <th className="p-3 text-center w-24">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                  {bidangList.map((b, idx) => {
                    const normCode = normalizeSiskeudesCode(b.code);
                    const subCount = SISKEUDES_SUB_BIDANG.filter((sb) => sb.bidangCode === normCode).length;
                    const kegParamCount = SISKEUDES_KEGIATAN_PARAMS.filter((k) => k.bidangCode === normCode).length;
                    return (
                    <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/30">{idx + 1}</td>
                      <td className="p-3 font-mono font-bold text-slate-500">{b.code}</td>
                      <td className="p-3 font-bold text-slate-800">{b.nama}</td>
                      <td className="p-3">
                        {subCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setParamBidangFilter(normCode);
                              setParamSubFilter('');
                              setRefSubTab('parameter_siskeudes');
                            }}
                            className="inline-flex items-center gap-1 text-[10.5px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-lg transition-colors"
                          >
                            <span>{subCount} Sub Bidang · {kegParamCount} Kegiatan</span>
                            <span>&rsaquo;</span>
                          </button>
                        ) : (
                          <span className="text-[10.5px] text-slate-400 italic">Kode non-standar</span>
                        )}
                      </td>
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
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUBTAB BARU: PARAMETER RESMI BIDANG, SUB BIDANG & KEGIATAN SISKEUDES */}
        {refSubTab === 'parameter_siskeudes' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-blue-200/80 bg-blue-50/70 p-3.5 md:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-blue-600 text-white">
                    Siskeudes Resmi
                  </span>
                  <h3 className="text-xs md:text-sm font-extrabold text-slate-800">
                    Daftar Parameter Bidang, Sub Bidang &amp; Kegiatan
                  </h3>
                </div>
                <p className="text-[11px] text-slate-600">
                  {SISKEUDES_PARAM_META.kabupaten} ({SISKEUDES_PARAM_META.kodeProvinsi}.{SISKEUDES_PARAM_META.kodeKabupaten} • {SISKEUDES_PARAM_META.provinsi})
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
                <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800">{SISKEUDES_BIDANG.length} Bidang</span>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800">{SISKEUDES_SUB_BIDANG.length} Sub Bidang</span>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800">{SISKEUDES_KEGIATAN_PARAMS.length} Kegiatan</span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
                  ✓ {usedKegiatanCodes.size} Aktif di APBDes
                </span>
                <button
                  type="button"
                  onClick={() => setShowCodeGuide((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 transition-colors"
                >
                  📘 {showCodeGuide ? 'Tutup Petunjuk Kode' : 'Petunjuk Penempatan Kode'}
                </button>
              </div>
            </div>

            {/* PETUNJUK PENEMPATAN KODE STANDAR SISKEUDES (BIDANG 01-05 & REKENING 5.1-5.4) */}
            {showCodeGuide && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/55 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                    📘 Petunjuk Penempatan Kode Standar Siskeudes
                  </h4>
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    Format: BB.SS.KK (90–99 = Kewenangan Lokal Kab. Banyuwangi)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {SISKEUDES_CODE_GUIDE.map((g) => (
                    <div key={g.kode} className="bg-white rounded-xl border border-slate-200/90 p-3 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10.5px] font-black text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">{g.kode}</span>
                        <p className="text-[11px] font-extrabold text-slate-800 leading-tight">{g.judul}</p>
                      </div>
                      <p className="text-[10.5px] text-slate-600 leading-relaxed">{g.ringkasan}</p>
                      <p className="text-[10px] font-bold text-emerald-700 pt-1 border-t border-slate-100">{g.rekening}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-amber-200/70">
                  {SISKEUDES_REKENING_GUIDE.map((r) => (
                    <div key={r.prefix} className="bg-white/90 rounded-xl border border-slate-200/80 p-2.5 space-y-0.5">
                      <p className="text-[11px] font-black text-slate-800">
                        <span className="font-mono text-emerald-700">{r.prefix}</span> · {r.nama}
                      </p>
                      <p className="text-[10px] text-slate-500 leading-snug">{r.contoh}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Filter & Pencarian Parameter */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Filter Bidang</label>
                <select
                  value={paramBidangFilter}
                  onChange={(e) => {
                    setParamBidangFilter(e.target.value);
                    setParamSubFilter('');
                  }}
                  className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold bg-white"
                >
                  <option value="">Semua Bidang (01 – 05)</option>
                  {SISKEUDES_BIDANG.map((b) => (
                    <option key={b.code} value={b.code}>{b.code} - {b.nama}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Filter Sub Bidang</label>
                <select
                  value={paramSubFilter}
                  onChange={(e) => setParamSubFilter(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold bg-white"
                >
                  <option value="">Semua Sub Bidang ({availableParamSubBidangs.length})</option>
                  {availableParamSubBidangs.map((sb) => (
                    <option key={sb.code} value={sb.code}>{sb.code} - {sb.nama}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Cari Kode / Nama Kegiatan</label>
                <input
                  type="text"
                  value={paramSearch}
                  onChange={(e) => setParamSearch(e.target.value)}
                  placeholder="Contoh: 01.01, Siltap, Posyandu, Jalan..."
                  className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold bg-white"
                />
              </div>
              <div className="flex flex-col justify-end gap-1.5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={paramOnlyUsed}
                    onChange={(e) => setParamOnlyUsed(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  <span className="truncate">Hanya yg dipakai di APBDes</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 px-1">
              <span>Menampilkan <strong className="text-slate-800">{filteredParamTree.totalMatched}</strong> dari {SISKEUDES_KEGIATAN_PARAMS.length} parameter kegiatan</span>
              {(paramSearch || paramBidangFilter || paramSubFilter || paramOnlyUsed) && (
                <button
                  type="button"
                  onClick={() => {
                    setParamSearch('');
                    setParamBidangFilter('');
                    setParamSubFilter('');
                    setParamOnlyUsed(false);
                  }}
                  className="text-blue-600 hover:underline font-bold"
                >
                  Reset Filter
                </button>
              )}
            </div>

            {/* Daftar Hirarki Bidang -> Sub Bidang -> Kegiatan */}
            {filteredParamTree.tree.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-bold text-slate-400">
                Tidak ada parameter Siskeudes yang cocok dengan filter pencarian.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredParamTree.tree.map((bidang) => (
                  <div key={bidang.code} className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs bg-white">
                    {/* Header Bidang */}
                    <div className="px-3.5 md:px-4 py-2.5 bg-slate-800 text-white flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-white/15 shrink-0">
                          {bidang.code}
                        </span>
                        <h4 className="text-xs md:text-sm font-extrabold tracking-tight truncate">
                          {bidang.nama}
                        </h4>
                      </div>
                      <span className="text-[10px] font-bold bg-white/15 px-2 py-0.5 rounded-full shrink-0">
                        {bidang.totalItems} Kegiatan
                      </span>
                    </div>

                    {/* Daftar Sub Bidang */}
                    <div className="divide-y divide-slate-200">
                      {bidang.subBidangs.map((sub) => (
                        <div key={sub.code}>
                          <div className="px-3.5 md:px-4 py-2 bg-slate-100/80 border-b border-slate-200/80 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-[11px] font-black text-blue-700 shrink-0">
                                {sub.code}.
                              </span>
                              <span className="text-xs font-extrabold text-slate-800 leading-snug">
                                {sub.nama}
                              </span>
                            </div>
                            <span className="text-[10px] font-bold text-slate-500 shrink-0">
                              {sub.items.length}
                            </span>
                          </div>

                          {/* Daftar Kegiatan dalam Sub Bidang */}
                          <div className="divide-y divide-slate-100">
                            {sub.items.map((item) => {
                              const isUsed = usedKegiatanCodes.has(item.code);
                              return (
                                <div
                                  key={item.code}
                                  className={`px-3.5 md:px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors ${
                                    isUsed ? 'bg-emerald-50/40' : 'hover:bg-slate-50/60'
                                  }`}
                                >
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                                      {item.code}.
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-slate-800 leading-snug">
                                        {item.nama}
                                      </p>
                                      {isUsed && (
                                        <span className="inline-block mt-1 text-[9.5px] font-extrabold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                                          ✓ Terdaftar di APBDes
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {isAdmin && onUseParameterKegiatan && (
                                    <button
                                      type="button"
                                      onClick={() => onUseParameterKegiatan(item)}
                                      className="self-end sm:self-center shrink-0 text-[10.5px] font-bold px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 transition-colors"
                                    >
                                      + Pakai ke APBDes
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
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
