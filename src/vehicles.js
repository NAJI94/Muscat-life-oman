// Original, unbranded vehicle designs, lofted from side profiles and drawn with instancing.
import * as THREE from 'three';
import {Geo,smoothN} from './geo.js';
import {lerp,smooth,clamp} from './util.js';
import {bakedPart} from './baked.js';
/* L length, W width, belt/hood/deck heights, cabin points along z (front +): A windscreen foot, B roof front, C roof rear, D rear foot */
export const TYPES={
  saif:{name:'سيف سيدان',price:0,L:4.7,W:1.84,wr:.34,wb:2.75,hood:.9,belt:.98,deck:1.02,roof:1.45,A:.98,B:.2,C:-1.05,D:-1.85,sill:.24,vmax:47,acc:7.6,brake:15,grip:8.4,off:.55,mass:1.4},
  wadi:{name:'وادي SUV',price:900,L:4.72,W:1.94,wr:.39,wb:2.75,hood:1.06,belt:1.14,deck:1.2,roof:1.72,A:1.05,B:.35,C:-1.75,D:-2.22,sill:.32,vmax:50,acc:8.2,brake:15,grip:8,off:.78,mass:1.8,rails:1},
  jabal:{name:'جبل 4×4',price:1800,L:4.85,W:2,wr:.45,wb:2.85,hood:1.24,belt:1.3,deck:1.3,roof:1.98,A:.92,B:.68,C:-2.2,D:-2.36,sill:.46,vmax:48,acc:9,brake:15,grip:7.6,off:.98,mass:2.4,rails:1,spare:1,boxy:1},
  sahra:{name:'صحراء بيك أب',price:1400,L:5.3,W:1.95,wr:.44,wb:3.2,hood:1.16,belt:1.22,deck:1.12,roof:1.84,A:1.0,B:.52,C:-.62,D:-.86,sill:.44,vmax:46,acc:8,brake:14,grip:7.4,off:.95,mass:2.2,bed:1,boxy:1},
  barq:{name:'برق كوبيه',baked:1,price:3200,L:4.34,W:1.96,wr:.375,wb:2.787,hood:.84,belt:.92,deck:.98,roof:1.27,A:.82,B:.02,C:-.62,D:-1.85,sill:.17,vmax:69,acc:13.2,brake:19,grip:10.5,off:.5,mass:1.4,wing:1,sport:1},
  sultana:{name:'سلطانة GT',baked:1,price:4800,L:4.86,W:2.04,wr:.4,wb:3.12,hood:.94,belt:1,deck:1,roof:1.36,A:.62,B:-.18,C:-1.05,D:-2.1,sill:.2,vmax:74,acc:14,brake:20,grip:10.2,off:.52,mass:1.7,sport:1},
  taxi:{name:'تاكسي',base:'saif',taxi:1,price:600},
  police:{name:'دورية',base:'wadi',police:1,vmax:58,acc:11.5,grip:9.4,off:.85},
  najma:{name:'نجمة هاتشباك',price:450,L:3.95,W:1.72,wr:.32,wb:2.45,hood:.92,belt:1,deck:1.02,roof:1.5,A:.95,B:.3,C:-1.45,D:-1.92,sill:.23,vmax:44,acc:7.4,brake:15,grip:8.6,off:.5,mass:1.1},
  sadaf:{name:'صدف الفاخرة',price:3900,L:5.25,W:1.93,wr:.38,wb:3.15,hood:.96,belt:1.03,deck:1.06,roof:1.49,A:1.05,B:.2,C:-1.2,D:-2.1,sill:.23,lux:1,vmax:66,acc:11,brake:18,grip:8.8,off:.55,mass:2},
  sarookh:{name:'صاروخ الخليج',baked:1,price:9500,L:4.5,W:2.06,wr:.385,wb:2.89,hood:.72,belt:.86,deck:.95,roof:1.16,A:1.05,B:.25,C:-.45,D:-1.95,sill:.13,vmax:92,acc:18.5,brake:23,grip:11.8,off:.42,mass:1.4,wing:1,sport:1},
  hafila:{name:'حافلة صغيرة',price:1600,L:5.4,W:2.02,wr:.37,wb:3.3,hood:1.22,belt:1.3,deck:1.3,roof:2.3,A:2.0,B:1.35,C:-2.5,D:-2.62,sill:.3,vmax:40,acc:6,brake:13,grip:7,off:.6,mass:2.6,boxy:1},
  tanker:{name:'تنكر ماي',L:7.4,W:2.35,wr:.5,wb:4.3,hood:1.9,belt:1.75,deck:1.1,roof:2.7,sill:.55,vmax:27,acc:4.6,brake:11,grip:7,off:.75,mass:7,truck:1}
};
for(const k in TYPES){const t=TYPES[k];if(t.base)TYPES[k]={...TYPES[t.base],...t};TYPES[k].id=k}
export const PAINT=['#f4f3ef','#e9e7e0','#c9ccce','#8d949a','#2a2e33','#15181c','#7d1f22','#1f3f66','#20555a','#c7b289','#5a3a24','#d8d2c4'];
const TRIM='#191b1e',CHROME='#c3c8cb';

function shape(t){
  const paint=new Geo,glass=new Geo,det=new Geo,front=new Geo,rear=new Geo,{L,W,wr}=t,h=L/2,hw=W/2;
  if(t.truck)truck(t,paint,glass,det,front,rear);else if(t.baked)supercar(t,paint,glass,det,front,rear);else{
  const zf=t.wb/2+(t.baked?-.146*t.L/4.36:t.sport?-.02:.06),zr=-t.wb/2+(t.bed?.12:0),N=64,R=wr+.075,tail=t.bed?t.deck:t.deck;
  const top=z=>{const nose=smooth(h,h-.42,z),tl=smooth(-h,-h+.22,z);let y;if(z>t.A)y=lerp(t.hood,t.belt,smooth(h-.2,t.A,z)*.95+.05*(1-smooth(h-.2,t.A,z)));else if(z>t.D)y=lerp(tail,t.belt,smooth(t.D,t.A,z));else y=tail;return y*lerp(t.boxy?.93:.76,1,nose)*lerp(t.boxy?.98:.9,1,tl)};
  const half=z=>{const u=Math.abs(z)/h;return hw*(1-(t.boxy?.07:.15)*Math.pow(u,t.boxy?9:5.5))};
  const low=z=>{let y=t.sill+smooth(h-.5,h,Math.abs(z))*.08;for(const c of[zf,zr]){const d=Math.abs(z-c);if(d<R)y=Math.max(y,wr+Math.sqrt(R*R-d*d))}return y};
  const zs=[];for(let i=0;i<=N;i++)zs.push(-h+L*i/N);for(const c of[zf,zr])zs.push(c-R,c+R,c-R*.97,c+R*.97);zs.sort((a,b)=>a-b);
  const flare=z=>{let f=0;for(const c of[zf,zr])f=Math.max(f,1-smooth(R*.8,R*1.7,Math.abs(z-c)));return f*(t.sport?.05:.03)};
  const sec=z=>{const w=half(z)+flare(z),T=top(z),b=Math.min(low(z),T-.1),m=(y)=>Math.max(b+.004,y);return[[w*.955,b],[w*.985,m(lerp(b,T,.18))],[w,m(lerp(t.sill,T,.55))],[w*.992,m(T-.16)],[w*.955,m(T-.05)],[w*.86,T],[w*.45,T+.022],[0,T+.03]].map(([x,y])=>[x,y,z])};
  const rows=zs.map(sec);
  for(let i=0;i+1<rows.length;i++)for(let j=0;j<7;j++){const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][j+1],d=rows[i][j+1],m=p=>[-p[0],p[1],p[2]];
    // pickup bed stays open
    if(t.bed&&j>=5&&zs[i]<t.D-.12&&zs[i]>-h+.16)continue;
    paint.quad(b,a,d,c,'#fff');paint.quad(m(a),m(b),m(c),m(d),'#fff')}
  for(const[r,s]of[[rows[0],-1],[rows[rows.length-1],1]])for(let j=0;j<7;j++){const a=r[j],b=r[j+1],m=p=>[-p[0],p[1],p[2]];const q=[m(a),a,b,m(b)];paint.quad(...(s>0?q:[q[1],q[0],q[3],q[2]]),'#fff')}
  smoothN(paint,.55);
  if(t.bed){det.box(0,.72,(t.D-h)/2-.02,W*.8,.05,h+t.D-.2,TRIM);for(const s of[-1,1])det.quad(...(s>0?[[hw*.84,.74,-h+.14],[hw*.84,.74,t.D-.1],[hw*.84,t.deck,t.D-.1],[hw*.84,t.deck,-h+.14]]:[[-hw*.84,.74,t.D-.1],[-hw*.84,.74,-h+.14],[-hw*.84,t.deck,-h+.14],[-hw*.84,t.deck,t.D-.1]]).reverse(),TRIM);det.box(0,.74,-h+.15,W*.82,t.deck-.76,.03,TRIM);det.box(0,.74,t.D-.12,W*.82,t.deck-.74,.03,TRIM)}
  det.box(0,t.sill-.02,0,W*.74,.5,L*.86,'#0c0d0f'); // underbody
  /* greenhouse */
  const bw=hw*(t.boxy?.915:.865),rw=hw*(t.boxy?.83:.72),K=16,gh=z=>{const y0=t.belt-.02;let y;if(z>t.B)y=lerp(t.roof,y0,(z-t.B)/(t.A-t.B));else if(z<t.C)y=lerp(t.roof,y0,(t.C-z)/(t.C-t.D));else{const u=(z-(t.B+t.C)/2)/((t.B-t.C)/2);y=t.roof+.035*(1-u*u)}return y};
  const gz=[];for(let i=0;i<=4;i++)gz.push(lerp(t.D,t.C,i/4));for(let i=1;i<K;i++)gz.push(lerp(t.C,t.B,i/K));for(let i=0;i<=4;i++)gz.push(lerp(t.B,t.A,i/4));
  const wAt=y=>lerp(bw,rw,clamp((y-t.belt)/(t.roof-t.belt),0,1.1)),gs=(z,o=0)=>{const Y=gh(z)+o,y0=t.belt-.03,w=wAt(Y);return[[bw,y0,z],[lerp(bw,w,.86)+o*.4,lerp(y0,Y,.86),z],[w*.95+o*.4,Y-.012,z],[w*.6,Y+.01,z],[0,Y+.016,z]]};
  const loft=(G,a,b,j0,j1,o,c)=>{const A=gs(a,o),B=gs(b,o),m=p=>[-p[0],p[1],p[2]];for(let j=j0;j<j1;j++){G.quad(B[j],A[j],A[j+1],B[j+1],c);G.quad(m(A[j]),m(B[j]),m(B[j+1]),m(A[j+1]),c)}};
  for(let i=0;i+1<gz.length;i++)loft(glass,gz[i],gz[i+1],0,4,0,'#fff');smoothN(glass,.4);
  const roof=new Geo;for(let i=0;i+1<gz.length;i++){const a=gz[i],b=gz[i+1];if(a>=t.C-.02&&b<=t.B+.02)loft(roof,a,b,1,4,.018,'#fff')}smoothN(roof,.3);for(const k of['p','n','c','u'])paint[k].push(...roof[k]);
  const P=(z,y,o=t.boxy?.0:-.012)=>[wAt(y)*.968+o,y,z],pill=(z0,y0,z1,y1,w)=>{for(const s of[1,-1]){const a=P(z0,y0),b=P(z1,y1);a[0]*=s;b[0]*=s;t.boxy?paint.beam(a,b,w,'#fff'):det.beam(a,b,w*.86,'#0b0c0e')}};
  const ry=t.roof-.01,pt=(a,b,k)=>[lerp(a,b,k),lerp(t.belt-.02,ry,k)];pill(...pt(t.A,t.B,.09),t.B,ry,.07);pill(...pt(t.D,t.C,t.boxy?.05:.1),t.C,ry,t.boxy?.12:.11);const mid=t.sport?null:lerp(t.B,t.C,t.bed?.5:.47);if(mid!=null)pill(mid,t.belt-.02,mid,ry,.085);if(!t.sport&&!t.bed&&!t.boxy)pill(lerp(t.C,t.D,.15),t.belt,t.C+.12,ry,.1);
  /* details */
  // thin panel that follows the plan curve of the nose or tail
  const wrap=(G,s,f,xi,dz,y0,y1,o,c)=>{const P=[];for(let i=0;i<=9;i++){const z=h-dz*(1-i/9);P.push([half(z)*.985+o,z])}P[9][1]+=o;const X=P[9][0];for(let i=1;i<=3;i++)P.push([X+(xi-X)*i/3,h+o]);for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],A=[s*a[0],y0,f*a[1]],B=[s*b[0],y0,f*b[1]],C=[s*b[0],y1,f*b[1]],E=[s*a[0],y1,f*a[1]];s*f>0?G.quad(B,A,E,C,c):G.quad(A,B,C,E,c)}};
  const F=h,fw=half(h-.12),zc=(x,front,i=.0)=>{/* follow the rounded nose */const s=front?1:-1;let z=h;for(let k=0;k<30;k++){if(half(z)>=x)break;z-=.02}return s*(z+i)};
  const fy=t.boxy?t.hood-.44:t.hood*.76-.215;
  for(const s of[-1,1]){const x=fw*(t.boxy?.78:.74),lw=t.boxy?.3:t.sport?.44:.42,lh=t.boxy?.26:.13;
    const T0=t.boxy?t.hood*.93:t.hood*.76,TL=t.boxy?t.deck*.98:t.deck*.9;
    wrap(det,s,1,x-lw*.62,.34,fy-.035,Math.min(T0-.03,fy+lh+.025),.008,TRIM);wrap(front,s,1,x-lw*.5,.27,fy+.015,Math.min(T0-.05,fy+lh-(t.boxy?.03:.045)),.016,'#fff');wrap(front,s,1,x-lw*.5,.12,fy-.012,fy+.006,.017,'#fff');
    const ty=t.boxy?t.deck-.42:t.deck*.72,th=t.boxy?.32:t.sport?.06:.105;if(t.boxy){det.box(s*fw*.9,ty-.02,-F+.03,.2,th+.04,.1,TRIM);rear.box(s*fw*.9,ty,-F+.012,.15,th,.1,'#fff')}else{wrap(det,s,-1,t.sport||t.lux?0:fw*.3,.3,ty-.03,ty+th+.03,.008,TRIM);wrap(rear,s,-1,t.sport||t.lux?0:fw*.38,.24,ty,ty+th,.017,'#fff')}
    // mirrors, handles, door lines, sills
    det.beam([s*hw*.9,t.belt-.02,t.A-.3],[s*(hw+.03),t.belt+.06,t.A-.3],.05,TRIM);paint.box(s*(hw+.05),t.belt+.02,t.A-.3,.2,.13,.1,'#fff');det.box(s*(hw+.05),t.belt+.035,t.A-.355,.17,.1,.01,'#5d6b72');
    const seams=t.sport?[t.A-.12,t.A-1.35]:[t.A-.12,mid??0,Math.max(t.D+.3,zr+R+.05)];for(const z of seams)det.box(s*(hw-.002),t.sill+.12,z,.018,t.belt-t.sill-.2,.014,'#0d0e10');for(const z of(t.sport?[t.A-1.2]:[(mid??0)+.18,Math.max(t.D+.3,zr+R+.05)+.2]))det.box(s*(hw+.004),t.belt-.17,z,.03,.035,.17,t.boxy?TRIM:CHROME);
    det.box(s*(hw-.03),t.sill-.02,0,.09,.11,t.wb-R*2-.05,TRIM);for(const c of[zf,zr])if(t.boxy||t.rails)arch(det,s*(hw+.012),wr,c,R,.06);
    if(t.rails)det.beam([s*rw*.86,t.roof+.055,t.B-.15],[s*rw*.86,t.roof+.055,t.C+.1],.045,CHROME);
    if(t.sport)det.box(s*fw*.42,t.sill+.08,-F-.01,.16,.09,.12,CHROME)}
  det.box(0,t.boxy?fy-.03:t.sill+.16,F-.035,fw*(t.boxy?1.05:.98),t.boxy?.32:t.sport?.2:.3,.1,TRIM);for(let i=0;i<(t.boxy?5:3);i++)det.box(0,(t.boxy?fy+.02:t.sill+.22)+i*(t.boxy?.055:.075),F+.02,fw*(t.boxy?.98:.9),.018,.02,CHROME);
  det.box(0,t.sill+.0,F-.1,fw*1.75,.16,.22,t.boxy?'#2a2c2f':TRIM);det.box(0,t.sill+.0,-F+.1,fw*1.75,.18,.22,t.boxy?'#2a2c2f':TRIM);
  det.box(0,t.boxy?t.sill+.17:t.sill+.06,F+.02,.5,.13,.03,'#e9b51f');det.box(0,t.deck*.5+.06,-F-.012,.5,.13,.03,'#e9b51f');det.box(0,(t.deck*.5)+.105,-F-.03,.34,.035,.006,'#111');
  if(t.wing){paint.box(0,t.deck+.2,-F+.2,W*.84,.035,.27,'#fff');for(const s of[-1,1])det.box(s*.55,t.deck-.02,-F+.22,.05,.23,.14,TRIM)}
  if(t.spare)det.lathe(0,0,[],3,TRIM),spare(det,1.02,-F-.12,wr*.88);
  if(t.taxi){for(const s of[-1,1])det.box(s*(hw+.001),t.belt-.36,-.1,.022,.17,L*.66,'#f0791a');det.box(0,t.roof+.04,-.35,.62,.17,.2,'#f0791a')}
  if(t.police){for(const s of[-1,1]){det.box(s*(hw+.002),t.belt-.4,-.1,.022,.2,L*.72,'#1d4fa3');det.box(s*(hw+.002),t.belt-.17,-.1,.022,.03,L*.72,'#c8202f')}det.box(0,t.roof+.05,-.3,1.15,.06,.3,TRIM)}
  }
  return{paint,glass,det,front,rear};
}
// adds a baked part to a builder: sx,sy,sz scale it, col paints it
function bake(G,set,k,col,[sx,sy,sz]=[1,1,1],o=[0,0,0]){const{p,t}=bakedPart(set,k),P=i=>[p[i*3]*sx+o[0],p[i*3+1]*sy+o[1],p[i*3+2]*sz+o[2]];for(let i=0;i<t.length;i+=3)G.tri(P(t[i]),P(t[i+1]),P(t[i+2]),typeof col==='function'?col(p,t,i):col)}
function supercar(t,paint,glass,det,front,rear){const k=[t.W/2.22,t.roof/1.149,t.L/4.36],o=[0,0,-.2385*k[2]];bake(paint,'car','paint','#fff',k,o);bake(det,'car','dark','#17191c',k,o);bake(det,'car','trim','#0f1113',k,o);bake(glass,'car','glass','#fff',k,o);bake(front,'car','front','#fff',k,o);bake(rear,'car','rear','#fff',k,o);bake(det,'car','amber','#c8641a',k,o);for(const G of[paint,det,glass])smoothN(G,.72);const h=t.L/2;det.box(0,.34,h-.03,.5,.12,.03,'#e9b51f');det.box(0,.3,-h+.05,.5,.12,.03,'#e9b51f')}
function arch(G,x,y,z,R,w){const s=Math.sign(x);let p=null;for(let i=0;i<=10;i++){const a=Math.PI*i/10,q=[x,y+Math.sin(a)*(R+.03),z+Math.cos(a)*(R+.03)];if(p)G.beam(p,q,w,'#1d1f22');p=q}}
function spare(G,y,z,r){const n=16;for(let i=0;i<n;i++){const a=Math.PI*2*i/n,b=Math.PI*2*(i+1)/n,p=(t,R,Z)=>[-Math.cos(t)*R,y+Math.sin(t)*R,Z];G.tri([0,y,z-.1],p(b,r*.6,z-.1),p(a,r*.6,z-.1),CHROME);G.quad(p(a,r*.6,z-.1),p(b,r*.6,z-.1),p(b,r,z-.1),p(a,r,z-.1),TRIM);G.quad(p(a,r,z-.1),p(b,r,z-.1),p(b,r,z+.12),p(a,r,z+.12),TRIM)}}
function truck(t,paint,glass,det,front,rear){const h=t.L/2,w=t.W;paint.box(0,.62,h-1.05,w,1.15,2.1,'#fff');paint.box(0,1.77,h-1.12,w*.96,.95,1.9,'#fff');glass.quad([-w*.44,1.8,h-.155],[w*.44,1.8,h-.155],[w*.42,2.58,h-.155],[-w*.42,2.58,h-.155],'#fff');for(const s of[-1,1]){const x=s*w*.4815;glass.quad(...(s>0?[[x,1.85,h-.4],[x,1.85,h-1.5],[x,2.5,h-1.5],[x,2.5,h-.5]]:[[x,1.85,h-1.5],[x,1.85,h-.4],[x,2.5,h-.5],[x,2.5,h-1.5]]),'#fff');front.box(s*w*.38,.86,h-.02,.36,.2,.08,'#fff');rear.box(s*w*.42,.72,-h+.02,.2,.16,.08,'#fff');det.box(s*(w/2+.13),1.8,h-.35,.2,.5,.1,TRIM);det.beam([s*.45,.72,h-2],[s*.45,.72,-h+.1],.2,'#26282b')}
  det.box(0,.95,h+.01,w*.62,.5,.05,TRIM);det.box(0,.45,h-.05,w,.3,.25,'#e9e6df');det.box(0,.52,h+.09,.5,.13,.02,'#e9b51f');det.box(0,2.72,h-1,1,.2,.3,'#1d6b63');const n=18,z0=h-2.35,z1=-h+.15,T='#dfe6e6';for(let i=0;i<n;i++){const a=Math.PI*2*i/n,b=Math.PI*2*(i+1)/n,p=(q,z)=>[Math.sin(q)*1.12,1.85+Math.cos(q)*.95,z],band=(za,zb,c)=>det.quad(p(b,za),p(a,za),p(a,zb),p(b,zb),c);band(z0,z0-1.6,T);band(z0-1.6,z0-2.6,'#1f8f9c');band(z0-2.6,z1,T);det.tri([0,1.85,z1],p(b,z1),p(a,z1),'#cfd6d6');det.tri([0,1.85,z0],p(a,z0),p(b,z0),'#cfd6d6')}det.cyl(0,2.78,-1.2,.28,.28,.16,10,'#8d9496');det.box(0,.55,-h+.2,w*.95,.2,.12,TRIM)}
function wheelGeo(){const G=new Geo,n=30,ring=(r0,x0,r1,x1,c)=>{for(let i=0;i<n;i++){const a=Math.PI*2*i/n,b=Math.PI*2*(i+1)/n,p=(t,r,x)=>[x,Math.sin(t)*r,Math.cos(t)*r];G.quad(p(a,r0,x0),p(b,r0,x0),p(b,r1,x1),p(a,r1,x1),c)}};
  ring(.92,-.34,1,-.26,'#17181a');ring(1,-.26,1,.26,'#17181a');ring(1,.26,.92,.34,'#17181a');ring(.92,.34,.74,.34,'#1c1d20');ring(.74,.34,.7,.33,'#dfe4e6');ring(.7,.33,.68,.2,'#8f979b');ring(.68,.2,0,.2,'#2a2d30');
  for(let k=0;k<7;k++){const a=Math.PI*2*k/7;for(const d of[-.11,.11])G.beam([.3,Math.sin(a)*.08,Math.cos(a)*.08],[.31,Math.sin(a+d)*.7,Math.cos(a+d)*.7],.075,'#e6eaec')}G.lathe(0,0,[],3,'#fff');for(let i=0;i<8;i++){const a=Math.PI*2*i/8,b=Math.PI*2*(i+1)/8;G.tri([.33,0,0],[.33,Math.sin(a)*.13,Math.cos(a)*.13],[.33,Math.sin(b)*.13,Math.cos(b)*.13],'#dfe3e5')}ring(.92,-.34,0,-.3,'#111214');return G}

function wheelHD(){const G=new Geo,k=[.34/.7693,1,1];const tri=(set,c)=>bake(G,'wheel',set,c,k);tri('tyre','#141517');bake(G,'wheel','rim',(p,t,i)=>{const x=(p[t[i]*3]+p[t[i+1]*3]+p[t[i+2]*3])/3,y=p[t[i]*3+1],z=p[t[i]*3+2];return x<.1?'#33373a':Math.hypot(y,z)<.2?'#9aa1a5':'#c9ced1'},k);tri('disc','#6c7175');tri('pad','#a3271d');smoothN(G,.75);return G}
const DUST=new THREE.Color('#b39468');
export function createFleet(scene,max=72){
  const paintM=new THREE.MeshPhysicalMaterial({roughness:.42,metalness:.3,clearcoat:1,clearcoatRoughness:.045,envMapIntensity:1.25}),glassM=new THREE.MeshStandardMaterial({color:'#141c21',roughness:.06,metalness:.75,envMapIntensity:1.2}),detM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.25}),lampM=new THREE.MeshBasicMaterial({toneMapped:false}),dbl=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.3,side:THREE.DoubleSide});
  const sets={},proto={};
  const inst=(g,m,n,shadow,tint)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=!!shadow;o.count=0;if(tint)o.setColorAt(0,new THREE.Color(1,1,1));scene.add(o);return o};
  for(const k in TYPES){const t=TYPES[k],s=proto[k]=shape(t),n=k==='tanker'?3:k==='police'?10:18;sets[k]={paint:inst(s.paint.build(),paintM,n,1,1),glass:inst(s.glass.build(),glassM,n,1),det:inst(s.det.build(),detM,n),front:inst(s.front.build(),lampM,n,0,1),rear:inst(s.rear.build(),lampM,n,0,1)}}
  const wheels=inst(wheelGeo().build(),dbl,max*6,1),wheelsHD=inst(wheelHD().build(),dbl,48,1);
  const shG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),blob=new THREE.InstancedMesh(shG,new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.42,depthWrite:false,map:softTex(),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),max);blob.frustumCulled=false;scene.add(blob);
  const beam=new THREE.InstancedMesh(shG,new THREE.MeshBasicMaterial({color:'#ffdca8',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,map:beamTex()}),max);beam.frustumCulled=false;scene.add(beam);
  const bar=inst(new THREE.BoxGeometry(.5,.13,.24),lampM,20,0,1),halo=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,map:softTex(1),toneMapped:false}),20);halo.frustumCulled=false;halo.setColorAt(0,new THREE.Color);scene.add(halo);
  const M=new THREE.Matrix4,B=new THREE.Matrix4,T=new THREE.Matrix4,E=new THREE.Euler,Q=new THREE.Quaternion,V=new THREE.Vector3,S=new THREE.Vector3,C=new THREE.Color;
  let hd=6;return{TYPES,proto,sets,setHD(n){hd=Math.min(12,n)},
    draw(cars,night,time,cam){const cnt={};let w=0,wh=0,i=0,b=0;const near=[...cars].sort((a,b)=>(a.s.x-cam.position.x)**2+(a.s.z-cam.position.z)**2-(b.s.x-cam.position.x)**2-(b.s.z-cam.position.z)**2).slice(0,hd),HD=new Set(near.filter(c=>!c.t.truck));for(const k in sets)cnt[k]=0;
      for(const c of cars){const t=c.t,st=sets[t.id],s=c.s,n=cnt[t.id];if(n>=st.paint.instanceMatrix.count||i>=max)continue;cnt[t.id]++;const y=c.y||0;
        const tl=c.tilt||0;E.set(s.pitch-tl,s.h,0,'YXZ');Q.setFromEuler(E);B.compose(V.set(s.x,y,s.z),Q,S.set(1,1,1));E.set(0,0,s.roll);B.multiply(T.makeRotationFromEuler(E));
        for(const p of['paint','glass','det','front','rear'])st[p].setMatrixAt(n,B);st.paint.setColorAt(n,c.dirt?C.set(c.color).lerp(DUST,c.dirt*.5).multiplyScalar(.8):C.set(c.color).multiplyScalar(.8));
        st.front.setColorAt(n,night>.25&&!c.parked?C.set('#fff3d6').multiplyScalar(1.25):C.set('#dfe5e8').multiplyScalar(.75));st.rear.setColorAt(n,c.braking?C.set('#ff2a1c').multiplyScalar(1.3):C.set(night>.25&&!c.parked?'#c01a12':'#6e1512'));
        E.set(-tl,s.h,0,'YXZ');M.makeRotationFromEuler(E);M.setPosition(s.x,y,s.z);const zf=t.wb/2+(t.baked?-.146*t.L/4.36:t.sport?-.02:.06),zr=-t.wb/2+(t.baked?-.146*t.L/4.36:t.bed?.12:0);for(const[z,f]of[[zf,1],[zr,0]])for(const sd of[1,-1]){E.set(s.spin/t.wr*sd,(f?-s.steer:0)+(sd<0?Math.PI:0),0,'YXZ');Q.setFromEuler(E);T.compose(V.set(sd*(t.W/2-(t.truck?.2:.115)),t.wr,z),Q,S.set(t.truck?.55:t.wr*.92,t.wr,t.wr));T.premultiply(M);HD.has(c)?wheelsHD.setMatrixAt(wh++,T):wheels.setMatrixAt(w++,T)}
        T.makeScale(t.W*1.45,1,t.L*1.22).setPosition(0,.085,0);blob.setMatrixAt(i,T.premultiply(M));T.makeScale(c.parked?0:7.5,1,c.parked?0:17).setPosition(0,.1,t.L/2+7.6);beam.setMatrixAt(i,T.premultiply(M));i++;
        if(t.police)for(const sd of[-1,1]){if(b>=20)break;const on=c.siren&&(Math.floor(time*7)%2===0)===(sd>0);T.makeTranslation(sd*.3,t.roof+.14,-.3);bar.setMatrixAt(b,T.premultiply(M));bar.setColorAt(b,C.set(sd>0?'#ff2418':'#2a5cff').multiplyScalar(on?1.6:.35));V.set(sd*.3,t.roof+.15,-.3).applyMatrix4(M);T.compose(V,cam.quaternion,S.setScalar(on?4.2:0));halo.setMatrixAt(b,T);halo.setColorAt(b,C.set(sd>0?'#ff2418':'#2a5cff'));b++}
      }
      for(const k in sets)for(const p in sets[k]){const m=sets[k][p];m.count=cnt[k];m.visible=cnt[k]>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
      wheels.count=w;wheels.instanceMatrix.needsUpdate=true;wheelsHD.count=wh;wheelsHD.instanceMatrix.needsUpdate=true;blob.count=beam.count=i;blob.instanceMatrix.needsUpdate=beam.instanceMatrix.needsUpdate=true;beam.material.opacity=night*.6;beam.visible=night>.05;bar.count=halo.count=b;bar.instanceMatrix.needsUpdate=halo.instanceMatrix.needsUpdate=true;if(b){bar.instanceColor.needsUpdate=halo.instanceColor.needsUpdate=true}}
  };
}
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function softTex(round){return cv(64,64,g=>{const q=g.createRadialGradient(32,32,round?0:8,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(round?.3:.45,`rgba(255,255,255,${round?.3:.85})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)})}
function beamTex(){return cv(64,128,g=>{for(const x of[22,42])for(let y=0;y<128;y++){const t=y/128,w=5+t*20,a=(1-t)*(1-t)*Math.min(1,t*9)*.8;const q=g.createLinearGradient(x-w,0,x+w,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,`rgba(255,255,255,${a})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-w,127-y,w*2,1)}})}
