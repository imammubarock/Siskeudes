import React, { useState, useMemo } from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah, getWarnaBg, formatBulanName } from '../utils/helpers';
import EmptyState from '../components/EmptyState';
import {
  SISKEUDES_BIDANG,
  SISKEUDES_SUB_BIDANG,
  extractBidangCode,
  extractSubBidangCode,
  getSubBidangInfo,
  getParamKegiatanInfo,
  auditKegiatanList,
  suggestSiskeudesCodes
} from '../data/siskeudesParameters';

export const KegiatanTab = React.memo(({
  isAdmin,
  bidangList,
  sumberDanaList,
  kodeRekeningList,
  pelaksanaList,
  allKegiatanList = [],
  filteredKegiatanList = [],
  paginatedKegiatanList,
  currentPageKegiatan,
  setCurrentPageKegiatan,
  totalPagesKegiatan,
  ITEMS_PER_PAGE,
  filterBidang = '',
  setFilterBidang,
  filterSubBidang = '',
  setFilterSubBidang,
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
  realisasiKegiatanMap,
  onOpenParameterCatalog,
  onApplyCodeSuggestion,
  onApplyAllCodeSuggestions
}) => {
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'hierarchy'
  const [showAuditPanel, setShowAuditPanel] = useState(false);
  const [auditFilter, setAuditFilter] = useState('attention'); // 'attention' | 'all'
  const [selectedOverrides, setSelectedOverrides] = useState({});

  const auditReport = useMemo(() => {
    const base = allKegiatanList.length > 0 ? allKegiatanList : filteredKegiatanList;
    return auditKegiatanList(base, bidangList);
  }, [allKegiatanList, filteredKegiatanList, bidangList]);

  const auditItemsVisible = useMemo(() => {
    if (auditFilter === 'all') return auditReport.items;
    return auditReport.items.filter((it) => it.status !== 'OK');
  }, [auditReport, auditFilter]);

  const getChosenSuggestion = (item) => {
    const overrideCode = selectedOverrides[item.kegiatan.id];
    if (overrideCode) {
      const allOpts = [item.recommended, ...(item.alternatives || [])].filter(Boolean);
      const found = allOpts.find((o) => o.code === overrideCode);
      if (found) return found;
    }
    return item.recommended;
  };

  const availableSubBidangs = useMemo(() => {
    if (!filterBidang) return SISKEUDES_SUB_BIDANG;
    const bObj = bidangList.find((b) => b.id === filterBidang);
    const bCode = extractBidangCode(bObj?.code) || filterBidang;
    return SISKEUDES_SUB_BIDANG.filter((sb) => sb.bidangCode === bCode);
  }, [filterBidang, bidangList]);

  // Struktur Hirarki Siskeudes: Bidang -> Sub Bidang -> Kegiatan (untuk mode Hirarki)
  const hierarchyGroups = useMemo(() => {
    if (viewMode !== 'hierarchy') return [];
    const sourceList = filteredKegiatanList.length > 0 ? filteredKegiatanList : paginatedKegiatanList;

    const bidangMap = new Map();
    const getOrCreateBidang = (bCode, bNama) => {
      if (!bidangMap.has(bCode)) {
        bidangMap.set(bCode, {
          code: bCode,
          nama: bNama,
          subMap: new Map(),
          totalPagu: 0,
          totalRealisasi: 0,
          count: 0
        });
      }
      return bidangMap.get(bCode);
    };

    for (let i = 0; i < sourceList.length; i++) {
      const keg = sourceList[i];
      const realisasi = realisasiKegiatanMap[keg.id] || 0;
      const bObj = bidangList.find((b) => b.id === keg.bidangId);
      const bCode = extractBidangCode(bObj?.code) || extractBidangCode(keg.code) || '99';
      const stdBidang = SISKEUDES_BIDANG.find((b) => b.code === bCode);
      const bNama = bObj?.nama || stdBidang?.nama || 'Bidang Lainnya';

      const bGroup = getOrCreateBidang(bCode, bNama);
      bGroup.totalPagu += Number(keg.pagu || 0);
      bGroup.totalRealisasi += Number(realisasi || 0);
      bGroup.count += 1;

      const subInfo = getSubBidangInfo(keg.code);
      const subCode = subInfo ? subInfo.code : (extractSubBidangCode(keg.code) || `${bCode}.00`);
      const subNama = subInfo ? subInfo.nama : 'Sub Bidang Lainnya / Non-Standar';

      if (!bGroup.subMap.has(subCode)) {
        bGroup.subMap.set(subCode, {
          code: subCode,
          nama: subNama,
          items: [],
          totalPagu: 0,
          totalRealisasi: 0
        });
      }
      const subGroup = bGroup.subMap.get(subCode);
      subGroup.items.push(keg);
      subGroup.totalPagu += Number(keg.pagu || 0);
      subGroup.totalRealisasi += Number(realisasi || 0);
    }

    return Array.from(bidangMap.values())
      .sort((a, b) => a.code.localeCompare(b.code))
      .map((bg) => ({
        ...bg,
        subBidangs: Array.from(bg.subMap.values()).sort((a, b) => a.code.localeCompare(b.code))
      }));
  }, [viewMode, filteredKegiatanList, paginatedKegiatanList, bidangList, realisasiKegiatanMap]);

  const openEditModal = (keg) => {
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
  };

  const hasActiveFilter = Boolean(filterBidang || filterSubBidang || filterSumber || filterPelaksana || filterNama);

  return (
    <div className="space-y-4 md:space-y-6 animate-fadeIn text-xs md:text-sm">
      <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200 shadow-sm space-y-4 md:space-y-5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <h2 className="text-base md:text-2xl font-black text-slate-800 flex items-center space-x-2">
              <span className="arch-title-icon !w-9 !h-9"><Icons.Kegiatan /></span>
              <span>Program Kerja &amp; Kegiatan APBDes</span>
            </h2>
            <p className="text-[11px] md:text-xs text-slate-500 mt-0.5">
              Pemetaan rencana kerja sesuai klasifikasi Bidang, Sub Bidang &amp; Kegiatan Siskeudes Banyuwangi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setShowAuditPanel((v) => !v)}
              className={`flex-1 md:flex-none justify-center font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center space-x-1.5 border transition-colors ${
                showAuditPanel
                  ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                  : auditReport.needsAttentionCount > 0
                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
              }`}
            >
              <span>💡</span>
              <span>Usulan Kode</span>
              {auditReport.needsAttentionCount > 0 ? (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${showAuditPanel ? 'bg-white text-amber-700' : 'bg-amber-500 text-white'}`}>
                  {auditReport.needsAttentionCount}
                </span>
              ) : (
                <span className="text-[10px] font-black">✓</span>
              )}
            </button>
            {onOpenParameterCatalog && (
              <button
                type="button"
                onClick={onOpenParameterCatalog}
                className="flex-1 md:flex-none justify-center bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center space-x-1.5 transition-colors"
              >
                <span>📚</span> <span>Parameter</span>
              </button>
            )}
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
                className="flex-1 md:flex-none justify-center theme-primary-btn font-black text-xs px-4 py-2.5 rounded-xl flex items-center space-x-1.5"
              >
                <Icons.Plus /> <span>Buat Kegiatan Baru</span>
              </button>
            )}
          </div>
        </div>

        {/* PANEL AUDIT & USULAN KODE STANDAR SISKEUDES */}
        {showAuditPanel && (
          <div className="rounded-2xl border border-amber-200/90 bg-amber-50/45 p-3.5 md:p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h3 className="text-xs md:text-sm font-black text-slate-800 flex items-center gap-1.5">
                  <span>💡</span>
                  <span>Usulan &amp; Audit Kesesuaian Kode Standar Siskeudes</span>
                </h3>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Memeriksa apakah setiap kegiatan sudah memiliki Kode (`XX.XX.XX`) dan Bidang (`01`–`05`) sesuai tempatnya di Siskeudes Banyuwangi.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold shrink-0">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800">
                  ✓ {auditReport.sesuaiCount} Sesuai
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800">
                  ⚠️ {auditReport.salahBidangCount} Salah Bidang
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700">
                  💡 {auditReport.perluUsulanCount} Perlu Kode
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-200/70">
              <div className="inline-flex rounded-xl bg-white border border-amber-200 p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setAuditFilter('attention')}
                  className={`px-2.5 py-1 rounded-lg ${auditFilter === 'attention' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}
                >
                  Perlu Perhatian ({auditReport.needsAttentionCount})
                </button>
                <button
                  type="button"
                  onClick={() => setAuditFilter('all')}
                  className={`px-2.5 py-1 rounded-lg ${auditFilter === 'all' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}
                >
                  Semua ({auditReport.items.length})
                </button>
              </div>

              {isAdmin && onApplyAllCodeSuggestions && auditReport.needsAttentionCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const batch = auditReport.items
                      .filter((it) => it.status !== 'OK')
                      .map((it) => ({ kegiatan: it.kegiatan, param: getChosenSuggestion(it) }))
                      .filter((pair) => Boolean(pair.param));
                    if (batch.length > 0) onApplyAllCodeSuggestions(batch);
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] px-3 py-1.5 rounded-xl shadow-xs transition-colors"
                >
                  ✨ Terapkan Semua Usulan ({auditReport.items.filter((it) => it.status !== 'OK' && getChosenSuggestion(it)).length})
                </button>
              )}
            </div>

            {auditItemsVisible.length === 0 ? (
              <div className="bg-white rounded-xl border border-emerald-200 p-4 text-center text-xs font-bold text-emerald-700">
                🎉 Semua kegiatan APBDes sudah memiliki kode &amp; penempatan Bidang sesuai standar Siskeudes Banyuwangi!
              </div>
            ) : (
              <div className="max-h-96 overflow-y-auto space-y-2 pr-0.5">
                {auditItemsVisible.map((item) => {
                  const chosen = getChosenSuggestion(item);
                  const allOpts = [item.recommended, ...(item.alternatives || [])].filter(Boolean);
                  return (
                    <div
                      key={`aud-${item.kegiatan.id}`}
                      className={`rounded-xl border p-3 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 ${
                        item.status === 'OK'
                          ? 'border-emerald-200/80'
                          : item.status === 'BIDANG_MISMATCH'
                          ? 'border-amber-300'
                          : 'border-rose-200'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                            Saat ini: {item.kegiatan.code || '(kosong)'}
                          </span>
                          {item.currentBidangCode && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                              Bidang {item.currentBidangCode}
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              item.status === 'OK'
                                ? 'bg-emerald-100 text-emerald-700'
                                : item.status === 'BIDANG_MISMATCH'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {item.status === 'OK' ? '✓ Sesuai Standar' : item.status === 'BIDANG_MISMATCH' ? '⚠️ Salah Bidang' : '💡 Perlu Kode Standar'}
                          </span>
                        </div>
                        <p className="text-xs font-extrabold text-slate-800 leading-snug">{item.kegiatan.nama}</p>

                        {chosen ? (
                          <div className="rounded-lg bg-blue-50/70 border border-blue-200/70 px-2.5 py-1.5 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                              <span className="font-black text-blue-800">Usulan:</span>
                              <span className="font-mono font-black text-blue-700 bg-white px-1.5 py-0.2 rounded border border-blue-200">
                                {chosen.code}
                              </span>
                              <span className="font-bold text-slate-700">Bidang {chosen.bidangCode}</span>
                              <span className="text-emerald-700 font-bold">· {chosen.rekeningHint?.label}</span>
                              {item.status !== 'OK' && (
                                <span className="text-[9.5px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.2 rounded-full">
                                  Cocok {chosen.confidence}%
                                </span>
                              )}
                            </div>
                            <p className="text-[10.5px] font-semibold text-slate-700 leading-snug">
                              {chosen.nama} <span className="text-slate-400">({chosen.subBidangCode} · {chosen.subBidangNama})</span>
                            </p>
                            {allOpts.length > 1 && item.status !== 'OK' && (
                              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                                <span className="text-[9.5px] text-slate-500 font-semibold">Alternatif:</span>
                                {allOpts.map((opt) => (
                                  <button
                                    key={opt.code}
                                    type="button"
                                    onClick={() => setSelectedOverrides((prev) => ({ ...prev, [item.kegiatan.id]: opt.code }))}
                                    className={`font-mono text-[9.5px] font-bold px-1.5 py-0.5 rounded border transition-colors ${
                                      chosen.code === opt.code
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                                    }`}
                                    title={opt.nama}
                                  >
                                    {opt.code}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-[10.5px] text-slate-500 italic">
                            Belum ada kecocokan otomatis — klik Edit untuk memilih manual dari 252 Parameter Siskeudes.
                          </p>
                        )}
                      </div>

                      {isAdmin && item.status !== 'OK' && (
                        <div className="flex items-center gap-1.5 shrink-0 self-end lg:self-center">
                          {chosen && onApplyCodeSuggestion && (
                            <button
                              type="button"
                              onClick={() => onApplyCodeSuggestion(item.kegiatan, chosen)}
                              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10.5px] px-3 py-1.5 rounded-lg transition-colors"
                            >
                              ✓ Terapkan {chosen.code}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(item.kegiatan)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10.5px] px-2.5 py-1.5 rounded-lg"
                          >
                            Edit Manual
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* FORM FILTER KEGIATAN (TERINTEGRASI BIDANG & SUB BIDANG SISKEUDES) */}
        <div className="bg-slate-50 p-3.5 md:p-4 rounded-2xl border border-slate-200 shadow-inner space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {setFilterBidang && (
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wide mb-1">Filter Bidang</label>
                <select
                  value={filterBidang}
                  onChange={(e) => {
                    setFilterBidang(e.target.value);
                    if (setFilterSubBidang) setFilterSubBidang('');
                    setCurrentPageKegiatan(1);
                  }}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Semua Bidang</option>
                  {bidangList.map(b => <option key={b.id} value={b.id}>{b.code} - {b.nama}</option>)}
                </select>
              </div>
            )}

            {setFilterSubBidang && (
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wide mb-1">Filter Sub Bidang</label>
                <select
                  value={filterSubBidang}
                  onChange={(e) => {
                    setFilterSubBidang(e.target.value);
                    setCurrentPageKegiatan(1);
                  }}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Semua Sub Bidang ({availableSubBidangs.length})</option>
                  {availableSubBidangs.map(sb => (
                    <option key={sb.code} value={sb.code}>{sb.code} - {sb.nama}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wide mb-1">Filter Sumber Dana</label>
              <select
                value={filterSumber}
                onChange={(e) => { setFilterSumber(e.target.value); setCurrentPageKegiatan(1); }}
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
                onChange={(e) => { setFilterPelaksana(e.target.value); setCurrentPageKegiatan(1); }}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">Semua Pelaksana</option>
                {pelaksanaList.map(p => <option key={p.id} value={p.id}>{p.nama} ({p.pemerintahan || p.jabatan})</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wide mb-1">Cari Kode / Nama</label>
              <input
                type="text"
                placeholder="Kode 01.01 atau nama..."
                value={filterNama}
                onChange={(e) => { setFilterNama(e.target.value); setCurrentPageKegiatan(1); }}
                className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Baris Info Jumlah + Toggle Mode Tampilan Siskeudes */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
              <span>
                Ditemukan <strong className="text-slate-800">{filteredKegiatanList.length || paginatedKegiatanList.length}</strong> kegiatan
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    if (setFilterBidang) setFilterBidang('');
                    if (setFilterSubBidang) setFilterSubBidang('');
                    setFilterSumber('');
                    setFilterPelaksana('');
                    setFilterNama('');
                    setCurrentPageKegiatan(1);
                  }}
                  className="text-blue-600 hover:underline font-bold"
                >
                  Reset Filter
                </button>
              )}
            </div>

            <div className="inline-flex rounded-xl bg-white border border-slate-200 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'theme-primary-btn' : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                📋 Daftar Tabel
              </button>
              <button
                type="button"
                onClick={() => setViewMode('hierarchy')}
                className={`px-3 py-1 rounded-lg transition-colors ${
                  viewMode === 'hierarchy' ? 'theme-primary-btn' : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                🗂️ Hirarki Siskeudes
              </button>
            </div>
          </div>
        </div>

        {/* MODE 1: HIRARKI SISKEUDES (BIDANG -> SUB BIDANG -> KEGIATAN) */}
        {viewMode === 'hierarchy' ? (
          hierarchyGroups.length === 0 ? (
            <EmptyState
              icon="search"
              title="Kegiatan tidak ditemukan"
              subtitle="Belum ada program kegiatan atau ubah filter pencarian."
            />
          ) : (
            <div className="space-y-4">
              {hierarchyGroups.map((bg) => (
                <div key={bg.code} className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs bg-white">
                  {/* Header Bidang */}
                  <div className="px-4 py-3 bg-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-white/15 shrink-0">{bg.code}</span>
                      <h3 className="text-xs md:text-sm font-extrabold truncate">{bg.nama}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono">
                      <span className="bg-white/15 px-2 py-0.5 rounded-lg">Pagu: <strong>{formatRupiah(bg.totalPagu)}</strong></span>
                      <span className="bg-emerald-500/25 text-emerald-100 px-2 py-0.5 rounded-lg">Sisa: <strong>{formatRupiah(bg.totalPagu - bg.totalRealisasi)}</strong></span>
                    </div>
                  </div>

                  {/* Daftar Sub Bidang */}
                  <div className="divide-y divide-slate-200">
                    {bg.subBidangs.map((sub) => (
                      <div key={sub.code}>
                        <div className="px-4 py-2 bg-slate-100/85 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono text-[11px] font-black text-blue-700 shrink-0">{sub.code}.</span>
                            <span className="text-xs font-extrabold text-slate-800">{sub.nama}</span>
                          </div>
                          <span className="font-mono text-[11px] font-bold text-slate-600 shrink-0">
                            Subtotal: {formatRupiah(sub.totalPagu)}
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100">
                          {sub.items.map((keg) => {
                            const realisasi = realisasiKegiatanMap[keg.id] || 0;
                            const sisa = keg.pagu - realisasi;
                            const persen = keg.pagu > 0 ? (realisasi / keg.pagu) * 100 : 0;
                            const subWarna = sumberDanaList.find(s => s.code === keg.sumberCode)?.warna || 'slate';
                            const pkaName = pelaksanaList.find(p => p.id === keg.pelaksanaId)?.nama || 'Internal';

                            return (
                              <div key={`h-${keg.id}`} className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:bg-slate-50/70 transition-colors">
                                <div className="min-w-0 space-y-1 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-mono text-[11px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">{keg.code}</span>
                                    <span className={`text-[9.5px] font-black uppercase px-1.5 py-0.5 rounded text-white ${getWarnaBg(subWarna)}`}>
                                      {keg.sumberCode}
                                    </span>
                                    <span className="text-[10.5px] text-slate-500 font-semibold">PKA: {pkaName}</span>
                                    {keg.bulanMulai && keg.bulanSelesai && (
                                      <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                        ⏰ {formatBulanName(keg.bulanMulai).substring(0, 3)}–{formatBulanName(keg.bulanSelesai).substring(0, 3)}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs font-extrabold text-slate-800 leading-snug">{keg.nama}</p>
                                </div>

                                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-3 shrink-0">
                                  <div className="grid grid-cols-3 gap-2 text-[10.5px] font-mono">
                                    <div className="text-right">
                                      <span className="block text-[9px] font-sans text-slate-400 uppercase font-bold">Pagu</span>
                                      <span className="font-extrabold text-slate-800">{formatRupiah(keg.pagu)}</span>
                                    </div>
                                    <div className="text-right">
                                      <span className="block text-[9px] font-sans text-slate-400 uppercase font-bold">Real ({persen.toFixed(0)}%)</span>
                                      <span className="font-extrabold text-rose-600">{formatRupiah(realisasi)}</span>
                                    </div>
                                    <div className="text-right">
                                      <span className="block text-[9px] font-sans text-slate-400 uppercase font-bold">Sisa</span>
                                      <span className={`font-extrabold ${sisa < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>{formatRupiah(sisa)}</span>
                                    </div>
                                  </div>

                                  {isAdmin && (
                                    <div className="flex items-center gap-1">
                                      <button
                                        onClick={() => openEditModal(keg)}
                                        className="text-emerald-700 hover:bg-emerald-50 border border-slate-200 p-1.5 rounded-lg"
                                      >
                                        <Icons.Edit />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteKegiatan(keg.id)}
                                        className="text-rose-600 hover:bg-rose-50 border border-slate-200 p-1.5 rounded-lg"
                                      >
                                        <Icons.Trash />
                                      </button>
                                    </div>
                                  )}
                                </div>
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
          )
        ) : (
          <>
            {/* MODE 2: TAMPILAN KARTU KHUSUS HP (TANPA SCROLL SAMPING) */}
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
                  const subInfo = getSubBidangInfo(keg.code);
                  const isStdParam = Boolean(getParamKegiatanInfo(keg.code));
                  const inlineHint = !isStdParam ? suggestSiskeudesCodes(keg.nama, keg.code, 1)[0] : null;

                  return (
                    <div key={`m-${keg.id}`} className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded text-white ${getWarnaBg(subWarna)}`}>
                            {keg.sumberCode}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-slate-600">{keg.code}</span>
                          {isStdParam ? (
                            <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                              ✓ Siskeudes
                            </span>
                          ) : inlineHint ? (
                            <button
                              type="button"
                              onClick={() => isAdmin && onApplyCodeSuggestion ? onApplyCodeSuggestion(keg, inlineHint) : setShowAuditPanel(true)}
                              className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300"
                              title={`Usulan kode Siskeudes: ${inlineHint.code} - ${inlineHint.nama}`}
                            >
                              💡 Usulan: {inlineHint.code}
                            </button>
                          ) : null}
                          {keg.bulanMulai && keg.bulanSelesai && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                              {formatBulanName(keg.bulanMulai).substring(0, 3)}–{formatBulanName(keg.bulanSelesai).substring(0, 3)}
                            </span>
                          )}
                        </div>
                        {isAdmin && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => openEditModal(keg)}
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
                        {subInfo && (
                          <p className="text-[10px] font-bold text-blue-700 truncate mb-0.5">
                            {subInfo.code} · {subInfo.nama}
                          </p>
                        )}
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
                    <th className="p-3 w-32">Sumber &amp; Pelaksana</th>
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
                      const subInfo = getSubBidangInfo(keg.code);
                      const isStdParam = Boolean(getParamKegiatanInfo(keg.code));
                      const inlineHint = !isStdParam ? suggestSiskeudesCodes(keg.nama, keg.code, 1)[0] : null;

                      return (
                        <tr key={keg.id} className="hover:bg-slate-50/55 transition-colors duration-150 border-b border-slate-100">
                          <td className="p-3 text-center font-bold text-slate-400 bg-slate-50/30">
                            {(currentPageKegiatan - 1) * ITEMS_PER_PAGE + idx + 1}
                          </td>
                          <td className="p-3 font-mono font-bold text-slate-600">
                            <div>{keg.code}</div>
                            {isStdParam ? (
                              <span className="inline-block mt-0.5 text-[9px] font-sans font-bold px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200/80">
                                ✓ Siskeudes
                              </span>
                            ) : inlineHint ? (
                              <button
                                type="button"
                                onClick={() => isAdmin && onApplyCodeSuggestion ? onApplyCodeSuggestion(keg, inlineHint) : setShowAuditPanel(true)}
                                className="inline-block mt-0.5 text-[9px] font-sans font-bold px-1.5 py-0.2 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 transition-colors"
                                title={`Klik untuk menerapkan usulan kode: ${inlineHint.code} (${inlineHint.nama})`}
                              >
                                💡 {inlineHint.code}
                              </button>
                            ) : null}
                          </td>
                          <td className="p-3 space-y-1">
                            {subInfo && (
                              <p className="text-[10px] font-bold text-blue-700 leading-tight">
                                {subInfo.code} · {subInfo.nama}
                              </p>
                            )}
                            <p className="font-extrabold text-slate-800 leading-normal">{keg.nama}</p>
                            <div className="flex flex-wrap gap-1.5 items-center">
                              <p className="text-[10px] text-slate-400 font-bold">
                                Rek Belanja: {kodeRekeningList.find(r => r.id === keg.kodeRekeningId)?.code || '5.x.x.xx'}
                              </p>
                              {keg.bulanMulai && keg.bulanSelesai && (
                                <span className="inline-block text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-805 whitespace-nowrap">
                                  ⏰ {formatBulanName(keg.bulanMulai).substring(0, 3)} - {formatBulanName(keg.bulanSelesai).substring(0, 3)}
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
                                  onClick={() => openEditModal(keg)}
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
          </>
        )}
      </div>
    </div>
  );
});
export default KegiatanTab;
