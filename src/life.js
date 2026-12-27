// Body, needs, shifts and income. Pure state functions: no rendering, no DOM.
import {clamp,count} from './util.js';
import {RANKS,JOBS,SHOPS,DEGREES} from './missions.js';
export const BODY0={health:100,food:78,water:74,energy:85,fit:22,fat:42,beard:2,day:1,str:18,hair:2,clean:80,mood:60};
const c=v=>clamp(v,0,100);
// h = game hours elapsed, effort = 0 rest, 1 walk, 2 run
export function live(b,h,effort){b.food=c(b.food-h*(2.3+effort*.9));b.water=c(b.water-h*(3+effort*1.6));b.energy=c(b.energy-h*(2.2+effort*1.5));b.beard+=h/24;b.hair+=h/24;b.clean=c(b.clean-h*(.9+effort*1.3));
  b.fit=c(b.fit+(effort>1?h*2.6:effort?h*.35:-h*.07));b.fat=c(b.fat-(effort>1?h*1.5:effort*h*.22)-(b.food<15?h*.4:0));
  const bad=(b.food<=0?1:0)+(b.water<=0?1.6:0);b.health=c(b.health+(bad?-bad*h*7:b.food>35&&b.water>35?h*5:0));return b}
export function consume(b,e){for(const k in e)b[k]=c(b[k]+e[k]);return b}
export const runSpeed=b=>(4.7+b.fit*.022-Math.max(0,b.fat-55)*.012)*(b.energy<12?.72:1);
// spirits: a fine home, company, food in the stomach and a wash lift them; hunger, dirt and tiredness pull them down
export const moodGoal=(b,o={})=>c(46+(o.home?6+(o.comfort||0)*.26:0)+(o.pal?20:0)+(o.pet?8:0)+(b.food<20?-18:4)+(b.water<20?-14:3)+(b.energy<20?-16:4)+(b.clean<25?-14:b.clean>70?6:0));
export const moodStep=(b,h,o)=>{const g=moodGoal(b,o),m=b.mood??60;b.mood=c(m+(g-m)*(1-Math.exp(-h*(g>m?.9:.22))));return b};
export const moodName=v=>v>=80?'رايق على الآخر':v>=62?'مبسوط':v>=42?'عادي':v>=25?'متضايق شوي':'مزاجك مش زين';
export const stamina=b=>(5+b.fit*.16)*(.92+((b.mood??60)-60)*.002+.08);
// how the body looks and moves: fatness from -1 (very thin) to 1, muscle, and the way of walking
export const shape=b=>({fat:Math.round(clamp((b.fat-42)/(b.fat>42?46:34)-(b.food<12?.3:0),-1,1)*4)/4,mus:Math.round(clamp((b.str-25)/65,0,1)*3)/3});
export const worn=b=>b.health<35||b.clean<18||b.energy<9||b.food<6||b.water<6;
export const gait=b=>{const weak=b.health<30||b.food<5||b.water<5,tired=b.energy<14;return{slouch:weak?1:tired?.7:b.clean<10?.35:0,heavy:b.fat>78?1:0,limp:b.health<22?1:0,k:(weak?.62:tired?.78:1)*(b.fat>78?.85:1)*(b.fat<8?.88:1)}};
/* belongings: what is carried */
// what fits in the bag: fifty things, and fifty more each time it is made bigger; every step costs fifty riyals more than the last
export const BAG=50,BAGTOP=9,bagSize=n=>BAG*(1+(n||0)),bagPrice=n=>50*((n||0)+1),bagCount=bag=>Object.values(bag).reduce((a,n)=>a+n,0);
export function addItem(bag,id,max=BAG){if(bagCount(bag)>=max)return false;bag[id]=(bag[id]||0)+1;return true}
export function useItem(bag,id){if(!bag[id])return false;if(--bag[id]<=0)delete bag[id];return true}
/* fines and debts to the city */
export const debtTotal=d=>d.reduce((a,x)=>a+x.c,0);
export function addDebt(S,w,cost){const o=S.debts.find(x=>x.w===w&&x.d===S.body.day);if(o){o.c+=cost;o.n++}else S.debts.unshift({w,c:cost,n:1,d:S.body.day});S.debts=S.debts.slice(0,20)}
// unpaid for more than three days: a tenth is added once, and the police start asking
export function ageDebts(S){let late=0;for(const x of S.debts)if(S.body.day-x.d>3&&!x.l){x.l=1;x.c=Math.round(x.c*1.1);late++}return late}
/* tuning: level 0-3 of each part */
// thousandths gained with each stage: speed, pull, brakes, grip, sand
export const GAIN={eng:[50,100],brk:[0,0,90],tyre:[0,0,0,60,50],turbo:[14,28],intake:[3,8],ecu:[8,12],cool:[4,6],fuel:[4,10],cam:[12,6],spark:[2,5],gear:[4,16],clutch:[0,12],diff:[0,8,0,8,8],shaft:[3,8],pads:[0,0,18],lines:[0,0,10],discs:[0,0,16],bars:[0,0,0,10],bush:[0,0,3,6],brace:[0,0,0,8],light:[6,14,10,6],aero:[12,0,0,8],sand:[0,0,0,0,28],seat:[0,0,4,5]};
export const tuned=(t,m={})=>{const s=[0,0,0,0,0];for(const k in GAIN)if(m[k])GAIN[k].forEach((v,i)=>s[i]+=v*m[k]/1000);return{...t,vmax:t.vmax*(1+s[0]),acc:t.acc*(1+s[1]),brake:t.brake*(1+s[2]),grip:t.grip*(1+s[3]),off:Math.min(1.2,t.off*(1+s[4]))}};
export const beardStage=b=>b.beard<.35?0:b.beard<1.2?.5:b.beard<7?1:b.beard<18?2:3;
export const rank=h=>{let r=0;RANKS.forEach((x,i)=>{if(h>=x[0])r=i});return r};
// shifts use the wall clock, so they keep running while the game is closed
export const SHIFTS=[[10,'10 دقائق'],[60,'ساعة'],[240,'4 ساعات'],[480,'8 ساعات']];
export function startShift(id,min,hours,now){return{id,start:now,end:now+min*60000,rate:JOBS[id].pay*RANKS[rank(hours||0)][2]}}
export const startStudy=(deg,min,now)=>({id:'study:'+deg,start:now,end:now+min*60000,rate:0});
export const validJob=j=>!!j&&(JOBS[j.id]||DEGREES[String(j.id).split(':')[1]])&&j.end>j.start&&j.end-j.start<=48e6&&j.rate>=0&&j.rate<4000;
export const rankName=(id,h)=>JOBS[id].ranks?.[rank(h)]||RANKS[rank(h)][1];
// why a job is still closed, or '' when the player may start
export function jobLock(id,S){const j=JOBS[id];if(j.deg&&!(j.alt?S.degs.length:S.degs.includes(j.deg)))return`يحتاج ${j.alt?'أي شهادة من الكلية':DEGREES[j.deg].name}`;if(j.xp&&(S.hours[j.xp[0]]||0)<j.xp[1])return`يحتاج خبرة ${count(j.xp[1],'hour')}: ${JOBS[j.xp[0]].role}`;if(j.fit&&S.body.fit<j.fit)return`يحتاج لياقة ${j.fit} (عندك ${Math.round(S.body.fit)})`;return''}
export function shiftPay(s,now){const total=(s.end-s.start)/3600000,done=clamp((now-s.start)/3600000,0,total),full=now>=s.end;return{hours:done,full,left:Math.max(0,s.end-now),pay:Math.round(done*s.rate*(full?1+(total>=8?.2:total>=4?.1:0):.8))}}
export const shopRate=(id,l)=>Math.round(SHOPS[id].rate*(1+.6*(l-1)));
export const income=shops=>Object.entries(shops).reduce((a,[k,l])=>a+shopRate(k,l),0);
// away: shops keep trading at a quarter pace, for at most eight hours
export const awayIncome=(shops,ms)=>Math.floor(income(shops)*Math.min(480,Math.max(0,ms)/60000)*.25);
export const borrowRate=t=>Math.max(1,Math.round((t.price||900)/450));
export const ownerPrice=(t,hp,rep)=>Math.round((t.price||400)*(.78-Math.min(.13,rep*.004))*(.55+.45*hp/100)/10)*10;
