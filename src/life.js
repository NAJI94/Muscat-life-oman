// Body, needs, shifts and income. Pure state functions: no rendering, no DOM.
import {clamp} from './util.js';
import {RANKS,JOBS,SHOPS,DEGREES} from './missions.js';
export const BODY0={health:100,food:78,water:74,energy:85,fit:22,fat:42,beard:2,day:1};
const c=v=>clamp(v,0,100);
// h = game hours elapsed, effort = 0 rest, 1 walk, 2 run
export function live(b,h,effort){b.food=c(b.food-h*(2.3+effort*.9));b.water=c(b.water-h*(3+effort*1.6));b.energy=c(b.energy-h*(2.2+effort*1.5));b.beard+=h/24;
  b.fit=c(b.fit+(effort>1?h*2.6:effort?h*.35:-h*.07));b.fat=c(b.fat-(effort>1?h*1.5:effort*h*.22)-(b.food<15?h*.4:0));
  const bad=(b.food<=0?1:0)+(b.water<=0?1.6:0);b.health=c(b.health+(bad?-bad*h*7:b.food>35&&b.water>35?h*5:0));return b}
export function consume(b,e){for(const k in e)b[k]=c(b[k]+e[k]);return b}
export const runSpeed=b=>(4.7+b.fit*.022-Math.max(0,b.fat-55)*.012)*(b.energy<12?.72:1);
export const stamina=b=>5+b.fit*.16;
export const girth=b=>.93+b.fat*.0026+b.fit*.0004;
export const beardStage=b=>b.beard<1.2?0:b.beard<7?1:2;
export const rank=h=>{let r=0;RANKS.forEach((x,i)=>{if(h>=x[0])r=i});return r};
// shifts use the wall clock, so they keep running while the game is closed
export const SHIFTS=[[10,'10 دقائق'],[60,'ساعة'],[240,'4 ساعات'],[480,'8 ساعات']];
export function startShift(id,min,hours,now){return{id,start:now,end:now+min*60000,rate:JOBS[id].pay*RANKS[rank(hours||0)][2]}}
export const startStudy=(deg,min,now)=>({id:'study:'+deg,start:now,end:now+min*60000,rate:0});
export const validJob=j=>!!j&&(JOBS[j.id]||DEGREES[String(j.id).split(':')[1]])&&j.end>j.start&&j.end-j.start<=48e6&&j.rate>=0&&j.rate<4000;
export const rankName=(id,h)=>JOBS[id].ranks?.[rank(h)]||RANKS[rank(h)][1];
// why a job is still closed, or '' when the player may start
export function jobLock(id,S){const j=JOBS[id];if(j.deg&&!(j.alt?S.degs.length:S.degs.includes(j.deg)))return`يحتاج ${j.alt?'أي شهادة من الكلية':DEGREES[j.deg].name}`;if(j.xp&&(S.hours[j.xp[0]]||0)<j.xp[1])return`يحتاج خبرة ${j.xp[1]} ساعة: ${JOBS[j.xp[0]].role}`;if(j.fit&&S.body.fit<j.fit)return`يحتاج لياقة ${j.fit}، ولياقتك ${Math.round(S.body.fit)}`;return''}
export function shiftPay(s,now){const total=(s.end-s.start)/3600000,done=clamp((now-s.start)/3600000,0,total),full=now>=s.end;return{hours:done,full,left:Math.max(0,s.end-now),pay:Math.round(done*s.rate*(full?1+(total>=8?.2:total>=4?.1:0):.8))}}
export const shopRate=(id,l)=>Math.round(SHOPS[id].rate*(1+.6*(l-1)));
export const income=shops=>Object.entries(shops).reduce((a,[k,l])=>a+shopRate(k,l),0);
// away: shops keep trading at a quarter pace, for at most eight hours
export const awayIncome=(shops,ms)=>Math.floor(income(shops)*Math.min(480,Math.max(0,ms)/60000)*.25);
export const borrowRate=t=>Math.max(1,Math.round((t.price||900)/450));
export const ownerPrice=(t,hp,rep)=>Math.round((t.price||400)*(.78-Math.min(.13,rep*.004))*(.55+.45*hp/100)/10)*10;
