// Small pure helpers shared by every module (no Three.js here, so tests can import them).
export const TAU=Math.PI*2;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const hyp=(x,z)=>Math.sqrt(x*x+z*z);
export const dist=(a,b)=>hyp(a.x-b.x,a.z-b.z);
export function rng(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)}
export function fbm(x,y,o=4){let a=.5,s=0,n=0;for(let i=0;i<o;i++){s+=a*noise(x,y);n+=a;a*=.5;x=x*2.03+17;y=y*2.03+9}return s/n}

// somebody knocked off his feet flies, bounces once and slides to a stop
export function thrown(p,dt){if(p.av===undefined||p.av===null)return;p.av-=13*dt;p.ay=(p.ay||0)+p.av*dt;if(p.ay<=0){p.ay=0;if(p.av<-3){p.av*=-.28;p.sp=(p.sp||5)*.5;p.kx*=.7;p.kz*=.7}else p.av=null}}

/** Arabic as people type it in a search box: hamza, taa marbuta, vowel marks and Arabic digits make no difference */
export const plainText=s=>String(s).toLowerCase().replace(/[\u064b-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g,' ').trim();
/** every word asked for is somewhere in the text */
export const found=(text,ask)=>{const t=plainText(text);return plainText(ask).split(' ').every(w=>t.includes(w.replace(/^ال(?=..)/,'')))};

/** a number with its word the way it is said: ساعة، ساعتين، 3 ساعات، 11 ساعة */
const WORD={min:['دقيقة','دقيقتين','دقايق'],hour:['ساعة','ساعتين','ساعات'],day:['يوم','يومين','أيام'],room:['غرفة','غرفتين','غرف'],pay:['قسط','قسطين','أقساط'],trip:['مشوار','مشوارين','مشاوير'],piece:['قطعة','قطعتين','قطع'],player:['لاعب','لاعبين','لاعبين'],year:['سنة','سنتين','سنين'],race:['سباق','سباقين','سباقات'],mission:['مهمة','مهمتين','مهمات'],point:['نقطة','نقطتين','نقاط']};
export const count=(n,w)=>{const[a,b,c]=WORD[w];n=Math.round(n*10)/10;return n===1?a:n===2?b:n>=3&&n<=10&&n%1===0?n+' '+c:n+' '+a};
