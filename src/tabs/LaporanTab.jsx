import React, { useState, Suspense, lazy } from 'react';
import { Icons } from '../components/Icons';
import { formatRupiah } from '../utils/helpers';

const RpdReportView = lazy(() => import('../components/RpdReportView').then(m => ({ default: m.RpdReportView || m.default })));
const RabSiskeudesView = lazy(() => import('../components/RabSiskeudesView').then(m => ({ default: m.RabSiskeudesView || m.default })));

const ReportLoadingFallback = () => (
  <div className="arch-card p-8 text-center text-xs text-slate-500 font-semibold">
    Memuat tampilan laporan...
  </div>
);

export const LaporanTab = React.memo(({
  profilDesa,
  sumberDanaList,
  kasMasukSumberMap,
  totalTargetPendapatan,
  totalKasMasuk,
  bidangList,
  kodeRekeningList = [],
  kegiatanList,
  belanjaList = [],
  pelaksanaList = [],
  realisasiKegiatanMap,
  totalPaguBelanjaKegiatan,
  totalKasKeluar,
  sisaSaldoKas,
  selectedYear
}) => {
  const [laporanMode, setLaporanMode] = useState('realisasi'); // 'realisasi' | 'rab_siskeudes' | 'rpd'

  return (
    <div className="space-y-5 animate-fadeIn text-xs md:text-sm">
      {/* Sub-Tab ArchitectUI: Laporan Realisasi vs Cetak RAB Siskeudes vs Laporan Penarikan Dana (SPP) */}
      <div className="flex flex-wrap items-center gap-6 border-b border-slate-200/90 -mt-2 print:hidden">
        <button
          type="button"
          onClick={() => setLaporanMode('realisasi')}
          className={`pb-2.5 text-xs font-bold border-b-2 transition-colors ${
            laporanMode === 'realisasi'
              ? 'border-[#3f6ad8] text-[#3f6ad8]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📄 Laporan Realisasi APBDes
        </button>
        <button
          type="button"
          onClick={() => setLaporanMode('rab_siskeudes')}
          className={`pb-2.5 text-xs font-bold border-b-2 transition-colors ${
            laporanMode === 'rab_siskeudes'
              ? 'border-[#3f6ad8] text-[#3f6ad8]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📋 Cetak RAB (Format Siskeudes)
        </button>
        <button
          type="button"
          onClick={() => setLaporanMode('rpd')}
          className={`pb-2.5 text-xs font-bold border-b-2 transition-colors ${
            laporanMode === 'rpd'
              ? 'border-[#3f6ad8] text-[#3f6ad8]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📊 Laporan Penarikan Dana (SPP)
        </button>
      </div>

      {laporanMode === 'rab_siskeudes' ? (
        <Suspense fallback={<ReportLoadingFallback />}>
          <RabSiskeudesView
            profilDesa={profilDesa}
            sumberDanaList={sumberDanaList}
            bidangList={bidangList}
            kodeRekeningList={kodeRekeningList}
            kegiatanList={kegiatanList}
            pelaksanaList={pelaksanaList}
            selectedYear={selectedYear}
          />
        </Suspense>
      ) : laporanMode === 'rpd' ? (
        <Suspense fallback={<ReportLoadingFallback />}>
          <RpdReportView
            profilDesa={profilDesa}
            sumberDanaList={sumberDanaList}
            bidangList={bidangList}
            kegiatanList={kegiatanList}
            belanjaList={belanjaList}
            pelaksanaList={pelaksanaList}
            selectedYear={selectedYear}
          />
        </Suspense>
      ) : (
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8 text-xs print:p-0 print:border-none print:shadow-none">
        
        {/* Header Kontrol Print */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4 print:hidden">
          <div>
            <h2 className="text-base md:text-xl font-black text-slate-800 flex items-center space-x-2">
              <span className="arch-title-icon !w-9 !h-9"><Icons.Laporan /></span>
              <span>Laporan Buku Pertanggungjawaban Realisasi APBDes</span>
            </h2>
            <p className="text-[11px] md:text-xs text-slate-500 mt-0.5">Laporan pertanggungjawaban real-time sesuai kaidah pelaporan keuangan desa.</p>
          </div>
          <button
            onClick={() => window.print()}
            className="w-full sm:w-auto justify-center theme-primary-btn font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center space-x-2"
          >
            <Icons.Print /> <span>Cetak Laporan</span>
          </button>
        </div>

        {/* KOP SURAT FORMAL (DENGAN LOGO DESA OPSIONAL) */}
        <div className="flex items-center justify-center gap-4 border-b-4 border-double border-slate-900 pb-5 relative">
          {profilDesa.logo_desa && (
            <img
              src={profilDesa.logo_desa}
              alt="Logo Desa"
              className="w-14 h-14 sm:w-16 sm:h-16 object-contain shrink-0"
            />
          )}
          <div className="text-center space-y-1.5">
            <h3 className="text-sm font-black tracking-widest text-slate-900 uppercase">Pemerintah Kabupaten {profilDesa.kabupaten}</h3>
            <h2 className="text-lg font-black text-slate-900 uppercase">Kecamatan {profilDesa.kecamatan} &bull; Kantor Kepala Desa {profilDesa.nama_desa}</h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Laporan Realisasi Pelaksanaan Anggaran Pendapatan dan Belanja Desa (APBDes)</p>
            <p className="text-[10px] font-black text-slate-800 font-mono">Tahun Anggaran {selectedYear || profilDesa.tahun_anggaran || '2026'} (Perkembangan Tanggal: {new Date().toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})})</p>
          </div>
        </div>

        {/* 1. BAGIAN: LAPORAN PENDAPATAN */}
        <div className="space-y-3">
          <h4 className="text-xs font-black uppercase text-slate-900 border-b pb-1.5 flex items-center justify-between">
            <span>I. LAPORAN REALISASI PENDAPATAN DESA</span>
            <span className="text-[10px] text-slate-500 italic">Kategori Akun: 4.x.x.xx</span>
          </h4>
          <div className="overflow-x-auto border rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-750 text-slate-700 font-bold uppercase border-b text-[10px]">
                <tr>
                  <th className="p-2.5 w-12 text-center">No</th>
                  <th className="p-2.5 w-32">Kode Rekening</th>
                  <th className="p-2.5">Sumber Anggaran / Pendapatan</th>
                  <th className="p-2.5 text-right w-36">Target Pagu APBDes</th>
                  <th className="p-2.5 text-right w-36">Realisasi Penerimaan</th>
                  <th className="p-2.5 text-right w-36">Sisa Belum Cair</th>
                  <th className="p-2.5 text-center w-20">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                {sumberDanaList.map((s, idx) => {
                  const cair = kasMasukSumberMap[s.code] || 0;
                  const sisa = s.paguTarget - cair;
                  const persen = s.paguTarget > 0 ? (cair / s.paguTarget) * 100 : 0;
                  return (
                    <tr key={s.code} className="hover:bg-slate-50/40 text-[11px]">
                      <td className="p-2.5 text-center font-bold text-slate-400 bg-slate-50/20">{idx + 1}</td>
                      <td className="p-2.5 font-mono font-bold text-slate-500">{s.kodeRekening || '4.2.1.xx'}</td>
                      <td className="p-2.5 font-bold text-slate-900">{s.nama}</td>
                      <td className="p-2.5 text-right font-mono font-bold">{formatRupiah(s.paguTarget)}</td>
                      <td className="p-2.5 text-right font-mono text-emerald-700 font-black">{formatRupiah(cair)}</td>
                      <td className="p-2.5 text-right font-mono text-slate-500">{formatRupiah(sisa)}</td>
                      <td className="p-2.5 text-center font-mono font-black text-slate-900">{persen.toFixed(1)}%</td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-100 text-slate-900 font-black border-t-2">
                  <td colSpan="3" className="p-3 text-right uppercase tracking-wider text-[10px]">Total Pendapatan (Kas Masuk)</td>
                  <td className="p-3 text-right font-mono text-xs">{formatRupiah(totalTargetPendapatan)}</td>
                  <td className="p-3 text-right font-mono text-xs text-emerald-800">{formatRupiah(totalKasMasuk)}</td>
                  <td className="p-3 text-right font-mono text-xs">{formatRupiah(totalTargetPendapatan - totalKasMasuk)}</td>
                  <td className="p-3 text-center font-mono text-xs">{((totalKasMasuk / (totalTargetPendapatan || 1)) * 100).toFixed(1)}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. BAGIAN: LAPORAN REALISASI BELANJA DETAIL */}
        <div className="space-y-3">
          <h4 className="text-xs font-black uppercase text-slate-900 border-b pb-1.5 flex items-center justify-between">
            <span>II. LAPORAN REALISASI BELANJA DETAIL (PER PROGRAM KERJA)</span>
            <span className="text-[10px] text-slate-500 italic">Kategori Akun: 5.x.x.xx</span>
          </h4>

          <div className="space-y-6">
            {bidangList.map((bid) => {
              const kegsInBid = kegiatanList.filter(k => k.bidangId === bid.id);
              if (kegsInBid.length === 0) return null;

              const totalPaguBidang = kegsInBid.reduce((acc, k) => acc + Number(k.pagu), 0);
              const totalRealBidang = kegsInBid.reduce((acc, k) => acc + (realisasiKegiatanMap[k.id] || 0), 0);
              const totalSisaBidang = totalPaguBidang - totalRealBidang;
              const persenBidang = totalPaguBidang > 0 ? (totalRealBidang / totalPaguBidang) * 100 : 0;

              return (
                <div key={bid.id} className="space-y-2">
                  {/* Header Bidang */}
                  <div className="bg-slate-900 text-white px-4 py-2 rounded-xl flex justify-between items-center text-[11px] font-black tracking-wider uppercase">
                    <span>Bidang {bid.code}: {bid.nama}</span>
                    <span className="font-mono">{persenBidang.toFixed(1)}% Realisasi</span>
                  </div>

                  {/* Tabel Kegiatan di Bawah Bidang */}
                  <div className="overflow-x-auto border rounded-xl shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-505 text-slate-500 font-bold uppercase border-b text-[10px]">
                        <tr>
                          <th className="p-2.5 w-12 text-center">No</th>
                          <th className="p-2.5 w-32">Kode Rekening</th>
                          <th className="p-2.5">Uraian / Rencana Kegiatan</th>
                          <th className="p-2.5 w-20 text-center">Sumber</th>
                          <th className="p-2.5 text-right w-36">Pagu Anggaran</th>
                          <th className="p-2.5 text-right w-36">Realisasi (SPP)</th>
                          <th className="p-2.5 text-right w-36">Sisa Anggaran</th>
                          <th className="p-2.5 text-center w-20">Persen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                        {kegsInBid.map((keg, kIdx) => {
                          const realisasi = realisasiKegiatanMap[keg.id] || 0;
                          const sisa = keg.pagu - realisasi;
                          const persen = keg.pagu > 0 ? (realisasi / keg.pagu) * 100 : 0;

                          return (
                            <tr key={keg.id} className="hover:bg-slate-50/40 text-[11px]">
                              <td className="p-2.5 text-center font-bold text-slate-400 bg-slate-50/20">{kIdx + 1}</td>
                              <td className="p-2.5 font-mono text-slate-500">{keg.code}</td>
                              <td className="p-2.5 font-bold text-slate-800 leading-relaxed">{keg.nama}</td>
                              <td className="p-2.5 text-center font-black text-slate-600">{keg.sumberCode}</td>
                              <td className="p-2.5 text-right font-mono">{formatRupiah(keg.pagu)}</td>
                              <td className="p-2.5 text-right font-mono text-rose-600 font-black">-{formatRupiah(realisasi)}</td>
                              <td className="p-2.5 text-right font-mono text-slate-800">{formatRupiah(sisa)}</td>
                              <td className="p-2.5 text-center font-mono font-black">{persen.toFixed(1)}%</td>
                            </tr>
                          );
                        })}
                        {/* Baris Total Bidang */}
                        <tr className="bg-slate-50 font-extrabold text-slate-900 border-t-2 text-[11px]">
                          <td colSpan="4" className="p-2.5 text-right uppercase text-[9px]">Jumlah Bidang {bid.code}</td>
                          <td className="p-2.5 text-right font-mono">{formatRupiah(totalPaguBidang)}</td>
                          <td className="p-2.5 text-right font-mono text-rose-705 text-rose-600">-{formatRupiah(totalRealBidang)}</td>
                          <td className="p-2.5 text-right font-mono">{formatRupiah(totalSisaBidang)}</td>
                          <td className="p-2.5 text-center font-mono">{persenBidang.toFixed(1)}%</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Baris Total Pengeluaran Seluruh Bidang */}
          <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center text-xs font-black font-mono border mt-4">
            <span className="uppercase tracking-wider text-[10px]">Total Seluruh Realisasi Belanja (SPP)</span>
            <div className="flex gap-x-6 text-sm mt-2 sm:mt-0">
              <div>Total Pagu: <span>{formatRupiah(totalPaguBelanjaKegiatan)}</span></div>
              <div className="text-rose-400">Total Realisasi: <span>-{formatRupiah(totalKasKeluar)}</span></div>
              <div className="text-emerald-400">Sisa Pagu APBDes: <span>{formatRupiah(totalPaguBelanjaKegiatan - totalKasKeluar)}</span></div>
            </div>
          </div>
        </div>

        {/* 3. BAGIAN: CaLK */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <h4 className="text-xs font-black uppercase text-slate-900 border-b pb-1.5">
            III. RINGKASAN & ANALISIS KEUANGAN DESA (CaLK MANDIRI)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[11px] leading-relaxed text-slate-655 text-slate-600 font-semibold text-justify">
            <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
              <p className="font-black text-slate-800 uppercase tracking-wider text-[10px] text-emerald-800">1. Tingkat Penyerapan Anggaran (TPA)</p>
              <p>
                Berdasarkan total pagu belanja APBDes sebesar <strong className="text-slate-900">{formatRupiah(totalPaguBelanjaKegiatan)}</strong> dan realisasi belanja riil sebesar <strong className="text-slate-900">{formatRupiah(totalKasKeluar)}</strong>, kinerja rasio penyerapan anggaran secara keseluruhan berada pada angka <strong className="text-emerald-700">{((totalKasKeluar / (totalPaguBelanjaKegiatan || 1)) * 100).toFixed(2)}%</strong>. 
              </p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
              <p className="font-black text-slate-800 uppercase tracking-wider text-[10px] text-amber-800">2. Status Likuiditas Kas Cair</p>
              <p>
                Saldo tunai riil pada rekening kas Desa {profilDesa.nama_desa} tercatat sebesar <strong className="text-slate-900">{formatRupiah(sisaSaldoKas)}</strong>. Nilai ini diperoleh dari akumulasi transfer kas masuk lunas (<strong className="text-slate-900">{formatRupiah(totalKasMasuk)}</strong>) dikurangi seluruh realisasi belanja riil lunas (<strong className="text-slate-900">{formatRupiah(totalKasKeluar)}</strong>).
              </p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
              <p className="font-black text-slate-800 uppercase tracking-wider text-[10px] text-blue-800">3. Rekomendasi Kebijakan Belanja</p>
              <p>
                Penyelenggara Kegiatan Anggaran (PKA) disarankan untuk segera melakukan percepatan realisasi kegiatan fisik di lapangan mumpung ketersediaan likuiditas kas aman. Sistem proteksi kas ganda akan terus mengunci SPP over-budget secara real-time.
              </p>
            </div>
          </div>
        </div>

        {/* SIGNATURE SECTION */}
        <div className="pt-12 text-xs text-slate-900 font-bold grid grid-cols-3 gap-6 text-center">
          {/* Kaur Keuangan */}
          <div className="space-y-16">
            <div className="space-y-1">
              <p className="uppercase text-[10px] tracking-wider text-slate-400">Mengetahui/Menyetujui</p>
              <p className="uppercase font-black text-slate-800">Kaur Keuangan</p>
            </div>
            <div className="space-y-1">
              <p className="font-black underline uppercase text-slate-950">{profilDesa.nama_kaur_keuangan}</p>
              <p className="text-[10px] text-slate-500 font-mono font-medium">NIAP. {profilDesa.nip_kaur_keuangan}</p>
            </div>
          </div>

          {/* Sekdes */}
          <div className="space-y-16">
            <div className="space-y-1">
              <p className="uppercase text-[10px] tracking-wider text-slate-400">Telah Diverifikasi oleh</p>
              <p className="uppercase font-black text-slate-800">Sekretaris Desa</p>
            </div>
            <div className="space-y-1">
              <p className="font-black underline uppercase text-slate-950">{profilDesa.nama_sekdes}</p>
              <p className="text-[10px] text-slate-500 font-mono font-medium">NIAP. {profilDesa.nip_sekdes}</p>
            </div>
          </div>

          {/* Kades */}
          <div className="space-y-16">
            <div className="space-y-1">
              <p className="uppercase text-[10px] tracking-wider text-slate-400">Disahkan oleh</p>
              <p className="uppercase font-black text-slate-800">Kepala Desa {profilDesa.nama_desa}</p>
            </div>
            <div className="space-y-1">
              <p className="font-black underline uppercase text-slate-950">{profilDesa.nama_kades}</p>
              <p className="text-[10px] text-slate-500 font-mono font-medium">NIAP. {profilDesa.nip_kades}</p>
            </div>
          </div>
        </div>

      </div>
      )}
    </div>
  );
});
export default LaporanTab;
