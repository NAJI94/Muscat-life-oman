// Every car of the game as plain data: size, body lines and behaviour. The shapes are licensed real models (public/licenses.txt).
// L,W,roof size; wr wheel radius; wb wheelbase; ax axle shift; A windscreen foot, B/C roof front and rear, D rear glass foot (z, nose +);
// belt, hood, deck, sill heights; cab: the model has a cabin; off grip on sand; cls: s sport, u off-road, v van, f family
const S={cls:'s',sport2:1,off:.5},U={cls:'u',boxy:1},F={cls:'f',off:.55},B={cls:'m',moto:1};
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
  // second batch
  legacy:{...F,name:'سوبارو ليجاسي GT',price:6900,L:4.7,W:1.73,wr:.306,wb:2.687,ax:.013,roof:1.33,A:.99,B:.35,C:-1.3,D:-1.75,belt:.84,hood:.8,deck:.97,sill:.11,vmax:63,acc:10.4,brake:16.5,grip:9.2,off:.62,mass:1.5},
  celica:{...S,name:'تويوتا سيليكا GT4',price:9200,L:4.42,W:1.75,wr:.306,wb:2.565,ax:-.051,roof:1.27,A:.84,B:.24,C:-.9,D:-1.75,belt:.85,hood:.83,deck:.98,sill:.17,vmax:65,acc:11.6,brake:17,grip:9.6,off:.6,mass:1.4,cab:1},
  sti:{...S,name:'سوبارو إمبريزا STI',price:15800,L:4.47,W:1.74,wr:.311,wb:2.578,ax:-.014,roof:1.48,A:1.02,B:.36,C:-1.14,D:-1.69,belt:.93,hood:.9,deck:1.03,sill:.17,vmax:70,acc:13.6,brake:19,grip:10.8,off:.7,mass:1.5},
  m3e46:{...S,name:'بي إم دبليو M3 E46',price:18200,L:4.49,W:1.78,wr:.296,wb:2.719,ax:.11,roof:1.36,A:1.03,B:.4,C:-1.2,D:-1.77,belt:.89,hood:.9,deck:1.03,sill:.15,vmax:70,acc:13.2,brake:19,grip:10.2,off:.5,mass:1.55,cab:1},
  evo:{...S,name:'ميتسوبيشي إيفو 9',price:18900,L:4.49,W:1.77,wr:.333,wb:2.646,ax:.003,roof:1.51,A:1.09,B:.4,C:-1.25,D:-1.73,belt:.96,hood:.92,deck:1.05,sill:.22,vmax:71,acc:14,brake:19.5,grip:11,off:.66,mass:1.45,cab:1},
  haval:{...U,name:'هافال داوجو 2024',price:13200,L:4.7,W:1.95,wr:.37,wb:2.807,ax:.014,roof:1.74,A:1.11,B:.5,C:-1.6,D:-2.17,belt:1.12,hood:1.15,deck:1.6,sill:.34,vmax:50,acc:8.6,brake:15.5,grip:8,off:.86,mass:1.8},
  g70:{...F,name:'جينيسيس G70',price:17500,L:4.69,W:1.85,wr:.326,wb:2.825,ax:.134,roof:1.37,A:.91,B:.4,C:-1.25,D:-1.75,belt:.91,hood:.9,deck:1.02,sill:.18,vmax:70,acc:12,brake:18.5,grip:9.6,off:.52,mass:1.7},
  zeekrx:{...F,name:'زيكر X الكهربائية',price:16800,L:4.45,W:1.84,wr:.373,wb:2.808,ax:-.006,roof:1.52,A:1.25,B:.52,C:-1.93,D:-2.06,belt:1.04,hood:1.03,deck:1.43,sill:.29,vmax:53,acc:13.4,brake:17.5,grip:9,off:.6,mass:1.9,cab:1},
  rx7:{...S,name:'مازدا RX-7',price:27500,L:4.29,W:1.76,wr:.336,wb:2.423,ax:.076,roof:1.26,A:.82,B:.2,C:-1,D:-2.04,belt:.82,hood:.78,deck:1.01,sill:.19,vmax:70,acc:13.6,brake:19,grip:10.8,off:.5,mass:1.3,cab:1},
  model3:{...F,name:'تيسلا موديل 3',price:20500,L:4.69,W:1.85,wr:.331,wb:2.866,ax:.128,roof:1.37,A:1.37,B:.5,C:-1.45,D:-1.99,belt:.86,hood:.82,deck:1.09,sill:.15,vmax:65,acc:14.8,brake:18.5,grip:9.6,off:.55,mass:1.85,cab:1},
  cayman:{...S,name:'بورش كايمان S',price:29500,L:4.37,W:1.8,wr:.318,wb:2.435,ax:-.049,roof:1.29,A:.77,B:.26,C:-.94,D:-1.44,belt:.86,hood:.78,deck:.82,sill:.17,vmax:76,acc:13.8,brake:21,grip:11,off:.5,mass:1.4,cab:1},
  s90:{...F,name:'فولفو S90',price:26500,L:4.96,W:1.88,wr:.356,wb:2.919,ax:.125,roof:1.41,A:1.15,B:.52,C:-1.33,D:-1.95,belt:.99,hood:.96,deck:1.03,sill:.26,vmax:52,acc:12.2,brake:18.5,grip:9.2,off:.55,mass:2.1,cab:1},
  m4:{...S,name:'بي إم دبليو M4',price:38500,L:4.67,W:1.87,wr:.332,wb:2.798,ax:.133,roof:1.37,A:1.06,B:.51,C:-1.29,D:-1.87,belt:.94,hood:.95,deck:1.06,sill:.19,vmax:72,acc:15.4,brake:21,grip:11,off:.5,mass:1.6,cab:1},
  hellcat:{...S,name:'دودج هيلكات SRT',price:33500,L:5.03,W:1.97,wr:.362,wb:2.966,ax:.064,roof:1.49,A:1.15,B:.43,C:-1.27,D:-1.65,belt:1.03,hood:1.09,deck:1.1,sill:.29,vmax:89,acc:15.8,brake:20,grip:9.6,off:.5,mass:2},
  c63:{...S,name:'مرسيدس C63 AMG',price:32500,L:4.73,W:1.8,wr:.349,wb:2.922,ax:-.008,roof:1.49,A:1.05,B:.13,C:-1.37,D:-1.6,belt:1.01,hood:.86,deck:1.14,sill:.18,vmax:77,acc:14.6,brake:20,grip:10.4,off:.5,mass:1.75,cab:1},
  a7:{...F,name:'أودي A7',price:33000,L:4.97,W:1.91,wr:.356,wb:2.913,ax:.081,roof:1.44,A:1.18,B:.46,C:-1.34,D:-2.1,belt:.96,hood:.95,deck:1.07,sill:.25,vmax:70,acc:12.8,brake:19,grip:9.8,off:.55,mass:1.9,cab:1,sport2:1},
  zeekr7x:{...U,name:'زيكر 7X الكهربائية 2025',price:23500,L:4.83,W:1.93,wr:.377,wb:2.958,ax:.098,roof:1.67,A:1.39,B:.53,C:-1.92,D:-2.25,belt:1.1,hood:1.09,deck:1.36,sill:.32,vmax:58,acc:14.6,brake:18,grip:9,off:.78,mass:2.4,cab:1},
  nsx:{...S,name:'هوندا NSX',price:56000,L:4.43,W:1.81,wr:.297,wb:2.548,ax:.036,roof:1.16,A:1.11,B:.38,C:-.82,D:-1.27,belt:.74,hood:.7,deck:.93,sill:.11,vmax:75,acc:14,brake:20,grip:11.2,off:.5,mass:1.35,lux:1},
  eqe:{...F,name:'مرسيدس EQE الكهربائية',price:42000,L:4.96,W:1.91,wr:.362,wb:3.099,ax:.031,roof:1.48,A:1.34,B:.52,C:-1.48,D:-1.85,belt:1,hood:.97,deck:1.09,sill:.3,vmax:61,acc:14.2,brake:18.5,grip:9.4,off:.55,mass:2.5,lux:1},
  e63:{...F,name:'مرسيدس E63 S ستيشن',price:58000,L:5,W:1.91,wr:.343,wb:2.955,ax:.15,roof:1.47,A:1.14,B:.45,C:-2.2,D:-2.34,belt:.99,hood:.98,deck:1.35,sill:.23,vmax:80,acc:17,brake:21,grip:10.8,off:.55,mass:2,lux:1,sport2:1},
  taycan:{...S,name:'بورش تايكان الكهربائية',price:66000,L:4.96,W:1.97,wr:.38,wb:2.927,ax:.032,roof:1.42,A:1.24,B:.47,C:-1.08,D:-1.91,belt:.93,hood:.89,deck:1,sill:.26,vmax:72,acc:18.2,brake:22,grip:11.4,off:.5,mass:2.3,cab:1,lux:1},
  db11:{...S,name:'أستون مارتن DB11',price:92000,L:4.75,W:1.95,wr:.327,wb:2.81,ax:.03,roof:1.19,A:.88,B:.37,C:-1.38,D:-1.97,belt:.84,hood:.83,deck:.92,sill:.16,vmax:89,acc:15.8,brake:21,grip:10.8,off:.5,mass:1.8,cab:1,lux:1},
  gtr:{...S,name:'مرسيدس AMG GT R',price:84000,L:4.55,W:2,wr:.341,wb:2.655,ax:.071,roof:1.26,A:.62,B:.12,C:-1.13,D:-1.87,belt:.91,hood:.88,deck:1.04,sill:.15,vmax:88,acc:17.6,brake:22.5,grip:12,off:.48,mass:1.6,cab:1,lux:1},
  huracan:{...S,name:'لمبرجيني هوراكان',price:105000,L:4.46,W:1.92,wr:.365,wb:2.625,ax:-.153,roof:1.19,A:1.38,B:.52,C:-.98,D:-1.66,belt:.8,hood:.7,deck:.94,sill:.16,vmax:90,acc:18.2,brake:23,grip:12.2,off:.46,mass:1.5,lux:1},
  mc720:{...S,name:'ماكلارين 720S',price:118000,L:4.54,W:1.93,wr:.352,wb:2.676,ax:-.141,roof:1.23,A:1.31,B:.48,C:-.72,D:-1.27,belt:.77,hood:.69,deck:.93,sill:.16,vmax:94,acc:19,brake:24,grip:12.4,off:.45,mass:1.4,lux:1},
  lfa:{...S,name:'لكزس LFA',price:165000,L:4.5,W:1.9,wr:.348,wb:2.632,ax:.012,roof:1.27,A:.87,B:.3,C:-1.15,D:-1.78,belt:.9,hood:.86,deck:.97,sill:.18,vmax:90,acc:17.2,brake:22.5,grip:11.8,off:.46,mass:1.5,lux:1},
  svj:{...S,name:'لمبرجيني أفينتادور SVJ',price:198000,L:4.94,W:2.1,wr:.355,wb:2.778,ax:-.13,roof:1.17,A:1.47,B:.58,C:-.6,D:-1.5,belt:.73,hood:.68,deck:.98,sill:.15,vmax:97,acc:19,brake:24,grip:12.4,off:.45,mass:1.6,cab:1,lux:1},
  zonda:{...S,name:'باجاني زوندا R',price:320000,L:4.44,W:1.9,wr:.311,wb:2.664,ax:-.028,roof:1.1,A:1.43,B:.53,C:-.42,D:-1.6,belt:.65,hood:.61,deck:.91,sill:.1,vmax:96,acc:19.6,brake:24.5,grip:12.8,off:.42,mass:1.2,lux:1},
  // third batch
  octavia:{...F,name:'سكودا أوكتافيا 2005',price:3200,L:4.57,W:1.77,wr:.303,wb:2.568,ax:.045,roof:1.42,A:1.1,B:.41,C:-1.29,D:-1.95,belt:.91,hood:.87,deck:1.06,sill:.18,vmax:56,acc:8.2,brake:15.5,grip:8.6,off:.55,mass:1.35,cab:1},
  a4:{...F,name:'أودي A4 2001',price:3600,L:4.55,W:1.77,wr:.32,wb:2.651,ax:.029,roof:1.42,A:1.14,B:.42,C:-1.28,D:-1.81,belt:.93,hood:.88,deck:1.01,sill:.22,vmax:62,acc:9.4,brake:16.5,grip:9.2,off:.55,mass:1.45},
  passat:{...F,name:'فولكس واجن باسات',price:3900,L:4.7,W:1.75,wr:.326,wb:2.685,ax:.033,roof:1.44,A:1.2,B:.5,C:-1.2,D:-1.77,belt:.99,hood:.88,deck:1.03,sill:.36,vmax:60,acc:9,brake:16,grip:8.8,off:.55,mass:1.45},
  crown:{...F,name:'تويوتا كراون كلاسيك',price:5400,L:4.84,W:1.7,wr:.317,wb:2.822,ax:.156,roof:1.51,A:1.09,B:.53,C:-1.3,D:-1.59,belt:.95,hood:.92,deck:1.06,sill:.24,vmax:50,acc:8,brake:14.5,grip:8,off:.6,mass:1.45,cab:1},
  innova:{...U,name:'تويوتا إنوفا',price:12900,L:4.76,W:1.85,wr:.34,wb:2.859,ax:.022,roof:1.75,A:1.25,B:.42,C:-1.98,D:-2.33,belt:1.12,hood:1.16,deck:1.64,sill:.32,vmax:50,acc:8.6,brake:15.5,grip:8,off:.66,mass:1.7,cab:1},
  xc60:{...U,name:'فولفو XC60 2023',price:24500,L:4.69,W:1.9,wr:.39,wb:2.896,ax:.046,roof:1.71,A:1.03,B:.15,C:-1.9,D:-2.28,belt:1.12,hood:1.1,deck:1.37,sill:.33,vmax:50,acc:12,brake:18,grip:9,off:.78,mass:2,cab:1},
  e190:{...S,name:'مرسيدس 190E إيفو',price:27000,L:4.54,W:1.7,wr:.315,wb:2.74,ax:.14,roof:1.39,A:1,B:.48,C:-1.1,D:-1.63,belt:.86,hood:.85,deck:1.02,sill:.16,vmax:69,acc:12.6,brake:18.5,grip:10.4,off:.55,mass:1.35,cab:1},
  lc:{...U,name:'لاندكروزر 200',price:28500,L:4.99,W:1.98,wr:.395,wb:2.859,ax:.131,roof:1.93,A:1.23,B:.45,C:-2.2,D:-2.32,belt:1.24,hood:1.25,deck:1.84,sill:.37,vmax:58,acc:10.2,brake:15.5,grip:7.9,off:1.02,mass:2.7,cab:1},
  gle:{...U,name:'مرسيدس GLE',price:41000,L:4.94,W:2,wr:.374,wb:3.052,ax:.021,roof:1.72,A:1.27,B:.48,C:-2.07,D:-2.32,belt:1.14,hood:1.17,deck:1.4,sill:.37,vmax:67,acc:12.8,brake:18.5,grip:9.2,off:.8,mass:2.3,cab:1,lux:1},
  fh750:{cls:'t',big:1,name:'فولفو FH 750',price:52000,L:5.95,W:2.5,wr:.505,wb:3.508,ax:-.26,roof:3.98,A:2.76,B:2.2,C:.6,D:.5,belt:1.02,hood:2.14,deck:.81,sill:.29,vmax:31,acc:6.2,brake:12,grip:7.2,off:.72,mass:8},
  maybach:{...F,name:'مرسيدس مايباخ S',price:99000,L:5.47,W:1.92,wr:.37,wb:3.341,ax:.178,roof:1.51,A:1.36,B:.56,C:-1.49,D:-2.11,belt:1.01,hood:.98,deck:1.11,sill:.18,vmax:69,acc:14,brake:19.5,grip:9.6,off:.55,mass:2.4,lux:1},
  ghost:{...F,name:'رولز رويس جوست',price:145000,L:5.55,W:1.99,wr:.396,wb:3.395,ax:.127,roof:1.6,A:1.19,B:.42,C:-1.43,D:-2.08,belt:1.07,hood:1.08,deck:1.11,sill:.16,vmax:69,acc:14.4,brake:19.5,grip:9.4,off:.6,mass:2.5,cab:1,lux:1},
  phantom:{...F,name:'رولز رويس فانتوم',price:215000,L:5.98,W:2.02,wr:.396,wb:3.756,ax:.276,roof:1.64,A:1.42,B:.81,C:-1.54,D:-2.14,belt:1.11,hood:1.15,deck:1.07,sill:.17,vmax:69,acc:13.6,brake:19,grip:9,off:.6,mass:2.7,lux:1},
  // fourth batch
  accent:{...F,name:'هيونداي أكسنت 2004',price:2400,L:4.26,W:1.68,wr:.3,wb:2.434,ax:.092,roof:1.44,A:.95,B:.42,C:-1.13,D:-1.63,belt:.95,hood:.89,deck:1.05,sill:.23,vmax:50,acc:7.6,brake:14.5,grip:8.2,off:.55,mass:1.1},
  evan:{cls:'v',boxy:1,name:'مرسيدس 207 فان كلاسيك',price:2800,L:4.95,W:1.95,wr:.371,wb:3.162,ax:.161,roof:2.37,A:2.02,B:1.42,C:-2.33,D:-2.37,belt:1.42,hood:1.28,deck:2.35,sill:.3,vmax:36,acc:5.2,brake:12,grip:7,off:.6,mass:2},
  s800:{...S,name:'هوندا S800 كلاسيك',price:7400,L:3.35,W:1.4,wr:.3,wb:2.074,ax:.091,roof:.88,A:.39,B:-.01,C:-.2,D:-.5,belt:.53,hood:.84,deck:.83,sill:.24,vmax:44,acc:8,brake:13,grip:8.4,off:.5,mass:.8,cab:1},
  mx5:{...S,name:'مازدا MX-5 ميّاتا',price:6200,L:3.95,W:1.68,wr:.298,wb:2.308,ax:.033,roof:1.19,A:.73,B:.23,C:-.3,D:-.6,belt:.8,hood:.79,deck:.85,sill:.27,vmax:56,acc:10,brake:17,grip:10.2,off:.5,mass:1,cab:1},
  w211:{...F,name:'مرسيدس E W211',price:5800,L:4.82,W:1.82,wr:.328,wb:2.862,ax:.154,roof:1.46,A:1.22,B:.44,C:-1.21,D:-1.88,belt:.94,hood:.91,deck:1.06,sill:.23,vmax:68,acc:10.6,brake:17,grip:9,off:.55,mass:1.75,cab:1},
  integra:{...S,name:'هوندا إنتيجرا تايب آر',price:8600,L:4.4,W:1.7,wr:.289,wb:2.578,ax:.007,roof:1.31,A:.94,B:.25,C:-1.1,D:-1.76,belt:.87,hood:.8,deck:1.14,sill:.18,vmax:64,acc:11.4,brake:17.5,grip:10.2,off:.55,mass:1.15},
  rx7fc:{...S,name:'مازدا RX-7 FC',price:10800,L:4.31,W:1.69,wr:.323,wb:2.443,ax:-.002,roof:1.28,A:.69,B:.09,C:-1.16,D:-1.71,belt:.87,hood:.85,deck:.93,sill:.2,vmax:66,acc:12.2,brake:17.5,grip:10.2,off:.5,mass:1.3},
  swift:{...F,name:'سوزوكي سويفت',price:6400,L:3.84,W:1.73,wr:.326,wb:2.461,ax:-.094,roof:1.51,A:1.08,B:.48,C:-1.47,D:-1.76,belt:1.03,hood:.98,deck:1.26,sill:.24,vmax:50,acc:8.2,brake:15.5,grip:8.8,off:.55,mass:1,cab:1},
  rx8:{...S,name:'مازدا RX-8',price:8900,L:4.43,W:1.77,wr:.333,wb:2.725,ax:.051,roof:1.34,A:.93,B:.28,C:-1.22,D:-1.74,belt:.93,hood:.87,deck:1.03,sill:.2,vmax:65,acc:11.8,brake:18,grip:10.4,off:.5,mass:1.35},
  nvan:{cls:'v',boxy:1,name:'نيسان أورفان',price:11200,L:5.2,W:1.88,wr:.37,wb:2.865,ax:.005,roof:2.17,A:2.35,B:1.65,C:-2.55,D:-2.55,belt:1.46,hood:1.46,deck:2.17,sill:.23,vmax:45,acc:6.8,brake:13.5,grip:7.4,off:.62,mass:2.2,cab:1},
  malibu:{...F,name:'شفروليه ماليبو',price:12400,L:4.93,W:1.85,wr:.331,wb:2.856,ax:.014,roof:1.42,A:1.18,B:.43,C:-1.37,D:-2.06,belt:.94,hood:.91,deck:1.07,sill:.18,vmax:58,acc:9.6,brake:16.5,grip:8.9,off:.55,mass:1.55,cab:1},
  navara:{...U,name:'نيسان نافارا',price:13800,L:5.26,W:1.85,wr:.381,wb:3.158,ax:.187,roof:1.76,A:1.38,B:.72,C:-.96,D:-.96,belt:1.21,hood:1.28,deck:1.28,sill:.45,vmax:50,acc:8.8,brake:14.5,grip:7.7,off:.97,mass:2.1},
  s15:{...S,name:'نيسان سيلفيا S15',price:16400,L:4.45,W:1.7,wr:.307,wb:2.524,ax:.028,roof:1.26,A:.86,B:.27,C:-1.03,D:-1.45,belt:.85,hood:.8,deck:1.06,sill:.17,vmax:67,acc:12.8,brake:18.5,grip:10.8,off:.5,mass:1.3},
  willys:{...U,name:'جيب ويليز 1944',price:9900,L:3.33,W:1.5,wr:.36,wb:2.054,ax:.133,roof:1.52,A:.55,B:.45,C:-.9,D:-1,belt:.4,hood:.56,deck:1.33,sill:.38,vmax:29,acc:5.4,brake:11,grip:7.2,off:1.12,mass:1.1,cab:1},
  a4n:{...F,name:'أودي A4 S لاين',price:23900,L:4.76,W:1.84,wr:.32,wb:2.821,ax:.073,roof:1.42,A:1.12,B:.42,C:-1.23,D:-1.88,belt:.98,hood:.91,deck:1.05,sill:.21,vmax:68,acc:11.6,brake:18.5,grip:9.5,off:.55,mass:1.65,cab:1},
  traverse:{...U,name:'شفروليه ترافيرس 2025',price:22400,L:5.2,W:2,wr:.399,wb:3.103,ax:.023,roof:1.83,A:1.47,B:.45,C:-2.2,D:-2.57,belt:1.2,hood:1.21,deck:1.71,sill:.37,vmax:56,acc:10,brake:16.5,grip:8.2,off:.82,mass:2.1,cab:1},
  camaro:{...S,name:'شفروليه كامارو SS',price:21500,L:4.84,W:1.92,wr:.356,wb:2.865,ax:.076,roof:1.36,A:.86,B:.38,C:-1.32,D:-1.91,belt:.98,hood:.98,deck:1.04,sill:.2,vmax:72,acc:14,brake:18.5,grip:9.8,off:.5,mass:1.8},
  must15:{...S,name:'فورد موستنج GT',price:23200,L:4.78,W:1.92,wr:.346,wb:2.729,ax:.094,roof:1.38,A:.93,B:.31,C:-1.09,D:-1.81,belt:.97,hood:.97,deck:1.01,sill:.22,vmax:70,acc:14.2,brake:19,grip:10,off:.5,mass:1.75},
  cls:{...F,name:'مرسيدس CLS',price:37500,L:4.99,W:1.89,wr:.343,wb:2.952,ax:.138,roof:1.44,A:1.16,B:.4,C:-1.25,D:-1.95,belt:.99,hood:.94,deck:1.06,sill:.17,vmax:69,acc:13.2,brake:19,grip:9.8,off:.55,mass:1.95,cab:1},
  zproto:{...S,name:'نيسان Z',price:26800,L:4.38,W:1.85,wr:.372,wb:2.682,ax:-.033,roof:1.34,A:.63,B:.26,C:-.99,D:-1.67,belt:.99,hood:.99,deck:1.03,sill:.22,vmax:70,acc:14.6,brake:20,grip:10.8,off:.5,mass:1.6},
  c7:{...S,name:'كورفيت C7',price:37500,L:4.5,W:1.88,wr:.36,wb:2.721,ax:-.018,roof:1.24,A:.77,B:.1,C:-1.3,D:-1.85,belt:.84,hood:.83,deck:1,sill:.17,vmax:83,acc:16.4,brake:21.5,grip:11.4,off:.5,mass:1.55,cab:1},
  x5m:{...U,name:'بي إم دبليو X5 M',price:64000,L:4.94,W:2,wr:.37,wb:2.981,ax:.09,roof:1.78,A:1.15,B:.28,C:-1.12,D:-1.12,belt:1.13,hood:1.14,deck:1.1,sill:.39,vmax:80,acc:16.8,brake:20.5,grip:10,off:.78,mass:2.35,cab:1,lux:1},
  m5cs:{...F,name:'بي إم دبليو M5 CS',price:72000,L:4.98,W:1.85,wr:.345,wb:2.986,ax:.097,roof:1.43,A:1.07,B:.36,C:-1.39,D:-1.99,belt:.97,hood:.95,deck:1.07,sill:.18,vmax:84,acc:18,brake:22,grip:11.2,off:.52,mass:1.85,cab:1,lux:1},
  v8wag:{...F,name:'فورد V8 خشبية 1938',price:34000,L:4.7,W:1.86,wr:.394,wb:2.94,ax:.199,roof:1.84,A:.78,B:.65,C:-2,D:-2.28,belt:1.33,hood:1.34,deck:1.94,sill:.38,vmax:38,acc:6.4,brake:12,grip:7.4,off:.7,mass:1.6},
  brabus:{...U,name:'مرسيدس G برابوس',price:138000,L:4.87,W:1.98,wr:.349,wb:3.072,ax:-.016,roof:2.1,A:.81,B:.26,C:-2.31,D:-2.31,belt:1.29,hood:1.31,deck:2.11,sill:.49,vmax:76,acc:15.6,brake:18,grip:8.8,off:.98,mass:2.6,cab:1,lux:1},
  count:{...S,name:'لمبرجيني كونتاش كلاسيك',price:146000,L:4.14,W:1.98,wr:.282,wb:2.493,ax:-.102,roof:1.07,A:1.08,B:.33,C:-.73,D:-.73,belt:.77,hood:.6,deck:1.02,sill:.16,vmax:82,acc:15,brake:19,grip:10.6,off:.46,mass:1.5,cab:1,lux:1},
  sl300:{...S,name:'مرسيدس 300SL جناح النورس',price:182000,L:4.52,W:1.79,wr:.354,wb:2.543,ax:.22,roof:1.3,A:.46,B:.19,C:-1.01,D:-1.45,belt:.87,hood:.89,deck:.78,sill:.17,vmax:72,acc:12,brake:16,grip:9.4,off:.5,mass:1.3,lux:1},
  testa:{...S,name:'فيراري تستاروسا',price:79000,L:4.49,W:1.9,wr:.311,wb:2.581,ax:-.119,roof:1.12,A:.98,B:.25,C:-1.05,D:-1.98,belt:.74,hood:.71,deck:.78,sill:.25,vmax:81,acc:15,brake:19.5,grip:10.6,off:.46,mass:1.6,lux:1},
  gto288:{...S,name:'فيراري 288 GTO',price:268000,L:4.29,W:1.91,wr:.322,wb:2.498,ax:-.076,roof:1.13,A:.91,B:.35,C:-.75,D:-.75,belt:.72,hood:.7,deck:.81,sill:.14,vmax:84,acc:16,brake:20,grip:10.8,off:.46,mass:1.25,cab:1,lux:1},
  fordgt:{...S,name:'فورد GT',price:172000,L:4.76,W:2,wr:.345,wb:2.875,ax:-.03,roof:1.06,A:1.28,B:.62,C:-.98,D:-1.55,belt:.72,hood:.63,deck:.79,sill:.2,vmax:96,acc:18.6,brake:23.5,grip:12.4,off:.45,mass:1.5,lux:1},
  aventador:{...S,name:'لمبرجيني أفينتادور',price:148000,L:4.78,W:2.03,wr:.32,wb:2.698,ax:-.124,roof:1.07,A:1.41,B:.66,C:-1.36,D:-1.36,belt:.7,hood:.65,deck:1.12,sill:.13,vmax:95,acc:18.4,brake:23.5,grip:12.2,off:.45,mass:1.6,lux:1},
  revuelto:{...S,name:'لمبرجيني ريفويلتو',price:224000,L:4.95,W:2.03,wr:.371,wb:2.908,ax:-.129,roof:1.23,A:1.3,B:.52,C:-.94,D:-.94,belt:.78,hood:.72,deck:.97,sill:.19,vmax:97,acc:20,brake:24,grip:12.5,off:.45,mass:1.75,cab:1,lux:1},
  chiron2:{...S,name:'بوجاتي شيرون',price:690000,L:4.54,W:2.04,wr:.372,wb:2.754,ax:-.059,roof:1.23,A:1.25,B:.48,C:-.57,D:-.57,belt:.85,hood:.82,deck:.89,sill:.16,vmax:108,acc:21,brake:24.5,grip:12.4,off:.45,mass:2,cab:1,lux:1},
  qallab:{cls:'t',big:1,name:'قلّاب',price:36000,L:7.2,W:2.45,wr:.527,wb:3.109,ax:.759,roof:2.86,A:3.2,B:2.6,C:1.5,D:1.4,belt:1.73,hood:1.92,deck:2.4,sill:.16,vmax:26,acc:4.8,brake:11,grip:7,off:.88,mass:9,model:'dumpt',zr2:-2.254},
  nadhafa:{cls:'t',big:1,name:'شاحنة نظافة',price:41000,L:8.6,W:2.5,wr:.514,wb:3.483,ax:.892,roof:3.31,A:3.7,B:3.1,C:2.2,D:2.1,belt:.94,hood:2.9,deck:2.6,sill:.44,vmax:25,acc:4.6,brake:11,grip:7,off:.72,mass:9,model:'garb1',zr2:-2.123},
  ecolin:{cls:'t',big:1,name:'باص سياحي',price:78000,L:11.6,W:2.5,wr:.467,wb:5.756,ax:-.11,roof:3.42,A:5.5,B:5,C:-5.4,D:-5.6,belt:1.6,hood:1.75,deck:3,sill:.35,vmax:32,acc:5.4,brake:11.5,grip:7,off:.62,mass:11},
  itfa:{cls:'t',big:1,name:'إطفاء',price:undefined,L:8,W:2.45,wr:.485,wb:4.128,ax:.431,roof:3.18,A:3.6,B:3,C:2.1,D:2,belt:1.74,hood:2.52,deck:2.6,sill:.34,vmax:34,acc:6,brake:12,grip:7,off:.75,mass:9,model:'fire',svc:1,bar:['#ff2418','#2a5cff'],barZ:3.1,barY:2.74},
  // two wheels
  cb750:{...B,name:'هوندا CB750 كلاسيك',price:4200,L:2.07,W:.8,wr:.319,wb:1.405,ax:.005,roof:1.25,A:.6,B:.3,C:-.2,D:-.5,belt:.8,hood:1.02,deck:.95,sill:.16,vmax:55,acc:12,brake:15,grip:9.4,off:.5,mass:.3},
  hd72:{...B,name:'هارلي سفنتي تو',price:7800,L:2.32,W:.83,wr:.324,wb:1.667,ax:-.003,roof:1.25,A:.6,B:.3,C:-.2,D:-.5,belt:.8,hood:1.02,deck:.95,sill:.16,vmax:50,acc:10.8,brake:14.5,grip:8.8,off:.5,mass:.36},
  pcx:{...B,name:'هوندا PCX سكوتر',price:1450,L:1.81,W:.75,wr:.257,wb:1.293,ax:0,roof:1.12,A:.6,B:.3,C:-.2,D:-.5,belt:.8,hood:1.02,deck:.95,sill:.16,vmax:31,acc:7.4,brake:13,grip:9,off:.45,mass:.22},
  cb500:{...B,name:'هوندا CB500 سكرامبلر',price:3600,L:2.08,W:.83,wr:.307,wb:1.399,ax:-.034,roof:1.2,A:.6,B:.3,C:-.2,D:-.5,belt:.8,hood:1.02,deck:.95,sill:.16,vmax:50,acc:11,brake:14.5,grip:9,off:.85,mass:.28},
  zx6:{...B,name:'كاواساكي نينجا ZX-6R',price:6900,L:2.02,W:.8,wr:.3,wb:1.4,ax:0,roof:1.11,A:.6,B:.3,C:-.2,D:-.5,belt:.8,hood:1.02,deck:.95,sill:.16,vmax:74,acc:16,brake:18.5,grip:11.2,off:.4,mass:.3},
  panigale:{...B,name:'دوكاتي بانيجالي V4',price:14800,L:2.1,W:.77,wr:.285,wb:1.485,ax:.022,roof:1.13,A:.62,B:.3,C:-.2,D:-.5,belt:.83,hood:.98,deck:1.04,sill:.14,vmax:84,acc:17.5,brake:19,grip:11.4,off:.4,mass:.32,lux:1},
  fatboy:{...B,name:'هارلي فات بوي',price:9400,L:2.3,W:.94,wr:.306,wb:1.68,ax:.05,roof:1.22,A:.6,B:.3,C:-.2,D:-.5,belt:.73,hood:1.05,deck:.78,sill:.18,vmax:51,acc:10.6,brake:14.5,grip:8.8,off:.5,mass:.42},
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
// the showroom list, always from the cheapest to the dearest
export const CARS_FOR_SALE=Object.keys(CARS).filter(k=>CARS[k].price!==undefined).sort((a,b)=>CARS[a].price-CARS[b].price);
// designs of earlier versions and the real car that took the place of each; saved games keep working through this list
export const OLD={saif:'civic',najma:'corolla',sadaf:'eclass',wadi:'creta',hisn:'lcgr',jabal:'fj',rimal:'fj',rimal4:'fj',sahra:'hilux',barq:'supra',sultana:'amggt',sarookh:'r8',asifa:'r34',faras:'chall',waseet:'turbos',saqr:'a5',nimr:'x5',layth:'gclass',shihab:'civic',amwaj:'a5',saif_m:'civic',najma_m:'corolla',sahra_m:'raptor',rimal_m:'raptor'};
export const carId=k=>OLD[k]||k;
// moves an old save's garage, colours and tuning over to the real cars
export function moveCars(o){const ren=(m,bad)=>{const q={};if(m&&typeof m==='object')for(const k in m){const n=carId(k);if(!(n in q)||n===k)q[n]=m[k]}return q};if(Array.isArray(o.owned))o.owned=[...new Set(o.owned.map(carId))];for(const k of['looks','mods'])o[k]=ren(o[k]);if(o.cur&&typeof o.cur.type==='string')o.cur={...o.cur,type:carId(o.cur.type)};if(o.fix&&typeof o.fix.type==='string')o.fix={...o.fix,type:carId(o.fix.type)};return o}
export const PAINTS={t:['#f4f3ef','#1f5a8a','#b8202c','#2f6a48','#d97a24','#22262b'],s:['#f4f3ef','#c8202f','#a51414','#f0a024','#d9a514','#1f3f8f','#15181c','#8d949a','#2f6b4a','#e2571e','#5b2a7a'],f:['#f4f3ef','#f4f3ef','#f4f3ef','#e9e7e0','#c9ccce','#8d949a','#2a2e33','#15181c','#d8d2c4','#5e1418','#1f3f66'],u:['#f4f3ef','#f4f3ef','#f4f3ef','#f4f3ef','#c9ccce','#2a2e33','#15181c','#d8d2c4','#c7b289','#5e1418'],v:['#f4f3ef','#f4f3ef','#c9ccce'],m:['#c8202f','#15181c','#f4f3ef','#1f3f8f','#f0a024']};
