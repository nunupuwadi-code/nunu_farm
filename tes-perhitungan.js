// Jalankan: node tes-perhitungan.js  (menguji rumus langsung dari index.html)
const fs=require("fs"),src=fs.readFileSync(__dirname+"/index.html","utf8");
const kode=src.split("/*HITUNG*/")[1].split("/*AKHIR*/")[0]+src.split("/*HITUNG2*/")[1].split("/*AKHIR2*/")[0]+src.split("/*HITUNG3*/")[1].split("/*AKHIR3*/")[0]+src.split("/*HITUNG4*/")[1].split("/*AKHIR4*/")[0]+src.split("/*EKSPOR*/")[1].split("/*AKHIREKSPOR*/")[0]+src.split("/*CADANGAN*/")[1].split("/*AKHIRCADANGAN*/")[0];
const {hitung,validasiHarian,umurHari,rata,targetBerat,analisaBerat,parseStandar,validasiBerat,validasiBeli,validasiPakai,hidupPada,stokJenis,konsumsiHarian,estimasiKebutuhan,jadwalStatus,validasiTrx,ringkasKeuangan,nominalPenjualan,buatLaporan,hitungPeringatan,validasiAmbang,AMBANG0,fcr,xlsxBytes,pdfBytes,crc32,tambahHari,bacaCadangan,sidik,STORE_NAMES,periksaRelasi}=new Function(kode+"\nreturn{hitung,validasiHarian,umurHari,rata,targetBerat,analisaBerat,parseStandar,validasiBerat,validasiBeli,validasiPakai,hidupPada,stokJenis,konsumsiHarian,estimasiKebutuhan,jadwalStatus,validasiTrx,ringkasKeuangan,nominalPenjualan,buatLaporan,hitungPeringatan,validasiAmbang,AMBANG0,fcr,xlsxBytes,pdfBytes,crc32,tambahHari,bacaCadangan,sidik,STORE_NAMES,periksaRelasi}")();
let ok=0,gagal=0;
const cek=(n,c)=>{c?ok++:(gagal++,console.log("GAGAL:",n))};
const dekat=(a,b)=>Math.abs(a-b)<1e-9;
// 1. Umur = hari ini - DOC + 1
cek("umur hari DOC=1",umurHari("2026-11-01","2026-11-01")===1);
cek("umur 35 hari",umurHari("2026-11-01","2026-12-05")===35);
cek("umur lintas Februari kabisat",umurHari("2028-02-28","2028-03-01")===3);
cek("umur lintas tahun",umurHari("2026-12-30","2027-01-02")===4);
// 2. Simulasi DOC 500
const s={jumlahDoc:500,tglMasuk:"2026-11-01",status:"aktif"};
const rs=[{tanggal:"2026-11-01",mati:2,afkir:0},{tanggal:"2026-11-02",mati:1,afkir:1},{tanggal:"2026-11-03",mati:3,afkir:0},{tanggal:"2026-11-05",mati:0,afkir:4}];
Object.freeze(s);rs.forEach(Object.freeze);Object.freeze(rs);
let h=hitung(s,rs,"2026-11-05");
cek("umur sim",h.umur===5);cek("mati 6",h.mati===6);cek("afkir 5",h.afkir===5);
cek("hidup 489",h.hidup===489);cek("mortalitas 1,2%",dekat(h.mortalitas,1.2));cek("afkir 1,0%",dekat(h.afkirPct,1.0));
// 3. Siklus selesai: umur dibekukan di tanggal selesai
h=hitung({...s,status:"selesai",tglSelesai:"2026-11-30"},rs,"2026-12-09");
cek("umur beku saat selesai",h.umur===30);
// 4. Tanpa catatan
h=hitung(s,[],"2026-11-01");cek("tanpa catatan",h.hidup===500&&h.mortalitas===0&&h.afkirPct===0);
// 5. Validasi
const base={doc:100,tglMasuk:"2026-11-01",tglSelesai:null,hariIni:"2026-11-10",tanggal:"2026-11-05",mati:1,afkir:1,lain:[{tanggal:"2026-11-04",mati:50,afkir:45}]};
const v=o=>validasiHarian({...base,...o});
cek("valid",v({})===null);
cek("batas pas (sisa 5)",v({mati:3,afkir:2})===null);
cek("lewat 1 ekor",v({mati:3,afkir:3})!==null);
cek("negatif mati",v({mati:-1})!==null);cek("negatif afkir",v({afkir:-2})!==null);
cek("desimal",v({mati:"1.5"})!==null);cek("kosong",v({mati:""})!==null);cek("teks",v({afkir:"abc"})!==null);
cek("angka sebagai teks",v({mati:"2",afkir:"1"})===null);
cek("sebelum DOC",v({tanggal:"2026-10-31"})!==null);cek("masa depan",v({tanggal:"2026-11-11"})!==null);
cek("setelah selesai",v({tglSelesai:"2026-11-04"})!==null);
cek("koreksi naik sampai batas",v({lain:[{mati:40,afkir:50}],mati:6,afkir:4})===null&&v({lain:[{mati:40,afkir:50}],mati:6,afkir:5})!==null);
// 6. Simulasi acak 2000 siklus: invarian harus selalu benar
let x=12345;const rnd=n=>(x=(x*1103515245+12345)%2147483648)%n;
for(let i=0;i<2000;i++){
 const doc=1+rnd(999),lain=[];let tot=0;
 for(let d=0;d<35;d++){const m=rnd(8),a=rnd(4),e=validasiHarian({doc,tglMasuk:"2026-01-01",hariIni:"2026-12-31",tanggal:"2026-01-"+String(d+1).padStart(2,"0"),mati:m,afkir:a,lain});
  const seharusnya=tot+m+a<=doc;
  if((e===null)!==seharusnya){gagal++;console.log("validasi acak salah",doc,tot,m,a);break}
  if(e===null){lain.push({mati:m,afkir:a});tot+=m+a}}
 const r=hitung({jumlahDoc:doc,tglMasuk:"2026-01-01",status:"aktif"},lain,"2026-02-05");
 if(r.hidup<0||r.hidup!==doc-tot||!dekat(r.mortalitas/100*doc+r.afkirPct/100*doc+r.hidup,doc)){gagal++;console.log("invarian salah",doc)}else ok++;
}

// ===== Berat badan (angka standar di bawah HANYA data uji, bukan standar Cobb) =====
cek("rata-rata 4,2 kg / 10 ekor = 420 g",dekat(rata(4.2,10),420));
const std=[{umur:14,berat:440},{umur:0,berat:40},{umur:7,berat:180}];
cek("target tepat",targetBerat(std,7).nilai===180&&!targetBerat(std,7).interpolasi);
cek("target interpolasi",dekat(targetBerat(std,10).nilai,180+260*3/7)&&targetBerat(std,10).interpolasi);
cek("target di luar rentang = null",targetBerat(std,15)===null&&targetBerat([],5)===null);
const an=analisaBerat(270,300);cek("selisih -30 & 90%",dekat(an.selisih,-30)&&dekat(an.persen,90));
cek("tanpa target = null",analisaBerat(270,null)===null);
let ps=parseStandar("umur,berat\n0,40\n7;180\n14\t440\n7,185");
cek("impor: header dilewati, duplikat ditimpa",!ps.error&&ps.rows.length===3&&ps.rows[1].berat===185);
cek("impor: baris rusak ditolak",parseStandar("0,40\nabc,5").error&&parseStandar("0,-5").error&&parseStandar("-1,40").error&&parseStandar("1.5,40").error);
cek("impor: kosong ditolak",!!parseStandar("  \n").error);
const vb=o=>validasiBerat({jumlah:10,totalKg:4.2,tanggal:"2026-11-05",tglMasuk:"2026-11-01",hariIni:"2026-11-10",hidup:400,...o});
cek("berat valid",vb({})===null);cek("jumlah 0/desimal/kosong",vb({jumlah:0})&&vb({jumlah:2.5})&&vb({jumlah:""}));
cek("total 0/negatif",vb({totalKg:0})&&vb({totalKg:-1}));cek("melebihi hidup",vb({jumlah:401})&&vb({jumlah:400,totalKg:200})===null);
cek("satuan salah (gram diisi sebagai kg)",!!vb({totalKg:4200}));cek("tanggal salah",vb({tanggal:"2026-10-31"})&&vb({tanggal:"2026-11-11"}));
// ===== Pakan =====
const J={id:"A",stokAwal:100};
const be=[{jenisId:"A",kg:50},{jenisId:"A",kg:20,batal:true},{jenisId:"B",kg:7}],pk0=[{jenisId:"A",diberi:30},{jenisId:"A",diberi:10,batal:true}];
cek("stok = awal + beli - diberi (batal diabaikan)",dekat(stokJenis(J,be,pk0),120));
const sk={jumlahDoc:500,tglMasuk:"2026-11-01"},ms=[{tanggal:"2026-11-01",mati:2,afkir:0},{tanggal:"2026-11-02",mati:1,afkir:1}];
const pk=[{siklusId:"S",jenisId:"A",tanggal:"2026-11-01",diberi:10,sisa:0},{siklusId:"S",jenisId:"A",tanggal:"2026-11-01",diberi:5,sisa:1},{siklusId:"S",jenisId:"A",tanggal:"2026-11-02",diberi:12,sisa:2},{siklusId:"S",jenisId:"A",tanggal:"2026-11-02",diberi:99,sisa:0,batal:true}];
const hr=konsumsiHarian(sk,ms,pk);
cek("2 hari dikelompokkan",hr.length===2);cek("hari 1: diberi 15, sisa 1, konsumsi 14",hr[0].diberi===15&&hr[0].sisa===1&&hr[0].konsumsi===14);
cek("hidup hari 1 = 498",hr[0].hidup===498&&hidupPada(sk,ms,"2026-11-02")===496);
cek("per ekor hari 1",dekat(hr[0].perEkorG,14000/498));cek("kumulatif 24",hr[1].kumulatif===24);cek("batal tidak dihitung",hr[1].konsumsi===10);
const es=estimasiKebutuhan(hr,496,7);cek("estimasi 7 hari",dekat(es.kg,((14000/498+10000/496)/2)*496*7/1000));
cek("estimasi tanpa data",estimasiKebutuhan([],496,7)===null);
const jd=[{id:"j2",siklusId:"S",jenisId:"A",jam:"16:00"},{id:"j1",siklusId:"S",jenisId:"A",jam:"06:00"},{id:"j3",siklusId:"T",jenisId:"A",jam:"06:00"}];
const pj=(n,b)=>Array.from({length:n},()=>({siklusId:"S",jenisId:"A",tanggal:"H",batal:!!b}));
let st=jadwalStatus(jd,pj(0),"H");cek("jadwal: belum ada pakan",!st.j1&&!st.j2&&!st.j3);
st=jadwalStatus(jd,pj(1),"H");cek("jadwal: 1 pakan = jadwal pagi selesai",st.j1&&!st.j2&&!st.j3);
st=jadwalStatus(jd,pj(2),"H");cek("jadwal: 2 pakan = keduanya selesai",st.j1&&st.j2&&!st.j3);
st=jadwalStatus(jd,pj(2,true),"H");cek("jadwal: pakan batal tidak dihitung",!st.j1);
const vp=o=>validasiPakai({diberi:10,sisa:0,tanggal:"2026-11-05",tglMasuk:"2026-11-01",hariIni:"2026-11-10",stok:50,...o});
cek("pakai valid",vp({})===null);cek("tepat sebesar stok",vp({diberi:50})===null&&vp({diberi:50.01})!==null);
cek("pakai: nol/negatif/kosong",vp({diberi:0})&&vp({diberi:-1})&&vp({diberi:""}));cek("sisa negatif / > diberi",vp({sisa:-1})&&vp({sisa:11}));
cek("pakai: tanggal salah",vp({tanggal:"2026-10-31"})&&vp({tanggal:"2026-11-11"}));
cek("beli valid & tidak valid",validasiBeli({kg:10,hargaKg:9000,tanggal:"2026-11-05",hariIni:"2026-11-10"})===null&&validasiBeli({kg:0,hargaKg:9000,tanggal:"2026-11-05",hariIni:"2026-11-10"})&&validasiBeli({kg:5,hargaKg:-1,tanggal:"2026-11-05",hariIni:"2026-11-10"}));
// simulasi acak: stok tidak pernah minus & selalu = awal + beli - diberi
for(let i=0;i<2000;i++){const j={id:"A",stokAwal:rnd(100)},be2=[],pk2=[];let ref=j.stokAwal;
 for(let n=0;n<30;n++){if(rnd(3)===0){const kg=1+rnd(50);be2.push({jenisId:"A",kg});ref+=kg}
  const d=1+rnd(40),e=validasiPakai({diberi:d,sisa:0,tanggal:"2026-11-05",tglMasuk:"2026-11-01",hariIni:"2026-11-10",stok:stokJenis(j,be2,pk2)});
  if((e===null)!==(d<=ref)){gagal++;console.log("stok acak salah");break}
  if(e===null){pk2.push({jenisId:"A",diberi:d});ref-=d}}
 if(stokJenis(j,be2,pk2)<0||!dekat(stokJenis(j,be2,pk2),ref)){gagal++;console.log("stok invarian");break}else ok++}


// ===== Keuangan =====
const tk=(jenis,kategori,nominal,x={})=>({jenis,kategori,nominal,...x});
const trx=[tk("keluar","Pembelian DOC",6000000),tk("keluar","Vaksin",300000),tk("keluar","Sekam",400000),tk("keluar","Listrik",250000),tk("keluar","Obat",999999,{batal:true}),
 tk("masuk","Penjualan ayam",18240000,{ekor:480,kg:960}),tk("masuk","Penjualan kotoran",500000)];
const bp=[{kg:1000,hargaKg:8500},{kg:200,hargaKg:8500,batal:true}];
let R=ringkasKeuangan({trx,beliPakan:bp,hidup:490,estimasi:null,selesai:true});
cek("DOC 6.000.000",R.doc===6000000);cek("pakan 8.500.000 (batal diabaikan)",R.pakan===8500000);cek("operasional 950.000",R.ops===950000);
cek("biaya produksi 15.450.000",R.biaya===15450000);cek("pendapatan 18.740.000",R.pendapatan===18740000);cek("laba 3.290.000",R.laba===3290000);
cek("margin",dekat(R.margin,3290000/18740000*100));cek("per ekor terjual",dekat(R.perEkor.nilai,15450000/480)&&R.perEkor.basis==="terjual");
cek("per kg terjual",dekat(R.perKg.nilai,15450000/960)&&R.perKg.basis==="terjual");cek("selesai: tidak ada estimasi",R.est===null);
cek("kategori operasional",R.perKat["Vaksin"]===300000&&R.perKat["Obat"]===undefined);
R=ringkasKeuangan({trx:trx.slice(0,4),beliPakan:bp,hidup:490,estimasi:{bobotG:1800,hargaKg:19000},selesai:false});
cek("belum ada penjualan",!R.adaPenjualan&&R.pendapatan===0&&R.margin===null);cek("estimasi berat 882 kg",dekat(R.est.kg,882));
cek("estimasi pendapatan & laba",dekat(R.est.pendapatan,16758000)&&dekat(R.est.laba,16758000-R.biaya));cek("per kg estimasi",dekat(R.perKg.nilai,R.biaya/882)&&R.perKg.basis==="estimasi");
cek("per ekor hidup",dekat(R.perEkor.nilai,R.biaya/490)&&R.perEkor.basis==="hidup");
R=ringkasKeuangan({trx:[trx[0],tk("masuk","Penjualan ayam",3800000,{ekor:200,kg:380})],beliPakan:[],hidup:490,estimasi:{bobotG:2000,hargaKg:19000},selesai:false});
cek("estimasi sisa ayam belum terjual",R.est.sisaEkor===290&&dekat(R.est.kg,580)&&dekat(R.est.pendapatan,3800000+580*19000));
cek("estimasi dipisah dari aktual",R.laba===3800000-6000000&&R.est.laba!==R.laba);
cek("tanpa data estimasi / tanpa hidup",ringkasKeuangan({trx:[],beliPakan:[],hidup:0,estimasi:{bobotG:0,hargaKg:1},selesai:false}).est===null&&ringkasKeuangan({trx:[],beliPakan:[],hidup:0,estimasi:null,selesai:false}).perEkor===null);
const vt=o=>validasiTrx({jenis:"keluar",kategori:"Vaksin",tanggal:"2026-11-05",nominal:"300000",tglMasuk:"2026-11-01",hariIni:"2026-11-10",hidup:490,ekorTerjual:0,...o});
cek("transaksi valid",vt({})===null);cek("nominal 0/negatif/desimal/teks/kosong",vt({nominal:0})&&vt({nominal:-5})&&vt({nominal:"1.5"})&&vt({nominal:"abc"})&&vt({nominal:""}));
cek("nominal terlalu besar",!!vt({nominal:2e12}));cek("kategori tidak cocok jenis",vt({kategori:"Penjualan ayam"})&&vt({jenis:"masuk"})&&vt({kategori:"Pembelian pakan"}));
cek("tanggal masa depan / terlalu lama",vt({tanggal:"2026-11-11"})&&vt({tanggal:"2026-09-30"})&&vt({tanggal:"2026-10-02"})===null);
const vj=o=>vt({jenis:"masuk",kategori:"Penjualan ayam",ekor:"100",kg:"200",hargaKg:"19000",...o});
cek("penjualan valid",vj({})===null&&nominalPenjualan(200,19000)===3800000);cek("penjualan: ekor/kg/harga salah",vj({ekor:0})&&vj({ekor:1.5})&&vj({kg:0})&&vj({hargaKg:0})&&vj({ekor:""}));
cek("penjualan melebihi hidup",vj({ekor:"491"})&&vj({ekor:"100",ekorTerjual:400})&&vj({ekor:"90",kg:"180",ekorTerjual:400})===null);
cek("penjualan: rata-rata tak masuk akal",!!vj({kg:"2"}));


// ===== Laporan & peringatan (data simulasi) =====
const SK={id:"S1",kandangId:"K1",nama:"Siklus ke-1",strain:"Cobb",tglMasuk:"2026-11-01",jumlahDoc:500,status:"aktif"};
const KS=[{id:"K1",nama:"Kandang A"}],MS=[{siklusId:"S1",tanggal:"2026-11-01",mati:2,afkir:0},{siklusId:"S1",tanggal:"2026-11-02",mati:1,afkir:1},{siklusId:"S1",tanggal:"2026-11-03",mati:3,afkir:0},{siklusId:"S1",tanggal:"2026-11-05",mati:0,afkir:4}];
const STD=[{strain:"Cobb",umur:0,berat:40},{strain:"Cobb",umur:7,berat:180},{strain:"Cobb",umur:14,berat:440}];
const BSX=[{siklusId:"S1",tanggal:"2026-11-07",jumlah:10,totalKg:1.7},{siklusId:"S1",tanggal:"2026-11-04",jumlah:10,totalKg:9,batal:true}];
const JP=[{id:"A",nama:"Starter",kategori:"Starter",stokAwal:100,hargaKg:10000}],BEP=[{siklusId:"S1",jenisId:"A",tanggal:"2026-11-01",kg:200,hargaKg:10000}];
const PKP=[{siklusId:"S1",jenisId:"A",tanggal:"2026-11-01",diberi:10,sisa:0},{siklusId:"S1",jenisId:"A",tanggal:"2026-11-02",diberi:12,sisa:2},{siklusId:"S1",jenisId:"A",tanggal:"2026-11-07",diberi:40,sisa:0}];
const TRX=[{siklusId:"S1",jenis:"keluar",kategori:"Pembelian DOC",nominal:6000000,tanggal:"2026-11-01"},{siklusId:"S1",jenis:"keluar",kategori:"Vaksin",nominal:300000,tanggal:"2026-11-03"},{siklusId:"S1",jenis:"masuk",kategori:"Penjualan ayam",nominal:3800000,ekor:200,kg:380,tanggal:"2026-11-08"},{siklusId:"S2",jenis:"keluar",kategori:"Vaksin",nominal:999,tanggal:"2026-11-03"}];
const D0={s:SK,ks:KS,ss:[SK],ms:MS,bs:BSX,st:STD,pk:PKP,be:BEP,j:JP,tr:TRX,dari:"",sampai:"",hariIni:"2026-11-08"};
let L=buatLaporan("populasi",D0);
cek("populasi: hidup 489, mati 6, afkir 5",L.ringkas[1][1]===489&&L.ringkas[2][1]===6&&L.ringkas[3][1]===5&&L.baris.length===4&&L.baris[3][4]===489);
cek("populasi: filter tanggal",buatLaporan("populasi",{...D0,dari:"2026-11-02",sampai:"2026-11-03"}).baris.length===2);
cek("populasi: ringkasan sampai tanggal filter",buatLaporan("populasi",{...D0,sampai:"2026-11-02"}).ringkas[1][1]===500-4);
L=buatLaporan("mortalitas",D0);cek("mortalitas harian & kumulatif",dekat(L.baris[2][4],0.6)&&L.baris[2][3]===6&&dekat(L.baris[3][5],1.2)&&dekat(L.ringkas[1][1],1.2));
L=buatLaporan("afkir",D0);cek("afkir % & kumulatif",L.ringkas[0][1]===5&&dekat(L.ringkas[1][1],1.0)&&L.baris[3][3]===5);
L=buatLaporan("berat",D0);cek("berat: sampling batal diabaikan, umur 7, target 180, rata 170",L.baris.length===1&&L.baris[0][1]===7&&dekat(L.baris[0][3],170)&&L.baris[0][4]===180&&dekat(L.baris[0][5],-10)&&dekat(L.baris[0][6],170/180*100));
cek("berat: grafik aktual & target",L.grafik.series[0].pts.length===1&&L.grafik.series[1].pts.length===2);
cek("berat: tanpa standar → catatan",buatLaporan("berat",{...D0,st:[]}).catatan.length===1&&buatLaporan("berat",{...D0,st:[]}).baris[0][4]===null);
L=buatLaporan("konsumsi",D0);cek("konsumsi: harian & kumulatif",L.baris.length===3&&L.baris[1][3]===10&&L.baris[2][4]===60&&dekat(L.ringkas[0][1],62)&&dekat(L.ringkas[1][1],60));
L=buatLaporan("stok",D0);cek("stok: 100+200-62 = 238 kg, nilai 2.380.000",dekat(L.baris[0][5],238)&&dekat(L.ringkas[2][1],2380000));
cek("stok per tanggal",dekat(buatLaporan("stok",{...D0,sampai:"2026-11-02"}).baris[0][5],100+200-22));
L=buatLaporan("fcr",D0);cek("FCR: 62 kg / (hidup 489 x 170 g)",dekat(L.baris[0][4],489*170/1000)&&dekat(L.baris[0][5],62)&&dekat(L.baris[0][6],62/(489*0.17)));
cek("FCR aktual dari berat terjual",dekat(L.ringkas[1][1],62/380));cek("fcr() tanpa biomassa = null",fcr(10,0)===null);
L=buatLaporan("pengeluaran",D0);cek("pengeluaran: DOC+vaksin+pakan, siklus lain tak ikut",L.baris.length===3&&dekat(L.ringkas[L.ringkas.length-1][1],6000000+300000+2000000));
L=buatLaporan("pendapatan",D0);cek("pendapatan: 3.800.000",L.baris.length===1&&L.ringkas[L.ringkas.length-1][1]===3800000);
cek("pengeluaran: filter tanggal",buatLaporan("pengeluaran",{...D0,dari:"2026-11-02"}).baris.length===1);
const S2={...SK,id:"S2",nama:"Siklus ke-2",status:"selesai",jumlahDoc:100};
L=buatLaporan("labarugi",{...D0,ss:[SK,S2]});cek("laba rugi per siklus terpisah",L.baris.length===2&&L.baris[0][2]===3800000&&L.baris[0][3]===6300000+2000000&&L.baris[0][4]===3800000-8300000&&L.baris[1][3]===999);
// ekspor: struktur berkas valid
const xb=xlsxBytes("Uji",[[{v:"Judul",b:1}],["a",12.5],[]]);cek("xlsx: tanda tangan ZIP & CRC",xb[0]===0x50&&xb[1]===0x4b&&crc32(new TextEncoder().encode("123456789"))===0xCBF43926);
const pb=pdfBytes({judul:"Uji (PDF) \\ 1",sub:"s",ringkas:[["A","1"]],kolom:["x","y"],baris:Array.from({length:80},(_,i)=>["baris "+i,"v"+i]),catatan:["cat"]});cek("pdf: header & EOF",String.fromCharCode(...pb.slice(0,8))==="%PDF-1.4"&&String.fromCharCode(...pb.slice(-5))==="%%EOF");
require("fs").writeFileSync("/tmp/uji.xlsx",xlsxBytes("Uji laporan",[[{v:"Judul",b:1}],["Kolom","Nilai"],["Satu",12.5],["Dua",3000000],["Teks & <ok>","x"]]));require("fs").writeFileSync("/tmp/uji.pdf",pb);
// ===== Peringatan =====
const AM={...AMBANG0},hp=o=>hitungPeringatan({ss:[SK],ks:KS,ms:MS,bs:BSX,st:STD,pk:PKP,be:BEP,j:JP,ambang:AM,hariIni:"2026-11-08",jam:"20:00",...o});
const lv=(L,t)=>(L.find(x=>x.tipe===t&&!x.id.startsWith("stok|A"))||{}).level;
cek("validasi ambang",validasiAmbang(AM)===null&&validasiAmbang({...AM,mortKumMax:0})&&validasiAmbang({...AM,jamCatat:""})&&validasiAmbang({...AM,stokMinKg:-1})&&validasiAmbang({...AM,beratMinPersen:150}));
let a=hp({});cek("mortalitas 1,2% aman (batas 5/1; harian terakhir 0%)",lv(a,"mortalitas")==="hijau");
cek("mortalitas kuning bila ≥80% batas",lv(hp({ambang:{...AM,mortKumMax:1.4}}),"mortalitas")==="kuning");cek("mortalitas merah bila melewati batas",lv(hp({ambang:{...AM,mortKumMax:1}}),"mortalitas")==="merah");
cek("mortalitas merah karena harian",lv(hp({ms:[...MS,{siklusId:"S1",tanggal:"2026-11-08",mati:10,afkir:0}]}),"mortalitas")==="merah");
cek("berat 94,4% target: kuning (merah < 90%)",lv(a,"berat")==="kuning");cek("berat merah bila < batas",lv(hp({ambang:{...AM,beratMinPersen:95}}),"berat")==="merah");
cek("berat hijau bila ≥ target",lv(hp({bs:[{siklusId:"S1",tanggal:"2026-11-07",jumlah:10,totalKg:1.9}]}),"berat")==="hijau");
cek("berat info tanpa standar / tanpa sampling",lv(hp({st:[]}),"berat")==="info"&&lv(hp({bs:[]}),"berat")==="info");
// konsumsi: hari1 10kg/498 ekor=20,08 g; hari2 10kg/496=20,16 g (naik); hari7 40kg/489=81,8 g
cek("konsumsi naik = hijau",lv(a,"konsumsi")==="hijau");
const pkT=[{siklusId:"S1",jenisId:"A",tanggal:"2026-11-06",diberi:50,sisa:0},{siklusId:"S1",jenisId:"A",tanggal:"2026-11-07",diberi:44,sisa:0}];
cek("konsumsi turun 12% = kuning",lv(hp({pk:pkT}),"konsumsi")==="kuning");cek("konsumsi turun ≥20% = merah",lv(hp({pk:[pkT[0],{...pkT[1],diberi:35}]}),"konsumsi")==="merah");
cek("konsumsi: data kurang = info",lv(hp({pk:[]}),"konsumsi")==="info");
cek("stok 238 kg aman",a.find(x=>x.id.startsWith("stok|A")).level==="hijau");
cek("stok ≤ minimum merah / ≤150% kuning",hp({ambang:{...AM,stokMinKg:238}}).find(x=>x.tipe==="stok").level==="merah"&&hp({ambang:{...AM,stokMinKg:200}}).find(x=>x.tipe==="stok").level==="kuning");
cek("catat: terlewat kemarin+hari ini = merah",lv(a,"catat")==="merah");
cek("catat: kemarin ada, malam belum = kuning; pagi = info",lv(hp({ms:[...MS,{siklusId:"S1",tanggal:"2026-11-07",mati:0,afkir:0}]}),"catat")==="kuning"&&lv(hp({ms:[...MS,{siklusId:"S1",tanggal:"2026-11-07",mati:0,afkir:0}],jam:"08:00"}),"catat")==="info");
cek("catat: hari ini sudah = hijau",lv(hp({ms:[...MS,{siklusId:"S1",tanggal:"2026-11-08",mati:0,afkir:0}]}),"catat")==="hijau");
cek("siklus selesai tidak diperingatkan; urut merah dulu",hp({ss:[{...SK,status:"selesai"}]}).every(x=>x.tipe==="stok")&&a[0].level==="merah");
cek("tambahHari lintas bulan",tambahHari("2026-12-01",-1)==="2026-11-30"&&tambahHari("2028-03-01",-1)==="2028-02-29");

(async()=>{
// ===== Cadangan & pemulihan =====
const sem={};STORE_NAMES.forEach(n=>sem[n]=[]);
Object.assign(sem,{pengguna:[{id:"U1",nama:"Budi"}],kandang:[{id:"K1"}],siklus:[{id:"S1",kandangId:"K1"}],monitoring:[{id:"M1",siklusId:"S1",kandangId:"K1",mati:2}],jenisPakan:[{id:"J1"}],pembelianPakan:[{id:"P1",siklusId:"S1",jenisId:"J1",kg:5}],keuangan:[{id:"T1",siklusId:"S1",kandangId:"K1",nominal:1}]});
const bungkus=async(d,o={})=>JSON.stringify({app:"BRUNUXS FARM CONTROL",versi:1,dibuat:"2026-12-10T00:00:00Z",pengaturan:{ambang:null},sidik:await sidik(JSON.stringify(d)),data:d,...o});
let r=await bacaCadangan(await bungkus(sem));cek("cadangan valid terbaca",!r.error&&r.data.kandang.length===1&&r.data.buktiKeuangan.length===0);
cek("semua store dikenali",STORE_NAMES.length===13&&new Set(STORE_NAMES).size===13);
const rusak=JSON.parse(await bungkus(sem));rusak.data.keuangan[0].nominal=999999;cek("data diubah → sidik tidak cocok",(await bacaCadangan(JSON.stringify(rusak))).error.includes("sidik"));
cek("bukan JSON",!!(await bacaCadangan("halo")).error);cek("aplikasi lain",!!(await bacaCadangan(JSON.stringify({app:"X",versi:1,data:{}}))).error);
cek("versi lebih baru ditolak",/lebih baru/.test((await bacaCadangan(await bungkus(sem,{versi:2}))).error));
const yatim={...sem,monitoring:[{id:"M1",siklusId:"HILANG",kandangId:"K1"}]};cek("relasi yatim ditolak",/tidak konsisten/.test((await bacaCadangan(await bungkus(yatim))).error));
const ganda={...sem,kandang:[{id:"K1"},{id:"K1"}]};cek("ID ganda ditolak",/ID ganda/.test((await bacaCadangan(await bungkus(ganda))).error));
cek("record tanpa id ditolak",!!(await bacaCadangan(await bungkus({...sem,kandang:[{nama:"x"}]}))).error);
cek("tanpa akun ditolak",!!(await bacaCadangan(await bungkus({...sem,pengguna:[]}))).error);
const lama={...sem};delete lama.buktiKeuangan;delete lama.jadwalPakan;cek("cadangan lama tanpa store baru tetap terbaca",!!(await bacaCadangan(await bungkus(lama))).data);
cek("sidik SHA-256 benar",await sidik("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
console.log(`Lulus ${ok}, gagal ${gagal}`);process.exit(gagal?1:0);
})();
