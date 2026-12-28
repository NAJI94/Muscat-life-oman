// Hair and beard as they grow, and what each tool of the bathroom does to them. Plain data and sums: no Three.js, no page.
// Lengths are millimetres on top, over the forehead, at the sides and at the back.
import {SOFT} from './hairdos.js';
import {clamp} from './util.js';
// a day of the game lasts twenty minutes: hair gains a little under a millimetre in it, a beard shows after half a day, is full after ten and long after a month
export const HAIRMAX=60,grown=d=>Math.min(HAIRMAX,Math.max(0,d||0)*.9);
/** in steps, so that the body is only drawn anew when a difference shows */
export const step=mm=>mm<12?Math.round(mm/1.5)*1.5:Math.round(mm/3)*3;
export const beardMM=d=>Math.max(0,d||0)*.8;
const line=(L,d)=>{if(d<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(d<=L[i][0]){const[p,q]=L[i-1],[r,s]=L[i];return q+(s-q)*(d-p)/(r-p)}return L[L.length-1][1]};
/** how full (b) and how long (l) a beard of so many days is */
export const beardOf=d=>d<.35?{b:0,l:0}:{b:Math.round(line([[.35,.3],[1.2,.3],[1.5,.4],[3,.5],[6,.7],[10,.88],[16,1.08],[24,1.25]],d)*10)/10,l:Math.round(line([[8,0],[14,.6],[21,1],[32,1.5]],d)*5)/5};
export const beardName=d=>d<.35?'حليقة':d<2?'خفيفة':d<7?'قصيرة':d<16?'متوسطة':'طويلة';
/** the first cuts of folk.js, in millimetres */
const mm=h=>[h.t,h.f,h.s,h.b].map(v=>v*1000);
export const lens=(q,HAIR)=>{const h=q.hz?.length===4?q.hz:SOFT[q.id]?(s=>[s.t,s.f,Math.max(s.s,s.base.s),Math.max(s.b,s.base.b)].map(v=>v*1000))(SOFT[q.id][2]):mm(HAIR[q.id]||HAIR.crop),g=grown(q.days);return h.map((v,i)=>v+g*(i<2?1:.9))};
const G=[[1,3],[2,6],[3,10],[4,13],[5,16],[6,19],[8,25]];
/** tools of the bathroom: for each what it does to the hair and to the beard. [id, name, what it says below] */
export const TOOLS={
  clip:{n:'الماكينة',hair:[...G.map(([n,v])=>['a'+v,`الكل رقم\u00a0${n}`,`${v} ملم`]),['s1','الجوانب على الجلد','تدريج'],['s3','الجوانب رقم\u00a01','3 ملم'],['s6','الجوانب رقم\u00a02','6 ملم'],['s10','الجوانب رقم\u00a03','10 ملم']],beard:[['g.6','رقم صفر','شعرة خفيفة'],['g1.6','رقم 1','2 ملم'],['g4','رقم 2','3 ملم'],['g7','رقم 3','6 ملم'],['g11','رقم 4','9 ملم'],['g16','رقم 5','13 ملم']]},
  razor:{n:'الموس',hair:[['bald','حلاقة الراس كامل','على الجلد'],['s0','الجوانب والرقبة','على الجلد']],beard:[['none','حلاقة الوجه كامل','وجه نظيف'],['line','تحديد الخدود','خط رفيع'],['must','خلّ الشنب بس','والباقي حليق'],['goat','خلّ السكسوكة','والباقي حليق'],['sunna','شيل الشنب بس','واللحية تبقى'],['strap','خلّ حزام الفك','والباقي حليق'],['chin','خلّ الذقن بس','والباقي حليق'],['burns','خلّ السوالف بس','والباقي حليق']]},
  sciss:{n:'المقص',hair:[['x.9','الأطراف بس','عُشر الطول'],['x.75','تخفيف ربع','من كل مكان'],['x.5','نص الطول','من كل مكان'],['f.6','الغرّة قدّام','أقصر بشوي'],['b.6','ورا عند الرقبة','أقصر بشوي']],beard:[['x.85','تهذيب الأطراف','تبقى طويلة'],['x.65','تخفيف ثلث','أرتب'],['x.4','نص الطول وأكثر','قصيرة']]}};
/** the hair after one tool: {id,hz,days} -> the same, or null when there is nothing to take off */
export function cutHair(q,op,HAIR){if(!op||op==='?')return null;const L=lens(q,HAIR),k=op[0],v=+op.slice(1);let id=q.id,o=[...L];if(op==='bald')return q.id==='bald'&&grown(q.days)<1?null:{id:'bald',hz:[],days:0};
  if(k==='a')o=L.map(x=>Math.min(x,v));else if(k==='s')o=[L[0],L[1],Math.min(L[2],v),Math.min(L[3],v)];else if(k==='x')o=L.map(x=>x*v);else if(k==='f')o[1]*=v;else if(k==='b')o[3]*=v;
  if(o.every((x,i)=>L[i]-x<.7))return null;
  // a combed cut that has become short is a plain short one
  if(Math.max(o[0],o[1])<=26&&(SOFT[id]||HAIR[id]?.t>.03))id='crop';return{id,hz:o.map(x=>Math.round(clamp(x,0,240)*10)/10),days:0}}
/** the beard after one tool: {bs,days} */
const FROM={none:1,line:['full'],must:['full','goat','line','walrus','handle'],goat:['full'],sunna:['full','line'],strap:['full','line','sunna'],chin:['full','goat','sunna'],burns:['full','line','strap']};
export function cutBeard(q,op){if(!(q.days>=.35)||!op||op==='?')return null;const k=op[0],v=+op.slice(1);if(op==='none')return{bs:'full',days:0};if(FROM[op])return FROM[op].includes(q.bs)&&q.days>=.8?{bs:op,days:q.days}:null;const d=k==='g'?Math.min(q.days,v):q.days*v;return q.days-d<.25||k==='x'&&q.days<4?null:{bs:q.bs,days:Math.round(d*100)/100}}
