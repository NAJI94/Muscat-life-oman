// What the owner of the game can turn for everyone at once: pay, fines, petrol and a notice. Kept in one small public record (cfg/main);
// without it, or without a connection, all is as it always was.
export const RULES0={earn:1,fine:1,fuel:1,until:0,season:'',note:'',nid:''};
const lim=(v,a,b)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):1;
export function cleanRules(o,now=Date.now()){const r={...RULES0};if(!o||typeof o!=='object')return r;const u=Number.isFinite(o.until)?o.until:0;r.until=u;if(!u||u>now){r.earn=lim(o.earn,.5,3);r.fine=lim(o.fine,0,3);r.fuel=lim(o.fuel,.25,3)}
  if(['off','ramadan','eid','national'].includes(o.season))r.season=o.season;
  if(typeof o.note==='string'&&typeof o.nid==='string'&&o.note.trim()&&o.nid){r.note=o.note.trim().slice(0,300);r.nid=o.nid.slice(0,24)}return r}
/** how hard a blow was, by the speed in metres a second: what it is called and what it costs */
const PERSON=[[8.4,'إصابة خفيفة',80],[16.7,'إصابة متوسطة',150],[27.8,'إصابة قوية',350],[1e9,'إصابة خطيرة',700]],CAR=[[12,'خفيف',60],[20,'قوي',140],[1e9,'عنيف',300]];
export const blow=(k,v)=>{const[,n,c]=(k==='person'?PERSON:CAR).find(q=>v<q[0]);return[`${k==='person'?'دعم شخص':'صدم موتر'}، ${n}`,c]};
