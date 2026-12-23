// What the workshop can change on a car: options, prices and a strict check of saved looks. Pure data, no rendering.
export const LOOK0={fin:0,tt:0,tc:'#111315',tf:0,st:0,sc:'#111315',hd:0,rf:0,w:0,wc:'#9aa1a6',ws:0,cl:'#a3271d',dr:0,sp:0,kt:0,ex:0,xs:0,hh:0,pp:0,lc:0,tn:1,ne:'',li:0,pl:''};
const HEX=/^#[0-9a-f]{6}$/i;
export const PAINTS=['#f4f3ef','#c9ccce','#8d949a','#2a2e33','#0e1013','#7d1f22','#c8202f','#e2571e','#f0a024','#f2d13a','#5f7f3a','#1f5a3a','#1d7f86','#2f7fb8','#1f3f8f','#231f4f','#5b2a7a','#b3437f','#c7b289','#5a3a24'];
export const RIMS=['#9aa1a6','#e6e9ea','#17191c','#b98a3e','#8a5a34','#c8202f','#2f6fae','#3a4045'],CALIP=['#a3271d','#f0c020','#2f6fae','#e2571e','#1f8a4a','#17191c'],NEON=['','#ff3b30','#ff8a24','#ffe14a','#37e07a','#25c9ff','#4a6bff','#b14aff','#ffffff'],STRIPE=['#111315','#f4f3ef','#c8202f','#f0a024','#1f3f8f','#1d7f86','#b98a3e'];
export const isOff=t=>!!t.boxy&&!t.svc;
// key: [label, options [name, price]] ; colours carry one price for any shade
export const PARTS={
  fin:['نوع الصبغ',[['لامع',0],['ميتاليك',60],['مطفي',90],['لؤلؤي',140],['كروم',320],['ساتان',110],['كاندي عميق',190],['متلوّن حسب الزاوية',290],['كروم مدخّن',340],['كربون كامل لامع',620],['كربون كامل مطفي',590],['كربون مطروق',680],['معدن ممشّط',360],['بريق خشن',170]]],
  tt:['لونين على الموتر',[['لون واحد',0],['السقف والعمدان',90],['النص التحتي',120],['يمين ويسار',130],['قطري قدّام وورا',130],['تدريج من قدّام لورا',210],['البونيت والشنطة',95],['شريط عريض على الجنب',85]]],tf:['خامة اللون الثاني',[]],
  st:['الخطوط',[['بدون',0],['خطين فوق',45],['خط جنب',40],['لونين',70],['ضربة ورا',60]]],
  hd:['البونيت',[['عادي',0],['كربون',160],['كربون بفتحة',240]]],rf:['السقف',[['عادي',0],['أسود',40],['كربون',150]]],
  w:['الجنوط',[['الأصلية',0],['شبك',180],['خمس نجوم',240],['توربين',320],['كلاسيك',210],['برّي',260]]],ws:['مقاس الجنط',[['عادي',0],['كبير',80],['كبير جدًا',150]]],
  dr:['الارتفاع',[['نازل حيل',160],['نازل',90],['الأصلي',0],['مرفوع',120],['مرفوع حيل',210]]],
  sp:['الجناح',[['بدون',0],['شفة',60],['جناح كربون',190],['جناح سباق',340]]],kt:['الكت',[['بدون',0],['كت خفيف',170],['كت عريض',420]]],
  ex:['فتحات العادم',[['الأصلي',0],['مزدوج',95],['رباعي',180]]],
  xs:['نظام العادم',[['الأصلي الهادي',0],['دبّة رياضية',140],['عادم كامل قصير',290],['عادم بصمّام: هادي ويفتح مع الدعسة',460],['مفتوح بدون دبّات',240]]],
  hh:['الهدرز',[['الأصلي',0],['هدرز قصير: صوت أحد',160],['هدرز طويل متساوي: صرخة صافية',340],['هدرز غير متساوي: هدير متقطّع',300]]],
  pp:['التنقيع',[['بدون',0],['خفيف: قرقعة لما ترفع رجلك',120],['تنقيع واضح ومع كل غيار',260],['تنقيع قوي مع لهب',480]]],
  lc:['ليمتر الوقوف',[['بدون',0],['قطع وتنقيع وأنت واقف بالهاند',220]]],tn:['تظليل الزجاج',[['شفاف',0],['خفيف',0],['غامق',45],['أسود',70]]],li:['الليتات',[['الأصلية',0],['أبيض ثلجي',50],['أصفر',50]]]};
PARTS.tf[1]=PARTS.fin[1].map(([n,p])=>[n,Math.round(p*.5)]);
export const OFFKIT=['بدون','صدامات حديد','عدّة بر كاملة'],COLOR={c:40,sc:15,tc:35,wc:35,cl:30,ne:110,pl:200};
export const NAMES={c:'لون الموتر',sc:'لون الخطوط',tc:'اللون الثاني',wc:'لون الجنط',cl:'لون البريكات',ne:'إضاءة تحت الموتر',pl:'رقم اللوحة'};
export const plateOk=s=>/^\d{1,5} [A-Z]{1,2}$/.test(s);
export const validLook=l=>{const o={...LOOK0};if(!l||typeof l!=='object')return o;for(const k in PARTS){const n=l[k];if(Number.isInteger(n)&&(k==='dr'?n>=-2&&n<=2:n>=0&&n<PARTS[k][1].length))o[k]=n}for(const k of['sc','wc','cl','tc'])if(HEX.test(l[k]))o[k]=l[k];if(l.ne===''||HEX.test(l.ne))o.ne=l.ne;if(HEX.test(l.c))o.c=l.c;if(typeof l.pl==='string'&&plateOk(l.pl))o.pl=l.pl;return o};
export const validLooks=(m,ok)=>{const o={};if(m&&typeof m==='object')for(const k in m)if(ok(k))o[k]=validLook(m[k]);return o};
const opt=(k,v)=>PARTS[k][1][k==='dr'?v+2:v];
export const priceOf=(k,v)=>k in PARTS?opt(k,v)[1]:k==='ne'&&!v||k==='pl'&&!v?0:COLOR[k];
// the bill for going from one look to another; going back to standard is free
export const bill=(a,b)=>{const L=[];for(const k of['c',...Object.keys(LOOK0)])if(a[k]!==b[k]){const p=priceOf(k,b[k]);L.push([k,k in PARTS?`${PARTS[k][0]}: ${opt(k,b[k])[0]}`:NAMES[k],p])}return{list:L,total:L.reduce((s,q)=>s+q[2],0)}};
