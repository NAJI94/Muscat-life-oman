// What a player can choose for his own person: face, skin, eyes and build. Plain data, no Three.js.
// A face is one of the heads with a number: 0 is the head itself, the others are seven people of the same head (folk/g_*.bin, scripts/models/gnm/make.py). New numbers go at the end.
const NM=[0,3,8,14,21,27,33,41],NF=[0,5,12,19,26,34,43,52];
const of=(H,N)=>H.flatMap((h,i)=>N.map(n=>h+':'+(n?1e5+n*97+i*13:0)));
const mixed=L=>{const o=[];for(let k=0;k<L.length;k++){const i=k*7%L.length;o.push(L[i])}return new Set(o).size===L.length?o:L};
export const FACES={m:mixed(of(['sami','faris','nabil','jaber'],NM)),f:mixed(of(['layla','salma','noor','jokha','asma','zain'],NF))};
/** number of a face → which of the seven */
export const KIN=new Map([NM,NF].flatMap(N=>N.flatMap((n,j)=>n?[0,1,2,3,4,5].map(i=>[1e5+n*97+i*13,j]):[])));
export const TONES=['#d6ac88','#cda07b','#c6966e','#c1916b','#b5835d','#a87450','#97643f','#8c5b3b','#7a4c31','#5f3a26'];
// how the iris takes the light: red, green, blue
export const EYES={brown:['بني',[.84,.53,.32]],black:['أسود',[.34,.26,.21]],honey:['عسلي',[1.25,.80,.30]],green:['أخضر',[.52,.80,.42]],grey:['رمادي',[.78,.84,.88]],blue:['أزرق',[.42,.68,1.05]],hazel:['عسلي مخضر',[.92,.74,.36]],navy:['أزرق غامق',[.26,.42,.76]]};
/** the same colours as dots in the list */
export const EYEDOT={brown:'#6e4527',black:'#2b1d15',honey:'#b07a2a',green:'#5d7c40',grey:'#87919a',blue:'#4b82bb',hazel:'#8a7a3c',navy:'#2c4c86'};
/** build at the start of a life: fat and strength as the body keeps them */
export const BUILD={norm:['عادي',{fat:42,str:18,fit:22}],slim:['نحيف',{fat:18,str:14,fit:24}],full:['ممتلئ',{fat:70,str:20,fit:16}],strong:['رياضي',{fat:34,str:52,fit:34}]};
export const NOFACE=()=>({h:'',m:0,s:'',e:''});
/** what a save may hold */
export const cleanFace=q=>{const o=NOFACE();if(!q||typeof q!=='object')return o;if(FACES.m.includes(q.h+':'+q.m)||FACES.f.includes(q.h+':'+q.m)){o.h=q.h;o.m=q.m}if(TONES.includes(q.s))o.s=q.s;if(EYES[q.e])o.e=q.e;return o};
/** the choice as the look of folk.js wants it */
export const wearFace=(l,q)=>{if(!q)return l;if(q.h&&FACES[l.f?'f':'m'].includes(q.h+':'+q.m)){l.hd=q.h;if(q.m)l.fm=q.m}if(q.s)l.skin=q.s;if(q.e&&q.e!=='brown')l.eye=q.e;return l};
