// Chat between players: what may be sent, what is starred out, and what never arrives. Pure functions, run on the server.
// Stricter than nothing and looser than the filter for names: "ميكانيكي", "إن شاء الله" or a pet dog are ordinary talk.
import {norm,LISTS} from '../names.js';
const NOT=['نعال','ابليس','شيطان','rapist','الله','رب','الرب','النبي','الرسول','محمدرسولالله','المدير','المشرف','الاداره','admin','moderator','owner','جنس','وسخ','gay','كس','خول','عير','زبر'];
const ONLY=['كس','خول','عير','زبر'];                                     // whole word or nothing: "خولة" is a name
const BEAST=['كلب','كلبه','حمار','حماره','حيوان','خنزير','وسخ'];          // rude only when said to somebody
const STEM=[...new Set([...LISTS.ANY,...LISTS.WORD])].filter(w=>!NOT.includes(w)&&!BEAST.includes(w));
const TAIL=['','ك','ي','ه','ها','كم','هم','ين','ات','s','ed','er','ing','y','ty'],one=s=>s.replace(/(.)\1+/g,'$1');
const FULL=new Map;for(const s of STEM)for(const t of TAIL)FULL.set(s+t,1);for(const s of ONLY)FULL.set(s,1);for(const w of['كسك','كسها','كسه','rapist'])FULL.set(w,1);
const LONG=new Set([...FULL.keys()].filter(w=>w.length>3).map(one));
const heads=w=>{const o=[w];for(const p of['وال','بال','ال','يا','ابو','بو','ابن','ولد'])if(w.startsWith(p)&&w.length>p.length+(p.length>1&&/بو|ابن|ولد|بال/.test(p)?3:1))o.push(w.slice(p.length));if(w.length>4&&'وفبل'.includes(w[0]))o.push(w.slice(1));return o};
const rude=raw=>{if(!/\p{L}/u.test(raw))return false;const w=norm(raw).replace(/[^\p{L}\p{N}]/gu,'').replace(/(.)\1{2,}/g,'$1');return heads(w).some(h=>FULL.has(h)||h.length>3&&LONG.has(one(h)))};
/** the message with every offensive word starred out, and how many there were */
export function clean(text){const parts=String(text).normalize('NFKC').split(/(\s+)/);let n=0;const star=i=>{if(parts[i]!=='***'){parts[i]='***';n++}};
  const at=parts.map((p,i)=>i).filter(i=>parts[i].trim()),plain=i=>norm(parts[i]).replace(/[^\p{L}\p{N}]/gu,'');
  const spelt=at.map(i=>plain(i).length===1&&/\p{L}/u.test(parts[i]));                 // one letter at a time
  for(let a=0;a<at.length;a++){if(!spelt[a])continue;let b=a;while(spelt[b+1])b++;if(b-a>=1){for(let i=a;i<=b;i++)for(let j=b;j>i;j--)if(parts[at[i]]!=='***'&&FULL.has(at.slice(i,j+1).map(plain).join(''))){for(let k=i;k<=j;k++)parts[at[k]]='***';n++}}a=b}
  at.forEach((i,k)=>{if(parts[i]==='***')return;if(rude(parts[i])||parts[i].split(/[^\p{L}\p{N}\p{M}@$]+/u).some(rude))return star(i);const w=plain(i),b=k?plain(at[k-1]):'';if(BEAST.includes(w.replace(/^(ال|يا)/,''))&&(w.startsWith('يا')||['يا','انت','انتي','انتو','you'].includes(b)))star(i)});
  return{text:parts.join(''),n}}
const NUM={صفر:0,زيرو:0,واحد:1,وحده:1,اثنين:2,ثنين:2,اثنان:2,ثلاثه:3,ثلاث:3,اربعه:4,اربع:4,خمسه:5,خمس:5,سته:6,ست:6,سبعه:7,سبع:7,ثمانيه:8,ثمان:8,ثمانه:8,تسعه:9,تسع:9,zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9};
const flat=t=>String(t).normalize('NFKC').toLowerCase().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[\u064b-\u065f\u0670\u0640\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
  .replace(/\p{L}+/gu,w=>{const k=w in NUM?w:w[0]==='و'&&w.slice(1)in NUM?w.slice(1):'';return k?` ${NUM[k]} `:w});
const priced=t=>t.replace(/\d[\d,.]*\s*(ر\.?\s?ع|ريال|الف|كيلو|كم|متر|دقيقه|دقايق|ساعه|نقطه|omr|km)(?!\p{L})/gu,' _ ').replace(/\b\d{1,2}:\d{2}\b/g,' _ ');
const digits=t=>Math.max(0,...(t.match(/\d(?:[^\p{L}\d_]{0,4}\d)*/gu)||[]).map(m=>m.replace(/\D/g,'').length));
const LINK=/https?:|www\.|[\w-]+\s?(?:\.|\bdot\b)\s?(?:com|net|org|om|me|io|gg|app|link|tv|co)\b|[\w.+-]+@[\w-]+|(?:^|\s)@\s?[\w.]{3,}|discord\.gg/i;
const APP=/(?<!\p{L})(?:ال|بال|في|لل|و)?(?:واتس\s?اب|واتساب|واتس|سناب\s?شات|سناب|انستقرام|انستغرام|انستا|تيليجرام|تلقرام|تليجرام|تيليقرام|ديسكورد|فيسبوك|ماسنجر|تيك\s?توك|تويتر|سكايب|ايمو)(?:ي|ك|ه)?(?!\p{L})|\b(?:whats\s?app|snap(?:chat)?|insta(?:gram)?|telegram|discord|facebook|messenger|tik\s?tok|twitter|skype)\b/iu;
const ASK=/(?<!\p{L})(?:رقمي|رقمك|ايميلي|ايميلك|بريدي|بريدك|جيميل|gmail|hotmail)(?!\p{L})|رقم\s?(?:ال)?(?:هاتف|تلفون|جوال|نقال|موبايل)|(?:كلمه السر|الرقم السري|باسوورد|password)/iu;
/** why a message is a way out of the game: number, link, app, ask; '' when it is fine. `before` = what the same player sent in the last minute */
export function contact(text,before=[]){const t=priced(flat(text));if(digits(t)>=8)return'number';if(LINK.test(t))return'link';if(APP.test(t))return'app';if(ASK.test(t))return'ask';
  const bare=m=>{const q=priced(flat(m));return/\d/.test(q)&&!/[\p{L}_]/u.test(q)?q.replace(/\D/g,''):null},last=bare(text);if(last){let all=last,k=1;for(let i=before.length-1;i>=0;i--){const d=bare(before[i]);if(!d)break;all=d+all;k++}if(k>1&&all.length>=8)return'number'}return''}
export const MAX=120;
/** one message from a player → what the others see and what it was. kind: 'ok' | 'word' (starred) | 'contact' (not delivered) | 'empty' */
export function check(text,before=[],more=[]){const t=String(text??'').replace(/[\u0000-\u001f\u007f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,MAX);if(!t)return{kind:'empty',text:''};const why=contact(t,before);if(why)return{kind:'contact',why,text:''};const c=clean(t);if(more.length){const M=more.map(w=>norm(w).replace(/[^\p{L}\p{N}]/gu,''));c.text=c.text.split(/(\s+)/).map(p=>{const w=norm(p).replace(/[^\p{L}\p{N}]/gu,'');if(p==='***'||!w||!heads(w).some(h=>M.includes(h)))return p;c.n++;return'***'}).join('')}return{kind:c.n?'word':'ok',text:c.text}}
