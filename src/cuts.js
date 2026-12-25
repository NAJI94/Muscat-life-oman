// Every cut and beard the barber offers beyond the first ones: a known cut worn shorter, longer, wavy or with the sides taken up,
// and beards put together from their parts. Plain data; folk.js grows the hair, missions.js puts the price.
const NOHI=['bald','buzz','skin','mid','mane','curll','afro','mohawk'],NOLEN=['bald','buzz','skin','waves'],NOWAVE=['bald','buzz','skin','curly','curlf','afro','curll','waves','spiky','flat','mohawk','crew'];
const V={lo:['تدريج منخفض',1,h=>({...h,s:Math.min(h.s,.003),b:Math.min(h.b,.004),sh:.45}),NOHI],hi:['تدريج عالي',1,h=>({...h,s:0,b:0,sh:1}),NOHI],sm:['أقصر',0,h=>({...h,t:h.t*.6,f:h.f*.6,s:h.s*.7,b:h.b*.7,...(h.flat?{flat:h.flat-.02}:{})}),NOLEN],lg:['أطول',1,h=>({...h,t:h.t*1.38,f:h.f*1.38,s:h.s*1.15,b:h.b*1.15,...(h.flat?{flat:h.flat+.018}:{})}),NOLEN],wv:['مموّج',1,h=>({...h,curl:.75,up:Math.min(1,h.up+.12)}),NOWAVE]};
/** more cuts from the first ones: B is {id:[name,price]} */
export function moreCuts(B){const o={};for(const k in B){o[k]=B[k];for(const v in V)if(!V[v][3].includes(k))o[k+'~'+v]=[`${B[k][0]} · ${V[v][0]}`,B[k][1]+V[v][1]]}return o}
export function growCuts(H){for(const k of Object.keys(H))for(const v in V)if(!V[v][3].includes(k))H[k+'~'+v]=V[v][2](H[k]);return H}
// parts: moustache, chin, spot under the lip, edge of the jaw, sideburns, cheeks, bridge from moustache to chin
const M=[['',0,''],['شنب',1,''],['شنب كثيف',1,'walrus'],['شنب مبروم',1,'handle']],C=[['',0,0],['ذقن',1,0],['نقطة تحت الشفة',0,1],['ذقن ونقطة',1,1]],J=[['',0],['خط الفك',1]],S=[['',0,0],['سوالف',1,0],['سوالف عريضة',1,1]];
export const PARTS={};{let n=0;for(const[mn,m,bf]of M)for(const[cn,c,s]of C)for(const[jn,j]of J)for(const[sn,b,k]of S){const L=[mn,cn,jn,sn].filter(Boolean);if(L.length<2)continue;PARTS['z'+(n++).toString(36)]={n:L.join(' + '),z:[m,c,s,j,b,k,m&&(c||j)&&!bf&&b?1:0],bf}}}
export const moreBeards=B=>({...B,...Object.fromEntries(Object.entries(PARTS).map(([k,q])=>[k,[q.n,2+(q.bf?1:0)+(q.z[3]?1:0)]]))});
// dyes: natural shades first, then henna and the bolder ones, each in four depths
const F=[['بني',[34,26,16]],['كستنائي',[46,24,13]],['بني عسلي',[62,40,18]],['بني رمادي',[54,46,40]],['حناء',[84,34,14]],['حناء غامقة',[62,22,14]],['نحاسي',[104,52,22]],['عنابي',[58,16,20]],['أشقر رملي',[122,96,60]],['أشقر عسلي',[136,98,48]],['رمادي',[104,102,98]],['فضي',[140,142,146]],['أسود مزرق',[24,28,38]],['قهوة',[42,28,20]],['زيتوني',[56,50,28]],['كراميل',[112,72,36]],['رمادي مزرق',[78,86,98]]],D=[['غامق جدًا',.42],['غامق',.62],['وسط غامق',.82],['وسط',1],['فاتح',1.3],['فاتح جدًا',1.62]],hx=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');
export const moreDyes=B=>[...B,...F.flatMap(([n,c])=>D.map(([d,k])=>['#'+c.map(v=>hx(v*k)).join(''),`${n} ${d}`]))];
