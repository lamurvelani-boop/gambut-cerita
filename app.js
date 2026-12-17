const $=id=>document.getElementById(id),f=(v,d=2)=>v.toFixed(d).replace('.',',');
fetch('data/sabangau_sample.csv').then(r=>{if(!r.ok)throw 0;return r.text()}).then(mulai)
.catch(()=>$('status').textContent='Data gagal dimuat. Buka lewat server lokal atau Vercel, bukan klik ganda berkas.');
function mulai(teks){
const D=bacaCSV(teks),V=['WT','SM','Rf','T'],isi={};V.forEach(v=>isi[v]=linier(D.map(d=>d[v])));
const kelas=D.map((d,i)=>risiko(isi.WT[i],isi.SM[i],isi.Rf.slice(Math.max(0,i-6),i+1).reduce((a,b)=>a+b,0)));
const P=proyeksi(isi.WT),akhir=D.length-1,hujan=isi.Rf.slice(-7).reduce((a,b)=>a+b,0);
const kp=P.map(w=>risiko(w,isi.SM[akhir],hujan));
$('status').innerHTML=`Hari terakhir (ke-${D.length}): muka air ${f(isi.WT[akhir])} m, risiko <b style="color:${KELAS[kelas[akhir]].w}">${KELAS[kelas[akhir]].n}</b>. ${KELAS[kelas[akhir]].a}`;
const hari=[...D.map(d=>d.hari),...P.map((_,i)=>D.length+i+1)];
const garis=(label,data,warna,x={})=>({label,data,borderColor:warna,backgroundColor:warna,borderWidth:2,pointRadius:0,...x});
const opsi={responsive:true,maintainAspectRatio:false,animation:matchMedia('(prefers-reduced-motion:reduce)').matches?false:{duration:500},interaction:{mode:'index',intersect:false},scales:{x:{title:{display:true,text:'Hari ke-'}}}};
function set(v,dari,sampai){ // data asli + titik hasil imputasi
 const r=a=>a.slice(dari,sampai);
 return {labels:r(hari),datasets:[garis('Data asli',r(D.map(d=>d[v])),'#1f5f8b'),
  garis('Hasil imputasi (data hilang)',r(isi[v].map((y,i)=>D[i][v]===null?y:null)),'#e0301e',{pointRadius:5,showLine:false})]};}
const S=[
 ['Awal pengamatan',`Di hari pertama, air berada ${f(-isi.WT[0])} m di bawah permukaan. Garis putus-putus adalah batas kritis −0,4 m. Sejak awal air sudah sedikit di bawahnya.`,0,30],
 ['Air terus turun',`Hari ke-30 sampai 80, muka air merosot dan sempat mencapai ${f(Math.min(...isi.WT.slice(30,80)))} m.`,0,80],
 ['Ada data yang bolong','Sensor terputus pada hari ke-114 sampai 116. Titik merah adalah tebakan berdasarkan data di sekitarnya.',95,135],
 ['Lama dalam kondisi kering',`Menjelang akhir, air bertahan sekitar 1 m di bawah permukaan. Dari ${D.length} hari, ${kelas.filter(k=>k===3).length} hari masuk kelas Ekstrem.`,0,192],
 ['Empat hari ke depan',P.map((w,i)=>`Hari ${D.length+i+1}: ${f(w)} m, ${KELAS[kp[i]].n}`).join('<br>'),150,196],
 ['Apa yang harus dilakukan?',KELAS[kp[3]].a+' Warga sebaiknya tidak menyalakan api dan segera melapor bila melihat asap.',0,196]];
$('langkah').innerHTML=S.map(s=>`<div class="step"><h2>${s[0]}</h2><p>${s[1]}</p></div>`).join('');
const G=new Chart($('g'),{type:'line',data:{labels:[],datasets:[]},options:opsi});
let kini=-1;
function tampil(i){if(i===kini)return;kini=i;const [,,a,b]=S[i],d=set('WT',a,b);
 d.datasets.push(garis('Batas −0,4 m',d.labels.map(()=>-0.4),'#444',{borderDash:[6,4]}));
 if(i>=4)d.datasets.push(garis('Proyeksi',[...D.map((_,j)=>j===akhir?isi.WT[j]:null),...P].slice(a,b),'#a8261d',{borderDash:[3,3],pointRadius:3}));
 G.data=d;G.update();
 const k=i>=4?kp[3]:kelas[Math.min(b,D.length)-1];
 $('ket').innerHTML=`Muka air tanah (m). Risiko di ujung grafik: <b style="color:${KELAS[k].w}">${KELAS[k].n}</b>`;
 G.canvas.parentNode.style.setProperty('--w',KELAS[k].w);
 document.querySelectorAll('.step').forEach((e,j)=>e.classList.toggle('aktif',j===i));}
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&tampil([...$('langkah').children].indexOf(e.target))),{rootMargin:'-60% 0px -30% 0px'});
[...$('langkah').children].forEach(e=>io.observe(e));tampil(0);
const nama={WT:'Muka air tanah',SM:'Kelembapan tanah',Rf:'Curah hujan',T:'Suhu'};
$('eval').innerHTML='<tr><th>Variabel</th><th>Metode</th><th>RMSE</th><th>MAPE (%)</th></tr>'+V.flatMap(v=>{const a=D.map(d=>d[v]),L=evaluasi(a,linier),R=evaluasi(a,x=>rerata(x));
 return [['Linier',L,R],['Rata-rata bergerak',R,L]].map(([m,x,y])=>`<tr><td>${nama[v]}</td><td>${m}${x.rmse<y.rmse?' (terbaik)':''}</td><td>${f(x.rmse,4)}</td><td>${x.mape===null?'–':f(x.mape)}</td></tr>`)}).join('');
$('kelas').innerHTML=KELAS.map((k,i)=>`<div class="kartu" style="border-color:${k.w}"><b>${k.n}</b> (${kelas.filter(x=>x===i).length} hari). ${k.a}</div>`).join('');
const G2=new Chart($('g2'),{type:'line',data:set('WT',0,192),options:opsi});
$('var').onchange=e=>{G2.data=set(e.target.value,0,192);G2.update()};
$('data').innerHTML='<tr><th>Hari</th><th>WT (m)</th><th>Kelembapan</th><th>Hujan</th><th>Suhu</th><th>Risiko</th></tr>'+D.map((d,i)=>`<tr><td>${d.hari}</td>${V.map(v=>`<td class="${d[v]===null?'hilang':''}">${f(isi[v][i],v==='Rf'?4:2)}</td>`).join('')}<td>${KELAS[kelas[i]].n}</td></tr>`).join('');
$('unduh').onclick=()=>{const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['hari,WT,SM,Rf,T,risiko\n'+D.map((d,i)=>[d.hari,...V.map(v=>isi[v][i]),KELAS[kelas[i]].n].join()).join('\n')],{type:'text/csv'}));
 a.download='hasil_gambut.csv';a.click();};
}
