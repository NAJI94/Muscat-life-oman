// The film camera for rides: a handful of shots that a cameraman would take of a moving car. Each one is tried before it is used, and left as soon as a wall comes in between.
import {hyp,clamp,damp,angDiff,lerp} from './util.js';
const R=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0];
/** height: tallest thing at a place · solid: is there a wall, post or trunk within r (.55 m unless told) · deck: road surface under y */
export function createFilm({camera,height,solid,deck}){
  let c=null,S=null,h=0,t=0,bad=0,last='',cut=0;const eye={x:0,y:0,z:0},to={x:0,y:0,z:0};
  const clear=(a,b,m=.25)=>{const d=hyp(b.x-a.x,b.z-a.z),n=Math.ceil(d/1.1);for(let i=0;i<n-1;i++){const k=i/n;if(k*d<d-1.7&&d<45&&solid(lerp(a.x,b.x,k),lerp(a.z,b.z,k),lerp(a.y,b.y,k),.12))return false;if(height(lerp(a.x,b.x,k),lerp(a.z,b.z,k))>lerp(a.y,b.y,k)-m)return false}return true};
  const free=p=>height(p.x,p.z)<p.y-.35&&!solid(p.x,p.z,p.y);
  // right, up and forward of the car, seen from its smoothed heading
  const rel=(r,u,f)=>{const s=c.s,sn=Math.sin(h),cs=Math.cos(h);return{x:s.x-cs*r+sn*f,y:(c.y||0)+u,z:s.z+sn*r+cs*f}};
  const mid=(u=.75,f=0)=>rel(0,u*(c.t.roof||1.5)/1.45,f),size=()=>Math.max(1,c.t.L/4.7);
  const KIND={
    // beside and a little ahead, sliding slowly along the car
    side(){const q=any([1,-1]),d=R(4.6,6.4)*size(),a=R(-2,3.5),b=a+R(-3,3),y=R(.75,1.7),T=R(6,9);return{T,fov:46,at:k=>[rel(q*d,y+k*.3,lerp(a,b,k)),mid(.62,.3)]}},
    // from the front, looking back at the bonnet and the road behind
    front(){const q=any([1,-1]),d=R(6.5,9)*size(),y=R(.7,1.5),T=R(6,8.5);return{T,fov:44,at:k=>[rel(q*lerp(1.2,3.4,k),y,d),mid(.65,0)]}},
    // low behind a rear wheel
    wheel(){const q=any([1,-1]),T=R(4,5.5);return{T,fov:52,at:k=>[rel(q*(c.t.W/2+1.1),.62,-c.t.L*.5-lerp(1.6,.4,k)),rel(q*c.t.W*.3,.7,c.t.L*.7)]}},
    // over the bonnet, what the driver sees
    road(){const T=R(5,7);return{T,fov:58,at:()=>[rel(0,(c.t.hood||1)+.42,(c.t.A??c.t.L*.12)+.35),rel(0,.5,30)]}},
    // a drone that climbs or comes down behind
    drone(){const a=R(9,14),b=R(16,30),up=Math.random()<.5,w=R(-.6,.6),T=R(8,11);return{T,fov:50,at:k=>{const y=up?lerp(a,b,k):lerp(b,a,k),d=y*1.05+4;return[rel(Math.sin(w+k*.5)*d,y,-Math.cos(w+k*.5)*d),mid(.5,7)]}}},
    // turns round the car
    orbit(){const a0=R(0,6.28),s=any([1,-1])*R(.12,.2),d=R(6.2,8)*size(),y=R(1.3,3),T=R(8,11);return{T,fov:48,at:(k,q)=>[rel(Math.sin(a0+s*q)*d,y,Math.cos(a0+s*q)*d),mid(.62)]}},
    // stands at the roadside: the car comes, passes and goes
    stand(){const r=c.route;if(!r||c.v<3.5)return null;const f=c.v*R(2.4,3.6)+10,p=r.at(r.s+f),q=r.at(r.s+f+1.5),l=hyp(q[0]-p[0],q[1]-p[1])||1,ux=(q[0]-p[0])/l,uz=(q[1]-p[1])/l;for(const sd of Math.random()<.6?[1,-1]:[-1,1])for(const o of[R(4.5,6),R(7,9),3.4]){const e={x:p[0]-uz*o*sd,y:0,z:p[1]+ux*o*sd};e.y=deck(e.x,e.z,c.y||0)+R(.8,2.6);if(!free(e)||[-24,-12,0,10].some(k=>{const w=r.at(Math.max(0,r.s+f+k));return!clear(e,{x:w[0],y:(c.y||0)+.9,z:w[1]})}))continue;return{T:13,fov:0,still:1,at:()=>[e,mid(.6)],end:()=>{const s=c.s,dx=s.x-e.x,dz=s.z-e.z,d=hyp(dx,dz);return d>30&&dx*Math.sin(s.h)+dz*Math.cos(s.h)>0||d>90}}}return null}};
  const ORDER=['side','front','stand','drone','wheel','stand','orbit','road'];let oi=Math.random()*8|0;
  const ok=s=>{for(const k of[0,.35,.7]){const[e,q]=s.at(k,k*s.T);if(!free(e)||!clear(e,q))return false}return true};
  function next(){for(let i=0;i<14;i++){const k=i>9?'drone':ORDER[oi++%ORDER.length];if(k===last&&i<9)continue;const s=KIND[k]();if(s&&ok(s)){last=k;S=s;t=0;bad=0;cut=1;return k}}last='';S=null;return null}
  return{get shot(){return S?last:''},next,start(car){c=car;h=car.s.h;S=null;t=0;next()},stop(){c=S=null;cut=0;camera.fov=58;camera.updateProjectionMatrix()},
    /** places the camera; false when no shot is possible here, then the ordinary camera does it */
    update(dt){if(!c)return false;h+=angDiff(c.s.h,h)*(1-Math.exp(-dt*4.5));t+=dt;if(!S&&(t>1.2)){next();if(!S)t=0}if(!S)return false;
      const k=clamp(t/S.T,0,1),e=k*k*(3-2*k);let[p,q]=S.at(e,t);if(t>S.T||S.end?.()){next();if(!S)return false;[p,q]=S.at(0,0)}
      else if(!free(p)||!clear(p,q)){bad+=dt;if(bad>.28){next();if(!S)return false;[p,q]=S.at(0,0)}}else bad=0;
      p.y=Math.max(p.y,deck(p.x,p.z,p.y)+.35);const m=cut?1:1-Math.exp(-dt*(S.still?7:12));if(S.still||cut)Object.assign(eye,p);else{eye.x=p.x;eye.z=p.z;eye.y=lerp(eye.y,p.y,m)}to.x=lerp(to.x,q.x,m);to.y=lerp(to.y,q.y,m);to.z=lerp(to.z,q.z,m);
      camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(to.x,to.y,to.z);
      // a standing camera zooms, so that the car keeps its size in the picture
      const d=hyp(q.x-p.x,q.z-p.z),wide=camera.aspect<.8?1.35:1,F=(S.fov||clamp(2*Math.atan(c.t.L*.95/Math.max(d,2))*57.3,16,58))*wide;const f=cut?F:damp(camera.fov,F,S.fov?6:9,dt);cut=0;if(Math.abs(f-camera.fov)>.03){camera.fov=f;camera.updateProjectionMatrix()}camera.updateMatrixWorld();return true}}}
