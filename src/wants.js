// «خاطره في»: three small things he feels like doing now, chosen from how his day is going. Doing one lifts his mood.
import {ITEMS} from './missions.js';
const cat=id=>ITEMS[id]?.[6]||'',HOT=/^(karak|qahwa|chaimasala)$/,SWEET=/^(halwa|halwas)$/;
// t what to do (turned to the feminine by speech.js), ev what counts, n how many times, ok whether it makes sense now
export const WANTS={
  hot:{t:'اشرب شي حار',ev:'eat',is:id=>HOT.test(id)||cat(id)==='ht',at:'cafe',ok:s=>s.hour<11||s.hour>16},cold:{t:'اشرب شي بارد',ev:'eat',is:id=>/^(juice|lemon|madafu|laban)$/.test(id)||cat(id)==='cd',at:'grocery',ok:s=>s.hour>=11&&s.hour<=17},
  fruit:{t:'جرّب فواكه من السوق',ev:'eat',is:id=>id==='fruit'||cat(id)==='fr',at:'market'},sweet:{t:'جرّب شي حلو',ev:'eat',is:id=>SWEET.test(id)||/^(hl|dz)$/.test(cat(id)),at:'halwa'},omani:{t:'جرّب أكل عماني',ev:'eat',is:id=>cat(id)==='om'||/^(shuwa|majboos|mishkak2|harees|arsia)$/.test(id),at:'omani',ok:s=>s.food<70},grill:{t:'جرّب مشاكيك',ev:'eat',is:id=>cat(id)==='gr'||/^(mlahm|mdajaj|mhabbar|mrubyan)$/.test(id),at:'grill',ok:s=>s.food<75},
  greet:{t:'سلّم على ثلاثة',ev:'greet',n:3},praise:{t:'قل كلمة حلوة لأحد',ev:'praise'},walk:{t:'امش 400 متر',ev:'walk',n:400},drive:{t:'سوق 3 كيلو',ev:'drive',n:3000},sea:{t:'شوف البحر',ev:'sea',ok:s=>s.night<.6},sit:{t:'اقعد في بيتك شوي',ev:'sit',at:'home'},rest:{t:'ارقد في بيتك',ev:'sleep',at:'home',ok:s=>s.energy<45},
  ball:{t:'العب مع حيوانك بالكرة',ev:'ball',ok:s=>s.pet},wash:{t:'اغسل موترك',ev:'wash',at:'wash'},gift:{t:'أهد أحد هدية',ev:'gift',ok:s=>s.know},buy:{t:'اشتر شي جديد للبيت',ev:'buy',at:'decor',ok:s=>s.money>120},wear:{t:'اشتر لبس جديد',ev:'wear',at:'mall',ok:s=>s.money>80},ride:{t:'سوق دراجة أو موتر سريع',ev:'fast',ok:s=>s.cars>1}};
export const cleanWants=L=>(Array.isArray(L)?L:[]).filter((q,i,A)=>q&&WANTS[q.k]&&A.findIndex(o=>o?.k===q.k)===i).slice(0,3).map(q=>({k:q.k,n:Math.max(0,+q.n||0)}));
/* A: {list():saved wants, now():{hour,night,food,energy,money,pet,know,cars}, done(k,want), rnd} */
export function createWants(A){let wait=0,old=[];const rnd=A.rnd||Math.random;
  const fill=()=>{const L=A.list(),s=A.now(),pool=Object.keys(WANTS).filter(k=>!L.some(q=>q.k===k)&&!old.includes(k)&&(!WANTS[k].ok||WANTS[k].ok(s)));if(pool.length)L.push({k:pool[Math.floor(rnd()*pool.length)],n:0})};
  return{did(ev,v=1){const L=A.list();for(let i=L.length-1;i>=0;i--){const q=L[i],w=WANTS[q.k];if(w.ev!==ev||w.is&&!w.is(v))continue;q.n+=w.is?1:+v||1;if(q.n>=(w.n||1)){L.splice(i,1);old=[q.k,...old].slice(0,6);wait=45;A.done(q.k,w)}}},
    step(dt){const L=A.list();if(L.length>=3)return;if((wait-=dt)<0){fill();wait=L.length<3?1:0}},
    drop(k){const L=A.list(),i=L.findIndex(q=>q.k===k);if(i>=0){L.splice(i,1);old=[k,...old].slice(0,6);wait=2}},
    view(f){return A.list().map(q=>{const w=WANTS[q.k];return{k:q.k,t:A.say?A.say(w.t,f):w.t,at:w.at,p:w.n?Math.min(1,q.n/w.n):0,n:w.n?`${Math.floor(q.n)} من ${w.n}`:''}})}}}
