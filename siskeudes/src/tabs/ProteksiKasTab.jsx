import React from 'react';
import { Icons } from '../components/Icons';
import { ElegantDropdown } from '../components/ElegantDropdown';
import { formatRupiah, getWarnaBg } from '../utils/helpers';

export const ProteksiKasTab = ({
  sumberDanaList,
  kasCairPerSumberMap,
  selectedSumberProteksi,
  setSelectedSumberProteksi,
  proteksiAliranKas
}) => {
  return (
    <div className="space-y-6 animate-fadeIn text-xs md:text-sm">
      <div className="bg-white border border-emerald-250 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center space-x-3 text-xs md:text-sm">
            <div className="p-3 bg-emerald-100 text-emerald-805 rounded-2xl shadow-sm">
              <Icons.Proteksi />
            </div>
            <div>
              <h2 className="font-black text-lg text-slate-850">Sistem Proteksi Kas Cair Per Sumber Dana Aktif</h2>
              <p className="text-xs text-slate-500">Mencegah pembuatan SPP atau pencairan dana yang melampaui nilai kas masuk nyata per jenis anggaran.</p>
            </div>
          </div>
          <span className="bg-emerald-700 text-white font-mono font-black text-xs px-3.5 py-1.5 rounded-xl uppercase tracking-wider shadow-sm shrink-0">
            🛡️ Perlindungan Aktif
          </span>
        </div>

        {/* KARTU MONITORING KAS CAIR */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          {sumberDanaList.map(s => {
            const statusKas = kasCairPerSumberMap[s.code] || { cair: 0, realisasi: 0, sisa: 0, persen: 0 };
            const isKritis = statusKas.persen >= 90;
            return (
              <div key={s.code} className={`p-5 rounded-2xl bg-white border transition-all duration-300 shadow-sm hover:shadow-md ${
                isKritis ? 'border-rose-300 ring-2 ring-rose-50' : 'border-slate-200'
              }`}>
                <div className="flex justify-between items-center mb-3">
                  <span className="font-extrabold text-xs text-slate-800 truncate max-w-[150px]">{s.nama}</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                    isKritis ? 'bg-rose-100 text-rose-800' : 'bg-emerald-50 text-emerald-800'
                  }`}>{s.code}</span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 font-bold mb-1">
                      <span>Rasio Penyerapan Kas Riil:</span>
                      <span className={isKritis ? 'text-rose-600 font-black' : 'text-slate-805 font-mono'}>
                        {statusKas.persen.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
                      <div className={`h-full ${isKritis ? 'bg-rose-600' : getWarnaBg(s.warna)}`} style={{ width: `${Math.min(statusKas.persen, 100)}%` }}></div>
                    </div>
                  </div>

                  <div className="pt-2 border-t text-[11px] font-bold space-y-1 text-slate-500">
                    <div className="flex justify-between">
                      <span>Kas Masuk Riil:</span>
                      <span className="text-slate-800 font-mono">{formatRupiah(statusKas.cair)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Belanja Riil:</span>
                      <span className="text-rose-600 font-mono">-{formatRupiah(statusKas.realisasi)}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t text-xs font-black">
                      <span className="text-slate-700">Sisa Kas Aman:</span>
                      <span className={statusKas.sisa <= 0 ? 'text-rose-600 font-mono' : 'text-emerald-700 font-mono'}>
                        {formatRupiah(statusKas.sisa)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* KONTROL AMBANG BATAS AMAN DAN BUKU ALIRAN KAS DETIL PER SUMBER DANA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PANEL KIRI: DAFTAR AMBANG BATAS & SIMULASI VALIDASI INSTAN */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="font-black text-sm text-slate-800">Deteksi Ambang Batas Aman Likuiditas</h3>
              <p className="text-xs text-slate-400 font-medium">Batas maksimal nominal pengeluaran instan sebelum sistem memblokir pembuatan SPP.</p>
            </div>

            <div className="space-y-3">
              {sumberDanaList.map(s => {
                const statusKas = kasCairPerSumberMap[s.code] || { sisa: 0 };
                return (
                  <div key={s.code} className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1 hover:shadow-sm transition-all">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-slate-700">{s.code} ({s.nama})</span>
                      <span className={`w-2.5 h-2.5 rounded-full ${statusKas.sisa <= 10000000 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold">Limit Sisa Belanja Maksimum:</p>
                    <p className="text-base font-mono font-black text-slate-850">{formatRupiah(statusKas.sisa)}</p>
                    {statusKas.sisa <= 10000000 && (
                      <p className="text-[9px] text-rose-600 font-extrabold uppercase animate-pulse">⚠️ Kas Kritis! Segera lakukan input penerimaan kas.</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-sm space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 font-mono">Prinsip Kerja Proteksi Ganda Siskeudes</h4>
            <ul className="text-[11px] leading-relaxed text-slate-300 space-y-2 list-disc pl-4 font-semibold">
              <li>Setiap transaksi belanja yang dicatat melalui <strong className="text-white">Buku Kas</strong> wajib memiliki Sumber Dana yang valid.</li>
              <li>Sistem secara real-time mengalkulasi total <strong className="text-emerald-400 font-bold">Kas Masuk Per-Sumber Dana</strong> yang telah cair di bank desa.</li>
              <li>Jika nilai SPP baru yang diinput melebihi nilai <strong className="text-rose-400 font-bold">Sisa Kas Aman</strong> dari jenis dana terkait, penyimpanan data akan otomatis ditolak baik di frontend maupun di backend.</li>
            </ul>
          </div>
        </div>

        {/* PANEL KANAN: ALIRAN BUKU KAS CAIR SPREADSHEET DETIL (MANDIRI) */}
        <div className="lg:col-span-2 space-y-4 text-xs">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <h3 className="font-black text-sm text-slate-805">Aliran Buku Kas Detil Per-Sumber Dana</h3>
                <p className="text-xs text-slate-400 font-semibold">Buku pembantu rekam mutasi kas riil khusus per kategori anggaran belanja.</p>
              </div>
              <div className="w-48 shrink-0">
                <ElegantDropdown
                  label="Filter Sumber Dana"
                  options={sumberDanaList.map(s => ({
                    value: s.code,
                    label: `${s.code} - ${s.nama}`
                  }))}
                  selectedValue={selectedSumberProteksi}
                  onChange={(val) => {
                    if (val) setSelectedSumberProteksi(val);
                  }}
                />
              </div>
            </div>

            {/* DATA ALIRAN MUTASI */}
            <div className="overflow-x-auto border border-slate-150 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="p-3 w-28">Tanggal</th>
                    <th className="p-3 w-24">Tipe Aliran</th>
                    <th className="p-3">Ref. Transaksi / No SPP</th>
                    <th className="p-3">Uraian Keterangan</th>
                    <th className="p-3 text-right w-36">Jumlah (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                  {proteksiAliranKas.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-10 text-slate-400 italic font-bold">
                        Belum ada mutasi aliran kas (Masuk/Belanja) untuk sumber dana {selectedSumberProteksi}.
                      </td>
                    </tr>
                  ) : (
                    (() => {
                      return proteksiAliranKas.map((aliran) => {
                        return (
                          <tr key={aliran.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 text-slate-500 font-mono">{aliran.tanggal}</td>
                            <td className="p-3">
                              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                aliran.tipe === 'MASUK' 
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' 
                                  : 'bg-rose-50 text-rose-800 border border-rose-100'
                              }`}>
                                {aliran.tipe === 'MASUK' ? 'Kas Masuk' : 'Kas Keluar'}
                              </span>
                            </td>
                            <td className="p-3 font-mono font-bold text-slate-600 truncate max-w-[140px]" title={aliran.refNo}>
                              {aliran.refNo}
                            </td>
                            <td className="p-3 text-slate-605 text-slate-600 max-w-xs truncate" title={aliran.keterangan}>
                              {aliran.keterangan}
                            </td>
                            <td className={`p-3 text-right font-black font-mono ${
                              aliran.tipe === 'MASUK' ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              {aliran.tipe === 'MASUK' ? '+' : '-'}{formatRupiah(aliran.jumlah)}
                            </td>
                          </tr>
                        );
                      });
                    })()
                  )}
                </tbody>
              </table>
            </div>

            {/* TOTAL REKAP SUMBER DANA KHUSUS */}
            {(() => {
              const statusTerpilih = kasCairPerSumberMap[selectedSumberProteksi] || { cair: 0, realisasi: 0, sisa: 0 };
              return (
                <div className="p-4 bg-emerald-50/50 border border-emerald-150 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="text-xs">
                    <p className="font-black text-emerald-900 uppercase">Rekapitulasi Likuiditas Kas Cair ({selectedSumberProteksi})</p>
                    <p className="text-[11px] text-slate-500 font-semibold">Perbandingan akumulasi real-time seluruh mutasi masuk dan realisasi belanja.</p>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-bold text-slate-600">
                    <div>Kas Masuk: <span className="text-slate-800 font-mono">{formatRupiah(statusTerpilih.cair)}</span></div>
                    <div>Belanja: <span className="text-rose-600 font-mono">{formatRupiah(statusTerpilih.realisasi)}</span></div>
                    <div className="text-emerald-800 font-black">Sisa Likuid: <span className="font-mono bg-white px-2 py-1 rounded shadow-sm border border-emerald-200">{formatRupiah(statusTerpilih.sisa)}</span></div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

      </div>
    </div>
  );
};
export default ProteksiKasTab;
