// Semua perhitungan inti (dipakai halaman web)
const KELAS=[
 {n:'Rendah',w:'#2f7d5b',a:'Pantau rutin dan jaga sekat kanal.'},
 {n:'Sedang',w:'#b58a00',a:'Tingkatkan patroli, periksa sekat kanal, ingatkan warga agar tidak membakar.'},
 {n:'Tinggi',w:'#d0621b',a:'Patroli harian, siapkan pompa dan sumber air, mulai pembasahan.'},
 {n:'Ekstrem',w:'#a8261d',a:'Siagakan regu pemadam, basahi lahan, larang semua api, lapor ke BPBD.'}];
function bacaCSV(t){return t.trim().split(/[\r\n]+/).slice(1).map(b=>{
 const s=(b.match(/("[^"]*"|[^,]*)(,|$)/g)||[]).map(x=>x.replace(/,$/,'').replace(/"/g,'').replace(',','.'));
 const v=i=>s[i]===''||s[i]===undefined?null:Number(s[i]);
 return {hari:v(0),T:v(1),WT:v(2),SM:v(3),Rf:v(4)};});}
// Interpolasi linier; di ujung memakai nilai terdekat
function linier(a){return a.map((y,i)=>{if(y!==null)return y;
 let l=i-1,r=i+1;while(l>=0&&a[l]===null)l--;while(r<a.length&&a[r]===null)r++;
 if(l<0)return a[r];if(r>=a.length)return a[l];
 return a[l]+(a[r]-a[l])*(i-l)/(r-l);});}
// Rata-rata bergerak terpusat: nilai diketahui dalam jendela ±k hari
function rerata(a,k=7){return a.map((y,i)=>{if(y!==null)return y;
 for(let j=k;;j+=k){const w=a.slice(Math.max(0,i-j),i+j+1).filter(v=>v!==null);
  if(w.length)return w.reduce((s,v)=>s+v,0)/w.length;}});}
// Uji: sembunyikan 10% nilai diketahui, diulang 100 kali, seed tetap
function evaluasi(a,f){let s=42;const acak=()=>(s=(s*16807)%2147483647)/2147483647;
 let se=0,n=0,pe=0,m=0;const ada=a.map((v,i)=>v===null?-1:i).filter(i=>i>=0);
 for(let u=0;u<100;u++){const p=[...ada],tutup=[];
  while(tutup.length<Math.round(ada.length*.1))tutup.push(p.splice(Math.floor(acak()*p.length),1)[0]);
  const b=[...a];tutup.forEach(i=>b[i]=null);const h=f(b);
  tutup.forEach(i=>{se+=(h[i]-a[i])**2;n++;if(a[i]!==0){pe+=Math.abs((h[i]-a[i])/a[i]);m++;}});}
 return {rmse:Math.sqrt(se/n),mape:m?100*pe/m:null};}
// Regresi linier N titik terakhir, h langkah ke depan
function proyeksi(a,N=14,h=4){const y=a.slice(-N),x=(N-1)/2,m=y.reduce((s,v)=>s+v,0)/N;
 const b=y.reduce((s,v,i)=>s+(i-x)*(v-m),0)/y.reduce((s,v,i)=>s+(i-x)**2,0);
 return Array.from({length:h},(_,k)=>m+b*(N+k-x));}
// Aturan risiko: dasar dari muka air, lalu koreksi tanah dan hujan
function risiko(wt,sm,hujan7){let k=wt>=-0.4?0:wt>=-0.6?1:wt>=-0.85?2:3;
 if(sm<40)k++;if(hujan7>=0.1)k--;if(wt<-0.4)k=Math.max(k,1);return Math.min(3,Math.max(0,k));}
if(typeof module!=='undefined')module.exports={bacaCSV,linier,rerata,evaluasi,proyeksi,risiko,KELAS};
