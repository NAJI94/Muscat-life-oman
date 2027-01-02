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
/** stretches of a wall, from x0 to x1, with no opening and nothing hanging on it between the heights y0 and y1; `cuts` and `off` are [x0, x1, y0, y1] */
export function gaps(L,cuts,off,y0,y1,edge=.62){let G=[[-L/2+edge,L/2-edge]];for(const[a,b,u,v]of[...cuts,...off])if(u<y1&&v>y0)G=G.flatMap(([p,q],_,__,A=a-.16,B=b+.16)=>B<=p||A>=q?[[p,q]]:[[p,A],[B,q]].filter(g=>g[1]-g[0]>.2));return G.filter(g=>g[1]>g[0])}
/** the back and the sides of a house: a kitchen door with its step and gas bottle, bars before the low windows, ledges over the others,
    a small frosted window for the bathroom with its pipe, a painted foot or a strip of cladding. Chosen by the number of the wall */
export function backBits(k,{seed,L,fl,fh,H,cuts,off,trim,clad,wood,old,door}){const S=k.solid,D=k.det,h=(Math.imul(seed^seed>>>15,2246822519)>>>0),MID=g=>(g[0]+g[1])/2,wide=(a,b)=>b[1]-b[0]-a[1]+a[0],busy=[...off];
  const dado=h%5<2;if(dado)D.box(0,.5,.02,L+.03,.62,.05,clad,{skip:'b'});
  // the door to the kitchen, on one wall of the house only
  if(door){const g=gaps(L,cuts,busy,.3,2.95).filter(q=>q[1]-q[0]>1.5).sort(wide)[0];if(g){const x=clamp(MID(g),g[0]+.75,g[1]-.75),c=['#e8e5dc','#6b4a30','#49606b','#8d8f90'][h>>>5&3],r=(h>>>8)&1?1:-1;busy.push([x-.8,x+.8,0,2.95]);
      D.box(x,.45,.02,1.16,2.2,.06,trim,{skip:'b'});D.box(x,.45,.05,.96,2.08,.06,c,{skip:'b'});for(const y of[.62,1.62])D.box(x,y,.085,.7,.84,.02,shadeOf(c),{skip:'b'});D.box(x+r*.38,1.42,.1,.05,.16,.05,'#c9ccce',{skip:'b'});
      S.box(x,0,.25,1.3,.42,.5,'#cfc3ab');S.box(x,0,.61,1.3,.21,.24,'#c4b79e');S.box(x,2.78,.42,1.62,.1,.84,trim);S.quad([x-.81,2.78,0],[x+.81,2.78,0],[x+.81,2.78,.84],[x-.81,2.78,.84],trim,[.6,.6,.6,.6]);k.lit.box(x,2.68,.1,.22,.1,.12,'#fff');
      // the gas bottle that feeds the stove, chained to the wall
      const w=x-r*1.06;if(w>-L/2+.75&&w<L/2-.75&&!busy.some(q=>w>q[0]-.3&&w<q[1]+.3&&q[2]<1&&x!==MID(q))){D.cyl(w,.02,.28,.165,.165,.66,10,h>>>11&1?'#3f7f93':'#b9bdbf');D.cyl(w,.68,.28,.15,.07,.1,10,h>>>11&1?'#3f7f93':'#b9bdbf');D.cyl(w,.78,.28,.09,.09,.1,8,'#7c8184');D.beam([w,.86,.27],[w,1.0,.03],.018,'#33363a')}}}
  const bars=h>>>13&1,ledge=(h>>>14)%3;
  for(const[a,b,y,t]of cuts){const x=(a+b)/2,w=b-a;if(w>2.6||w<.6)continue;
    if(y<2.2&&bars){const c=old?'#f1ede3':'#3b3f42',n=Math.max(4,Math.round(w/.17));for(let i=0;i<=n;i++)D.box(a+w*i/n,y,.05,.024,t-y,.024,c,{skip:'b',top:false});for(const v of[.04,.5,.96])D.box(x,y+(t-y)*v-.015,.06,w+.05,.03,.024,c,{skip:'b'})}
    else if(!old&&ledge<2&&t+.2<H-.2){S.box(x,t+.1,.2,w+.44,.09,.42,trim);D.quad([x-w/2-.22,t+.1,0],[x+w/2+.22,t+.1,0],[x+w/2+.22,t+.1,.41],[x-w/2-.22,t+.1,.41],trim,[.62,.62,.62,.62])}}
  // a strip of cladding or a flat pillar where the wall is empty from foot to roof
  const F=gaps(L,cuts,busy,.4,H-.3).filter(q=>q[1]-q[0]>.95).sort(wide);
  if(!old&&F.length&&h%3<2){const g=F.shift(),w=Math.min(2.1,g[1]-g[0]-.25),x=MID(g);S.box(x,.02,.05,w,H-.05,.12,clad);for(let y=.9;y<H-.4;y+=1.05)D.box(x,y,.115,w,.03,.012,'#3f342a',{skip:'b'});busy.push([x-w/2,x+w/2,0,H])}
  else if(old&&L>7)for(const g of F.splice(0,3)){const x=MID(g);D.box(x,.5,.04,.34,H-.62,.08,trim,{skip:'b'});D.box(x,H-.42,.07,.5,.16,.14,trim,{skip:'b'});busy.push([x-.25,x+.25,0,H])}
  // bathrooms: one small high window on each floor, one over the other beside the pipe they share
  {const g=gaps(L,cuts,busy,.4,H-.3).filter(q=>q[1]-q[0]>1.2).sort(wide)[0];if(g){const x=MID(g)-.14;for(let f=0;f<fl;f++){const y=.45+f*fh+1.5;if(y+.7>H)continue;D.box(x,y-.06,.02,.66,.68,.07,trim,{skip:'b'});D.box(x,y,.05,.54,.56,.03,'#b9cdd2',{skip:'b'});for(let i=1;i<5;i++)D.box(x,y+i*.112-.012,.07,.54,.024,.03,'#e9ecec',{skip:'b'})}D.box(x+.52,.05,.075,.1,H+.55,.1,'#dedacf');for(let y=1.6;y<H;y+=2.2)D.box(x+.52,y,.06,.17,.05,.13,'#a9a294',{skip:'b'})}}}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),shadeOf=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.86).toString(16).padStart(2,'0')).join('');
/** washing on a line in the yard behind the house: (x, z) its middle, w its length */
export function washing(k,x,z,w,seed){const S=k.solid,D=k.det,C=['#f3f1ea','#7fa7bd','#c4d2c0','#b5563f','#e9dfd0','#5f8f7a','#ece8f2'];for(const s of[-1,1]){S.cyl(x+s*w/2,0,z,.045,.04,1.95,6,'#8b9093');D.box(x+s*w/2,1.88,z,.05,.05,.7,'#8b9093')}
  for(const q of[-.28,.28]){D.beam([x-w/2,1.92,z+q],[x+w/2,1.92,z+q],.012,'#e8e8e4');let u=x-w/2+.25,i=q<0?0:3;while(u<x+w/2-.8){const n=(seed>>>(i*3))&7,W=.55+(n&3)*.18,l=.6+(n>>1)*.17;if(n!==5&&u+W<x+w/2-.12){const c=C[(n+i)%7],t=z+q+.03;for(const f of[1,-1]){const a=[u,1.92-l,t],b=[u+W,1.92-l,t+.02],d=[u+W,1.915,t],e=[u,1.915,t];f>0?D.quad(a,b,d,e,c,[.82,.82,1,1]):D.quad(b,a,e,d,c,[.72,.72,.9,.9])}}u+=W+.16;i++}}}
/** behind a row of shops: steel doors with a lamp, high windows with bars, coolers on brackets, a kitchen's duct, the meters. Bays by the number of the wall */
export function shopBack(k,{seed,L,H,trim}){const S=k.solid,D=k.det,h=Math.imul(seed^seed>>>15,2246822519)>>>0,n=Math.max(1,Math.floor((L-1)/3.4)),st=(L-1)/n;let last=-1;
  for(const s of L>5?[-1,1]:[])D.box(s*(L/2-.35),.05,.09,.11,H-.2,.11,'#d4ccbd',{skip:'b'});
  for(let i=0;i<n;i++){const x=-L/2+.5+(i+.5)*st;let t=(h>>>(i*3)%27)%6;if(t===last)t=(t+1)%6;last=t;
    if(t<2){const w=t?1.9:1.02,c=['#7f8a90','#5f6f63','#3f6f68','#9aa0a3'][(h>>>i%20)&3];D.box(x,.12,.02,w+.2,2.36,.07,'#4b4f52',{skip:'b'});D.box(x,.16,.05,w,2.2,.06,c,{skip:'b'});if(t){D.box(x,.16,.085,.03,2.2,.02,'#33363a',{skip:'b'});for(const s of[-1,1])D.box(x+s*.14,1.12,.1,.04,.3,.05,'#c9ccce',{skip:'b'})}else D.box(x+.38,1.12,.1,.05,.18,.05,'#c9ccce',{skip:'b'});for(const y of[.4,1.9])D.box(x,y,.085,w-.12,.05,.02,shadeOf(c),{skip:'b'});S.box(x,0,.4,w+.4,.14,.8,'#bfb39b');S.box(x,2.72,.4,w+.5,.1,.8,trim);k.lit.box(x,2.62,.12,.24,.1,.14,'#fff')}
    else if(t===2){const w=Math.min(2.2,st-.9);D.box(x,2.3,.02,w+.16,.86,.07,trim,{skip:'b'});k.glass.quad([x-w/2,2.38,.06],[x+w/2,2.38,.06],[x+w/2,3.08,.06],[x-w/2,3.08,.06],'#fff');for(let q=0;q<=Math.round(w/.2);q++)D.box(x-w/2+q*w/Math.round(w/.2),2.38,.09,.024,.7,.024,'#3b3f42',{skip:'b',top:false})}
    else if(t===3){for(const s of[-.55,.55]){D.box(x+s,1.9,.26,.86,.66,.36,'#d6d4cd');D.box(x+s,1.97,.445,.58,.5,.02,'#5d6163',{skip:'b'});for(const q of[-.3,.3])D.box(x+s+q,1.8,.22,.05,.1,.42,'#8b8f92')}D.box(x,2.6,.05,1.3,.05,.05,'#e9e6de',{skip:'b'})}
    else if(t===4){D.box(x,1.2,.2,.42,2.5,.36,'#a9adae');for(const y of[1.75,2.5,3.2])D.box(x,y,.2,.47,.05,.41,'#8d9193');D.box(x,3.7,.34,.62,.12,.66,'#8d9193');D.box(x,.95,.2,.6,.3,.46,'#959a9b')}
    else{for(let q=0;q<4;q++){const X=x-.72+q*.48;D.box(X,1.1,.07,.4,.62,.14,'#c4c7c5',{skip:'b'});D.box(X,1.4,.145,.2,.18,.012,'#59707a',{skip:'b'})}D.box(x,.15,.05,.09,.95,.07,'#8e9291',{skip:'b'});D.box(x,1.8,.09,2.1,.05,.24,trim)}}}
