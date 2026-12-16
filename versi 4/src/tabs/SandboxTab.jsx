import React from 'react';
import { Icons } from '../components/Icons';
import { ElegantDropdown } from '../components/ElegantDropdown';
import { formatRupiah, getDefaultDateForYear } from '../utils/helpers';

export const SandboxTab = ({
  isAdmin,
  kegiatanList,
  pelaksanaList,
  belanjaList,
  simulasiItems,
  setSimulasiItems,
  simulasiNamaPaket,
  setSimulasiNamaPaket,
  selectedSimulasiKegiatanId,
  setSelectedSimulasiKegiatanId,
  selectedSimulasiKegiatan,
  simulasiKalkulasiPajak,
  realisasiSimulasiKegiatanIni,
  sisaPaguKegiatanSetelahSimulasi,
  simulasiDrafts,
  handleAddSimulasiRow,
  handleUpdateSimulasiRow,
  handleRemoveSimulasiRow,
  handleLoadSimulasiDraft,
  handleDeleteSimulasiDraft,
  handleSaveSimulasiDraft,
  totalSimulasiBelanja,
  kasCairPerSumberMap,
  setRealizeForm,
  setShowRealizeModal,
  triggerNotification,
  selectedYear
}) => {
  return (
    <div className="space-y-6 animate-fadeIn text-xs md:text-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 flex items-center space-x-2">
            <span className="p-1.5 bg-emerald-700 rounded-xl text-white"><Icons.Simulasi /></span>
            <span>Ruang Simulasi Belanja & Pajak (Sandbox)</span>
          </h2>
          <p className="text-xs text-slate-500">Draf rancangan belanja detail dan kalkulasi perpajakan riil dari nilai kuitansi sebelum direalisasikan.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setSimulasiItems([{ 
                id: 'sim-i-1', 
                namaBarang: '', 
                nilaiKwitansi: 0, 
                applyPpn: false,
                applyPph21: false,
                applyPph22: false,
                applyPph23: false,
                applyPjRest: false,
                ppnRate: 11, 
                potPph21: 5, 
                potPph22: 1.5, 
                potPph23: 2, 
                potPjRest: 10
              }]);
              setSimulasiNamaPaket('Paket Baru');
            }}
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl flex items-center space-x-1"
          >
            <span>Kosongkan Kanvas</span>
          </button>
          <button
            onClick={handleSaveSimulasiDraft}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm flex items-center space-x-1"
          >
            <span>Simpan Draf Lokal</span>
          </button>
          {isAdmin && (
            <button
              onClick={() => {
                if (simulasiItems.length === 0 || totalSimulasiBelanja <= 0) {
                  triggerNotification("Tambahkan item belanja detail terlebih dahulu!", "error");
                  return;
                }
                if (selectedSimulasiKegiatan) {
                  const sDana = selectedSimulasiKegiatan.sumberCode;
                  const sisaKasCairAman = kasCairPerSumberMap[sDana]?.sisa || 0;
                  if (totalSimulasiBelanja > sisaKasCairAman) {
                    triggerNotification(`Simulasi Ditolak! Total SPP (${formatRupiah(totalSimulasiBelanja)}) melampaui sisa kas masuk nyata ${sDana} (${formatRupiah(sisaKasCairAman)}).`, "error");
                    return;
                  }
                }
                
                // Cari Nomor Urut SPP terakhir untuk fitur Sandbox ke Realisasi
                const tahunAktif = selectedYear || '2026';
                let nextSpp = `0001/SPP/HB/${tahunAktif}`;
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
                        templateSpp = match[2];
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

                setRealizeForm({
                  nomorSpp: nextSpp,
                  tanggal: getDefaultDateForYear(tahunAktif),
                  penerima: selectedSimulasiKegiatan ? pelaksanaList.find(p => p.id === selectedSimulasiKegiatan.pelaksanaId)?.nama || '' : ''
                });
                setShowRealizeModal(true);
              }}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm flex items-center space-x-1"
            >
              <span>Realisasikan (SPP)</span>
            </button>
          )}
        </div>
      </div>

      {/* WORKSPACE AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT FORM/EDITOR AREA */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-[10px] font-bold text-slate-405 uppercase tracking-wider">Nama Paket Kegiatan / Toko</label>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedSimulasiKegiatan) {
                        setSimulasiNamaPaket(selectedSimulasiKegiatan.nama);
                        triggerNotification("Nama kegiatan berhasil disalin ke form!");
                      } else {
                        triggerNotification("Pilih Program Kegiatan di sebelah kanan terlebih dahulu!", "error");
                      }
                    }}
                    className="text-[9px] font-black text-emerald-855 text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-2 py-0.5 rounded shadow-sm border border-emerald-300 transition-all flex items-center space-x-1"
                    title="Salin nama dari Program Kegiatan di samping"
                  >
                    <span>⬅️ Salin Nama</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={simulasiNamaPaket}
                  onChange={(e) => setSimulasiNamaPaket(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  placeholder="Contoh: Belanja Material Semen Rabat Dusun Krajan"
                />
              </div>
              <div className="relative z-40">
                <ElegantDropdown
                  label="Program Kegiatan Siskeudes"
                  options={kegiatanList.map(k => ({
                    value: k.id,
                    label: `${k.code} - ${k.nama} [${k.sumberCode}]`
                  }))}
                  selectedValue={selectedSimulasiKegiatanId}
                  onChange={(val) => {
                    if (val) setSelectedSimulasiKegiatanId(val);
                  }}
                  placeholder="Pilih Kegiatan Siskeudes..."
                />
              </div>
            </div>

            {/* ITEM RETAILER TABLE */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Rincian Nota Kwitansi Belanja</h3>
                <button
                  type="button"
                  onClick={handleAddSimulasiRow}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold text-[11px] px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center space-x-1"
                >
                  <Icons.Plus /> <span>Tambah Baris</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-150 rounded-xl">
                <table className="w-full text-left text-xs min-w-[650px]">
                  <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-3">Nama Barang / Uraian</th>
                      <th className="p-3 w-36">Nilai Kwitansi (Gross)</th>
                      <th className="p-3 w-72">Ceklis Penerapan Pajak</th>
                      <th className="p-3 text-center w-12">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                    {simulasiItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.namaBarang}
                            onChange={(e) => handleUpdateSimulasiRow(item.id, 'namaBarang', e.target.value)}
                            placeholder="Contoh: Semen / Honor / Konsumsi"
                            className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold focus:ring-1 focus:ring-emerald-500"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            value={item.nilaiKwitansi || ''}
                            onChange={(e) => handleUpdateSimulasiRow(item.id, 'nilaiKwitansi', Number(e.target.value))}
                            placeholder="Rp 0"
                            className="w-full p-2 border border-slate-200 rounded-lg text-xs font-mono font-bold text-right focus:ring-1 focus:ring-emerald-500"
                          />
                        </td>
                        <td className="p-2">
                          <div className="flex flex-wrap gap-x-3 gap-y-2 text-[10px] font-bold text-slate-600 p-1">
                            <label className="flex items-center space-x-1.5 cursor-pointer hover:text-emerald-700">
                              <input type="checkbox" checked={item.applyPpn} onChange={(e) => handleUpdateSimulasiRow(item.id, 'applyPpn', e.target.checked)} className="rounded text-emerald-600 w-3.5 h-3.5 focus:ring-emerald-500" />
                              <span>PPN (11%)</span>
                            </label>
                            <label className="flex items-center space-x-1.5 cursor-pointer hover:text-emerald-700">
                              <input type="checkbox" checked={item.applyPph22} onChange={(e) => handleUpdateSimulasiRow(item.id, 'applyPph22', e.target.checked)} className="rounded text-emerald-600 w-3.5 h-3.5 focus:ring-emerald-500" />
                              <span>PPh 22 (1.5%)</span>
                            </label>
                            <label className="flex items-center space-x-1.5 cursor-pointer hover:text-emerald-700">
                              <input type="checkbox" checked={item.applyPph21} onChange={(e) => handleUpdateSimulasiRow(item.id, 'applyPph21', e.target.checked)} className="rounded text-emerald-600 w-3.5 h-3.5 focus:ring-emerald-500" />
                              <span>PPh 21 (5%)</span>
                            </label>
                            <label className="flex items-center space-x-1.5 cursor-pointer hover:text-emerald-700">
                              <input type="checkbox" checked={item.applyPph23} onChange={(e) => handleUpdateSimulasiRow(item.id, 'applyPph23', e.target.checked)} className="rounded text-emerald-600 w-3.5 h-3.5 focus:ring-emerald-500" />
                              <span>PPh 23 (2%)</span>
                            </label>
                            <label className="flex items-center space-x-1.5 cursor-pointer hover:text-emerald-700">
                              <input type="checkbox" checked={item.applyPjRest} onChange={(e) => handleUpdateSimulasiRow(item.id, 'applyPjRest', e.target.checked)} className="rounded text-emerald-600 w-3.5 h-3.5 focus:ring-emerald-500" />
                              <span>P.Rest (10%)</span>
                            </label>
                          </div>
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            disabled={simulasiItems.length <= 1}
                            onClick={() => handleRemoveSimulasiRow(item.id)}
                            className="text-rose-600 hover:text-rose-700 p-1.5 rounded bg-rose-50 hover:bg-rose-100 disabled:opacity-40"
                          >
                            <Icons.Trash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT CALCULATOR & SUMMARY METRICS */}
        <div className="lg:col-span-1 space-y-4 font-sans">
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center space-x-1">
              <span>📊 Laporan Perhitungan Kwitansi</span>
            </h3>

            <div className="space-y-2 border-b border-slate-800 pb-3 text-xs font-semibold text-slate-300">
              <div className="flex justify-between">
                <span>Nilai Nota (Kwitansi):</span>
                <span className="font-mono text-white font-black">{formatRupiah(simulasiKalkulasiPajak.grossKwitansi)}</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Estimasi DPP:</span>
                <span className="font-mono">{formatRupiah(simulasiKalkulasiPajak.dppTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>PPN ({simulasiItems.map(i => i.ppnRate).join(', ')}%):</span>
                <span className="font-mono">{formatRupiah(simulasiKalkulasiPajak.ppnTotal)}</span>
              </div>
            </div>

            <div className="space-y-2 border-b border-slate-800 pb-3 text-[11px] font-bold text-slate-400">
              <p className="text-[10px] text-amber-400 uppercase tracking-wide">Potongan Pajak Ditanggung Penerima:</p>
              {simulasiKalkulasiPajak.pph21Total > 0 && (
                <div className="flex justify-between">
                  <span>Potongan PPh Pasal 21:</span>
                  <span className="font-mono text-rose-400">-{formatRupiah(simulasiKalkulasiPajak.pph21Total)}</span>
                </div>
              )}
              {simulasiKalkulasiPajak.pph22Total > 0 && (
                <div className="flex justify-between">
                  <span>Potongan PPh Pasal 22:</span>
                  <span className="font-mono text-rose-400">-{formatRupiah(simulasiKalkulasiPajak.pph22Total)}</span>
                </div>
              )}
              {simulasiKalkulasiPajak.pph23Total > 0 && (
                <div className="flex justify-between">
                  <span>Potongan PPh Pasal 23:</span>
                  <span className="font-mono text-rose-400">-{formatRupiah(simulasiKalkulasiPajak.pph23Total)}</span>
                </div>
              )}
              {simulasiKalkulasiPajak.pjRestTotal > 0 && (
                <div className="flex justify-between">
                  <span>Pajak Restoran (Daerah):</span>
                  <span className="font-mono text-rose-400">-{formatRupiah(simulasiKalkulasiPajak.pjRestTotal)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-850 pt-2 text-slate-300 font-extrabold text-xs">
                <span>Total Pajak/Pungutan:</span>
                <span className="font-mono text-amber-405 text-amber-400">{formatRupiah(simulasiKalkulasiPajak.totalPajakDipotong)}</span>
              </div>
            </div>

            <div className="pt-2 text-xs font-bold space-y-2">
              <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div>
                  <p className="text-[9px] text-slate-505 text-slate-500 uppercase font-black">Netto Diterima Rekanan / Toko</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Kwitansi - PPN - PPh/Pajak</p>
                </div>
                <span className="text-sm font-black font-mono text-emerald-400">{formatRupiah(simulasiKalkulasiPajak.totalNettoDiterima)}</span>
              </div>

              <div className="flex justify-between text-[11px] text-slate-400 font-semibold px-1 pt-1">
                <span>Tipe Kegiatan Siskeudes:</span>
                <span className="text-white font-bold">{selectedSimulasiKegiatan ? selectedSimulasiKegiatan.sumberCode : '-'}</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-semibold px-1">
                <span>Pagu Kegiatan:</span>
                <span className="text-white font-mono">{selectedSimulasiKegiatan ? formatRupiah(selectedSimulasiKegiatan.pagu) : '-'}</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-semibold px-1">
                <span>Realisasi Belanja Riil:</span>
                <span className="text-rose-400 font-mono">{formatRupiah(realisasiSimulasiKegiatanIni)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-semibold px-1 border-t border-slate-800 pt-2">
                <span>Sisa Pagu Kegiatan:</span>
                <span className={sisaPaguKegiatanSetelahSimulasi < 0 ? 'text-rose-400 font-black font-mono' : 'text-emerald-400 font-black font-mono'}>
                  {formatRupiah(sisaPaguKegiatanSetelahSimulasi)}
                </span>
              </div>
            </div>
          </div>

          {/* SAVED LOCAL DRAFTS PANEL */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">📁 Draf Lokal Tersimpan</h4>
            {simulasiDrafts.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic font-bold text-center py-4">Belum ada draf simulasi tersimpan.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {simulasiDrafts.map(draft => {
                  const draftKeg = kegiatanList.find(k => k.id === draft.kegiatanId);
                  return (
                    <div key={draft.id} className="p-2.5 bg-slate-50 border border-slate-150 rounded-xl flex justify-between items-center text-xs hover:bg-slate-100 transition-colors">
                      <div className="space-y-0.5 truncate pr-2">
                        <p className="font-extrabold text-slate-800 truncate">{draft.namaPaket}</p>
                        <p className="text-[9px] text-slate-400 font-semibold truncate">{draftKeg ? draftKeg.nama : '-'} ({draft.tanggalBuat})</p>
                      </div>
                      <div className="flex items-center space-x-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleLoadSimulasiDraft(draft)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-black text-[10px] px-2 py-1 rounded border border-emerald-200"
                          title="Buka Draf"
                        >
                          Buka
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSimulasiDraft(draft.id)}
                          className="text-rose-605 text-rose-600 p-1 hover:bg-rose-50 rounded"
                          title="Hapus Draf"
                        >
                          <Icons.Trash />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
export default SandboxTab;
