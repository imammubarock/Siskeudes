import React, { useState, useMemo } from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah, getWarnaBg, getDefaultDateForYear } from '../utils/helpers';
import AnimatedNumber from '../components/AnimatedNumber';
import EmptyState from '../components/EmptyState';

const createEmptySplitRow = (idx = 1) => ({
  rowKey: `split-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
  kegiatanId: '',
  jumlah: ''
});

export const PenyesuaianTab = React.memo(({
  isAdmin,
  penyesuaianList = [],
  sumberDanaList = [],
  kegiatanList = [],
  selectedYear,
  onSavePenyesuaian,
  onSavePenyesuaianPair,
  onDeletePenyesuaian
}) => {
  const [inputMode, setInputMode] = useState('sepasang'); // 'sepasang' | 'satuan'
  const [editingId, setEditingId] = useState(null);
  const [formTipe, setFormTipe] = useState('masuk'); // 'masuk' | 'potong'
  const [formTanggal, setFormTanggal] = useState(() => getDefaultDateForYear(selectedYear));
  const [formSumberCode, setFormSumberCode] = useState(() => sumberDanaList[0]?.code || '');
  const [formKegiatanId, setFormKegiatanId] = useState('');
  const [formNomorBukti, setFormNomorBukti] = useState('');
  const [formJumlah, setFormJumlah] = useState('');
  const [formKeterangan, setFormKeterangan] = useState('');

  // Rincian multi-kegiatan untuk mode Potongan BKAD/BPKD
  const [splitRows, setSplitRows] = useState(() => [createEmptySplitRow(1)]);

  const [filterTipe, setFilterTipe] = useState('semua'); // 'semua' | 'masuk' | 'potong'
  const [filterSumber, setFilterSumber] = useState('');

  const activeSumberCode = formSumberCode || sumberDanaList[0]?.code || '';

  const kegiatanById = useMemo(() => {
    const map = {};
    for (let i = 0; i < kegiatanList.length; i++) {
      map[kegiatanList[i].id] = kegiatanList[i];
    }
    return map;
  }, [kegiatanList]);

  const sumberWarnaMap = useMemo(() => {
    const map = {};
    for (let i = 0; i < sumberDanaList.length; i++) {
      map[sumberDanaList[i].code] = sumberDanaList[i].warna || 'slate';
    }
    return map;
  }, [sumberDanaList]);

  const kegiatanSesuaiSumber = useMemo(() => {
    if (!activeSumberCode) return kegiatanList;
    return kegiatanList.filter((k) => k.sumberCode === activeSumberCode);
  }, [kegiatanList, activeSumberCode]);

  const totalSplitNominal = useMemo(() => {
    return splitRows.reduce((sum, r) => sum + (Number(r.jumlah) || 0), 0);
  }, [splitRows]);

  const { totalMasuk, totalPotong, neto } = useMemo(() => {
    let masuk = 0;
    let potong = 0;
    for (let i = 0; i < penyesuaianList.length; i++) {
      const p = penyesuaianList[i];
      const jml = Number(p.jumlah) || 0;
      if (String(p.tipe).toLowerCase() === 'masuk') masuk += jml;
      else if (String(p.tipe).toLowerCase() === 'potong') potong += jml;
    }
    return { totalMasuk: masuk, totalPotong: potong, neto: masuk - potong };
  }, [penyesuaianList]);

  const filteredList = useMemo(() => {
    return penyesuaianList
      .filter((p) => {
        if (filterTipe !== 'semua' && String(p.tipe).toLowerCase() !== filterTipe) return false;
        if (filterSumber && p.sumberCode !== filterSumber) return false;
        return true;
      })
      .sort((a, b) => (a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0));
  }, [penyesuaianList, filterTipe, filterSumber]);

  const filteredTotals = useMemo(() => {
    let masuk = 0;
    let potong = 0;
    for (let i = 0; i < filteredList.length; i++) {
      const p = filteredList[i];
      const jml = Number(p.jumlah) || 0;
      if (String(p.tipe).toLowerCase() === 'masuk') masuk += jml;
      else if (String(p.tipe).toLowerCase() === 'potong') potong += jml;
    }
    return { masuk, potong };
  }, [filteredList]);

  const resetForm = () => {
    setEditingId(null);
    setFormTipe('masuk');
    setFormTanggal(getDefaultDateForYear(selectedYear));
    setFormKegiatanId('');
    setFormNomorBukti('');
    setFormJumlah('');
    setFormKeterangan('');
    setSplitRows([createEmptySplitRow(1)]);
  };

  const handleEditInit = (item) => {
    setInputMode('satuan');
    setEditingId(item.id);
    setFormTipe(String(item.tipe || 'masuk').toLowerCase());
    setFormTanggal(item.tanggal || getDefaultDateForYear(selectedYear));
    setFormSumberCode(item.sumberCode || sumberDanaList[0]?.code || '');
    setFormKegiatanId(item.kegiatanId || '');
    setFormNomorBukti(item.nomorBukti || '');
    setFormJumlah(String(item.jumlah || ''));
    setFormKeterangan(item.keterangan || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateSplitRow = (rowKey, field, val) => {
    setSplitRows((prev) => prev.map((r) => (r.rowKey === rowKey ? { ...r, [field]: val } : r)));
  };

  const handleAddSplitRow = () => {
    setSplitRows((prev) => [...prev, createEmptySplitRow(prev.length + 1)]);
  };

  const handleRemoveSplitRow = (rowKey) => {
    setSplitRows((prev) => (prev.length > 1 ? prev.filter((r) => r.rowKey !== rowKey) : prev));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeSumberCode || !formKeterangan.trim()) return;

    // MODE POTONGAN BKAD MULTI-KEGIATAN (1 Dana Masuk Total + N Potongan per Kegiatan)
    if (inputMode === 'sepasang' && !editingId) {
      const validRows = splitRows.filter((r) => Number(r.jumlah) > 0);
      if (validRows.length === 0) return;

      const totalNominal = validRows.reduce((sum, r) => sum + Number(r.jumlah), 0);
      const ts = Date.now();
      const tgl = formTanggal || getDefaultDateForYear(selectedYear);
      const bukti = formNomorBukti.trim() || `BKAD/${selectedYear || '2026'}`;
      const ket = formKeterangan.trim();

      const batchPayload = [
        {
          id: `adj-in-${ts}`,
          tanggal: tgl,
          tipe: 'masuk',
          sumberCode: activeSumberCode,
          kegiatanId: '',
          jumlah: totalNominal,
          keterangan: `[Penyesuaian Masuk] ${ket}`,
          nomorBukti: bukti
        },
        ...validRows.map((row, idx) => {
          const kegObj = row.kegiatanId ? kegiatanById[row.kegiatanId] : null;
          const kegSuffix = kegObj ? ` (${kegObj.nama})` : '';
          return {
            id: `adj-out-${ts}-${idx + 1}`,
            tanggal: tgl,
            tipe: 'potong',
            sumberCode: activeSumberCode,
            kegiatanId: row.kegiatanId || '',
            jumlah: Number(row.jumlah),
            keterangan: `[Potongan BKAD] ${ket}${kegSuffix}`,
            nomorBukti: bukti
          };
        })
      ];

      onSavePenyesuaianPair(batchPayload);
      resetForm();
      return;
    }

    // MODE SATUAN (Tambah Dana Masuk saja, atau Potong/Kurangi saja, atau Edit)
    const nominal = Number(formJumlah);
    if (!nominal || nominal <= 0) return;

    const payload = {
      id: editingId || `adj-${Date.now()}`,
      tanggal: formTanggal || getDefaultDateForYear(selectedYear),
      tipe: formTipe,
      sumberCode: activeSumberCode,
      kegiatanId: formTipe === 'potong' ? (formKegiatanId || '') : '',
      jumlah: nominal,
      keterangan: formKeterangan.trim(),
      nomorBukti: formNomorBukti.trim() || `ADJ/${selectedYear || '2026'}`
    };
    onSavePenyesuaian(payload, editingId);
    resetForm();
  };

  return (
    <div className="space-y-4 text-xs md:text-sm">
      {/* 1. RINGKASAN PENYESUAIAN (3 KARTU RINGKAS SEJAJAR) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="animate-card-1 arch-card arch-card-hover px-3.5 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Dana Masuk (+)</span>
            <p className="text-sm md:text-base font-extrabold text-emerald-600 font-mono truncate mt-0.5">
              <AnimatedNumber value={totalMasuk} duration={800} />
            </p>
          </div>
          <span className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 flex items-center justify-center font-extrabold text-sm shrink-0">+</span>
        </div>

        <div className="animate-card-2 arch-card arch-card-hover px-3.5 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Potong / Kurangi (-)</span>
            <p className="text-sm md:text-base font-extrabold text-rose-600 font-mono truncate mt-0.5">
              <AnimatedNumber value={totalPotong} duration={800} />
            </p>
          </div>
          <span className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-600 flex items-center justify-center font-extrabold text-sm shrink-0">−</span>
        </div>

        <div className={`animate-card-3 arch-card arch-card-hover px-3.5 py-3 flex items-center justify-between gap-2 ${neto === 0 ? 'border-emerald-300/80' : ''}`}>
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Selisih Neto</span>
            <p className={`text-sm md:text-base font-extrabold font-mono truncate mt-0.5 ${neto === 0 ? 'text-emerald-600' : neto > 0 ? 'theme-primary-text' : 'text-rose-600'}`}>
              <AnimatedNumber value={neto} duration={800} />
            </p>
          </div>
          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
            neto === 0 ? 'bg-emerald-500/15 text-emerald-700' : 'bg-amber-500/15 text-amber-700'
          }`}>
            {neto === 0 ? 'Berimbang' : neto > 0 ? 'Surplus +' : 'Kurang -'}
          </span>
        </div>
      </div>

      {/* 2. FORM CATAT PENYESUAIAN (RINGKAS & FULL-WIDTH DI ATAS) */}
      {isAdmin && (
        <div className="arch-card p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-800">
                {editingId ? 'Edit Penyesuaian' : 'Catat Penyesuaian'}
              </h3>
              <span className="text-[10px] font-semibold text-slate-400 hidden sm:inline">
                • Non-SPP (tidak menambah nomor urut SPP)
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {!editingId ? (
                <div className="inline-flex bg-slate-100 p-0.5 rounded-lg text-[10.5px] font-bold">
                  <button
                    type="button"
                    onClick={() => setInputMode('sepasang')}
                    className={`py-1 px-2.5 rounded-md transition-all ${
                      inputMode === 'sepasang' ? 'theme-primary-btn' : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    ⚡ Potongan BKAD (Multi)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('satuan')}
                    className={`py-1 px-2.5 rounded-md transition-all ${
                      inputMode === 'satuan' ? 'theme-primary-btn' : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    Input Satuan (+/-)
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-[11px] font-bold text-slate-600 hover:text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg"
                >
                  ✕ Batal Edit
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2.5 text-xs font-bold">
            {/* Baris 1: Tanggal, No. Bukti, Sumber Dana, Uraian (4 kolom sejajar) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2">
              <div className="lg:col-span-2">
                <label className="block text-[9.5px] text-slate-400 uppercase tracking-wider mb-0.5">Tanggal</label>
                <input
                  type="date"
                  required
                  value={formTanggal}
                  onChange={(e) => setFormTanggal(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono bg-white"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[9.5px] text-slate-400 uppercase tracking-wider mb-0.5">No. Bukti / Ref</label>
                <input
                  type="text"
                  value={formNomorBukti}
                  onChange={(e) => setFormNomorBukti(e.target.value)}
                  placeholder="BKAD/BPJS/01"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono bg-white"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="block text-[9.5px] text-slate-400 uppercase tracking-wider mb-0.5">Sumber Dana</label>
                <select
                  required
                  value={activeSumberCode}
                  onChange={(e) => {
                    setFormSumberCode(e.target.value);
                    setFormKegiatanId('');
                    setSplitRows([createEmptySplitRow(1)]);
                  }}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-bold bg-white"
                >
                  {sumberDanaList.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code} - {s.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-5">
                <label className="block text-[9.5px] text-slate-400 uppercase tracking-wider mb-0.5">Uraian / Keterangan</label>
                <input
                  type="text"
                  required
                  value={formKeterangan}
                  onChange={(e) => setFormKeterangan(e.target.value)}
                  placeholder="Contoh: Potongan langsung BKAD untuk Iuran BPJS Kesehatan 4%"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white"
                />
              </div>
            </div>

            {/* Baris 2: Rincian Multi-Kegiatan (Mode BKAD) ATAU Input Satuan (+/-) */}
            {inputMode === 'sepasang' && !editingId ? (
              <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-2.5 space-y-2">
                <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-0.5">
                  {splitRows.map((row, idx) => (
                    <div key={row.rowKey} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <div className="sm:col-span-7 flex items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-400 w-5 text-center shrink-0">#{idx + 1}</span>
                        <select
                          required
                          value={row.kegiatanId}
                          onChange={(e) => handleUpdateSplitRow(row.rowKey, 'kegiatanId', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white"
                        >
                          <option value="">— Pilih Kegiatan yang Dipotong —</option>
                          {kegiatanSesuaiSumber.map((k) => (
                            <option key={k.id} value={k.id}>
                              {k.code ? `[${k.code}] ` : ''}{k.nama}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="number"
                          required
                          min="1"
                          step="any"
                          value={row.jumlah}
                          onChange={(e) => handleUpdateSplitRow(row.rowKey, 'jumlah', e.target.value)}
                          placeholder="Nominal potongan (Rp)"
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-extrabold text-right bg-white"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        {splitRows.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveSplitRow(row.rowKey)}
                            className="text-rose-600 hover:bg-rose-50 border border-slate-200 bg-white px-2 py-1 rounded-lg text-[10.5px] font-bold"
                            title="Hapus baris"
                          >
                            ✕
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-300 px-2">—</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Action Bar Ringkas: Tambah Baris + Total Otomatis + Simpan */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={handleAddSplitRow}
                    className="text-[11px] font-extrabold theme-primary-text bg-white border border-slate-200 hover:border-blue-300 px-2.5 py-1.5 rounded-lg"
                  >
                    + Tambah Kegiatan
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      Total (+Masuk &amp; −Potong): <strong className="font-mono">{formatRupiah(totalSplitNominal)}</strong>
                    </span>
                    <button
                      type="submit"
                      className="theme-primary-btn py-1.5 px-4 rounded-lg text-xs font-extrabold flex items-center gap-1"
                    >
                      <Icons.Plus />
                      <span>Simpan ({splitRows.length} Potongan)</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 items-end pt-0.5">
                <div className="lg:col-span-3">
                  <label className="block text-[9.5px] text-slate-400 uppercase tracking-wider mb-0.5">Jenis</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFormTipe('masuk')}
                      className={`py-1.5 px-2 rounded-lg border text-[11px] font-extrabold transition-all ${
                        formTipe === 'masuk'
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      + Masuk
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormTipe('potong')}
                      className={`py-1.5 px-2 rounded-lg border text-[11px] font-extrabold transition-all ${
                        formTipe === 'potong'
                          ? 'bg-rose-500/15 border-rose-500 text-rose-700'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      − Potong
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <label className="block text-[9.5px] text-slate-400 uppercase tracking-wider mb-0.5">
                    Kegiatan Terpotong {formTipe === 'masuk' ? '(Opsional / Nonaktif)' : ''}
                  </label>
                  <select
                    disabled={formTipe === 'masuk'}
                    value={formTipe === 'potong' ? formKegiatanId : ''}
                    onChange={(e) => setFormKegiatanId(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">— Umum / Tanpa Tautan Kegiatan —</option>
                    {kegiatanSesuaiSumber.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.code ? `[${k.code}] ` : ''}{k.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-3">
                  <label className="block text-[9.5px] text-slate-400 uppercase tracking-wider mb-0.5">
                    Nominal (Rp) {Number(formJumlah) > 0 ? `• ${formatRupiah(Number(formJumlah))}` : ''}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="any"
                    value={formJumlah}
                    onChange={(e) => setFormJumlah(e.target.value)}
                    placeholder="Contoh: 3625490"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-extrabold text-right bg-white"
                  />
                </div>

                <div className="lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full theme-primary-btn py-1.5 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1"
                  >
                    <Icons.Plus />
                    <span>{editingId ? 'Simpan' : 'Catat'}</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      )}

      {/* 3. DAFTAR JURNAL PENYESUAIAN (MODEL TABEL PENUH DI BAWAH FORM) */}
      <div className="arch-card overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800">Daftar Jurnal Penyesuaian</h3>
            <p className="text-[11px] text-slate-400">
              Total {filteredList.length} entri penyesuaian dana non-RKD &amp; potongan langsung per kegiatan
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterSumber}
              onChange={(e) => setFilterSumber(e.target.value)}
              className="p-1.5 px-2.5 border border-slate-200 rounded-lg text-[11px] font-bold bg-white"
            >
              <option value="">Semua Sumber</option>
              {sumberDanaList.map((s) => (
                <option key={s.code} value={s.code}>{s.code}</option>
              ))}
            </select>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-bold">
              {[
                { id: 'semua', label: 'Semua' },
                { id: 'masuk', label: 'Masuk (+)' },
                { id: 'potong', label: 'Potong (-)' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTipe(tab.id)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    filterTipe === tab.id ? 'theme-primary-btn' : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredList.length === 0 ? (
          <EmptyState
            icon="folder"
            title="Belum ada catatan penyesuaian"
            subtitle="Gunakan form Catat Penyesuaian di atas untuk mencatat Dana Masuk non-RKD dan Potongan BKAD tanpa menambah nomor urut SPP."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[10.5px] font-bold text-slate-500 uppercase">
                  <th className="py-2.5 px-3 text-center w-10">No</th>
                  <th className="py-2.5 px-3 w-24">Tanggal</th>
                  <th className="py-2.5 px-3 w-28">No. Bukti</th>
                  <th className="py-2.5 px-3 w-20">Sumber</th>
                  <th className="py-2.5 px-3 w-24">Tipe</th>
                  <th className="py-2.5 px-3">Uraian &amp; Kegiatan Terpotong</th>
                  <th className="py-2.5 px-3 text-right w-32">Masuk (+)</th>
                  <th className="py-2.5 px-3 text-right w-32">Potong (-)</th>
                  {isAdmin && <th className="py-2.5 px-3 text-center w-20">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.map((item, idx) => {
                  const isMasuk = String(item.tipe).toLowerCase() === 'masuk';
                  const keg = item.kegiatanId ? kegiatanById[item.kegiatanId] : null;
                  const warna = sumberWarnaMap[item.sumberCode] || 'slate';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-3 text-center font-mono text-slate-400 font-semibold">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-600 font-semibold whitespace-nowrap">{item.tanggal}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{item.nomorBukti || '-'}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase text-white ${getWarnaBg(warna)}`}>
                          {item.sumberCode}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap ${
                          isMasuk ? 'bg-emerald-500/15 text-emerald-700' : 'bg-rose-500/15 text-rose-700'
                        }`}>
                          {isMasuk ? '+ MASUK' : '− POTONG'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <p className="font-bold text-slate-800 leading-snug">{item.keterangan}</p>
                        {keg && (
                          <p className="text-[10.5px] text-rose-600 font-semibold mt-0.5">
                            Kegiatan: {keg.code ? `[${keg.code}] ` : ''}{keg.nama}
                          </p>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-extrabold text-emerald-600 whitespace-nowrap">
                        {isMasuk ? formatRupiah(item.jumlah) : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-extrabold text-rose-600 whitespace-nowrap">
                        {!isMasuk ? formatRupiah(item.jumlah) : <span className="text-slate-300">—</span>}
                      </td>
                      {isAdmin && (
                        <td className="py-2.5 px-3 text-center">
                          <div className="flex justify-center gap-1">
                            <button
                              onClick={() => handleEditInit(item)}
                              className="text-emerald-700 hover:bg-emerald-50 p-1 rounded"
                              title="Edit Penyesuaian"
                            >
                              <Icons.Edit />
                            </button>
                            <button
                              onClick={() => onDeletePenyesuaian(item.id)}
                              className="text-rose-600 hover:bg-rose-50 p-1 rounded"
                              title="Hapus Penyesuaian"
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
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50/90 font-extrabold text-xs">
                  <td colSpan={6} className="py-2.5 px-3 text-right uppercase text-[10.5px] text-slate-500 tracking-wider">
                    Total Jurnal ({filteredList.length} Entri)
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-700 whitespace-nowrap">
                    {formatRupiah(filteredTotals.masuk)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-rose-700 whitespace-nowrap">
                    {formatRupiah(filteredTotals.potong)}
                  </td>
                  {isAdmin && <td className="py-2.5 px-3" />}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
});

export default PenyesuaianTab;
