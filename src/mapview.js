// A map you can pan and zoom: drag, wheel, pinch, buttons or a controller stick.
import {BOUNDS,local} from './map.js';
const KIND={highway:['#e8963a',9],arterial:['#f3c56a',7],round:['#f3c56a',7],link:['#f0b45a',6],street:['#ffffff',5],service:['#efe6d2',3]};
export function createMapView(host,{M,base,x,z,k=.55,overlay,onTap,mark}){
  host.innerHTML='<div class="mv"><canvas></canvas><div class="mvb"><button data-z="1" aria-label="كبّر الخريطة">+</button><button data-z="-1" aria-label="صغّر الخريطة">−</button><button data-z="0" aria-label="ارجع إلى موقعي">◎</button></div></div>';
  const cv=host.querySelector('canvas'),g=cv.getContext('2d'),V={x,z,k},home={x,z},MIN=.055,MAX=7;let W=1,H=1,D=1,raf=0;
  const clampV=()=>{V.k=Math.max(MIN,Math.min(MAX,V.k));V.x=Math.max(BOUNDS.x0,Math.min(BOUNDS.x1,V.x));V.z=Math.max(BOUNDS.z0,Math.min(BOUNDS.z1,V.z))};
  const world=(px,py)=>[V.x+(px-W/2)/V.k,V.z+(py-H/2)/V.k];
  const later=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
  function size(){const r=cv.getBoundingClientRect();D=Math.min(2,devicePixelRatio||1);W=r.width||600;H=r.height||360;cv.width=W*D;cv.height=H*D}
  function draw(){if(!cv.isConnected)return;clampV();const k=V.k;g.setTransform(1,0,0,1,0,0);g.fillStyle='#8d7c72';g.fillRect(0,0,cv.width,cv.height);g.setTransform(k*D,0,0,k*D,(W/2-V.x*k)*D,(H/2-V.z*k)*D);g.imageSmoothingEnabled=true;g.drawImage(base,BOUNDS.x0,BOUNDS.z0,BOUNDS.x1-BOUNDS.x0,BOUNDS.z1-BOUNDS.z0);
    const[a,b]=world(-40,-40),[c,d]=world(W+40,H+40);
    if(k>.8){g.lineCap=g.lineJoin='round';const CS=[];for(let i=Math.floor(a/128);i<=c/128;i++)for(let j=Math.floor(b/128);j<=d/128;j++){const q=M.near.get(i,j);if(q)CS.push(q)}const vis=[...new Set(CS.flatMap(q=>q.e))].filter(e=>e.pts.some((p,i)=>{const q=e.pts[i+1]||p;return Math.max(p[0],q[0])>a&&Math.min(p[0],q[0])<c&&Math.max(p[1],q[1])>b&&Math.min(p[1],q[1])<d}));
      for(const pass of[0,1])for(const e of vis){const s=KIND[e.kind]||KIND.street;g.beginPath();e.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle=pass?s[0]:'#8b7a66';g.lineWidth=pass?e.w-.6:e.w+1;g.stroke()}
      for(const q of CS.flatMap(q=>q.b)){if(q.x<a-30||q.x>c+30||q.z<b-30||q.z>d+30)continue;const m=mark?.(q);g.beginPath();q.pts.forEach((p,i)=>{const w=local(q,p[0],p[1]);i?g.lineTo(w[0],w[1]):g.moveTo(w[0],w[1])});g.closePath();g.fillStyle=m||({0:'#fbf3e2',1:'#e9b98d',2:'#d9cbe4',4:'#a9d8c9',6:'#c9d6e2'}[q.ty]||'#eadfca');g.fill();g.strokeStyle='#a08c70';g.lineWidth=.35;g.stroke()}
      if(k>1.5){const seen=new Set;g.fillStyle='#4a3a4c';g.textAlign='center';g.textBaseline='middle';g.font=`700 ${12/k}px "Readex Pro",Tahoma,sans-serif`;for(const e of vis){if(!e.name||seen.has(e.name)||e.len<40)continue;const m=e.pts.length>>1,p=e.pts[m-1],q=e.pts[m];const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2;if(mx<a||mx>c||mz<b||mz>d)continue;seen.add(e.name);let t=Math.atan2(q[1]-p[1],q[0]-p[0]);if(Math.abs(t)>Math.PI/2)t+=Math.PI;g.save();g.translate(mx,mz);g.rotate(t);g.lineWidth=3/k;g.strokeStyle='rgba(255,255,255,.9)';g.strokeText(e.name,0,0);g.fillText(e.name,0,0);g.restore()}}}
    overlay?.(g,k)}
  const zoom=(f,px=W/2,py=H/2)=>{const[a,b]=world(px,py);V.k=Math.max(MIN,Math.min(MAX,V.k*f));V.x=a-(px-W/2)/V.k;V.z=b-(py-H/2)/V.k;later()};
  const P=new Map();let moved=0,gap=0;const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,at(e));if(P.size===1)moved=0;gap=0});
  cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const n=at(e);P.set(e.pointerId,n);if(P.size===1){V.x-=(n[0]-o[0])/V.k;V.z-=(n[1]-o[1])/V.k;moved+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1])}else{const[a,b]=[...P.values()],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(l/gap,(a[0]+b[0])/2,(a[1]+b[1])/2);gap=l;moved=99}later()});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{const p=P.get(e.pointerId);P.delete(e.pointerId);gap=0;if(n==='pointerup'&&p&&moved<9&&!P.size)onTap?.(...world(...p),V.k)});
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),...at(e))},{passive:false});
  host.querySelector('.mvb').addEventListener('click',e=>{const z=e.target.dataset.z;if(z===undefined)return;e.stopPropagation();if(+z)zoom(+z>0?1.6:1/1.6);else{V.x=home.x;V.z=home.z;V.k=Math.max(V.k,1.2);later()}});
  size();draw();const ro=new ResizeObserver(()=>{size();draw()});ro.observe(cv);
  return{V,draw:later,zoom,center:(x,z,k)=>{V.x=x;V.z=z;if(k)V.k=k;later()},pan:(dx,dz)=>{V.x+=dx/V.k;V.z+=dz/V.k;later()},tapCentre:()=>onTap?.(V.x,V.z,V.k),get live(){return cv.isConnected},size(){size();draw()}};
}
