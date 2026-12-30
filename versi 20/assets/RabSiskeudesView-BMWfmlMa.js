import{r as R,j as e,I as re,R as q}from"./index-BeNOVsfZ.js";const ge={januari:0,jan:0,1:0,"01":0,februari:1,feb:1,pebruari:1,2:1,"02":1,maret:2,mar:2,3:2,"03":2,april:3,apr:3,4:3,"04":3,mei:4,may:4,5:4,"05":4,juni:5,jun:5,6:5,"06":5,juli:6,jul:6,7:6,"07":6,agustus:7,agu:7,agt:7,aug:7,8:7,"08":7,september:8,sep:8,sept:8,9:8,"09":8,oktober:9,okt:9,oct:9,10:9,november:10,nov:10,nopember:10,11:10,desember:11,des:11,dec:11,12:11},ae=(t,o)=>{if(t==null||t==="")return o;const c=String(t).trim().toLowerCase();if(Object.prototype.hasOwnProperty.call(ge,c))return ge[c];const m=parseInt(c,10);return!isNaN(m)&&m>=1&&m<=12?m-1:o},X=t=>{const o=ae(t==null?void 0:t.bulanMulai,0);let c=ae(t==null?void 0:t.bulanSelesai,11);return c<o&&(c=o),`${c-o+1} Bulan`},n=t=>{const o=Number(t)||0,m=Math.abs(o).toLocaleString("id-ID",{minimumFractionDigits:2,maximumFractionDigits:2});return o<0?`(${m})`:m},G=(t,o)=>{const c=Number(t);let m="0";isNaN(c)?t!=null&&t!==""&&(m=String(t)):m=Math.abs(c-Math.round(c))<1e-4?Math.round(c).toLocaleString("id-ID"):c.toLocaleString("id-ID",{minimumFractionDigits:0,maximumFractionDigits:2});const w=String(o||"").trim();return w?`${m} ${w}`:m},A=t=>{const o=String(t||"").trim();return o?o.endsWith(".")?o:`${o}.`:""},je=t=>{const o=String((t==null?void 0:t.code)||"").trim().replace(/\.$/,"");if(!o)return"1.01.01";const c=o.split(".");if(c.length>=3){const m=c[0].replace(/^0+(?=\d)/,"")||c[0],w=c[1].padStart(2,"0"),f=c[2].padStart(2,"0");return`${m}.${w}.${f}`}return o.replace(/^0+(?=\d)/,"")},Q=t=>{if(!t)return"-";const o=String(t.code||"").replace(/^0+/,"")||t.code||"";return`${o?`${o.replace(/\.$/,"")}.`:""} ${String(t.nama||"").toUpperCase()}`.trim()},Z=(t,o)=>{if(t){const c=String(t.code||"").split(".").map(m=>m.replace(/^0+(?=\d)/,"")).join(".");return`${A(c)} ${t.nama||""}`.trim()}if(o!=null&&o.code){const c=String(o.code).split(".");if(c.length>=2)return`${`${c[0].replace(/^0+(?=\d)/,"")}.${c[1].replace(/^0+(?=\d)/,"")}.`} Sub Bidang Kegiatan`}return"-"},ee=t=>{if(!t)return"-";const o=String(t.code||"").split(".").map((c,m)=>m<2?c.replace(/^0+(?=\d)/,""):c.padStart(2,"0")).join(".");return`${A(o)} ${t.nama||""}`.trim()},de=t=>{if(!t)return"";const o=new Date(`${t}T00:00:00`);return isNaN(o.getTime())?t:o.toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})},ne=()=>{const t=new Date,o=String(t.getDate()).padStart(2,"0"),c=String(t.getMonth()+1).padStart(2,"0"),m=t.getFullYear(),w=String(t.getHours()).padStart(2,"0"),f=String(t.getMinutes()).padStart(2,"0"),P=String(t.getSeconds()).padStart(2,"0");return`${o}/${c}/${m} ${w}.${f}.${P}`},i=t=>String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),Be=t=>{const o=Math.round(Number(t==null?void 0:t.pagu)||0),c=ae(t==null?void 0:t.bulanMulai,0);let m=ae(t==null?void 0:t.bulanSelesai,11);m<c&&(m=c);const w=m-c+1,f=w>1&&o>0&&o%w===0,P=f?w:1,v=f?"orang/bulan":"paket",L=f?o/w:o;return{waktuPelaksanaan:`${w} Bulan`,output:`Terlaksananya ${(t==null?void 0:t.nama)||"Kegiatan Desa"}`,pakets:[{id:`pkt-${(t==null?void 0:t.id)||"1"}-1`,kode:"01",nama:(t==null?void 0:t.nama)||"Paket Kegiatan",rekenings:[{id:`rek-${(t==null?void 0:t.id)||"1"}-1`,kodeJenis:"5.2.1",namaJenis:"Belanja Barang dan Jasa",kodeObjek:"5.2.1.01",namaObjek:(t==null?void 0:t.nama)||"Belanja Operasional / Pelaksanaan Kegiatan",items:[{id:`itm-${(t==null?void 0:t.id)||"1"}-1`,kode:"01",uraian:(t==null?void 0:t.nama)||"Rincian Belanja Kegiatan",sumber:(t==null?void 0:t.sumberCode)||"ADD",volSemula:P,satuanSemula:v,hargaSemula:L,volMenjadi:P,satuanMenjadi:v,hargaMenjadi:L}]}]}]}},Ce=t=>{let o=0,c=0;const m=(t.pakets||[]).map(w=>{let f=0,P=0;const v={},L=(w.rekenings||[]).map(N=>{let D=0,S=0;const te=(N.items||[]).map(O=>{const J=(Number(O.volSemula)||0)*(Number(O.hargaSemula)||0),H=(Number(O.volMenjadi)||0)*(Number(O.hargaMenjadi)||0),F=H-J;return D+=J,S+=H,{...O,jmlSemula:J,jmlMenjadi:H,selisih:F}}),T=`${String(N.kodeJenis||"").trim()}||${String(N.namaJenis||"").trim()}`;return v[T]||(v[T]={semula:0,menjadi:0}),v[T].semula+=D,v[T].menjadi+=S,f+=D,P+=S,{...N,jKey:T,items:te,totalSemula:D,totalMenjadi:S,selisih:S-D}}),_=new Set,I=L.map(N=>{const D=!!(N.kodeJenis||N.namaJenis)&&!_.has(N.jKey);D&&_.add(N.jKey);const S=v[N.jKey]||{semula:N.totalSemula,menjadi:N.totalMenjadi};return{...N,showJenisHeader:D,jenisTotalSemula:S.semula,jenisTotalMenjadi:S.menjadi,jenisSelisih:S.menjadi-S.semula}});return o+=f,c+=P,{...w,rekenings:I,totalSemula:f,totalMenjadi:P,selisih:P-f}});return{...t,pakets:m,totalSemula:o,totalMenjadi:c,selisih:c-o}},Te=({profilDesa:t,sumberDanaList:o=[],bidangList:c=[],kodeRekeningList:m=[],kegiatanList:w=[],pelaksanaList:f=[],selectedYear:P})=>{var xe,me;const v=P||(t==null?void 0:t.tahun_anggaran)||"2026",L=`siskeudes_rab_rpd_docs_${v}`,[_,I]=R.useState("awal"),[N,D]=R.useState(""),[S,te]=R.useState(""),[T,O]=R.useState(""),[J,H]=R.useState(""),[F,we]=R.useState(!1),[V,Ne]=R.useState(()=>{const a=new Date;return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}),[z,se]=R.useState({});R.useEffect(()=>{try{const a=localStorage.getItem(L);if(a){const s=JSON.parse(a);if(s&&typeof s=="object"){se(s);return}}}catch{}se({})},[L]);const ie=a=>{se(a);try{localStorage.setItem(L,JSON.stringify(a))}catch{}},j=R.useMemo(()=>(w||[]).filter(a=>!(N&&String(a.sumberCode)!==String(N)||S&&String(a.bidangId)!==String(S)||T&&String(a.pelaksanaId)!==String(T))),[w,N,S,T]);R.useEffect(()=>{if(j.length===0){H("");return}(!J||!j.some(a=>String(a.id)===String(J)))&&H(String(j[0].id))},[j,J]);const h=R.useMemo(()=>j.find(a=>String(a.id)===String(J))||j[0]||null,[j,J]),oe=a=>a?z[a.id]?z[a.id]:Be(a):null,ce=a=>{if(!a)return null;const s=c.find(p=>String(p.id)===String(a.bidangId)),l=m.find(p=>String(p.id)===String(a.kodeRekeningId)),d=f.find(p=>String(p.id)===String(a.pelaksanaId)),r=Ce(oe(a));return{keg:a,bid:s,rek:l,pka:d,doc:r}},b=R.useMemo(()=>ce(h),[h,z,c,m,f]),g=a=>{if(!h)return;const s=JSON.parse(JSON.stringify(oe(h))),l=a(s)||s;ie({...z,[h.id]:l})},fe=()=>{if(!h||!window.confirm("Kembalikan rincian kegiatan ini ke data default dari pagu APBDes?"))return;const a={...z};delete a[h.id],ie(a)},ve=()=>{g(a=>(a.pakets.forEach(s=>{s.rekenings.forEach(l=>{l.items.forEach(d=>{d.volSemula=d.volMenjadi,d.satuanSemula=d.satuanMenjadi,d.hargaSemula=d.hargaMenjadi})})}),a))},ye=()=>{g(a=>{const s=a.pakets.length+1,l=String(s).padStart(2,"0");return a.pakets.push({id:`pkt-${Date.now()}`,kode:l,nama:`Paket Kegiatan ${l}`,rekenings:[{id:`rek-${Date.now()}`,kodeJenis:"5.2.1",namaJenis:"Belanja Barang Perlengkapan",kodeObjek:"5.2.1.01",namaObjek:"Belanja Alat Tulis Kantor dan Benda Pos",items:[{id:`itm-${Date.now()}`,kode:"01",uraian:"Rincian Belanja Baru",sumber:(h==null?void 0:h.sumberCode)||"ADD",volSemula:1,satuanSemula:"paket",hargaSemula:0,volMenjadi:1,satuanMenjadi:"paket",hargaMenjadi:0}]}]}),a})},ke=a=>{g(s=>(s.pakets.length<=1||s.pakets.splice(a,1),s))},Ae=a=>{g(s=>{const l=s.pakets[a];if(!l)return s;const d=l.rekenings[l.rekenings.length-1];return l.rekenings.push({id:`rek-${Date.now()}`,kodeJenis:(d==null?void 0:d.kodeJenis)||"5.2.1",namaJenis:(d==null?void 0:d.namaJenis)||"Belanja Barang Perlengkapan",kodeObjek:"5.2.1.06",namaObjek:"Belanja Barang Konsumsi (Makan/Minum)",items:[{id:`itm-${Date.now()}`,kode:"01",uraian:"Rincian Belanja",sumber:(h==null?void 0:h.sumberCode)||"ADD",volSemula:1,satuanSemula:"paket",hargaSemula:0,volMenjadi:1,satuanMenjadi:"paket",hargaMenjadi:0}]}),s})},Se=(a,s)=>{g(l=>{const d=l.pakets[a];return!d||d.rekenings.length<=1||d.rekenings.splice(s,1),l})},$e=(a,s)=>{g(l=>{var p;const d=(p=l.pakets[a])==null?void 0:p.rekenings[s];if(!d)return l;const r=String(d.items.length+1).padStart(2,"0");return d.items.push({id:`itm-${Date.now()}`,kode:r,uraian:"Uraian Belanja",sumber:(h==null?void 0:h.sumberCode)||"ADD",volSemula:1,satuanSemula:"unit",hargaSemula:0,volMenjadi:1,satuanMenjadi:"unit",hargaMenjadi:0}),l})},Me=(a,s,l)=>{g(d=>{var p;const r=(p=d.pakets[a])==null?void 0:p.rekenings[s];return!r||r.items.length<=1||r.items.splice(l,1),d})},K=String((t==null?void 0:t.nama_desa)||"TEGALSARI").toUpperCase(),pe=String((t==null?void 0:t.kecamatan)||"TEGALSARI").toUpperCase(),Y=String((t==null?void 0:t.nama_kades)||"KEPALA DESA").toUpperCase(),W=String((t==null?void 0:t.nama_sekdes)||"SEKRETARIS DESA").toUpperCase(),y=_==="perubahan",Re=(a,s,l,d)=>{const{keg:r,bid:p,rek:u,pka:x,doc:k}=a,he=String((x==null?void 0:x.nama)||"PELAKSANA KEGIATAN ANGGARAN").toUpperCase(),ue=de(V),Ee=je(r);let E="";return y?(E+=`
      <tr class="row-belanja">
        <td class="col-kode bold">5.</td>
        <td class="col-uraian bold">BELANJA</td>
        <td class="col-vol"></td>
        <td class="col-harga"></td>
        <td class="col-jml bold">${n(k.totalSemula)}</td>
        <td class="col-vol"></td>
        <td class="col-harga"></td>
        <td class="col-jml bold">${n(k.totalMenjadi)}</td>
        <td class="col-diff bold">${n(k.selisih)}</td>
      </tr>`,k.pakets.forEach(B=>{E+=`
        <tr class="row-paket">
          <td class="col-kode">${i(A(B.kode))}</td>
          <td class="col-uraian"><span class="u-line">${i(B.nama)}</span></td>
          <td class="col-vol"></td>
          <td class="col-harga"></td>
          <td class="col-jml">${n(B.totalSemula)}</td>
          <td class="col-vol"></td>
          <td class="col-harga"></td>
          <td class="col-jml">${n(B.totalMenjadi)}</td>
          <td class="col-diff">${n(B.selisih)}</td>
        </tr>`,B.rekenings.forEach($=>{$.showJenisHeader&&(E+=`
            <tr class="row-jenis">
              <td class="col-kode bold-italic">${i(A($.kodeJenis))}</td>
              <td class="col-uraian bold-italic">${i($.namaJenis)}</td>
              <td class="col-vol"></td>
              <td class="col-harga"></td>
              <td class="col-jml bold-italic">${n($.jenisTotalSemula)}</td>
              <td class="col-vol"></td>
              <td class="col-harga"></td>
              <td class="col-jml bold-italic">${n($.jenisTotalMenjadi)}</td>
              <td class="col-diff bold-italic">${n($.jenisSelisih)}</td>
            </tr>`),E+=`
          <tr class="row-objek">
            <td class="col-kode">${i(A($.kodeObjek))}</td>
            <td class="col-uraian">${i($.namaObjek)}</td>
            <td class="col-vol"></td>
            <td class="col-harga"></td>
            <td class="col-jml">${n($.totalSemula)}</td>
            <td class="col-vol"></td>
            <td class="col-harga"></td>
            <td class="col-jml">${n($.totalMenjadi)}</td>
            <td class="col-diff">${n($.selisih)}</td>
          </tr>`,$.items.forEach((M,C)=>{const U=C===$.items.length-1,le=`<div class="uraian-flex"><span>${i(M.uraian)}</span><span class="sumber-tag">${i(M.sumber||r.sumberCode||"")}</span></div>`;E+=`
            <tr class="row-item${U?" row-item-last":""}">
              <td class="col-kode indent-item">${i(A(M.kode))}</td>
              <td class="col-uraian">${le}</td>
              <td class="col-vol">${i(G(M.volSemula,M.satuanSemula))}</td>
              <td class="col-harga">${n(M.hargaSemula)}</td>
              <td class="col-jml">${n(M.jmlSemula)}</td>
              <td class="col-vol">${i(G(M.volMenjadi,M.satuanMenjadi))}</td>
              <td class="col-harga">${n(M.hargaMenjadi)}</td>
              <td class="col-jml">${n(M.jmlMenjadi)}</td>
              <td class="col-diff">${n(M.selisih)}</td>
            </tr>`})})}),`
      <div class="doc-sheet${s<l-1?" page-break":""}">
        <div class="outer-frame">
          <div class="header-box">
            <div class="header-title">PEMERINTAH DESA ${i(K)}</div>
            <div class="header-title">PERUBAHAN RENCANA ANGGARAN BIAYA</div>
            <div class="header-title">TAHUN ANGGARAN ${i(v)}</div>
            <div class="jenis-row">Jenis APBDes : Perubahan APBDes</div>
          </div>

          <div class="meta-box">
            <table class="meta-table">
              <tr><td class="m-lbl">Bidang</td><td class="m-sep">:</td><td class="m-val bold">${i(Q(p))}</td></tr>
              <tr><td class="m-lbl">Sub Bidang</td><td class="m-sep">:</td><td class="m-val">${i(Z(u,r))}</td></tr>
              <tr><td class="m-lbl">Kegiatan</td><td class="m-sep">:</td><td class="m-val">${i(ee(r))}</td></tr>
              <tr><td class="m-lbl">Waktu Pelaksanaan</td><td class="m-sep">:</td><td class="m-val">${i(k.waktuPelaksanaan||X(r))}</td></tr>
              <tr><td class="m-lbl">Output/Keluaran</td><td class="m-sep">:</td><td class="m-val">${i(k.output||"")}</td></tr>
            </table>
          </div>

          <table class="rab-table">
            <thead>
              <tr>
                <th rowspan="2" style="width:7.5%;">KODE</th>
                <th rowspan="2" style="width:32.5%;">U R A I A N</th>
                <th colspan="3">SEMULA</th>
                <th colspan="3">MENJADI</th>
                <th rowspan="2" style="width:10.5%;">BERTAMBAH /<br/>( BERKURANG )</th>
              </tr>
              <tr>
                <th style="width:7.5%;">VOLUME</th>
                <th style="width:8.5%;">HARGA SATUAN</th>
                <th style="width:9%;">JUMLAH (Rp)</th>
                <th style="width:7.5%;">VOLUME</th>
                <th style="width:8.5%;">HARGA SATUAN</th>
                <th style="width:8.5%;">JUMLAH (Rp)</th>
              </tr>
              <tr class="col-num-row">
                <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th>
              </tr>
            </thead>
            <tbody>
              ${E}
              <tr class="row-total">
                <td colspan="4" class="total-label">JUMLAH (Rp)</td>
                <td class="col-jml bold">${n(k.totalSemula)}</td>
                <td colspan="2"></td>
                <td class="col-jml bold">${n(k.totalMenjadi)}</td>
                <td class="col-diff bold">${n(k.selisih)}</td>
              </tr>
            </tbody>
          </table>

          <div class="sign-box">
            <div class="sign-col">
              <div>Mengesahkan,</div>
              <div class="sign-role">KEPALA DESA</div>
              <div class="sign-space"></div>
              <div class="sign-name">${i(Y)}</div>
            </div>
            <div class="sign-col">
              <div>Telah Diverifikasi</div>
              <div class="sign-role">SEKRETARIS DESA</div>
              <div class="sign-space"></div>
              <div class="sign-name">${i(W)}</div>
            </div>
            <div class="sign-col">
              <div>${i(K)}, ${i(ue)}</div>
              <div class="sign-role">Pelaksana Kegiatan Anggaran,</div>
              <div class="sign-space"></div>
              <div class="sign-name">${i(he)}</div>
            </div>
          </div>
        </div>

        <div class="siskeudes-footer">
          <div class="sf-left">
            <span class="sf-badge">Printed by Siskeudes</span>
            <span class="sf-time">${i(d)}</span>
          </div>
          <div class="sf-right">Halaman ${s+1}</div>
        </div>
      </div>`):(E+=`
        <tr class="row-belanja">
          <td class="col-kode bold">5.</td>
          <td class="col-uraian bold">BELANJA</td>
          <td class="col-vol"></td>
          <td class="col-harga"></td>
          <td class="col-jml bold">${n(k.totalMenjadi)}</td>
        </tr>`,k.pakets.forEach((B,$)=>{const M=$>0?" row-paket-sep":"";E+=`
          <tr class="row-paket-awal${M}">
            <td class="col-kode bold-italic-u">${i(Ee)}</td>
            <td class="col-uraian paket-indent">
              <span class="bold-italic-u">${i(String(B.kode||"").replace(/\.$/,""))}</span>
              <span class="paket-gap"></span>
              <span class="bold-italic-u">${i(B.nama)}</span>
            </td>
            <td class="col-vol"></td>
            <td class="col-harga"></td>
            <td class="col-jml bold-italic-u">${n(B.totalMenjadi)}</td>
          </tr>`,B.rekenings.forEach(C=>{C.showJenisHeader&&(E+=`
              <tr class="row-jenis-awal">
                <td class="col-kode bold-italic">${i(A(C.kodeJenis))}</td>
                <td class="col-uraian jenis-indent bold-italic">${i(C.namaJenis)}</td>
                <td class="col-vol"></td>
                <td class="col-harga"></td>
                <td class="col-jml bold-italic">${n(C.jenisTotalMenjadi)}</td>
              </tr>`),E+=`
            <tr class="row-objek-awal">
              <td class="col-kode">${i(A(C.kodeObjek))}</td>
              <td class="col-uraian objek-indent">${i(C.namaObjek)}</td>
              <td class="col-vol dotted-b"></td>
              <td class="col-harga dotted-b"></td>
              <td class="col-jml dotted-b">${n(C.totalMenjadi)}</td>
            </tr>`,C.items.forEach((U,le)=>{const Pe=le===C.items.length-1;E+=`
              <tr class="row-item-awal${Pe?" row-item-last":""}">
                <td class="col-kode"></td>
                <td class="col-uraian item-indent">
                  <div class="uraian-flex">
                    <span>${i(A(U.kode))} &nbsp;${i(U.uraian)}</span>
                    <span class="sumber-tag">${i(U.sumber||r.sumberCode||"")}</span>
                  </div>
                </td>
                <td class="col-vol">${i(G(U.volMenjadi,U.satuanMenjadi))}</td>
                <td class="col-harga">${n(U.hargaMenjadi)}</td>
                <td class="col-jml">${n(U.jmlMenjadi)}</td>
              </tr>`})})}),`
        <div class="doc-sheet${s<l-1?" page-break":""}">
          <div class="sheet-body">
            <div class="outer-frame-awal">
              <div class="header-box-awal">
                <div class="header-title-awal">RENCANA ANGGARAN BIAYA (RAB)</div>
                <div class="header-title-awal">PEMERINTAH DESA ${i(K)} KECAMATAN ${i(pe)}</div>
                <div class="header-title-awal">TAHUN ANGGARAN ${i(v)}</div>
                <div class="jenis-row-awal">Jenis APBDes : &nbsp;&nbsp;APBDes Awal</div>
              </div>
              <div class="double-sep-band"></div>

              <div class="meta-box-awal">
                <table class="meta-table-awal">
                  <tr><td class="m-lbl">Bidang</td><td class="m-sep">:</td><td class="m-val">${i(Q(p))}</td></tr>
                  <tr><td class="m-lbl">Sub Bidang</td><td class="m-sep">:</td><td class="m-val">${i(Z(u,r))}</td></tr>
                  <tr><td class="m-lbl">Kegiatan</td><td class="m-sep">:</td><td class="m-val">${i(ee(r))}</td></tr>
                  <tr><td class="m-lbl">Waktu Pelaksanaan</td><td class="m-sep">:</td><td class="m-val">${i(k.waktuPelaksanaan||X(r))}</td></tr>
                  <tr><td class="m-lbl">Output/Keluaran</td><td class="m-sep">:</td><td class="m-val">${i(k.output||"")}</td></tr>
                </table>
              </div>

              <table class="rab-table-awal">
                <thead>
                  <tr>
                    <th rowspan="2" style="width:10.5%;">KODE</th>
                    <th rowspan="2" style="width:48.5%;">U R A I A N</th>
                    <th colspan="3">ANGGARAN</th>
                  </tr>
                  <tr>
                    <th style="width:14%;">VOLUME</th>
                    <th style="width:13%;">HARGA SATUAN</th>
                    <th style="width:14%;">JUMLAH</th>
                  </tr>
                  <tr class="col-num-row-awal">
                    <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th>
                  </tr>
                </thead>
                <tbody>
                  ${E}
                  <tr class="row-total-awal">
                    <td class="col-kode"></td>
                    <td class="total-label-center">JUMLAH (Rp)</td>
                    <td class="col-vol"></td>
                    <td class="col-harga"></td>
                    <td class="col-jml bold">${n(k.totalMenjadi)}</td>
                  </tr>
                </tbody>
              </table>

              <div class="sign-box-awal">
                <div class="sign-col-awal">
                  <div class="bold">Disetujui,</div>
                  <div class="bold sign-role-awal">KEPALA DESA</div>
                  <div class="sign-space-awal"></div>
                  <div class="bold">${i(Y)}</div>
                </div>
                <div class="sign-col-awal">
                  <div class="bold">Telah Diverifikasi</div>
                  <div class="bold sign-role-awal">SEKRETARIS DESA</div>
                  <div class="sign-space-awal"></div>
                  <div class="bold">${i(W)}</div>
                </div>
                <div class="sign-col-awal">
                  <div class="bold">${i(K)}, ${i(ue)}</div>
                  <div class="bold sign-role-awal">Pelaksana Kegiatan Anggaran,</div>
                  <div class="sign-space-awal"></div>
                  <div class="bold">${i(he)}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="siskeudes-footer-awal">
            <div class="sf-left">
              <span class="sf-badge">Printed by Siskeudes</span>
              <span class="sf-time">${i(d)}</span>
            </div>
            <div class="sf-right-awal">Halaman ${s+1}</div>
          </div>
        </div>`)},be=a=>{const s=a?j.map(x=>ce(x)).filter(Boolean):b?[b]:[];if(s.length===0){window.alert("Tidak ada kegiatan untuk dicetak.");return}const l=ne(),d=s.map((x,k)=>Re(x,k,s.length,l)).join(""),r=y?`PERUBAHAN RENCANA ANGGARAN BIAYA - Desa ${K} TA ${v}`:`RENCANA ANGGARAN BIAYA (RAB) - Desa ${K} TA ${v}`,p=`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>${i(r)}</title>
<style>
  @page { size: ${y?"A4 landscape":"A4 portrait"}; margin: ${y?"10mm 11mm":"11mm 13mm"}; }
  * { box-sizing: border-box; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    color: #000;
    margin: 0;
    padding: 0;
    font-size: ${y?"9pt":"8.5pt"};
    line-height: 1.32;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .doc-sheet {
    width: 100%;
    ${y?"":"min-height: 268mm; display: flex; flex-direction: column; justify-content: space-between;"}
  }
  .sheet-body { width: 100%; }
  .page-break { page-break-after: always; }

  /* ===== STYLE APBDes AWAL (PERSIS Report.pdf A4 PORTRAIT) ===== */
  .outer-frame-awal {
    border: 1.4px solid #000;
    width: 100%;
  }
  .header-box-awal {
    text-align: center;
    padding: 8px 10px 5px;
    border-bottom: 1.2px solid #000;
  }
  .header-title-awal {
    font-size: 10.5pt;
    font-weight: 700;
    line-height: 1.45;
  }
  .jenis-row-awal {
    text-align: left;
    font-size: 9pt;
    font-weight: 700;
    margin-top: 4px;
  }
  .double-sep-band {
    height: 11px;
    border-bottom: 1.4px solid #000;
  }
  .meta-box-awal {
    padding: 6px 14px 8px;
    border-bottom: 1.4px solid #000;
  }
  .meta-table-awal {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.5pt;
    font-weight: 700;
  }
  .meta-table-awal td { padding: 2px 2px; vertical-align: top; }
  .m-lbl { width: 128px; }
  .m-sep { width: 14px; text-align: center; }
  .m-val { width: auto; }

  .rab-table-awal {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 8.2pt;
  }
  .rab-table-awal th {
    border-right: 1.2px solid #000;
    border-bottom: 1.2px solid #000;
    padding: 4px 4px;
    text-align: center;
    vertical-align: middle;
    font-weight: 700;
  }
  .rab-table-awal th:last-child { border-right: none; }
  .col-num-row-awal th {
    padding: 3px 4px;
    font-size: 8.2pt;
    border-bottom: 1.4px solid #000;
  }
  .rab-table-awal td {
    border-right: 1.2px solid #000;
    padding: 2.5px 6px;
    vertical-align: top;
    word-wrap: break-word;
  }
  .rab-table-awal td:last-child { border-right: none; }
  .row-paket-awal td { padding-top: 4px; padding-bottom: 7px; }
  .row-paket-sep td:not(:first-child) { border-top: 1.2px solid #000; padding-top: 5px; }
  .row-paket-sep td:first-child { padding-top: 5px; }
  .paket-indent { padding-left: 14px !important; }
  .paket-gap { display: inline-block; width: 6px; }
  .row-jenis-awal td { padding-top: 3px; padding-bottom: 3px; }
  .jenis-indent { padding-left: 24px !important; }
  .row-objek-awal td { padding-top: 2px; padding-bottom: 3px; }
  .objek-indent { padding-left: 32px !important; }
  .dotted-b { border-bottom: 1px dotted #000 !important; }
  .row-item-awal td { padding-top: 3px; padding-bottom: 2px; }
  .item-indent { padding-left: 42px !important; }
  .row-total-awal td {
    border-top: 1.4px solid #000;
    border-bottom: 1.4px solid #000;
    padding: 5px 6px;
    font-weight: 700;
  }
  .total-label-center { text-align: center; font-weight: 700; }

  .sign-box-awal {
    display: flex;
    width: 100%;
    text-align: center;
    font-size: 8.3pt;
    page-break-inside: avoid;
  }
  .sign-col-awal {
    flex: 1;
    padding: 10px 8px 8px;
    border-right: 1.2px solid #000;
  }
  .sign-col-awal:last-child { border-right: none; }
  .sign-role-awal { margin-top: 3px; }
  .sign-space-awal { height: 42px; }

  .siskeudes-footer-awal {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 14px;
    padding-top: 4px;
    border-top: 1px solid #000;
    font-size: 8pt;
  }
  .sf-right-awal { color: #000; }

  /* ===== STYLE PERUBAHAN APBDes (PERSIS ADD.pdf A4 LANDSCAPE) ===== */
  .outer-frame { border: 1.4px solid #000; width: 100%; }
  .header-box { text-align: center; padding: 8px 10px 4px; border-bottom: 1.2px solid #000; }
  .header-title { font-size: 11.5pt; font-weight: 700; letter-spacing: 0.2px; line-height: 1.32; }
  .jenis-row { text-align: left; font-size: 8.5pt; margin-top: 6px; }
  .meta-box { padding: 6px 10px; border-bottom: 1.2px solid #000; }
  .meta-table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
  .meta-table td { padding: 1.5px 2px; vertical-align: top; }
  .rab-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 8.2pt; }
  .rab-table th { border-right: 1px solid #000; border-bottom: 1px solid #000; padding: 4px; text-align: center; vertical-align: middle; font-weight: 700; }
  .rab-table th:last-child { border-right: none; }
  .col-num-row th { padding: 2px 4px; font-size: 7.8pt; border-bottom: 1.2px solid #000; }
  .rab-table td { border-right: 1px solid #000; padding: 2.5px 5px; vertical-align: top; word-wrap: break-word; }
  .rab-table td:last-child { border-right: none; }
  .indent-item { padding-left: 16px !important; }
  .row-paket td { padding-top: 4px; }
  .row-objek td { border-bottom: 1px dotted #000; padding-bottom: 3px; }
  .row-item td { padding-top: 2px; padding-bottom: 2px; }
  .row-total td { border-top: 1.2px solid #000; border-bottom: 1.2px solid #000; padding: 4px 5px; font-weight: 700; }
  .total-label { text-align: right; padding-right: 10px !important; }
  .sign-box { display: flex; justify-content: space-between; padding: 14px 20px; text-align: center; font-size: 8.5pt; page-break-inside: avoid; }
  .sign-col { width: 32%; }
  .sign-role { font-weight: 400; margin-top: 2px; }
  .sign-space { height: 54px; }
  .sign-name { font-weight: 700; text-decoration: underline; text-transform: uppercase; }
  .siskeudes-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 4px; font-size: 7.5pt; }
  .sf-right { font-style: italic; }

  /* ===== COMMON HELPERS ===== */
  .col-kode { text-align: left; white-space: nowrap; }
  .col-uraian { text-align: left; }
  .col-vol { text-align: right; white-space: nowrap; }
  .col-harga, .col-jml, .col-diff { text-align: right; white-space: nowrap; }
  .bold { font-weight: 700; }
  .bold-italic { font-weight: 700; font-style: italic; }
  .bold-italic-u { font-weight: 700; font-style: italic; text-decoration: underline; }
  .u-line { text-decoration: underline; }
  .row-belanja td { padding-top: 4px; padding-bottom: 4px; }
  .row-item-last td { padding-bottom: 6px; }
  .uraian-flex { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
  .sumber-tag { flex-shrink: 0; font-weight: 400; padding-left: 6px; }
  .sf-left { display: flex; align-items: center; gap: 10px; }
  .sf-badge { background: #000; color: #fff; font-weight: 700; padding: 1.5px 10px; font-size: 7.5pt; letter-spacing: 0.2px; }
  .sf-time { color: #000; }
</style>
</head>
<body>
  ${d}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  <\/script>
</body>
</html>`,u=window.open("","_blank",y?"width=1200,height=820":"width=900,height=1000");if(!u){window.alert("Popup cetak diblokir browser. Izinkan popup untuk mencetak RAB/RPD.");return}u.document.open(),u.document.write(p),u.document.close()};return e.jsxs("div",{className:"space-y-5",children:[e.jsxs("div",{className:"bg-white rounded-xl border border-slate-200/80 shadow-xs p-5 space-y-4 print:hidden",children:[e.jsxs("div",{className:"flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4",children:[e.jsxs("div",{children:[e.jsxs("h2",{className:"text-base md:text-lg font-bold text-slate-800 flex items-center gap-2",children:[e.jsx("span",{className:"p-1.5 bg-[#3f6ad8] rounded-lg text-white",children:e.jsx(re.Laporan,{})}),e.jsx("span",{children:"Cetak RPD / RAB Format Resmi Siskeudes"})]}),e.jsxs("p",{className:"text-xs text-slate-500 mt-0.5",children:["Format resmi Siskeudes BPKP: ",e.jsx("strong",{children:"APBDes Awal (A4 Portrait — persis Report.pdf)"})," & ",e.jsx("strong",{children:"Perubahan APBDes (A4 Landscape 9 Kolom)"}),"."]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsxs("div",{className:"inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5",children:[e.jsx("button",{type:"button",onClick:()=>I("awal"),className:`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${y?"text-slate-600 hover:text-slate-800":"bg-[#3f6ad8] text-white shadow-xs"}`,children:"APBDes Awal (Portrait 5 Kolom)"}),e.jsx("button",{type:"button",onClick:()=>I("perubahan"),className:`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${y?"bg-[#3f6ad8] text-white shadow-xs":"text-slate-600 hover:text-slate-800"}`,children:"Perubahan APBDes (Landscape 9 Kolom)"})]}),e.jsx("button",{type:"button",onClick:()=>we(a=>!a),disabled:!h,className:`px-3 py-2 rounded-lg text-xs font-bold border transition-all disabled:opacity-40 ${F?"bg-amber-500 text-white border-amber-500 shadow-xs":"bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`,children:F?"✓ Selesai Edit Rincian":"✏️ Edit Rincian RAB"}),e.jsxs("button",{type:"button",onClick:()=>be(!1),disabled:!b,className:"px-3.5 py-2 rounded-lg text-xs font-bold bg-[#3f6ad8] hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition-all disabled:opacity-40",children:[e.jsx(re.Print,{})," ",e.jsx("span",{children:"Cetak Kegiatan Ini"})]}),e.jsxs("button",{type:"button",onClick:()=>be(!0),disabled:j.length===0,className:"px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xs flex items-center gap-1.5 transition-all disabled:opacity-40",children:[e.jsx(re.Print,{})," ",e.jsxs("span",{children:["Cetak Semua (",j.length," Keg)"]})]})]})]}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",children:[e.jsxs("div",{children:[e.jsx("label",{className:"block text-[10px] font-bold uppercase text-slate-400 mb-1",children:"Filter Sumber Dana"}),e.jsxs("select",{value:N,onChange:a=>D(a.target.value),className:"w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none focus:border-[#3f6ad8]",children:[e.jsx("option",{value:"",children:"Semua Sumber Dana"}),o.map(a=>e.jsxs("option",{value:a.code,children:[a.code," — ",a.nama]},a.code))]})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-[10px] font-bold uppercase text-slate-400 mb-1",children:"Filter Bidang"}),e.jsxs("select",{value:S,onChange:a=>te(a.target.value),className:"w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none focus:border-[#3f6ad8]",children:[e.jsx("option",{value:"",children:"Semua Bidang"}),c.map(a=>e.jsxs("option",{value:a.id,children:[a.code," — ",a.nama]},a.id))]})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-[10px] font-bold uppercase text-slate-400 mb-1",children:"Filter PKA / Pelaksana"}),e.jsxs("select",{value:T,onChange:a=>O(a.target.value),className:"w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none focus:border-[#3f6ad8]",children:[e.jsx("option",{value:"",children:"Semua Pelaksana (PKA)"}),f.map(a=>e.jsxs("option",{value:a.id,children:[a.nama," ",a.jabatan?`(${a.jabatan})`:""]},a.id))]})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-[10px] font-bold uppercase text-slate-400 mb-1",children:"Tanggal Cetak / Pengesahan"}),e.jsx("input",{type:"date",value:V,onChange:a=>Ne(a.target.value),className:"w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700 focus:outline-none focus:border-[#3f6ad8]"})]})]}),e.jsxs("div",{className:"flex flex-col md:flex-row md:items-end gap-3 pt-1",children:[e.jsxs("div",{className:"flex-1",children:[e.jsxs("label",{className:"block text-[10px] font-bold uppercase text-slate-400 mb-1",children:["Pilih Kegiatan untuk Pratinjau / Edit Rincian (",j.length," kegiatan sesuai filter)"]}),e.jsx("select",{value:(h==null?void 0:h.id)||"",onChange:a=>H(a.target.value),className:"w-full px-3 py-2 text-xs bg-blue-50/60 border border-blue-200 rounded-lg font-bold text-slate-800 focus:outline-none focus:border-[#3f6ad8]",children:j.length===0?e.jsx("option",{value:"",children:"Tidak ada kegiatan sesuai filter"}):j.map((a,s)=>e.jsxs("option",{value:a.id,children:[s+1,". [",a.code||"-","] ",a.nama," (",a.sumberCode,") — Rp ",(Number(a.pagu)||0).toLocaleString("id-ID")]},a.id))})]}),h&&e.jsxs("div",{className:"flex items-center gap-2 shrink-0",children:[e.jsx("button",{type:"button",onClick:()=>{const a=j.findIndex(s=>String(s.id)===String(h.id));a>0&&H(String(j[a-1].id))},disabled:j.findIndex(a=>String(a.id)===String(h.id))<=0,className:"px-3 py-2 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40",children:"← Sebelumnya"}),e.jsx("button",{type:"button",onClick:()=>{const a=j.findIndex(s=>String(s.id)===String(h.id));a<j.length-1&&H(String(j[a+1].id))},disabled:j.findIndex(a=>String(a.id)===String(h.id))>=j.length-1,className:"px-3 py-2 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40",children:"Berikutnya →"})]})]})]}),F&&b&&e.jsxs("div",{className:"bg-amber-50/70 border border-amber-300 rounded-xl p-5 space-y-4 print:hidden",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3",children:[e.jsxs("div",{children:[e.jsxs("h3",{className:"text-sm font-bold text-amber-950",children:["Editor Rincian RAB: ",b.keg.nama]}),e.jsxs("p",{className:"text-[11px] text-amber-800",children:["Perubahan otomatis tersimpan di browser untuk TA ",v,". Pagu APBDes tercatat:"," ",e.jsxs("strong",{className:"font-mono",children:["Rp ",(Number(b.keg.pagu)||0).toLocaleString("id-ID")]})," | Total RAB:"," ",e.jsxs("strong",{className:"font-mono",children:["Rp ",Math.round(b.doc.totalMenjadi).toLocaleString("id-ID")]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[y&&e.jsx("button",{type:"button",onClick:ve,className:"px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-amber-300 text-amber-900 hover:bg-amber-100",children:"Samakan Semula = Menjadi"}),e.jsx("button",{type:"button",onClick:ye,className:"px-3 py-1.5 rounded-lg text-xs font-bold bg-[#3ac47d] hover:bg-emerald-600 text-white",children:"+ Tambah Paket"}),e.jsx("button",{type:"button",onClick:fe,className:"px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200",children:"Reset Default"})]})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:[e.jsxs("div",{children:[e.jsx("label",{className:"block text-[10px] font-bold uppercase text-amber-900 mb-1",children:"Waktu Pelaksanaan"}),e.jsx("input",{type:"text",value:b.doc.waktuPelaksanaan||"",onChange:a=>g(s=>(s.waktuPelaksanaan=a.target.value,s)),placeholder:"Contoh: 12 Bulan",className:"w-full px-3 py-1.5 text-xs bg-white border border-amber-200 rounded-lg font-semibold"})]}),e.jsxs("div",{className:"md:col-span-2",children:[e.jsx("label",{className:"block text-[10px] font-bold uppercase text-amber-900 mb-1",children:"Output / Keluaran"}),e.jsx("input",{type:"text",value:b.doc.output||"",onChange:a=>g(s=>(s.output=a.target.value,s)),placeholder:"Contoh: terbayarnya Siltap dan tunjangan Kepala Desa",className:"w-full px-3 py-1.5 text-xs bg-white border border-amber-200 rounded-lg font-semibold"})]})]}),e.jsx("div",{className:"space-y-4",children:b.doc.pakets.map((a,s)=>e.jsxs("div",{className:"bg-white rounded-xl border border-amber-200 p-4 space-y-3",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2",children:[e.jsx("span",{className:"text-[10px] font-bold uppercase text-slate-400",children:"Paket"}),e.jsx("input",{type:"text",value:a.kode,onChange:l=>g(d=>(d.pakets[s].kode=l.target.value,d)),className:"w-14 px-2 py-1 text-xs border border-slate-200 rounded font-mono font-bold"}),e.jsx("input",{type:"text",value:a.nama,onChange:l=>g(d=>(d.pakets[s].nama=l.target.value,d)),className:"flex-1 min-w-[200px] px-2.5 py-1 text-xs border border-slate-200 rounded font-bold"}),e.jsx("button",{type:"button",onClick:()=>Ae(s),className:"px-2.5 py-1 rounded text-[11px] font-bold bg-blue-50 text-[#3f6ad8] hover:bg-blue-100",children:"+ Rekening"}),b.doc.pakets.length>1&&e.jsx("button",{type:"button",onClick:()=>ke(s),className:"px-2 py-1 rounded text-[11px] font-bold bg-rose-50 text-rose-600 hover:bg-rose-100",children:"Hapus Paket"})]}),a.rekenings.map((l,d)=>e.jsxs("div",{className:"bg-slate-50/70 rounded-lg border border-slate-200/80 p-3 space-y-2.5",children:[e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-2",children:[e.jsxs("div",{className:"flex items-center gap-1.5",children:[e.jsx("input",{type:"text",value:l.kodeJenis,onChange:r=>g(p=>(p.pakets[s].rekenings[d].kodeJenis=r.target.value,p)),placeholder:"5.1.1",className:"w-20 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded font-mono font-bold"}),e.jsx("input",{type:"text",value:l.namaJenis,onChange:r=>g(p=>(p.pakets[s].rekenings[d].namaJenis=r.target.value,p)),placeholder:"Rekening Jenis (mis. Penghasilan Tetap dan Tunjangan Kepala Desa)",className:"flex-1 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded italic font-semibold"})]}),e.jsxs("div",{className:"flex items-center gap-1.5",children:[e.jsx("input",{type:"text",value:l.kodeObjek,onChange:r=>g(p=>(p.pakets[s].rekenings[d].kodeObjek=r.target.value,p)),placeholder:"5.1.1.01",className:"w-24 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded font-mono"}),e.jsx("input",{type:"text",value:l.namaObjek,onChange:r=>g(p=>(p.pakets[s].rekenings[d].namaObjek=r.target.value,p)),placeholder:"Rekening Objek (mis. Penghasilan Tetap Kepala Desa)",className:"flex-1 px-2 py-1 text-[11px] bg-white border border-slate-200 rounded"}),a.rekenings.length>1&&e.jsx("button",{type:"button",onClick:()=>Se(s,d),className:"px-2 py-1 rounded text-[11px] font-bold text-rose-600 hover:bg-rose-100",title:"Hapus Rekening",children:"✕"})]})]}),e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"w-full text-[11px] border-collapse",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"text-slate-500 text-left border-b border-slate-200",children:[e.jsx("th",{className:"py-1 pr-1 w-12",children:"No"}),e.jsx("th",{className:"py-1 pr-1 min-w-[180px]",children:"Uraian Rincian"}),e.jsx("th",{className:"py-1 pr-1 w-16",children:"Sumber"}),y&&e.jsxs(e.Fragment,{children:[e.jsx("th",{className:"py-1 pr-1 w-16",children:"Vol Sem"}),e.jsx("th",{className:"py-1 pr-1 w-24",children:"Sat Sem"}),e.jsx("th",{className:"py-1 pr-1 w-28",children:"Harga Sem"})]}),e.jsx("th",{className:"py-1 pr-1 w-16",children:y?"Vol Mjd":"Volume"}),e.jsx("th",{className:"py-1 pr-1 w-24",children:y?"Sat Mjd":"Satuan"}),e.jsx("th",{className:"py-1 pr-1 w-28",children:y?"Harga Mjd":"Harga Satuan"}),e.jsx("th",{className:"py-1 w-8"})]})}),e.jsx("tbody",{children:l.items.map((r,p)=>e.jsxs("tr",{className:"border-b border-slate-100",children:[e.jsx("td",{className:"py-1 pr-1",children:e.jsx("input",{type:"text",value:r.kode,onChange:u=>g(x=>(x.pakets[s].rekenings[d].items[p].kode=u.target.value,x)),className:"w-full px-1.5 py-1 bg-white border border-slate-200 rounded font-mono"})}),e.jsx("td",{className:"py-1 pr-1",children:e.jsx("input",{type:"text",value:r.uraian,onChange:u=>g(x=>(x.pakets[s].rekenings[d].items[p].uraian=u.target.value,x)),className:"w-full px-2 py-1 bg-white border border-slate-200 rounded"})}),e.jsx("td",{className:"py-1 pr-1",children:e.jsx("input",{type:"text",value:r.sumber,onChange:u=>g(x=>(x.pakets[s].rekenings[d].items[p].sumber=u.target.value,x)),className:"w-full px-1.5 py-1 bg-white border border-slate-200 rounded font-mono uppercase text-center"})}),y&&e.jsxs(e.Fragment,{children:[e.jsx("td",{className:"py-1 pr-1",children:e.jsx("input",{type:"number",step:"any",value:r.volSemula,onChange:u=>g(x=>(x.pakets[s].rekenings[d].items[p].volSemula=Number(u.target.value)||0,x)),className:"w-full px-1.5 py-1 bg-white border border-slate-200 rounded font-mono text-right"})}),e.jsx("td",{className:"py-1 pr-1",children:e.jsx("input",{type:"text",value:r.satuanSemula,onChange:u=>g(x=>(x.pakets[s].rekenings[d].items[p].satuanSemula=u.target.value,x)),className:"w-full px-1.5 py-1 bg-white border border-slate-200 rounded"})}),e.jsx("td",{className:"py-1 pr-1",children:e.jsx("input",{type:"number",step:"any",value:r.hargaSemula,onChange:u=>g(x=>(x.pakets[s].rekenings[d].items[p].hargaSemula=Number(u.target.value)||0,x)),className:"w-full px-1.5 py-1 bg-white border border-slate-200 rounded font-mono text-right"})})]}),e.jsx("td",{className:"py-1 pr-1",children:e.jsx("input",{type:"number",step:"any",value:r.volMenjadi,onChange:u=>g(x=>(x.pakets[s].rekenings[d].items[p].volMenjadi=Number(u.target.value)||0,x)),className:"w-full px-1.5 py-1 bg-white border border-blue-200 rounded font-mono text-right"})}),e.jsx("td",{className:"py-1 pr-1",children:e.jsx("input",{type:"text",value:r.satuanMenjadi,onChange:u=>g(x=>(x.pakets[s].rekenings[d].items[p].satuanMenjadi=u.target.value,x)),className:"w-full px-1.5 py-1 bg-white border border-blue-200 rounded"})}),e.jsx("td",{className:"py-1 pr-1",children:e.jsx("input",{type:"number",step:"any",value:r.hargaMenjadi,onChange:u=>g(x=>(x.pakets[s].rekenings[d].items[p].hargaMenjadi=Number(u.target.value)||0,x)),className:"w-full px-1.5 py-1 bg-white border border-blue-200 rounded font-mono text-right"})}),e.jsx("td",{className:"py-1 text-center",children:l.items.length>1&&e.jsx("button",{type:"button",onClick:()=>Me(s,d,p),className:"text-rose-500 hover:text-rose-700 font-bold px-1",title:"Hapus Item",children:"✕"})})]},r.id||p))})]})}),e.jsx("button",{type:"button",onClick:()=>$e(s,d),className:"text-[11px] font-bold text-[#3f6ad8] hover:underline",children:"+ Tambah Baris Rincian"})]},l.id||d))]},a.id||s))})]}),e.jsx("div",{className:"bg-white rounded-xl border border-slate-200/80 shadow-xs p-4 md:p-7 overflow-x-auto",children:b?y?e.jsxs("div",{className:"min-w-[960px] text-black",style:{fontFamily:"Arial, Helvetica, sans-serif"},children:[e.jsxs("div",{className:"border-[1.5px] border-black",children:[e.jsxs("div",{className:"text-center px-4 pt-3 pb-1.5 border-b border-black",children:[e.jsxs("div",{className:"text-[15px] font-bold leading-snug tracking-wide",children:["PEMERINTAH DESA ",K]}),e.jsx("div",{className:"text-[15px] font-bold leading-snug tracking-wide",children:"PERUBAHAN RENCANA ANGGARAN BIAYA"}),e.jsxs("div",{className:"text-[15px] font-bold leading-snug tracking-wide",children:["TAHUN ANGGARAN ",v]}),e.jsx("div",{className:"text-left text-[11.5px] mt-2",children:"Jenis APBDes : Perubahan APBDes"})]}),e.jsx("div",{className:"px-3.5 py-2 border-b border-black text-[11.5px]",children:e.jsx("table",{className:"w-full border-collapse",children:e.jsxs("tbody",{children:[e.jsxs("tr",{children:[e.jsx("td",{className:"w-40 py-0.5 align-top",children:"Bidang"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 font-bold align-top",children:Q(b.bid)})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"w-40 py-0.5 align-top",children:"Sub Bidang"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 align-top",children:Z(b.rek,b.keg)})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"w-40 py-0.5 align-top",children:"Kegiatan"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 align-top",children:ee(b.keg)})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"w-40 py-0.5 align-top",children:"Waktu Pelaksanaan"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 align-top",children:b.doc.waktuPelaksanaan||X(b.keg)})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"w-40 py-0.5 align-top",children:"Output/Keluaran"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 align-top",children:b.doc.output||"-"})]})]})})}),e.jsxs("table",{className:"w-full border-collapse text-[11px] table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{children:[e.jsx("th",{rowSpan:2,className:"border-r border-b border-black py-1.5 px-1.5 text-center font-bold w-[7.5%]",children:"KODE"}),e.jsx("th",{rowSpan:2,className:"border-r border-b border-black py-1.5 px-1.5 text-center font-bold w-[32.5%]",children:"U R A I A N"}),e.jsx("th",{colSpan:3,className:"border-r border-b border-black py-1 px-1 text-center font-bold",children:"SEMULA"}),e.jsx("th",{colSpan:3,className:"border-r border-b border-black py-1 px-1 text-center font-bold",children:"MENJADI"}),e.jsxs("th",{rowSpan:2,className:"border-b border-black py-1.5 px-1 text-center font-bold w-[10.5%]",children:["BERTAMBAH /",e.jsx("br",{}),"( BERKURANG )"]})]}),e.jsxs("tr",{children:[e.jsx("th",{className:"border-r border-b border-black py-1 px-1 text-center font-bold w-[7.5%]",children:"VOLUME"}),e.jsx("th",{className:"border-r border-b border-black py-1 px-1 text-center font-bold w-[8.5%]",children:"HARGA SATUAN"}),e.jsx("th",{className:"border-r border-b border-black py-1 px-1 text-center font-bold w-[9%]",children:"JUMLAH (Rp)"}),e.jsx("th",{className:"border-r border-b border-black py-1 px-1 text-center font-bold w-[7.5%]",children:"VOLUME"}),e.jsx("th",{className:"border-r border-b border-black py-1 px-1 text-center font-bold w-[8.5%]",children:"HARGA SATUAN"}),e.jsx("th",{className:"border-r border-b border-black py-1 px-1 text-center font-bold w-[8.5%]",children:"JUMLAH (Rp)"})]}),e.jsx("tr",{className:"text-[10.5px]",children:[1,2,3,4,5,6,7,8,9].map(a=>e.jsx("th",{className:`border-b-[1.5px] border-black py-0.5 text-center font-bold ${a<9?"border-r":""}`,children:a},a))})]}),e.jsxs("tbody",{children:[e.jsxs("tr",{className:"font-bold",children:[e.jsx("td",{className:"border-r border-black px-2 pt-1.5 pb-1 align-top",children:"5."}),e.jsx("td",{className:"border-r border-black px-2 pt-1.5 pb-1 align-top",children:"BELANJA"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-1"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-1"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-1 text-right whitespace-nowrap",children:n(b.doc.totalSemula)}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-1"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-1"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-1 text-right whitespace-nowrap",children:n(b.doc.totalMenjadi)}),e.jsx("td",{className:"px-1.5 pt-1.5 pb-1 text-right whitespace-nowrap",children:n(b.doc.selisih)})]}),b.doc.pakets.map((a,s)=>e.jsxs(q.Fragment,{children:[e.jsxs("tr",{children:[e.jsx("td",{className:"border-r border-black px-2 pt-1.5 pb-0.5 align-top",children:A(a.kode)}),e.jsx("td",{className:"border-r border-black px-2 pt-1.5 pb-0.5 align-top",children:e.jsx("span",{className:"underline",children:a.nama})}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-0.5"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-0.5"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-0.5 text-right whitespace-nowrap",children:n(a.totalSemula)}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-0.5"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-0.5"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-1.5 pb-0.5 text-right whitespace-nowrap",children:n(a.totalMenjadi)}),e.jsx("td",{className:"px-1.5 pt-1.5 pb-0.5 text-right whitespace-nowrap",children:n(a.selisih)})]}),a.rekenings.map((l,d)=>e.jsxs(q.Fragment,{children:[l.showJenisHeader&&e.jsxs("tr",{className:"font-bold italic",children:[e.jsx("td",{className:"border-r border-black px-2 py-0.5 align-top",children:A(l.kodeJenis)}),e.jsx("td",{className:"border-r border-black px-2 py-0.5 align-top",children:l.namaJenis}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5"}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5"}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5 text-right whitespace-nowrap",children:n(l.jenisTotalSemula)}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5"}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5"}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5 text-right whitespace-nowrap",children:n(l.jenisTotalMenjadi)}),e.jsx("td",{className:"px-1.5 py-0.5 text-right whitespace-nowrap",children:n(l.jenisSelisih)})]}),e.jsxs("tr",{className:"border-b border-dotted border-black",children:[e.jsx("td",{className:"border-r border-black px-2 pt-0.5 pb-1 align-top",children:A(l.kodeObjek)}),e.jsx("td",{className:"border-r border-black px-2 pt-0.5 pb-1 align-top",children:l.namaObjek}),e.jsx("td",{className:"border-r border-black px-1.5 pt-0.5 pb-1"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-0.5 pb-1"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-0.5 pb-1 text-right whitespace-nowrap",children:n(l.totalSemula)}),e.jsx("td",{className:"border-r border-black px-1.5 pt-0.5 pb-1"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-0.5 pb-1"}),e.jsx("td",{className:"border-r border-black px-1.5 pt-0.5 pb-1 text-right whitespace-nowrap",children:n(l.totalMenjadi)}),e.jsx("td",{className:"px-1.5 pt-0.5 pb-1 text-right whitespace-nowrap",children:n(l.selisih)})]}),l.items.map((r,p)=>e.jsxs("tr",{children:[e.jsx("td",{className:"border-r border-black pl-5 pr-2 py-0.5 align-top whitespace-nowrap",children:A(r.kode)}),e.jsx("td",{className:"border-r border-black px-2 py-0.5 align-top",children:e.jsxs("div",{className:"flex items-start justify-between gap-2",children:[e.jsx("span",{children:r.uraian}),e.jsx("span",{className:"shrink-0 pl-2",children:r.sumber||b.keg.sumberCode||""})]})}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap",children:G(r.volSemula,r.satuanSemula)}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap",children:n(r.hargaSemula)}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap",children:n(r.jmlSemula)}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap",children:G(r.volMenjadi,r.satuanMenjadi)}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap",children:n(r.hargaMenjadi)}),e.jsx("td",{className:"border-r border-black px-1.5 py-0.5 text-right align-top whitespace-nowrap",children:n(r.jmlMenjadi)}),e.jsx("td",{className:"px-1.5 py-0.5 text-right align-top whitespace-nowrap",children:n(r.selisih)})]},r.id||p))]},l.id||d))]},a.id||s)),e.jsxs("tr",{className:"border-t-[1.5px] border-b-[1.5px] border-black font-bold",children:[e.jsx("td",{colSpan:4,className:"border-r border-black px-3 py-1.5 text-right",children:"JUMLAH (Rp)"}),e.jsx("td",{className:"border-r border-black px-1.5 py-1.5 text-right whitespace-nowrap",children:n(b.doc.totalSemula)}),e.jsx("td",{colSpan:2,className:"border-r border-black px-1.5 py-1.5"}),e.jsx("td",{className:"border-r border-black px-1.5 py-1.5 text-right whitespace-nowrap",children:n(b.doc.totalMenjadi)}),e.jsx("td",{className:"px-1.5 py-1.5 text-right whitespace-nowrap",children:n(b.doc.selisih)})]})]})]}),e.jsxs("div",{className:"grid grid-cols-3 gap-4 px-8 py-5 text-center text-[11.5px]",children:[e.jsxs("div",{children:[e.jsx("div",{children:"Mengesahkan,"}),e.jsx("div",{className:"mt-0.5",children:"KEPALA DESA"}),e.jsx("div",{className:"h-14"}),e.jsx("div",{className:"font-bold underline uppercase",children:Y})]}),e.jsxs("div",{children:[e.jsx("div",{children:"Telah Diverifikasi"}),e.jsx("div",{className:"mt-0.5",children:"SEKRETARIS DESA"}),e.jsx("div",{className:"h-14"}),e.jsx("div",{className:"font-bold underline uppercase",children:W})]}),e.jsxs("div",{children:[e.jsxs("div",{children:[K,", ",de(V)]}),e.jsx("div",{className:"mt-0.5",children:"Pelaksana Kegiatan Anggaran,"}),e.jsx("div",{className:"h-14"}),e.jsx("div",{className:"font-bold underline uppercase",children:String(((me=b.pka)==null?void 0:me.nama)||"PELAKSANA KEGIATAN ANGGARAN").toUpperCase()})]})]})]}),e.jsxs("div",{className:"flex items-center justify-between mt-1.5 text-[10px]",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("span",{className:"bg-black text-white font-bold px-2 py-0.5 tracking-wide",children:"Printed by Siskeudes"}),e.jsx("span",{children:ne()})]}),e.jsxs("span",{className:"italic",children:["Halaman ",j.findIndex(a=>String(a.id)===String(b.keg.id))+1]})]})]}):e.jsxs("div",{className:"max-w-[820px] min-w-[720px] mx-auto text-black",style:{fontFamily:"Arial, Helvetica, sans-serif"},children:[e.jsxs("div",{className:"border-[1.5px] border-black",children:[e.jsxs("div",{className:"text-center px-4 pt-3 pb-1.5 border-b-[1.5px] border-black",children:[e.jsx("div",{className:"text-[13.5px] font-bold leading-relaxed",children:"RENCANA ANGGARAN BIAYA (RAB)"}),e.jsxs("div",{className:"text-[13.5px] font-bold leading-relaxed",children:["PEMERINTAH DESA ",K," KECAMATAN ",pe]}),e.jsxs("div",{className:"text-[13.5px] font-bold leading-relaxed",children:["TAHUN ANGGARAN ",v]}),e.jsx("div",{className:"text-left text-[12px] font-bold mt-1.5",children:"Jenis APBDes :   APBDes Awal"})]}),e.jsx("div",{className:"h-3 border-b-[1.5px] border-black"}),e.jsx("div",{className:"px-5 py-2.5 border-b-[1.5px] border-black text-[11.5px] font-bold",children:e.jsx("table",{className:"w-full border-collapse",children:e.jsxs("tbody",{children:[e.jsxs("tr",{children:[e.jsx("td",{className:"w-36 py-0.5 align-top",children:"Bidang"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 align-top",children:Q(b.bid)})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"w-36 py-0.5 align-top",children:"Sub Bidang"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 align-top",children:Z(b.rek,b.keg)})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"w-36 py-0.5 align-top",children:"Kegiatan"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 align-top",children:ee(b.keg)})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"w-36 py-0.5 align-top",children:"Waktu Pelaksanaan"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 align-top",children:b.doc.waktuPelaksanaan||X(b.keg)})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"w-36 py-0.5 align-top",children:"Output/Keluaran"}),e.jsx("td",{className:"w-4 py-0.5 text-center align-top",children:":"}),e.jsx("td",{className:"py-0.5 align-top",children:b.doc.output||"-"})]})]})})}),e.jsxs("table",{className:"w-full border-collapse text-[11px] table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{children:[e.jsx("th",{rowSpan:2,className:"border-r-[1.2px] border-b-[1.2px] border-black py-1.5 px-1.5 text-center font-bold w-[10.5%]",children:"KODE"}),e.jsx("th",{rowSpan:2,className:"border-r-[1.2px] border-b-[1.2px] border-black py-1.5 px-1.5 text-center font-bold w-[48.5%]",children:"U R A I A N"}),e.jsx("th",{colSpan:3,className:"border-b-[1.2px] border-black py-1 px-1 text-center font-bold",children:"ANGGARAN"})]}),e.jsxs("tr",{children:[e.jsx("th",{className:"border-r-[1.2px] border-b-[1.2px] border-black py-1 px-1 text-center font-bold w-[14%]",children:"VOLUME"}),e.jsx("th",{className:"border-r-[1.2px] border-b-[1.2px] border-black py-1 px-1 text-center font-bold w-[13%]",children:"HARGA SATUAN"}),e.jsx("th",{className:"border-b-[1.2px] border-black py-1 px-1 text-center font-bold w-[14%]",children:"JUMLAH"})]}),e.jsx("tr",{className:"text-[11px]",children:[1,2,3,4,5].map(a=>e.jsx("th",{className:`border-b-[1.5px] border-black py-0.5 text-center font-bold ${a<5?"border-r-[1.2px]":""}`,children:a},a))})]}),e.jsxs("tbody",{children:[e.jsxs("tr",{className:"font-bold",children:[e.jsx("td",{className:"border-r-[1.2px] border-black px-2 pt-1.5 pb-1 align-top",children:"5."}),e.jsx("td",{className:"border-r-[1.2px] border-black px-2 pt-1.5 pb-1 align-top",children:"BELANJA"}),e.jsx("td",{className:"border-r-[1.2px] border-black px-1.5 pt-1.5 pb-1"}),e.jsx("td",{className:"border-r-[1.2px] border-black px-1.5 pt-1.5 pb-1"}),e.jsx("td",{className:"px-2 pt-1.5 pb-1 text-right whitespace-nowrap",children:n(b.doc.totalMenjadi)})]}),b.doc.pakets.map((a,s)=>e.jsxs(q.Fragment,{children:[e.jsxs("tr",{children:[e.jsx("td",{className:"border-r-[1.2px] border-black px-2 pt-1.5 pb-2 align-top font-bold italic underline",children:je(b.keg)}),e.jsxs("td",{className:`border-r-[1.2px] border-black pl-4 pr-2 pt-1.5 pb-2 align-top font-bold italic underline ${s>0?"border-t-[1.2px]":""}`,children:[String(a.kode||"").replace(/\.$/,""),"  ",a.nama]}),e.jsx("td",{className:`border-r-[1.2px] border-black px-1.5 pt-1.5 pb-2 ${s>0?"border-t-[1.2px]":""}`}),e.jsx("td",{className:`border-r-[1.2px] border-black px-1.5 pt-1.5 pb-2 ${s>0?"border-t-[1.2px]":""}`}),e.jsx("td",{className:`px-2 pt-1.5 pb-2 text-right whitespace-nowrap font-bold italic underline ${s>0?"border-t-[1.2px] border-black":""}`,children:n(a.totalMenjadi)})]}),a.rekenings.map((l,d)=>e.jsxs(q.Fragment,{children:[l.showJenisHeader&&e.jsxs("tr",{className:"font-bold italic",children:[e.jsx("td",{className:"border-r-[1.2px] border-black px-2 py-1 align-top",children:A(l.kodeJenis)}),e.jsx("td",{className:"border-r-[1.2px] border-black pl-7 pr-2 py-1 align-top",children:l.namaJenis}),e.jsx("td",{className:"border-r-[1.2px] border-black px-1.5 py-1"}),e.jsx("td",{className:"border-r-[1.2px] border-black px-1.5 py-1"}),e.jsx("td",{className:"px-2 py-1 text-right whitespace-nowrap",children:n(l.jenisTotalMenjadi)})]}),e.jsxs("tr",{children:[e.jsx("td",{className:"border-r-[1.2px] border-black px-2 py-1 align-top",children:A(l.kodeObjek)}),e.jsx("td",{className:"border-r-[1.2px] border-black pl-9 pr-2 py-1 align-top",children:l.namaObjek}),e.jsx("td",{className:"border-r-[1.2px] border-b border-dotted border-black px-1.5 py-1"}),e.jsx("td",{className:"border-r-[1.2px] border-b border-dotted border-black px-1.5 py-1"}),e.jsx("td",{className:"border-b border-dotted border-black px-2 py-1 text-right whitespace-nowrap",children:n(l.totalMenjadi)})]}),l.items.map((r,p)=>e.jsxs("tr",{children:[e.jsx("td",{className:"border-r-[1.2px] border-black px-2 py-1 align-top"}),e.jsx("td",{className:"border-r-[1.2px] border-black pl-12 pr-2 py-1 align-top",children:e.jsxs("div",{className:"flex items-start justify-between gap-2",children:[e.jsxs("span",{children:[A(r.kode),"  ",r.uraian]}),e.jsx("span",{className:"shrink-0 pl-2",children:r.sumber||b.keg.sumberCode||""})]})}),e.jsx("td",{className:"border-r-[1.2px] border-black px-2 py-1 text-right align-top whitespace-nowrap",children:G(r.volMenjadi,r.satuanMenjadi)}),e.jsx("td",{className:"border-r-[1.2px] border-black px-2 py-1 text-right align-top whitespace-nowrap",children:n(r.hargaMenjadi)}),e.jsx("td",{className:"px-2 py-1 text-right align-top whitespace-nowrap",children:n(r.jmlMenjadi)})]},r.id||p))]},l.id||d))]},a.id||s)),e.jsxs("tr",{className:"border-t-[1.5px] border-b-[1.5px] border-black font-bold",children:[e.jsx("td",{className:"border-r-[1.2px] border-black px-2 py-1.5"}),e.jsx("td",{className:"border-r-[1.2px] border-black px-2 py-1.5 text-center",children:"JUMLAH (Rp)"}),e.jsx("td",{className:"border-r-[1.2px] border-black px-2 py-1.5"}),e.jsx("td",{className:"border-r-[1.2px] border-black px-2 py-1.5"}),e.jsx("td",{className:"px-2 py-1.5 text-right whitespace-nowrap",children:n(b.doc.totalMenjadi)})]})]})]}),e.jsxs("div",{className:"grid grid-cols-3 text-center text-[11px] font-bold",children:[e.jsxs("div",{className:"border-r-[1.2px] border-black px-3 py-3",children:[e.jsx("div",{children:"Disetujui,"}),e.jsx("div",{className:"mt-1",children:"KEPALA DESA"}),e.jsx("div",{className:"h-12"}),e.jsx("div",{className:"uppercase",children:Y})]}),e.jsxs("div",{className:"border-r-[1.2px] border-black px-3 py-3",children:[e.jsx("div",{children:"Telah Diverifikasi"}),e.jsx("div",{className:"mt-1",children:"SEKRETARIS DESA"}),e.jsx("div",{className:"h-12"}),e.jsx("div",{className:"uppercase",children:W})]}),e.jsxs("div",{className:"px-3 py-3",children:[e.jsxs("div",{children:[K,", ",de(V)]}),e.jsx("div",{className:"mt-1",children:"Pelaksana Kegiatan Anggaran,"}),e.jsx("div",{className:"h-12"}),e.jsx("div",{className:"uppercase",children:String(((xe=b.pka)==null?void 0:xe.nama)||"PELAKSANA KEGIATAN ANGGARAN").toUpperCase()})]})]})]}),e.jsxs("div",{className:"flex items-center justify-between mt-4 pt-1.5 border-t border-black text-[10.5px]",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("span",{className:"bg-black text-white font-bold px-3 py-0.5 tracking-wide",children:"Printed by Siskeudes"}),e.jsx("span",{children:ne()})]}),e.jsxs("span",{children:["Halaman ",j.findIndex(a=>String(a.id)===String(b.keg.id))+1]})]})]}):e.jsx("div",{className:"py-16 text-center text-slate-400 font-semibold text-sm",children:"Belum ada data kegiatan pada filter yang dipilih."})})]})};export{Te as RabSiskeudesView};
