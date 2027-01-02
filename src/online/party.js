// Races and missions for a few players together. The room keeps one record for each and decides alone who was where; the game only draws it.
import {SPOTS} from './jobs.js';
export const KINDS={race:{n:'سباق',race:1,min:2,max:8,d:'أربع نقاط على الخريطة، والأول يفوز'},split:{n:'اجمعوا الطلبيات',min:2,max:3,d:'توزّعوا على الأماكن، وبعدها تجمّعوا'},convoy:{n:'القافلة',min:2,max:3,d:'توصلون كل مكان مع بعض'},relay:{n:'من يد ليد',min:2,max:3,d:'كل واحد يوصّل للي بعده'},
  // fixed ways: always the same places, so that the best time means something. Numbers are places in SPOTS
  loop:{n:'لفة الموالح',race:1,min:2,max:8,meet:0,pts:[6,8,13,3,0],d:'من الحصن وترجع له'},sea:{n:'خط البحر',race:1,min:2,max:8,meet:19,pts:[34,70,32,80],d:'من مرسى الموج، على طول البحر'},long:{n:'المشوار الطويل',race:1,min:2,max:8,meet:14,pts:[17,18,72,73],d:'من سيتي سنتر إلى محطة الفروسية'},
  wed:{n:'موكب العرس',as:'convoy',min:2,max:8,meet:77,pts:[0,3,2],d:'من الجامع، وصورة عند الحصن، ولين الفندق مع بعض'}};
const as=g=>KINDS[g.kind].as||g.kind;
export const raced=k=>!!KINDS[k]?.race;
export const NEAR=45,PASS=28,QUICK=70,MEET=900000,RUN=1500000,WAIT=120000,SET=6000;   // metres and milliseconds; QUICK = metres a second nobody can beat
const at=(p,i)=>Math.hypot(p[1]-SPOTS[i][1],p[3]-SPOTS[i][2]),gap=(a,b)=>Math.hypot(SPOTS[a][1]-SPOTS[b][1],SPOTS[a][2]-SPOTS[b][2]);
export function open(kind,uid,p,now,rnd=Math.random,id=Math.floor(rnd()*1e9)){if(!Object.hasOwn(KINDS,kind)||!p)return null;const L=SPOTS.map((s,i)=>[at(p,i),i]).sort((a,b)=>a[0]-b[0]);return{id,kind,host:uid,who:[uid],st:'open',meet:KINDS[kind].meet??L[0][1],pts:[],k:0,done:[],n:{},leg:{},res:[],start:0,end:now+MEET}}
/** a line of places, each a drive from the one before */
export function chain(from,n,rnd=Math.random){const o=[],used=new Set([from]);let a=from;for(let i=0;i<n;i++){const M=SPOTS.map((s,j)=>j).filter(j=>!used.has(j)),L=M.filter(j=>{const d=gap(a,j);return d>380&&d<1700}),b=L.length?L[Math.floor(rnd()*L.length)]:M.sort((x,y)=>gap(a,x)-gap(a,y))[0];o.push(b);used.add(b);a=b}return o}
export function join(g,uid){if(g.st!=='open')return'began';if(g.who.length>=KINDS[g.kind].max)return'full';if(!g.who.includes(uid))g.who.push(uid);return''}
export function begin(g,uid,now,rnd=Math.random){if(g.host!==uid||g.st!=='open')return'no';const n=g.who.length;if(n<KINDS[g.kind].min)return'few';g.st='meet';g.end=now+MEET;g.pts=KINDS[g.kind].pts?.slice()||chain(g.meet,raced(g.kind)?4:g.kind==='split'?2*n+1:as(g)==='convoy'?3:n+1,rnd);g.done=g.pts.map(()=>0);g.crew=n;return''}
/** he goes. true: nothing is left of it */
export function leave(g,uid){g.who=g.who.filter(u=>u!==uid);if(g.host===uid)g.host=g.who[0]||'';return!g.who.length||g.st!=='open'&&!raced(g.kind)&&g.who.length<2||g.st==='meet'&&g.who.length<2}
export const road=g=>g.pts.reduce((a,b,i)=>a+gap(i?g.pts[i-1]:g.meet,b),0);
/** each one's pay. Winning a race pays twice what the way is worth, a mission done together one and a half times */
export function prize(g,uid){const base=20+Math.min(road(g),9000)*.012;if(!raced(g.kind))return Math.round(base*1.5);const i=g.res.indexOf(uid);return i<0?0:Math.round(base*([2,1.4,1.1][i]||.8))}
/** a report of where one of them is. '' nothing new, 'move' tell the others, 'end' it is done, 'late' the time is over */
export function track(g,uid,P,now){const p=P(uid);if(!p||!g.who.includes(uid))return'';if(g.st==='open')return now>g.end?'late':'';
  if(g.st==='meet'){if(now>g.end)return'late';if(!g.who.every(u=>{const q=P(u);return q&&at(q,g.meet)<NEAR&&Math.abs(q[5])<4}))return'';g.st='run';g.start=now+SET;g.end=now+SET+RUN;for(const u of g.who)g.leg[u]=[SPOTS[g.meet][1],SPOTS[g.meet][2],g.start];return'move'}
  if(now<g.start)return'';if(now>g.end||raced(g.kind)&&g.first&&now>g.first+WAIT)return g.res.length?'end':'late';
  const there=(u,i,r=NEAR)=>{const q=P(u);if(!q||at(q,i)>r)return false;const l=g.leg[u];return Math.hypot(l[0]-q[1],l[1]-q[3])/Math.max(.001,(now-l[2])/1000)<=QUICK},mark=(u,i)=>{g.leg[u]=[SPOTS[i][1],SPOTS[i][2],now]};
  if(raced(g.kind)){const i=g.n[uid]||0;if(i>=g.pts.length||!there(uid,g.pts[i],PASS))return'';mark(uid,g.pts[i]);g.n[uid]=i+1;if(i+1===g.pts.length){g.res.push(uid);(g.ms??={})[uid]=now-g.start;g.first??=now;if(g.who.every(u=>g.res.includes(u)))return'end'}return'move'}
  if(as(g)==='convoy'){if(!g.who.every(u=>there(u,g.pts[g.k])))return'';for(const u of g.who)mark(u,g.pts[g.k]);return++g.k===g.pts.length?'end':'move'}
  if(g.kind==='relay'){const n=g.who.length,L=g.pts.length-1,a=g.who[Math.max(0,g.k-1)%n],b=g.who[g.k%n],need=g.k===0||g.k===L?[a]:[a,b];if(!need.every(u=>there(u,g.pts[g.k])))return'';for(const u of need)mark(u,g.pts[g.k]);return g.k++===L?'end':'move'}
  const F=g.pts.length-1;let ch='';for(let i=0;i<F;i++)if(!g.done[i]&&there(uid,g.pts[i])){g.done[i]=1;mark(uid,g.pts[i]);ch='move'}if(g.done.slice(0,F).every(Boolean)&&g.who.every(u=>there(u,g.pts[F])))return'end';return ch}
/** where he should go now and what it is called; p = his place, to choose the nearest of several */
export function aim(g,uid,p){if(g.st==='open')return null;if(g.st==='meet')return{i:g.meet,t:'تجمّعوا هني'};
  if(raced(g.kind)){const i=g.n[uid]||0;return i<g.pts.length?{i:g.pts[i],t:`النقطة ${i+1} من ${g.pts.length}`}:null}
  if(as(g)==='convoy')return{i:g.pts[g.k],t:`مع بعض · ${g.k+1} من ${g.pts.length}`};
  if(g.kind==='relay'){const n=g.who.length,L=g.pts.length-1,me=g.who.indexOf(uid),a=Math.max(0,g.k-1)%n;if(me===a)return{i:g.pts[g.k],t:g.k===0?'استلم الأمانة':g.k===L?'وصّل الأمانة':'سلّمها للي بعدك'};/* the others wait where their turn comes */const w=me>a&&me<=L-1?me:-1;return w>0?{i:g.pts[w],t:'انتظر دورك هني'}:{i:g.pts[L],t:'دورك خلص، لاقهم هني'}}
  const F=g.pts.length-1,L=g.pts.map((s,i)=>i).filter(i=>i<F&&!g.done[i]);if(!L.length)return{i:g.pts[F],t:'تجمّعوا هني'};L.sort((a,b)=>at(p,g.pts[a])-at(p,g.pts[b]));return{i:g.pts[L[0]],t:`باقي ${L.length} من ${F}`}}
export const show=g=>({id:g.id,kind:g.kind,host:g.host,who:g.who,st:g.st,meet:g.meet,pts:g.pts,k:g.k,done:g.done,n:g.n,start:g.start,end:g.end,res:g.res});
