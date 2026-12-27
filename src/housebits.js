// What makes one villa different from the next: a tower at the corner, a wooden bay on the upper floor, a raised crest over the front,
// and the small things by the door. Everything is chosen by the number of the house, so a house looks the same every time.
/** a clipped shrub: a dark round heart with real leaves around it */
export function shrub(k,x,y,z,r,h,c){k.det.orb(x,y+h*.08,z,r*.8,h*.84,8,5,c,.55);const F=k.foliage;if(!F)return;const n=9;for(let i=0;i<n;i++){const v=.16+.8*(i+.5)/n,a=i*2.4,q=Math.sqrt(1-(v*2-1)**2),X=Math.sin(a)*q,Z=Math.cos(a)*q,Y=v*2-1,cx=x+X*r*.72,cy=y+h/2+Y*h*.36,cz=z+Z*r*.72,s=r*.78,L=Math.hypot(X,Z)||1,ux=Z/L,uz=-X/L,vx=-X*Y/L,vy=L,vz=-Z*Y/L,P=(g,f)=>[cx+ux*g*s+vx*f*s,cy+vy*f*s,cz+uz*g*s+vz*f*s];F.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),LEAF[(i+(x*7|0)&3)],[.75,.75,1.1,1.1],[.54,.54,.98,.98])}}
const LEAF=['#6f9a4c','#7ea557','#5f8a42','#86a85e'];
/** which shape a villa gets; L length of its front, floors, and whether its style is the traditional one */
export function shapeOf(seed,L,fl,old){const v=(seed>>>13)%10;if(L<8)return'';if(v<3)return fl>1?'bay':'crest';if(v<5)return old?'tower':'fin';if(v<7)return'crest';return''}
/** free: the slots of the front that a bay may cover, as [x, width] */
export function houseBits(k,{seed,L,fl,fh,H,style,col,trim,clad,wood,pw,pk,free,slots}){const S=k.solid,D=k.det,/* a slab that sticks out, closed from below as well */slab=(x,y,z,w,h,d,c)=>{S.box(x,y,z,w,h,d,c);S.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c,[.7,.7,.7,.7])},old=style===0||style===2,kind=shapeOf(seed,L,fl,old),sd=seed>>>17&1?1:-1;
  if(kind==='bay'&&free.length){const x=free[(seed>>>18)%free.length],w=2.5,y=.45+fh+.22,h=fh-.5,z=.78;
    S.box(x,y,z/2,w,h,z,old?trim:col);slab(x,y+h,z/2+.06,w+.3,.13,z+.16,trim);slab(x,y-.13,z/2+.02,w+.16,.13,z+.06,trim);for(const u of[-1,0,1]){D.box(x+u*(w/2-.22),y-.34,.2,.14,.22,.4,wood);D.box(x+u*(w/2-.22),y-.5,.1,.14,.17,.2,wood)}
    // turned wood in front of a lit room, on the front and on both cheeks
    const y0=y+.3,h2=h-.55,W=w-.4;k.lit.quad([x-W/2,y0,z+.012],[x+W/2,y0,z+.012],[x+W/2,y0+h2,z+.012],[x-W/2,y0+h2,z+.012],'#fff');for(let i=0;i<=13;i++)D.box(x-W/2+W*i/13,y0,z+.04,i%13?.045:.11,h2,.05,wood);for(let j=0;j<=6;j++)D.box(x,y0+h2*j/6-.02,z+.05,W+.08,j%6?.035:.1,.05,wood);
    for(const q of[-1,1]){for(let i=0;i<4;i++)D.box(x+q*(w/2+.02),y0,.16+i*.17,.05,h2,.05,wood);for(const v of[0,1])D.box(x+q*(w/2+.02),y0+h2*v-.03,z/2,.06,.08,z-.14,wood)}}
  if(kind==='tower'){const w=Math.min(4,L/slots/2+1.25),x=sd*(L/2-w/2),T=H+2.1,d=.34;S.box(x,0,d/2-.02,w,T,d,col,{ao:.15});S.box(x,H,-1.05,w,2.1,2.1,col);for(const y of[H+.1,T])slab(x,y,-.86,w+.22,.14,2.6,trim);
    const m=(X,Z)=>{S.box(X,T+.14,Z,.46,.42,.3,trim);S.box(X,T+.56,Z,.22,.2,.3,trim)};for(const u of[-1,-.33,.33,1])m(x+u*(w/2-.23),d-.12);for(const z of[-.95,-1.85])for(const u of[-1,1])m(x+u*(w/2-.15),z);
    // three slits, one over the other, and the ends of the roof beams
    for(let i=0;i<Math.max(2,fl+1);i++){const y=1.5+i*(T-2.4)/Math.max(2,fl+1);D.box(x,y,d-.005,.5,.95,.05,trim);k.lit.quad([x-.13,y+.12,d+.032],[x+.13,y+.12,d+.032],[x+.13,y+.82,d+.032],[x-.13,y+.82,d+.032],'#fff')}for(let u=-w/2+.35;u<w/2;u+=.45)D.cyl(x+u,H-.35,d+.06,.06,.06,.12,6,wood)}
  if(kind==='fin'){// a tall thin wall that runs past the roof, with a light behind its edge
    const x=sd*(L/2-.2);S.box(x,0,.5,.32,H+1.5,1.3,clad);k.lit.box(x-sd*.18,.5,.35,.04,H+.4,.05,'#fff');slab(x-sd*1.5,H+1.36,.45,2.9,.14,1.2,trim)}
  if(kind==='crest'){const w=Math.min(5.2,L*.42),z=-.1,y=H+.98;S.box(0,H+.9,z,w,.85,.3,col);slab(0,H+1.75,z,w+.16,.12,.42,trim);if(old){S.box(0,H+1.87,z,w*.55,.42,.28,col);slab(0,H+2.29,z,w*.55+.14,.11,.38,trim);for(let i=0;i<7;i++){const a=(i-3)*.22;D.box(Math.sin(a)*1.1,y+.12+Math.cos(a)*.42,z+.17,.09,.34,.05,wood)}}else for(let i=0;i<Math.floor(w/.42);i++)D.box(-w/2+.3+i*.42,y,z+.17,.07,.62,.05,wood)}
  // by the door: the number of the house on a blue plate, the bell, a lantern, pots with something green in them
  if(pk){const q=sd,z0=.02;D.box(q*1.42,1.98,z0,.34,.24,.03,'#f4f1e8',{skip:'b'});D.box(q*1.42,2,z0+.018,.29,.2,.02,'#1f4f8a',{skip:'b'});D.box(q*1.42-.06,2.05,z0+.032,.035,.1,.01,'#f4f1e8',{skip:'b'});D.box(q*1.42+.05,2.05,z0+.032,.06,.1,.01,'#f4f1e8',{skip:'b'});D.box(q*1.3,1.42,z0,.12,.2,.04,'#2b2d30',{skip:'b'});D.box(q*1.3,1.53,z0+.022,.06,.05,.02,'#8fb8c9',{skip:'b'});
    if(pw>3.4)for(const s of[-1,1]){const X=s*(pw/2-.55),Z=.5,c=seed>>>20&1?'#b5653f':'#d9d2c4';S.cyl(X,.42,Z,.17,.26,.42,12,c);D.cyl(X,.8,Z,.285,.285,.06,12,c);const g=['#4c7a38','#3f6b3a','#6a8a3c','#577f2f'][seed>>>21&3];D.cyl(X,.84,Z,.03,.03,.3,5,'#5b4530');shrub(k,X,1.02,Z,.3,.6,g)}}
  // a water spout of palm wood under the roof, and where the pipes and the meter are
  for(const s of[-1,1])if(old&&L>7)D.beam([s*(L/2-1.1),H-.12,.02],[s*(L/2-1.1),H-.2,.62],.13,wood);
  if(L>7){const x=-sd*(L/2-.75);D.box(x,.95,.05,.5,.66,.16,'#b9bcbb',{skip:'b'});D.box(x,1.02,.135,.42,.5,.012,'#a4a8a7',{skip:'b'});D.box(x,1.62,.03,.05,1.1,.05,'#8e9291',{skip:'b'})}}
