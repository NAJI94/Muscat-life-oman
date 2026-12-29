// Life on the open ground between the districts: houses going up, walled plots for sale, ghaf trees and wheel tracks.
import {TAU} from './util.js';
import {signBoard} from './buildings.js';
const CC='#b9b4aa',C2='#a8a298',BLOCK='#a39d93',WOOD='#a07a4c',ST='#8d9498';
// half built villa: slab, columns, first floor, block walls, props, scaffold and what lies around it
export function site(k,p){const G=k.solid,D=k.det,R=k.R,w=13,d=10.5,h=3.4;G.box(0,0,0,w+1,.4,d+1,C2,{ao:.2});const fl=p.v>.45?2:1;
  for(let f=0;f<fl;f++){const y=.4+f*h;for(let i=0;i<4;i++)for(let j=0;j<3;j++)G.box(-w/2+.4+i*(w-.8)/3,y,-d/2+.4+j*(d-.8)/2,.38,h-.25,.38,CC);G.box(0,y+h-.25,0,w+.5,.25,d+.5,CC,{topCol:'#c4bfb4'});G.quad([-w/2,y+h-.25,-d/2],[w/2,y+h-.25,-d/2],[w/2,y+h-.25,d/2],[-w/2,y+h-.25,d/2],'#8f897e');
    // block walls, some only part way up, with openings
    const wall=(x0,z0,x1,z1,t)=>{const n=3,v=z0!==z1;for(let i=0;i<n;i++){const q=R(),a=(i+.5)/n,X=x0+(x1-x0)*a,Z=z0+(z1-z0)*a,l=Math.hypot(x1-x0,z1-z0)/n-.5,H=q<.25?1.1:q<.55?2.1:t;for(const s of q<.55?[0]:[-1,1])G.box(X+(v?0:s*l*.36),y,Z+(v?s*l*.36:0),v?.2:q<.55?l:l*.3,H,v?q<.55?l:l*.3:.2,BLOCK);if(q>=.55){G.box(X,y,Z,v?.2:l,.95,v?l:.2,BLOCK);G.box(X,y+2.3,Z,v?.2:l,H-2.3,v?l:.2,BLOCK)}for(let r=.4;r<H;r+=.4)D.box(X,y+r,Z,v?.215:l*(q<.55?1:0),.02,v?l*(q<.55?1:0):.215,'#8b857b')}};if(!f||p.v>.75){wall(-w/2+.4,d/2-.4,w/2-.4,d/2-.4,3.1);wall(-w/2+.4,-d/2+.4,w/2-.4,-d/2+.4,3.1);wall(-w/2+.4,-d/2+.4,-w/2+.4,d/2-.4,3.1);wall(w/2-.4,-d/2+.4,w/2-.4,d/2-.4,3.1)}}
  const top=.4+fl*h;for(let i=0;i<4;i++)for(let j=0;j<3;j++)for(const a of[-.1,.1])for(const b of[-.1,.1])D.beam([-w/2+.4+i*(w-.8)/3+a,top,-d/2+.4+j*(d-.8)/2+b],[-w/2+.4+i*(w-.8)/3+a*1.3,top+.8+R()*.3,-d/2+.4+j*(d-.8)/2+b*1.3],.035,'#7a4a30');
  // scaffold on the front
  for(let i=0;i<=5;i++){const x=-w/2+i*w/5;for(const z of[d/2+.7,d/2+1.7])D.beam([x,0,z],[x,top+1,z],.06,'#c8a02a');for(let y=2;y<top+1;y+=2)D.beam([x,y,d/2+.7],[x,y,d/2+1.7],.05,'#c8a02a')}for(let y=2;y<top+1;y+=2){D.box(0,y,d/2+1.2,w,.05,.8,WOOD);D.beam([-w/2,y+.9,d/2+1.7],[w/2,y+.9,d/2+1.7],.05,'#c8a02a')}
  // block stacks, sand and gravel, a mixer, board
  for(let i=0;i<3;i++){const x=-6+i*1.7,H=.8+R()*.6;G.box(x,0,9.2,1.3,H,1.1,BLOCK);for(let r=.2;r<H;r+=.2)D.box(x,r,9.2,1.32,.018,1.12,'#7f796f')}G.lathe(3.5,9.6,[[2.1,0],[1.2,.75],[.3,1.25],[0,1.3]],10,'#c9b183');G.lathe(7.2,8.6,[[1.5,0],[.8,.6],[0,.95]],9,'#9a958b');
  G.box(9.3,.35,4,.9,.35,1.3,'#d9822b');G.lathe(9.3,4,[[.3,.8],[.55,1.1],[.5,1.6],[.25,1.9]],10,'#d9822b');for(const s of[-1,1])k.post(9.3,4,.8);D.box(-1.5,.02,12,3.4,.05,1.1,WOOD);
  for(const s of[-1.1,1.1])G.cyl(-7+s,0,12.6,.05,.05,2.4,6,ST);signBoard(k,-7,1.4,12.68,2.6,.72,53)}
// a plot inside a low block wall, waiting for its house
export function lot(k,p){const G=k.solid,w=p.w,d=p.d,h=1.5,c=p.v<.5?'#d9cdb6':BLOCK;const seg=(x0,z0,x1,z1)=>{const v=z0!==z1,l=Math.abs(x1-x0)+Math.abs(z1-z0),n=Math.max(1,Math.round(l/3.4));G.box((x0+x1)/2,0,(z0+z1)/2,v?.2:l,h,v?l:.2,c,{ao:.25});for(let i=0;i<=n;i++)G.box(x0+(x1-x0)*i/n,0,z0+(z1-z0)*i/n,.34,h+.14,.34,c)};seg(-w/2,-d/2,w/2,-d/2);seg(-w/2,-d/2,-w/2,d/2);seg(w/2,-d/2,w/2,d/2);seg(-w/2,d/2,-2.4,d/2);seg(2.4,d/2,w/2,d/2);for(const s of[-2.4,2.4])G.box(s,0,d/2,.5,2.1,.5,c);
  if(p.v>.4)for(const s of[-1,1])for(let i=0;i<8;i++)k.det.box(s*(.15+i*.28),.12,d/2,.05,1.7,.05,'#5a4a3a');for(let i=0;i<5;i++)k.bush((k.R()-.5)*(w-4),(k.R()-.5)*(d-4),k.R())}
// where the open ground of a cell has room for these; free(x,z) answers for one spot
export function plan(R,X0,Z0,CH,free,nearRoad){const o=[],ok=(x,z,w,d,a)=>{const C=Math.cos(a),S=Math.sin(a);for(let u=-w/2;u<=w/2+.1;u+=w/6)for(let v=-d/2;v<=d/2+.1;v+=d/6)if(!free(x+u*C+v*S,z-u*S+v*C))return false;return true},apart=(x,z,r)=>o.every(q=>Math.hypot(q.x-x,q.z-z)>r+(q.r||6));
  for(let n=0;n<9;n++){const x=X0+R()*CH,z=Z0+R()*CH,u=R(),v=R(),w=R();const e=nearRoad(x,z);if(!e||e.d>95)continue;const a=Math.atan2(e.x-x,e.z-z)+0,snap=Math.round((a-e.a)/(Math.PI/2))*Math.PI/2+e.a;if(u<.3){if(apart(x,z,17)&&ok(x,z,24,30,snap))o.push({t:'site',x,z,h:snap,v,r:17})}else if(u<.62){const W=20+(w*3|0)*4,D=22;if(apart(x,z,19)&&ok(x,z,W+3,D+3,snap))o.push({t:'lot',x,z,h:snap,v,w:W,d:D,r:19})}}
  for(let g=0;g<2;g++){const x=X0+R()*CH,z=Z0+R()*CH,n=2+(R()*4|0);if(R()<.5)continue;for(let i=0;i<n;i++){const X=x+(R()-.5)*30,Z=z+(R()-.5)*30;if(apart(X,Z,5)&&ok(X,Z,7,7,0))o.push({t:'ghaf',x:X,z:Z,s:.8+R()*.55,r:3})}}
  // two wheel ruts wandering over the sand
  if(R()<.75){let x=X0+R()*CH,z=Z0+R()*CH,a=R()*TAU,b=0;const P=[];for(let i=0;i<22;i++){if(!free(x,z)||!apart(x,z,2))break;P.push([x,z]);b=b*.7+(R()-.5)*.16;a+=b;x+=Math.sin(a)*4.5;z+=Math.cos(a)*4.5}if(P.length>6)o.push({t:'track',x:P[0][0],z:P[0][1],P,r:0})}
  // groves of samr, close together with room to walk between, and heaps of earth that lorries have left
  for(let g=0;g<5;g++){const x=X0+R()*CH,z=Z0+R()*CH,n=2+(R()*5|0),w=12+R()*16;for(let i=0;i<n;i++){const a=R()*TAU,l=Math.sqrt(R())*w,s=.55+R()*.75,X=x+Math.sin(a)*l,Z=z+Math.cos(a)*l;if(apart(X,Z,3.5)&&ok(X,Z,5,5,0))o.push({t:'ghaf',x:X,z:Z,s,r:2.5})}}
  for(let g=0;g<4;g++){const x=X0+R()*CH,z=Z0+R()*CH,n=1+(R()*4|0),a=R()*TAU;for(let i=0;i<n;i++){const X=x+Math.sin(a)*i*3.1+R()*.8,Z=z+Math.cos(a)*i*3.1+R()*.8,s=.75+R()*.55,v=R();if(o.every(q=>Math.hypot(q.x-X,q.z-Z)>(q.t==='heap'?2.4:(q.r||2)+2.5))&&ok(X,Z,5,5,0))o.push({t:'heap',x:X,z:Z,s,v,r:1.6})}}
  return o}
/** a load of earth tipped out: a soft uneven cone, with a few stones that rolled down */
export function heap(k,p){const G=k.solid,s=p.s,c=p.v<.3?'#8f897e':p.v<.65?'#a49478':'#9a8a70',one=(x,z,q)=>G.lathe(x,z,[[1.95*q,-.04],[1.6*q,.16*q],[1.22*q,.47*q],[.82*q,.82*q],[.45*q,1.06*q],[.18*q,1.16*q],[0,1.18*q]],16,c);one(0,0,s*.92);for(let i=0;i<3;i++){const a=k.R()*TAU,l=(.5+k.R()*.45)*s;one(Math.sin(a)*l,Math.cos(a)*l,s*(.55+k.R()*.25))}for(let i=0;i<5;i++){const a=k.R()*TAU,q=(1.8+k.R()*.9)*s;k.rock?.(Math.sin(a)*q,Math.cos(a)*q,.14+k.R()*.14)}}
