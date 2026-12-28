// Attention between the player and the people around: heads turn to whoever is near, faces soften, and a greeting is answered in kind.
import {clamp,damp,angDiff,hyp} from './util.js';
/** whom to look at: the nearest one in front, a speaker first. Returns the turn of the head in radians, or null */
export function gaze(P,list,far=4.6){let best=null,bd=1e9;for(const p of list){if(!p||p===P||p.down>0||p.root?.visible===false)continue;const dx=p.x-P.x,dz=p.z-P.z,d=hyp(dx,dz);if(d<.3||d>far||Math.abs((p.y||0)-(P.y||0))>1.6)continue;const a=angDiff(Math.atan2(dx,dz),P.h);if(Math.abs(a)>1.75)continue;const w=d+Math.abs(a)*1.2-(p.talk>0||p.pose==='talk'?3:0)-(P.eyes===p?.8:0);if(w<bd){bd=w;best={p,a,d}}}return best}
/** how somebody answers a greeting: men wave, lay a hand on the chest or nod; women nod or smile */
export const reply=(fem,r=Math.random())=>fem?(r<.6?'nod':'hear'):r<.42?'salam':r<.76?'wave':'nod';
export const HI={m:['وعليكم السلام','هلا والله','حيّاك الله','مرحبا بك','يا مرحبا'],f:['وعليكم السلام','مرحبا','هلا','حيّاك الله']};
export function createAttend(P){let t=0,seen=null;return{
  /** peds: the people of the street; net: bodies of the other players */
  step(dt,peds,net=[]){const quiet=P.car||P.down>0||(P.v||0)>3.4||P.act;if((t-=dt)<0){t=.18;seen=quiet?null:gaze(P,net)||gaze(P,peds);P.eyes=seen?.p||null}
    const p=P.eyes&&!quiet?P.eyes:null,a=p?angDiff(Math.atan2(p.x-P.x,p.z-P.z),P.h):0;P.look=damp(P.look||0,p&&Math.abs(a)<1.9?clamp(a,-1.05,1.05):0,5,dt);
    P.smile=p&&(p.talk>0||hyp(p.x-P.x,p.z-P.z)<2.6)?.7:0;
    // the body turns to the one it speaks to instead of jumping there
    if(P.toward){const q=P.toward;if(quiet||(q.t-=dt)<=0||(P.v||0)>.4)P.toward=null;else P.h+=angDiff(q.h,P.h)*Math.min(1,dt*8)}
    for(const q of net){if(!q.root.visible)continue;const g=(q.look||0),b=gaze(q,quiet?peds:[P,...net]);q.look=damp(g,b?clamp(b.a,-1.05,1.05):0,5,dt);q.smile=b&&b.d<3?.6:0}}}}
