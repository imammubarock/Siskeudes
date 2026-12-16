import React from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah, getWarnaBg } from '../utils/helpers';

export const DashboardTab = ({
  statusKeseimbangan,
  totalTargetPendapatan,
  totalKasMasuk,
  totalKasKeluar,
  sisaSaldoKas,
  totalPaguBelanjaKegiatan,
  selisihKeseimbangan,
  unmatchedSumberDana,
  kegiatanList,
  pelaksanaList,
  sumberDanaList,
  bidangList,
  notifikasiJadwal,
  realisasiBelanjaSumberMap,
  kasMasukSumberMap,
  rekapSumberDana,
  realisasiBidangMap
}) => {
  return (
    <div className="space-y-6 text-xs md:text-sm animate-fadeIn">
      {statusKeseimbangan === 'BALANCED' ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start space-x-3 text-emerald-900 shadow-sm animate-fadeIn">
          <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h4 className="font-black text-sm">Struktur APBDes Sehat & Berimbang (Balanced)</h4>
            <p className="text-xs text-emerald-700 mt-1 font-semibold">Luar biasa! Seluruh target anggaran pendapatan APBDes sebesar <strong className="font-extrabold">{formatRupiah(totalTargetPendapatan)}</strong> telah sepenuhnya dialokasikan secara presisi ke dalam rencana kegiatan pembangunan desa.</p>
          </div>
        </div>
      ) : statusKeseimbangan === 'SURPLUS' ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 text-amber-900 shadow-sm animate-fadeIn">
          <div className="p-2 bg-amber-100 rounded-xl text-amber-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="font-black text-sm text-amber-950">Alokasi Anggaran Belum Selesai (Surplus Rencana Belanja)</h4>
            <p className="text-xs text-amber-800 mt-1 font-semibold">Terdapat selisih dana sebesar <strong className="text-amber-950 font-black">{formatRupiah(selisihKeseimbangan)}</strong> dari target pendapatan yang belum diprogramkan ke rencana kegiatan. Disarankan untuk mendistribusasikan sisa anggaran surplus ini ke dalam program kerja relevan.</p>
            
            {/* DETEKSI UNTUK USER: DAFTAR SUMBER DANA YANG SURPLUS */}
            {unmatchedSumberDana.length > 0 && (
              <div className="mt-3 bg-white p-3.5 rounded-xl border border-amber-200 shadow-sm space-y-2">
                <p className="text-[10px] font-black text-amber-800 uppercase tracking-wider">Rincian Surplus Per Sumber Dana (Pagu Belum Dialokasikan):</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {unmatchedSumberDana.filter(u => u.status === 'SURPLUS').map(u => (
                    <div key={u.code} className="bg-amber-50/50 p-2.5 rounded-lg border border-amber-200/60 flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-700">{u.code} - {u.nama}</span>
                      <span className="bg-amber-100 text-amber-950 font-black px-2 py-0.5 rounded text-[10px] shrink-0 font-mono">
                        +{formatRupiah(u.selisih)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start space-x-3 text-rose-900 shadow-sm animate-pulse">
          <div className="p-2 bg-rose-100 rounded-xl text-rose-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="font-black text-sm text-rose-950">⚠️ Peringatan Kritis: Anggaran Belanja Defisit (Over-Budget)</h4>
            <p className="text-xs text-rose-800 mt-1 font-semibold">Bahaya! Total pagu kegiatan terencana melampaui kapasitas target pendapatan dengan selisih defisit sebesar <strong className="text-rose-950 font-black">{formatRupiah(Math.abs(selisihKeseimbangan))}</strong>. Mohon lakukan pemotongan pagu atau sesuaikan beberapa kegiatan agar anggaran kembali berimbang.</p>
            
            {/* DETEKSI UNTUK USER: DAFTAR SUMBER DANA YANG DEFISIT */}
            {unmatchedSumberDana.length > 0 && (
              <div className="mt-3 bg-white p-3.5 rounded-xl border border-rose-200 shadow-sm space-y-2">
                <p className="text-[10px] font-black text-rose-800 uppercase tracking-wider">Rincian Sumber Dana yang Defisit (Melebihi Target Pendapatan):</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {unmatchedSumberDana.map(u => (
                    <div key={u.code} className={`p-2.5 rounded-lg border flex justify-between items-center text-xs ${
                      u.status === 'DEFICIT' ? 'bg-rose-50 border-rose-200 text-rose-950' : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}>
                      <span className="font-bold">{u.code} - {u.nama}</span>
                      <span className={`font-black px-2 py-0.5 rounded text-[10px] shrink-0 font-mono ${
                        u.status === 'DEFICIT' ? 'bg-rose-100 text-rose-900' : 'bg-amber-100 text-amber-900'
                      }`}>
                        {u.status === 'DEFICIT' ? `Over: -${formatRupiah(Math.abs(u.selisih))}` : `Sisa: +${formatRupiah(u.selisih)}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`bg-white p-5 rounded-2xl border shadow-sm transition-all duration-300 ${statusKeseimbangan !== 'BALANCED' ? 'border-amber-300 ring-2 ring-amber-50' : 'border-slate-200'}`}>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Target Anggaran APBDes</p>
          <p className="text-xl font-black text-slate-805 mt-1">{formatRupiah(totalTargetPendapatan)}</p>
          <p className="text-[10px] text-slate-500 mt-2">Target Pendapatan Semua Sumber</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Realisasi Penerimaan Kas</p>
          <p className="text-xl font-black text-emerald-600 mt-1">{formatRupiah(totalKasMasuk)}</p>
          <p className="text-[10px] text-slate-500 mt-2">
            <strong className="text-emerald-600">{((totalKasMasuk / (totalTargetPendapatan || 1)) * 100).toFixed(1)}%</strong> Penerimaan Selesai
          </p>
        </div>
        <div className={`bg-white p-5 rounded-2xl border shadow-sm transition-all duration-300 ${
          statusKeseimbangan === 'DEFICIT' ? 'border-rose-400 ring-2 ring-rose-50' : statusKeseimbangan === 'SURPLUS' ? 'border-amber-400 ring-2 ring-amber-50' : 'border-slate-200'
        }`}>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pagu Kegiatan Terencana</p>
          <p className={`text-xl font-black mt-1 ${statusKeseimbangan === 'DEFICIT' ? 'text-rose-600' : 'text-slate-850'}`}>{formatRupiah(totalPaguBelanjaKegiatan)}</p>
          <p className="text-[10px] text-slate-500 mt-2 flex justify-between items-center font-semibold">
            <span>Dari {kegiatanList.length} Kegiatan</span>
            {statusKeseimbangan !== 'BALANCED' && (
              <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${statusKeseimbangan === 'DEFICIT' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                {statusKeseimbangan === 'DEFICIT' ? `Over: ${formatRupiah(Math.abs(selisihKeseimbangan))}` : `Sisa: ${formatRupiah(selisihKeseimbangan)}`}
              </span>
            )}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border-2 border-emerald-600 shadow-md">
          <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Saldo Sisa Kas Riil</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{formatRupiah(sisaSaldoKas)}</p>
          <p className="text-[10px] text-emerald-600 mt-2 font-bold">Dana siap dibelanjakan</p>
        </div>
      </div>

      {/* --- UI NOTIFIKASI JADWAL TIMELINE KEGIATAN --- */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-3">
            <span className="p-2 bg-blue-100 text-blue-700 rounded-xl"><Icons.Proteksi /></span>
            <div>
              <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider">Reminder Jadwal Pelaksanaan Kegiatan</h3>
              <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Sistem memonitor rencana target secara real-time berdasarkan bulan berjalan.</p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Panel Bulan Ini */}
          <div className="border border-emerald-100 bg-emerald-50/50 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border-2 border-emerald-200"></span>
              <h4 className="text-[11px] font-black text-emerald-900 uppercase">Harus Dilaksanakan Bulan Ini ({notifikasiJadwal.namaBulanIni})</h4>
            </div>
            {notifikasiJadwal.bulanIni.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                {notifikasiJadwal.bulanIni.map(k => {
                  const pka = pelaksanaList.find(p => p.id === k.pelaksanaId);
                  return (
                    <div key={k.id} className="p-3 bg-white border border-emerald-200 rounded-lg shadow-sm hover:border-emerald-300 transition-colors">
                      <p className="font-extrabold text-slate-800 text-xs leading-tight mb-1.5">{k.nama}</p>
                      <div className="flex justify-between items-center mt-1 pt-1.5 border-t border-slate-50">
                        <span className="text-[10px] font-black text-emerald-700 font-mono">{formatRupiah(k.pagu)}</span>
                        <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">{pka ? pka.nama : 'PKA Belum Set'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6 bg-white rounded-lg border border-dashed border-emerald-200">
                <p className="text-xs text-slate-400 font-bold italic">Tuntas! Tidak ada jadwal aktif untuk bulan ini.</p>
              </div>
            )}
          </div>

          {/* Panel Bulan Depan */}
          <div className="border border-amber-100 bg-amber-50/50 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-amber-200"></span>
              <h4 className="text-[11px] font-black text-amber-900 uppercase">Persiapan Mulai Bulan Depan ({notifikasiJadwal.namaBulanDepan})</h4>
            </div>
            {notifikasiJadwal.bulanDepan.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                {notifikasiJadwal.bulanDepan.map(k => {
                  const pka = pelaksanaList.find(p => p.id === k.pelaksanaId);
                  return (
                    <div key={k.id} className="p-3 bg-white border border-amber-200 rounded-lg shadow-sm hover:border-amber-300 transition-colors">
                      <p className="font-extrabold text-slate-800 text-xs leading-tight mb-1.5">{k.nama}</p>
                      <div className="flex justify-between items-center mt-1 pt-1.5 border-t border-slate-50">
                        <span className="text-[10px] font-black text-amber-700 font-mono">{formatRupiah(k.pagu)}</span>
                        <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">{pka ? pka.nama : 'PKA Belum Set'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6 bg-white rounded-lg border border-dashed border-amber-200">
                <p className="text-xs text-slate-400 font-bold italic">Belum ada kegiatan baru yang dijadwalkan mulai bulan depan.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-6">
          <div>
            <h3 className="text-base font-black text-slate-800">Alokasi & Realisasi berdasarkan Sumber Dana</h3>
            <p className="text-xs text-slate-400">Analisis sinkronisasi antara perencanaan pagu APBDes dengan penyerapan belanja riil.</p>
          </div>
          <div className="space-y-4">
            {sumberDanaList.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Belum ada Sumber Dana yang dibuat. Masuk ke tab "Master Referensi".</p>
            ) : (
              sumberDanaList.map(s => {
                const realisasia = realisasiBelanjaSumberMap[s.code] || 0;
                const cair = kasMasukSumberMap[s.code] || 0;
                const terencana = rekapSumberDana[s.code]?.pagu || 0;
                const selisihRencana = s.paguTarget - terencana;

                const persenRencana = s.paguTarget > 0 ? (terencana / s.paguTarget) * 100 : 0;
                const persenRealisasi = terencana > 0 ? (realisasia / terencana) * 100 : 0;

                return (
                  <div key={s.code} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3 shadow-sm hover:border-slate-200 transition-all">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                      <div className="space-y-0.5">
                        <span className="font-extrabold text-sm text-slate-800">{s.nama} ({s.code})</span>
                        <p className="text-[10px] text-slate-400 font-mono font-semibold">Kode Rekening: {s.kodeRekening}</p>
                      </div>
                      <div className="text-right text-[10px] font-bold space-y-0.5 mt-2 sm:mt-0">
                        <div className="text-slate-500">Target Pagu: <span className="text-slate-800 font-mono">{formatRupiah(s.paguTarget)}</span></div>
                        <div className="text-emerald-700">Kas Masuk: <span className="font-mono">{formatRupiah(cair)}</span></div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-slate-200/50">
                      {/* 1. PROGRES ALOKASI KEGIATAN */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-bold">
                          <span className="text-slate-500 uppercase">Alokasi Rencana</span>
                          <span className="text-slate-700 font-mono">{persenRencana.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden border border-slate-250/30">
                          <div className={`h-full ${getWarnaBg(s.warna)} transition-all duration-500`} style={{ width: `${Math.min(persenRencana, 100)}%` }} />
                        </div>
                        <div className="flex justify-between text-[9px] font-extrabold">
                          <span className="text-slate-450">Terencana: {formatRupiah(terencana)}</span>
                          <span className={selisihRencana < 0 ? 'text-rose-605 text-rose-600' : 'text-amber-600'}>
                            {selisihRencana === 0 ? 'Selesai Alokasi' : selisihRencana > 0 ? `Sisa: ${formatRupiah(selisihRencana)}` : `Over: ${formatRupiah(Math.abs(selisihRencana))}`}
                          </span>
                        </div>
                      </div>

                      {/* 2. PROGRES REALISASI BELANJA */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-bold">
                          <span className="text-slate-500 uppercase">Penyerapan Belanja</span>
                          <span className="text-emerald-800 font-bold font-mono">{persenRealisasi.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden border border-slate-250/30">
                          <div className="bg-emerald-600 h-full transition-all duration-500" style={{ width: `${Math.min(persenRealisasi, 100)}%` }} />
                        </div>
                        <div className="flex justify-between text-[9px] font-extrabold">
                          <span className="text-slate-450 font-mono">Belanja Riil: {formatRupiah(realisasia)}</span>
                          <span className="text-slate-500 font-mono">Sisa Kegiatan: {formatRupiah(terencana - realisasia)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-black text-slate-805">Porsi Pengeluaran Bidang</h3>
            <p className="text-xs text-slate-400">Realisasi riil penyerapan dana pada tiap Bidang</p>
          </div>
          <div className="space-y-4">
            {bidangList.map(b => {
              const realBelanja = realisasiBidangMap[b.id] || 0;
              const paguRencanaBidang = kegiatanList.filter(k => k.bidangId === b.id).reduce((acc, curr) => acc + Number(curr.pagu), 0);
              const persen = paguRencanaBidang > 0 ? (realBelanja / paguRencanaBidang) * 100 : 0;
              return (
                <div key={b.id} className="space-y-1 p-2 bg-slate-50/50 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-100">
                  <div className="flex justify-between text-xs font-bold text-slate-655 text-slate-600">
                    <span className="truncate max-w-[170px] block font-extrabold text-slate-700">{b.code}. {b.nama}</span>
                    <span className="font-mono">{persen.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden border border-slate-300/30">
                    <div className="bg-emerald-700 h-full" style={{ width: `${Math.min(persen, 100)}%` }} />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-400 font-bold font-mono">
                    <span>Pagu: {formatRupiah(paguRencanaBidang)}</span>
                    <span>Realisasi: {formatRupiah(realBelanja)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
export default DashboardTab;
