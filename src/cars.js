// Every car of the game as plain data: size, body lines and behaviour. The shapes are licensed real models (public/licenses.txt).
// L,W,roof size; wr wheel radius; wb wheelbase; ax axle shift; A windscreen foot, B/C roof front and rear, D rear glass foot (z, nose +);
// belt, hood, deck, sill heights; cab: the model has a cabin; off grip on sand; cls: s sport, u off-road, v van, f family
const S={cls:'s',sport2:1,off:.5},U={cls:'u',boxy:1},F={cls:'f',off:.55};
export const CARS={
  // everyday
  corolla:{...F,name:'تويوتا كورولا 2020',price:7900,L:4.63,W:1.78,wr:.32,wb:2.71,ax:.044,roof:1.44,A:1.28,B:.48,C:-1.32,D:-1.88,belt:.94,hood:.9,deck:1.08,sill:.21,vmax:53,acc:8.2,brake:15.5,grip:8.5,mass:1.4},
  civic:{...F,name:'هوندا سيفيك RS 2025',price:9800,L:4.68,W:1.8,wr:.323,wb:2.747,ax:.031,roof:1.42,A:1.17,B:.51,C:-1.29,D:-1.87,belt:.98,hood:.89,deck:1.07,sill:.2,vmax:59,acc:9.8,brake:17,grip:9.4,mass:1.4},
  camry:{...F,name:'تويوتا كامري',price:11800,L:4.92,W:1.86,wr:.337,wb:2.832,ax:.048,roof:1.435,A:1.14,B:.44,C:-1.41,D:-2.01,belt:.91,hood:.94,deck:1.08,sill:.22,vmax:58,acc:9.4,brake:16,grip:8.8,mass:1.6},
  creta:{...F,name:'هيونداي كريتا 2023',price:8900,L:4.32,W:1.79,wr:.355,wb:2.66,ax:.016,roof:1.6,A:1.02,B:.59,C:-1.75,D:-2.02,belt:1.05,hood:1.08,deck:1.5,sill:.34,vmax:52,acc:8,brake:15,grip:8.2,off:.72,mass:1.4,boxy:1,cab:1},
  eclass:{...F,name:'مرسيدس E',price:19500,L:4.88,W:1.85,wr:.33,wb:2.877,ax:.144,roof:1.45,A:1.02,B:.36,C:-1.24,D:-1.89,belt:.96,hood:.92,deck:1.05,sill:.22,vmax:69,acc:11.8,brake:18.5,grip:9.2,mass:1.8,lux:1,cab:1},
  a5:{...F,name:'أودي A5 سبورت باك',price:21500,L:4.76,W:1.85,wr:.342,wb:2.797,ax:.064,roof:1.42,A:1.09,B:.37,C:-1.13,D:-1.87,belt:.97,hood:.94,deck:1.07,sill:.19,vmax:70,acc:12.6,brake:19,grip:9.8,mass:1.6,sport2:1,cab:1},
  // four wheel drive
  hilux:{...U,name:'تويوتا هايلوكس',price:12500,L:5.33,W:1.88,wr:.383,wb:3.124,ax:.112,roof:1.82,A:1.39,B:.73,C:-.6,D:-.94,belt:1.25,hood:1.25,deck:1.1,sill:.45,vmax:50,acc:8.4,brake:14.5,grip:7.6,off:.96,mass:2.1,cab:1,bed:1},
  fj:{...U,name:'تويوتا FJ كروزر',price:14500,L:4.67,W:1.91,wr:.426,wb:2.98,ax:.1,roof:1.83,A:1.08,B:.85,C:-2,D:-2.2,belt:1.32,hood:1.3,deck:1.75,sill:.5,vmax:52,acc:9.8,brake:15,grip:7.8,off:1.08,mass:2,cab:1},
  lcgr:{...U,name:'لاندكروزر 300 GR',price:39000,L:4.98,W:1.98,wr:.41,wb:2.897,ax:.158,roof:1.98,A:1.19,B:.45,C:-2.05,D:-2.38,belt:1.27,hood:1.29,deck:1.8,sill:.42,vmax:60,acc:10.8,brake:16,grip:8,off:1,mass:2.6,cab:1,lux:1},
  x5:{...U,name:'بي إم دبليو X5',price:34000,L:4.94,W:2,wr:.376,wb:2.988,ax:.101,roof:1.79,A:1.19,B:.33,C:-1.82,D:-2.3,belt:1.15,hood:1.14,deck:1.6,sill:.28,vmax:67,acc:12.4,brake:18.5,grip:9.2,off:.78,mass:2.2,cab:1,lux:1},
  raptor:{...U,name:'فورد رابتور R 2024',price:46000,L:5.83,W:2.2,wr:.436,wb:3.697,ax:.169,roof:2.03,A:1.68,B:.98,C:-.8,D:-1,belt:1.31,hood:1.45,deck:1.4,sill:.54,vmax:58,acc:13,brake:16,grip:8,off:1.12,mass:2.7,cab:1,bed:1},
  gclass:{...U,name:'مرسيدس G',price:72000,L:4.87,W:1.98,wr:.409,wb:2.921,ax:.09,roof:1.98,A:.87,B:.56,C:-2.04,D:-2.2,belt:1.32,hood:1.28,deck:1.6,sill:.42,vmax:63,acc:13,brake:17,grip:8.2,off:1,mass:2.5,lux:1},
  // fast
  chall:{...S,name:'دودج تشالنجر SRT',price:24000,L:5.02,W:1.96,wr:.371,wb:2.968,ax:.069,roof:1.42,A:1.16,B:.44,C:-1.26,D:-1.7,belt:.98,hood:.98,deck:1.09,sill:.23,vmax:75,acc:14.4,brake:18.5,grip:9.2,mass:1.9},
  gt500:{...S,name:'موستنج شيلبي GT500',price:36000,L:4.8,W:1.96,wr:.351,wb:2.757,ax:.084,roof:1.31,A:.85,B:.4,C:-1.2,D:-1.82,belt:.98,hood:.98,deck:1.1,sill:.18,vmax:81,acc:16.2,brake:21,grip:10.6,mass:1.8,cab:1},
  supra:{...S,name:'تويوتا سوبرا MK4',price:26500,L:4.51,W:1.81,wr:.332,wb:2.54,ax:.031,roof:1.27,A:.77,B:.09,C:-.9,D:-1.7,belt:.88,hood:.84,deck:.98,sill:.18,vmax:76,acc:14.8,brake:19.5,grip:10.4,mass:1.5},
  r34:{...S,name:'نيسان سكايلاين R34',price:31000,L:4.6,W:1.785,wr:.323,wb:2.662,ax:.046,roof:1.34,A:.94,B:.4,C:-1,D:-1.58,belt:.9,hood:.87,deck:1,sill:.2,vmax:77,acc:15.2,brake:20,grip:11.2,off:.55,mass:1.55},
  p930:{...S,name:'بورش 911 تيربو 1975',price:14500,L:4.29,W:1.84,wr:.321,wb:2.332,ax:.052,roof:1.29,A:.69,B:.15,C:-.8,D:-1.47,belt:.84,hood:.75,deck:.9,sill:.16,vmax:73,acc:13.4,brake:18.5,grip:9.8,mass:1.3,cab:1},
  amggt:{...S,name:'مرسيدس AMG GT',price:62000,L:4.55,W:1.94,wr:.357,wb:2.646,ax:.064,roof:1.25,A:.53,B:.0,C:-.95,D:-1.73,belt:.89,hood:.86,deck:.91,sill:.16,vmax:86,acc:17,brake:22,grip:11.6,mass:1.6,lux:1,cab:1},
  c8:{...S,name:'كورفيت C8',price:48000,L:4.63,W:1.93,wr:.327,wb:2.728,ax:-.078,roof:1.19,A:1.14,B:.48,C:-.4,D:-1.3,belt:.79,hood:.7,deck:.94,sill:.15,vmax:86,acc:17.4,brake:22,grip:11.8,mass:1.55,cab:1},
  r8:{...S,name:'أودي R8 عريضة',price:69000,L:4.6,W:2.08,wr:.362,wb:2.666,ax:-.206,roof:1.29,A:1.15,B:.45,C:-.6,D:-1.7,belt:.86,hood:.78,deck:.94,sill:.17,vmax:88,acc:17.6,brake:22,grip:11.8,mass:1.6},
  turbos:{...S,name:'بورش 911 تيربو S',price:88000,L:4.535,W:1.95,wr:.344,wb:2.454,ax:.026,roof:1.31,A:.98,B:.33,C:-.8,D:-1.63,belt:.86,hood:.82,deck:.97,sill:.17,vmax:92,acc:19,brake:23,grip:12,mass:1.64,cab:1,lux:1},
  f40:{...S,name:'فيراري F40',price:240000,L:4.36,W:1.98,wr:.32,wb:2.449,ax:-.07,roof:1.13,A:.94,B:.37,C:-.3,D:-1.4,belt:.73,hood:.68,deck:.92,sill:.2,vmax:90,acc:17.8,brake:21,grip:11.4,mass:1.25,cab:1,own:['#a51414','#a51414','#f0c020']},
  // working cars wear their colours over the same real models
  van:{cls:'v',boxy:1,name:'مرسيدس سبرنتر',price:9500,L:5.9,W:1.99,wr:.361,wb:3.685,ax:.115,roof:2.6,A:2.03,B:1.2,C:-2.8,D:-2.9,belt:1.35,hood:1.33,deck:2.5,sill:.3,vmax:44,acc:6.4,brake:13.5,grip:7.2,off:.62,mass:2.6,cab:1,model:'sprinter'}
};
Object.assign(CARS,{
  taxi:{...CARS.camry,name:'تاكسي',model:'camry',taxi:1,price:8500,wear:'taxi',vmax:52,acc:8.4},
  hafila:{...CARS.van,name:'حافلة صغيرة',wear:'bus',price:12000},
  police:{...CARS.lcgr,name:'دورية',model:'lcgr',police:1,price:undefined,wear:'police',vmax:64,acc:12.4,grip:9.4,off:.95,lux:0,bar:['#ff2418','#2a5cff'],barZ:.1},
  esaaf:{...CARS.van,name:'إسعاف',svc:1,price:undefined,wear:'esaaf',vmax:50,acc:9,bar:['#ff2418','#2a5cff'],barZ:1.0},
  siyana:{...CARS.hilux,name:'صيانة الطرق',model:'hilux',svc:1,price:undefined,wear:'siyana',bar:['#ffa21a','#ffa21a'],barZ:.35}
});
for(const k in CARS){CARS[k].real=1;if(CARS[k].cab)CARS[k].seat=[.38,CARS[k].roof-(k==='van'||CARS[k].model==='sprinter'?1.42:.93),(CARS[k].B+CARS[k].A)/2-(CARS[k].boxy?.5:.62),1.18]}
export const CARS_FOR_SALE=['corolla','taxi','creta','van','civic','camry','hafila','hilux','fj','p930','eclass','a5','chall','supra','r34','x5','gt500','lcgr','raptor','c8','amggt','r8','gclass','turbos','f40'];
// designs of earlier versions and the real car that took the place of each; saved games keep working through this list
export const OLD={saif:'civic',najma:'corolla',sadaf:'eclass',wadi:'creta',hisn:'lcgr',jabal:'fj',rimal:'fj',rimal4:'fj',sahra:'hilux',barq:'supra',sultana:'amggt',sarookh:'r8',asifa:'r34',faras:'chall',waseet:'turbos',saqr:'a5',nimr:'x5',layth:'gclass',shihab:'civic',amwaj:'a5',saif_m:'civic',najma_m:'corolla',sahra_m:'raptor',rimal_m:'raptor'};
export const carId=k=>OLD[k]||k;
// moves an old save's garage, colours and tuning over to the real cars
export function moveCars(o){const ren=(m,bad)=>{const q={};if(m&&typeof m==='object')for(const k in m){const n=carId(k);if(!(n in q)||n===k)q[n]=m[k]}return q};if(Array.isArray(o.owned))o.owned=[...new Set(o.owned.map(carId))];for(const k of['looks','mods'])o[k]=ren(o[k]);if(o.cur&&typeof o.cur.type==='string')o.cur={...o.cur,type:carId(o.cur.type)};if(o.fix&&typeof o.fix.type==='string')o.fix={...o.fix,type:carId(o.fix.type)};return o}
export const PAINTS={s:['#f4f3ef','#c8202f','#a51414','#f0a024','#d9a514','#1f3f8f','#15181c','#8d949a','#2f6b4a','#e2571e','#5b2a7a'],f:['#f4f3ef','#f4f3ef','#f4f3ef','#e9e7e0','#c9ccce','#8d949a','#2a2e33','#15181c','#d8d2c4','#5e1418','#1f3f66'],u:['#f4f3ef','#f4f3ef','#f4f3ef','#f4f3ef','#c9ccce','#2a2e33','#15181c','#d8d2c4','#c7b289','#5e1418'],v:['#f4f3ef','#f4f3ef','#c9ccce']};
