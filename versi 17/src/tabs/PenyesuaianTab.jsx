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

  // Rincian multi-kegiatan untuk mode Potongan BKAD/BPKD (misal Siltap Kades + Siltap Perangkat)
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
    <div className="space-y-4 md:space-y-5 text-xs md:text-sm">
      {/* 1. 3 KARTU RINGKASAN PENYESUAIAN */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="animate-card-1 arch-card arch-card-hover p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Penyesuaian Dana Masuk (+)</span>
            <span className="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center font-extrabold text-sm">+</span>
          </div>
          <p className="text-lg md:text-xl font-extrabold text-emerald-600 font-mono">
            <AnimatedNumber value={totalMasuk} duration={850} />
          </p>
          <p className="text-[10.5px] text-slate-400">Menambah realisasi penerimaan sumber dana (Non-RKD)</p>
        </div>

        <div className="animate-card-2 arch-card arch-card-hover p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Penyesuaian Potong / Kurangi (-)</span>
            <span className="w-7 h-7 rounded-xl bg-rose-500/15 text-rose-600 flex items-center justify-center font-extrabold text-sm">−</span>
          </div>
          <p className="text-lg md:text-xl font-extrabold text-rose-600 font-mono">
            <AnimatedNumber value={totalPotong} duration={850} />
          </p>
          <p className="text-[10.5px] text-slate-400">Pemotongan langsung dari pagu kegiatan (tanpa nomor SPP)</p>
        </div>

        <div className={`animate-card-3 arch-card arch-card-hover p-4 space-y-1.5 ${neto === 0 ? 'border-emerald-300/80' : ''}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Selisih Neto Penyesuaian</span>
            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
              neto === 0 ? 'bg-emerald-500/15 text-emerald-700' : 'bg-amber-500/15 text-amber-700'
            }`}>
              {neto === 0 ? 'Berimbang' : neto > 0 ? 'Surplus +' : 'Kurang -'}
            </span>
          </div>
          <p className={`text-lg md:text-xl font-extrabold font-mono ${neto === 0 ? 'text-emerald-600' : neto > 0 ? 'theme-primary-text' : 'text-rose-600'}`}>
            <AnimatedNumber value={neto} duration={850} />
          </p>
          <p className="text-[10.5px] text-slate-400">
            {neto === 0
              ? 'Saldo RKD tidak berubah (Masuk & Potong seimbang)'
              : 'Dampak bersih penyesuaian terhadap saldo kas'}
          </p>
        </div>
      </div>

      {/* 2. GRID UTAMA: FORM INPUT (KIRI) + RIWAYAT PENYESUAIAN (KANAN) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
        {/* FORM INPUT PENYESUAIAN (KHUSUS ADMIN) */}
        {isAdmin && (
          <div className="lg:col-span-5">
            <div className="arch-card p-4 sm:p-5 space-y-4 lg:sticky lg:top-[76px]">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800">
                    {editingId ? 'Edit Penyesuaian' : 'Catat Penyesuaian'}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Non-SPP (tidak mengubah nomor urut SPP)
                  </p>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg"
                  >
                    Batal
                  </button>
                )}
              </div>

              {/* Pilihan Mode Input: Potongan BKAD Multi-Kegiatan vs Input Satuan */}
              {!editingId && (
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setInputMode('sepasang')}
                    className={`py-1.5 px-2 rounded-lg transition-all ${
                      inputMode === 'sepasang' ? 'theme-primary-btn' : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    ⚡ Potongan BKAD (Multi)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('satuan')}
                    className={`py-1.5 px-2 rounded-lg transition-all ${
                      inputMode === 'satuan' ? 'theme-primary-btn' : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    Input Satuan (+/-)
                  </button>
                </div>
              )}

              {inputMode === 'sepasang' && !editingId && (
                <div className="p-2.5 rounded-xl text-[11px] leading-relaxed border" style={{ background: 'var(--theme-primary-soft)', borderColor: 'var(--theme-primary-border)' }}>
                  <strong className="theme-primary-text">Potongan BKAD ke Banyak Kegiatan:</strong> Masukkan rincian nominal per kegiatan yang dipotong (misal <em>Siltap Kades</em> + <em>Siltap Perangkat</em>). Sistem otomatis mencatat <strong>1 Dana Masuk (+)</strong> sebesar totalnya &amp; memotong masing-masing pagu kegiatan secara akurat.
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3 text-xs font-bold">
                {/* Pilih Tipe Penyesuaian (hanya di mode satuan / edit) */}
                {(inputMode === 'satuan' || editingId) && (
                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Jenis Penyesuaian</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setFormTipe('masuk')}
                        className={`py-2 px-2.5 rounded-xl border text-xs font-extrabold transition-all ${
                          formTipe === 'masuk'
                            ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700'
                            : 'bg-white/70 border-slate-200 text-slate-500'
                        }`}
                      >
                        + Dana Masuk
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormTipe('potong')}
                        className={`py-2 px-2.5 rounded-xl border text-xs font-extrabold transition-all ${
                          formTipe === 'potong'
                            ? 'bg-rose-500/15 border-rose-500 text-rose-700'
                            : 'bg-white/70 border-slate-200 text-slate-500'
                        }`}
                      >
                        − Potong / Kurangi
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Tanggal</label>
                    <input
                      type="date"
                      required
                      value={formTanggal}
                      onChange={(e) => setFormTanggal(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-xl text-xs font-mono bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">No. Bukti / Ref</label>
                    <input
                      type="text"
                      value={formNomorBukti}
                      onChange={(e) => setFormNomorBukti(e.target.value)}
                      placeholder="Mis: BKAD/BPJS/01"
                      className="w-full p-2 border border-slate-200 rounded-xl text-xs font-mono bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Sumber Dana</label>
                  <select
                    required
                    value={activeSumberCode}
                    onChange={(e) => {
                      setFormSumberCode(e.target.value);
                      setFormKegiatanId('');
                      setSplitRows([createEmptySplitRow(1)]);
                    }}
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold bg-white"
                  >
                    {sumberDanaList.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} - {s.nama}
                      </option>
                    ))}
                  </select>
                </div>

                {/* RINCIAN MULTI-KEGIATAN (MODE POTONGAN BKAD) */}
                {inputMode === 'sepasang' && !editingId ? (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] text-slate-400 uppercase tracking-wider">
                        Rincian Kegiatan yang Dipotong ({splitRows.length})
                      </label>
                      <button
                        type="button"
                        onClick={handleAddSplitRow}
                        className="text-[11px] font-extrabold theme-primary-text hover:underline flex items-center gap-0.5"
                      >
                        <span>+ Tambah Kegiatan</span>
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[260px] overflow-y-auto pr-0.5">
                      {splitRows.map((row, idx) => (
                        <div key={row.rowKey} className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-200/90 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-extrabold text-slate-400">Kegiatan #{idx + 1}</span>
                            {splitRows.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveSplitRow(row.rowKey)}
                                className="text-[10px] font-bold text-rose-600 hover:underline"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                          <select
                            required
                            value={row.kegiatanId}
                            onChange={(e) => handleUpdateSplitRow(row.rowKey, 'kegiatanId', e.target.value)}
                            className="w-full p-2 border border-slate-200 rounded-xl text-xs font-semibold bg-white"
                          >
                            <option value="">— Pilih Kegiatan yang Dipotong —</option>
                            {kegiatanSesuaiSumber.map((k) => (
                              <option key={k.id} value={k.id}>
                                {k.code ? `[${k.code}] ` : ''}{k.nama}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            required
                            min="1"
                            step="any"
                            value={row.jumlah}
                            onChange={(e) => handleUpdateSplitRow(row.rowKey, 'jumlah', e.target.value)}
                            placeholder="Nominal potongan kegiatan ini (Rp)"
                            className="w-full p-2 border border-slate-200 rounded-xl text-xs font-mono font-extrabold bg-white"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Ringkasan Otomatis Total Masuk (+) & Total Potong (-) */}
                    <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-800">Total Otomatis (+Masuk &amp; −Potong):</span>
                      <span className="font-mono font-black text-emerald-700">{formatRupiah(totalSplitNominal)}</span>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* MODE SATUAN / EDIT */}
                    {formTipe === 'potong' && (
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">
                          Dipetik / Dipotong dari Kegiatan
                        </label>
                        <select
                          value={formKegiatanId}
                          onChange={(e) => setFormKegiatanId(e.target.value)}
                          className="w-full p-2 border border-slate-200 rounded-xl text-xs font-semibold bg-white"
                        >
                          <option value="">— Umum / Tanpa Tautan Kegiatan —</option>
                          {kegiatanSesuaiSumber.map((k) => (
                            <option key={k.id} value={k.id}>
                              {k.code ? `[${k.code}] ` : ''}{k.nama}
                            </option>
                          ))}
                        </select>
                        <p className="text-[10px] text-slate-400 font-medium mt-1">
                          Nominal potongan langsung mengurangi sisa pagu kegiatan yang dipilih.
                        </p>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Nominal (Rp)</label>
                      <input
                        type="number"
                        required
                        min="1"
                        step="any"
                        value={formJumlah}
                        onChange={(e) => setFormJumlah(e.target.value)}
                        placeholder="Contoh: 3625490"
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-mono font-extrabold bg-white"
                      />
                      {Number(formJumlah) > 0 && (
                        <p className="text-[10.5px] font-mono theme-primary-text mt-1">
                          {formatRupiah(Number(formJumlah))}
                        </p>
                      )}
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Uraian / Keterangan</label>
                  <textarea
                    required
                    rows={2}
                    value={formKeterangan}
                    onChange={(e) => setFormKeterangan(e.target.value)}
                    placeholder="Contoh: Potongan langsung BKAD untuk Iuran BPJS Kesehatan 4%"
                    className="w-full p-2 border border-slate-200 rounded-xl text-xs font-semibold bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full theme-primary-btn py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <Icons.Plus />
                  <span>
                    {editingId
                      ? 'Simpan Perubahan'
                      : inputMode === 'sepasang'
                      ? `Simpan (+Masuk & ${splitRows.length} Potongan)`
                      : formTipe === 'masuk'
                      ? 'Simpan Penyesuaian Dana Masuk (+)'
                      : 'Simpan Penyesuaian Potong (-)'}
                  </span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* DAFTAR RIWAYAT PENYESUAIAN */}
        <div className={isAdmin ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <div className="arch-card overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800">Daftar Jurnal Penyesuaian</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Penambahan dana non-RKD &amp; potongan langsung per kegiatan (BKAD / BPJS)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={filterSumber}
                  onChange={(e) => setFilterSumber(e.target.value)}
                  className="p-1.5 px-2.5 border border-slate-200 rounded-xl text-[11px] font-bold bg-white"
                >
                  <option value="">Semua Sumber</option>
                  {sumberDanaList.map((s) => (
                    <option key={s.code} value={s.code}>{s.code}</option>
                  ))}
                </select>
                <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-bold">
                  {[
                    { id: 'semua', label: 'Semua' },
                    { id: 'masuk', label: 'Masuk (+)' },
                    { id: 'potong', label: 'Potong (-)' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilterTipe(tab.id)}
                      className={`px-2.5 py-1 rounded-lg transition-colors ${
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
                subtitle="Gunakan mode Potongan BKAD (Multi) untuk mencatat 1 Dana Masuk + potongan dari beberapa kegiatan (misal Siltap Kades & Siltap Perangkat) tanpa menambah nomor urut SPP."
              />
            ) : (
              <>
                {/* TAMPILAN KARTU KHUSUS HP */}
                <div className="md:hidden divide-y divide-slate-100">
                  {filteredList.map((item) => {
                    const isMasuk = String(item.tipe).toLowerCase() === 'masuk';
                    const keg = item.kegiatanId ? kegiatanById[item.kegiatanId] : null;
                    const warna = sumberWarnaMap[item.sumberCode] || 'slate';
                    return (
                      <div key={`m-${item.id}`} className="p-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              isMasuk ? 'bg-emerald-500/15 text-emerald-700' : 'bg-rose-500/15 text-rose-700'
                            }`}>
                              {isMasuk ? '+ DANA MASUK' : '− POTONG'}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase text-white ${getWarnaBg(warna)}`}>
                              {item.sumberCode}
                            </span>
                            <span className="text-[10.5px] font-mono text-slate-400">{item.tanggal}</span>
                          </div>
                          <span className={`font-mono text-xs font-black shrink-0 ${isMasuk ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {isMasuk ? '+' : '-'}{formatRupiah(item.jumlah)}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 leading-snug">{item.keterangan}</p>
                        {keg && (
                          <p className="text-[10.5px] text-slate-500">
                            Dipotong dari: <strong className="text-slate-700">{keg.nama}</strong>
                          </p>
                        )}
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] font-mono text-slate-400">Ref: {item.nomorBukti || '-'}</span>
                          {isAdmin && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleEditInit(item)}
                                className="text-emerald-700 bg-white border border-slate-200 p-1.5 rounded-lg"
                              >
                                <Icons.Edit />
                              </button>
                              <button
                                onClick={() => onDeletePenyesuaian(item.id)}
                                className="text-rose-600 bg-white border border-slate-200 p-1.5 rounded-lg"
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

                {/* TAMPILAN TABEL DESKTOP */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10.5px] font-bold text-slate-500 uppercase">
                        <th className="py-3 px-4 w-28">Tanggal</th>
                        <th className="py-3 px-3 w-24">Tipe</th>
                        <th className="py-3 px-3 w-20">Sumber</th>
                        <th className="py-3 px-3">Uraian &amp; Kegiatan Terpotong</th>
                        <th className="py-3 px-4 text-right w-36">Nominal</th>
                        {isAdmin && <th className="py-3 px-3 text-center w-20">Aksi</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredList.map((item) => {
                        const isMasuk = String(item.tipe).toLowerCase() === 'masuk';
                        const keg = item.kegiatanId ? kegiatanById[item.kegiatanId] : null;
                        const warna = sumberWarnaMap[item.sumberCode] || 'slate';
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3 px-4 font-mono text-slate-500 font-semibold">{item.tanggal}</td>
                            <td className="py-3 px-3">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                isMasuk ? 'bg-emerald-500/15 text-emerald-700' : 'bg-rose-500/15 text-rose-700'
                              }`}>
                                {isMasuk ? '+ MASUK' : '− POTONG'}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase text-white ${getWarnaBg(warna)}`}>
                                {item.sumberCode}
                              </span>
                            </td>
                            <td className="py-3 px-3 space-y-0.5">
                              <p className="font-bold text-slate-800">{item.keterangan}</p>
                              <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-slate-400">
                                {item.nomorBukti && <span className="font-mono">Ref: {item.nomorBukti}</span>}
                                {keg && (
                                  <span className="text-rose-600 font-semibold">
                                    &bull; Kegiatan: {keg.nama}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className={`py-3 px-4 text-right font-mono font-extrabold ${isMasuk ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {isMasuk ? '+' : '-'}{formatRupiah(item.jumlah)}
                            </td>
                            {isAdmin && (
                              <td className="py-3 px-3 text-center">
                                <div className="flex justify-center gap-1.5">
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
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default PenyesuaianTab;
