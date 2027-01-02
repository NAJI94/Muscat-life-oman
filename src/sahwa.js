// Burj Al Sahwa as it stands: four dark towers joined by pointed arches, a blue and gold star clock on every side,
// round turrets on the corners, and a ring of pale marble walls with mosaics. The mosaic pictures are drawn here, not copied.
import * as THREE from 'three';import {MEM,slimCanvas} from './rgba.js';
import {TAU,lerp,rng,hyp} from './util.js';
const DK='#62504b',DK2='#54433f',CR='#d3c394',MB='#d9cebd',MB2='#c9bca8',HED='#4d6f33';
export const SAHWA=[4773,2594];
const arch=(u,hw,y0,y1)=>y0+(y1-y0)*Math.pow(Math.max(0,1-Math.abs(u)/hw),.62);
export function tower(k){const G=k.solid,D=k.det,PI=Math.PI;
  const ring=(r0,r1,y,col,n=48)=>{for(let i=0;i<n;i++){const a=TAU*i/n,b=TAU*(i+1)/n,p=(r,t)=>[Math.sin(t)*r,y,Math.cos(t)*r];G.quad(p(r1,a),p(r1,b),p(r0,b),p(r0,a),col)}};
  G.quad([-23,.06,23],[23,.06,23],[23,.06,-23],[-23,.06,-23],'#cfc2aa');
  // the four towers, pale on the inside
  for(const sx of[-1,1])for(const sz of[-1,1]){G.box(sx*9.45,0,sz*9.45,4.6,48,4.6,DK,{ao:.2});G.box(sx*8.55,0,sz*8.55,4,30,4,CR,{ao:.2});k.rect(sx*9.2,sz*9.2,5.2,5.2,48);
    for(const y of[7,15,23]){const f=[[sx*6.52,0,sz*8.6],[sx*8.6,0,sz*6.52]];D.box(f[0][0],y,f[0][2],.12,2.6,1.1,'#5a4a34');D.box(f[1][0],y,f[1][2],1.1,2.6,.12,'#5a4a34')}
    const x=sx*11.1,z=sz*11.1;G.lathe(x,z,[[.5,38.3],[2,39.2],[2.05,42.4],[2.65,43.1],[2.65,49.4]],20,DK,{ao:0});G.cyl(x,49.2,z,2.65,2.65,.2,20,DK2);for(let i=0;i<10;i++){const a=TAU*i/10;G.box(x+Math.sin(a)*2.4,49.4,z+Math.cos(a)*2.4,.8,1,.8,DK)}}
  G.box(0,28,0,22.4,2,22.4,CR);G.box(0,47.4,0,22,.6,22,DK2);
  for(let s=0;s<4;s++){k.frame(0,0,s*PI/2);const z=11.75,zi=10.9,hw=7.15,N=22;
    for(let i=0;i<N;i++){const a=-hw+hw*2*i/N,b=-hw+hw*2*(i+1)/N,ya=arch(a,hw,37,41.6),yb=arch(b,hw,37,41.6);G.quad([a,ya,z],[b,yb,z],[b,48,z],[a,48,z],DK).quad([a,ya,zi],[b,yb,zi],[b,yb,z],[a,ya,z],DK2).quad([b,ya,zi-1.4],[a,ya,zi-1.4],[a,48,zi-1.4],[b,48,zi-1.4],CR);k.det.beam([a*.965,lerp(ya,37,.04),zi+.12],[b*.965,lerp(yb,37,.04),zi+.12],.3,'#c9a24a')}
    G.box(0,29.7,zi-.1,14.2,.5,.9,'#c9a24a');for(const u of[-6.95,6.95])D.box(u,30.1,zi+.05,.28,7.1,.3,'#c9a24a');
    for(let u=-9;u<=9.1;u+=1.5)G.box(u,48,z-.4,.85,1.15,.8,DK);
    // main wall with its mosaic between two half columns
    G.box(0,0,21.6,25.4,11.4,1.4,MB,{ao:.18});G.box(0,0,22.5,23,.5,.5,MB2);G.box(0,11.4,21.6,25.8,.25,1.9,MB2);for(const u of[-13.3,13.3]){G.cyl(u,0,21.8,2.05,2.05,11.7,22,MB,{ao:.18});G.cyl(u,11.7,21.8,2.2,2.2,.25,22,MB2)}
    for(let u=-12;u<=12;u+=3)D.box(u,0,22.32,.03,11.4,.02,MB2);
    // the angle between two walls: a set back wall with a smaller mosaic and pointed niches
    k.frame(0,0,s*PI/2+PI/4);G.box(0,0,23.2,11.5,10.6,1.2,MB,{ao:.18});G.box(0,10.6,23.2,11.8,.22,1.6,MB2);for(const u of[-5,5]){for(let i=0;i<8;i++){const a=u-.62+1.24*i/8,b=u-.62+1.24*(i+1)/8;G.quad([a,3.6,23.83],[b,3.6,23.83],[b,arch(b-u,.62,7.4,8.6),23.83],[a,arch(a-u,.62,7.4,8.6),23.83],'#4c4034')}}
    // low garden wall in front of the angle
    k.frame(0,0,s*PI/2);for(const d of[-1,1]){G.box(d*19.3,0,24.2,9,4.3,.9,MB,{ao:.2});G.box(d*19.3,4.3,24.2,9.2,.18,1.2,MB2)}G.cyl(23.9,0,24,1.1,1.1,5,16,MB,{ao:.2});G.cyl(23.9,5,24,1.2,1.2,.2,16,MB2);
    k.wall(-24.8,24.8,24.8,24.8);
    // flag, hedges, shrubs, floodlights
    G.cyl(-9.5,11.4,20.6,.13,.09,13,8,'#d9dcde');k.solid.box(-8.9,21.4,20.6,.7,2.4,.05,'#c8202f');['#1f7a3d','#c8202f','#f7f5f0'].forEach((c,i)=>k.solid.box(-6.9,21.4+i*.8,20.6,3.3,.8,.05,c));
    for(const[u,w]of[[-16,13],[0,15],[16,13]]){k.hedge(u,28.6,w,1,.75);for(let q=-w/2+.6;q<w/2;q+=1.5)k.bush(u+q,28.6,.1)}for(const u of[-24,24])k.hedge(u,31,1,6,.7);
    for(const u of[-10.5,10.5]){for(let j=0;j<5;j++)k.bush(u+Math.sin(j*1.3)*.7,31.4+Math.cos(j*1.3)*.7,.8)}for(let u=-20;u<=20;u+=1.25)k.flower(u,33.6,Math.floor(u/5)&1);for(const u of[-7,0,7])k.lit.box(u,.05,26.2,1.4,.35,.4,'#fff');for(const u of[-33,33]){k.palm(u,38,1.05);k.palm(u*.72,43,.95)}}
  k.frame(0,0,0);k.wall(-24.8,24.8,-24.8,-24.8);k.wall(24.8,24.8,24.8,-24.8)}

/* ---- pictures ---- */
const css=(r,g,b)=>`rgb(${r|0},${g|0},${b|0})`;
function scene(i,W,H){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),R=rng(i*77+5),P=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach(([x,y],j)=>j?g.lineTo(x*W,y*H):g.moveTo(x*W,y*H));g.fill()},B=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x*W,y*H,w*W,h*H)},O=(col,x,y,r)=>{g.fillStyle=col;g.beginPath();g.arc(x*W,y*H,r*H,0,TAU);g.fill()};
  const sky=(a,b)=>{const q=g.createLinearGradient(0,0,0,H*.7);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H)};
  const dhow=(x,y,s,c1='#7a4a2a')=>{P(c1,[x-.1*s,y],[x+.12*s,y-.03*s],[x+.08*s,y+.1*s],[x-.07*s,y+.1*s]);P('#efe3c4',[x-.075*s,y-.04*s],[x+.03*s,y-.42*s],[x+.035*s,y-.05*s]);P('#d9c79c',[x+.03*s,y-.05*s],[x+.05*s,y-.3*s],[x+.11*s,y-.06*s]);g.strokeStyle='#4b2d18';g.lineWidth=Math.max(1,H*.012);g.beginPath();g.moveTo(x*W,y*H);g.lineTo((x+.03*s)*W,(y-.44*s)*H);g.stroke()};
  const palm=(x,y,s)=>{g.strokeStyle='#6d4a2c';g.lineWidth=H*.03*s;g.beginPath();g.moveTo(x*W,y*H);g.quadraticCurveTo((x+.01)*W,(y-.2*s)*H,x*W,(y-.36*s)*H);g.stroke();g.strokeStyle='#3f6b34';g.lineWidth=H*.028*s;for(let a=0;a<7;a++){const t=-PIh+(a-3)*.52;g.beginPath();g.moveTo(x*W,(y-.36*s)*H);g.quadraticCurveTo(x*W+Math.cos(t)*H*.16*s,(y-.36*s)*H+Math.sin(t)*H*.2*s,x*W+Math.cos(t)*H*.27*s,(y-.36*s)*H+Math.sin(t)*H*.1*s+H*.05*s);g.stroke()}},PIh=Math.PI/2;
  const hills=(y,c)=>{const p=[[0,1]];for(let x=0;x<=1.001;x+=.07)p.push([x,y-R()*.22]);p.push([1,1]);P(c,...p)};
  const fort=(x,y,s)=>{B('#c9a066',x-.09*s,y-.2*s,.18*s,.2*s);for(const d of[-1,1]){B('#b98d55',x+d*.1*s-.028*s,y-.34*s,.056*s,.34*s);for(let q=0;q<3;q++)B('#b98d55',x+d*.1*s-.028*s+q*.022*s,y-.38*s,.013*s,.05*s)}for(let q=0;q<6;q++)B('#c9a066',x-.085*s+q*.03*s,y-.24*s,.016*s,.05*s);B('#5a3a22',x-.016*s,y-.11*s,.032*s,.11*s)};
  const camel=(x,y,s)=>{g.fillStyle='#a87a45';g.beginPath();g.ellipse(x*W,(y-.13*s)*H,.05*s*W,.055*s*H,0,0,TAU);g.fill();O('#a87a45',x,y-.19*s,.045*s);for(const d of[-.035,-.02,.02,.035])B('#8f6438',x+d*s,y-.12*s,.006*s,.12*s);P('#a87a45',[x+.04*s,y-.12*s],[x+.075*s,y-.24*s],[x+.1*s,y-.235*s],[x+.095*s,y-.2*s],[x+.08*s,y-.2*s],[x+.055*s,y-.1*s]);B('#b23a2c',x-.03*s,y-.2*s,.06*s,.035*s)};
  const sea=(y,c='#2f7f97')=>{B(c,0,y,1,1-y);for(let q=0;q<70;q++)B(R()<.5?'#7fb9bf':'#1f5f7a',R(),y+R()*(1-y),.03+R()*.03,.012)};
  if(i===0){sky('#7fa9b8','#e9cf9c');O('#e8a23c',.8,.3,.12);hills(.52,'#b58f68');sea(.5);dhow(.28,.66,1.25);dhow(.55,.58,.75);dhow(.77,.74,1);dhow(.1,.55,.45);dhow(.92,.56,.4);for(let q=0;q<9;q++){const x=R(),y=.86+R()*.1;P('#e39a3c',[x,y],[x+.025,y-.02],[x+.035,y+.01],[x+.01,y+.03])}}
  if(i===1){sky('#6f9fb8','#f0ddb0');hills(.5,'#9a7b66');hills(.62,'#8a6a52');B('#a9b06a',0,.68,1,.32);B('#4c98a6',0,.86,1,.05);fort(.5,.72,1.5);for(const[x,s]of[[.08,1],[.17,1.3],[.27,.9],[.74,1],[.84,1.35],[.94,.9]])palm(x,.86,s)}
  if(i===2){sky('#d98a4a','#f3d9a0');O('#fff0c0',.22,.32,.14);P('#d9a860',[0,.6],[.3,.48],[.6,.62],[1,.46],[1,1],[0,1]);P('#c48f4c',[0,.8],[.45,.66],[1,.82],[1,1],[0,1]);for(let q=0;q<5;q++)camel(.24+q*.15,.8-(q%2)*.02,1.35);palm(.06,.78,1);palm(.95,.76,1.1)}
  if(i===3){sky('#86b3c9','#e6e2cc');O('#e8b04a',.5,.24,.11);hills(.56,'#a58a78');B('#b9a37a',0,.7,1,.3);for(let q=0;q<9;q++){const x=.06+q*.1,h=.14+R()*.2;B(['#f0e8d6','#dccfb4','#efe2c4'][q%3],x,.7-h,.075,h);for(let y=.72-h;y<.66;y+=.07)B('#3d6f8a',x+.015,y,.045,.025)}B('#f6f0e2',.47,.3,.02,.4);O('#2c7f86',.48,.3,.035);O('#2c7f86',.56,.52,.09);B('#f6f0e2',.52,.54,.08,.16);B('#575b5e',0,.8,1,.1);for(let q=0;q<12;q++)B('#f0e6c8',q/12,.845,.04,.012);palm(.03,.8,1);palm(.97,.8,1.1)}
  if(i===4){sky('#8db8c4','#ecd9ae');hills(.55,'#9d7c64');B('#8fa055',0,.66,1,.34);palm(.2,.86,1.5);palm(.44,.8,1.1);palm(.72,.88,1.6);B('#3f93a3',0,.88,1,.06)}
  if(i===5){sky('#efe0bd','#e3c98f');const d='#b58a34';P(d,[.38,.86],[.34,.6],[.42,.42],[.41,.3],[.5,.16],[.59,.3],[.58,.42],[.66,.6],[.62,.86]);P(d,[.6,.36],[.76,.3],[.62,.48]);g.strokeStyle=d;g.lineWidth=H*.05;g.beginPath();g.moveTo(.4*W,.38*H);g.quadraticCurveTo(.2*W,.42*H,.36*W,.72*H);g.stroke();O('#8a2f24',.5,.12,.04);B('#8a2f24',.35,.6,.3,.03)}
  if(i===6){sky('#9cc3cc','#dfe6cf');sea(.35);for(let q=0;q<7;q++){const x=.12+(q%4)*.22,y=.5+(q/4|0)*.26,c=['#e39a3c','#d9d2c0','#c65a3a'][q%3];g.fillStyle=c;g.beginPath();g.ellipse(x*W,y*H,.07*W,.07*H,0,0,TAU);g.fill();P(c,[x-.06,y],[x-.12,y-.08],[x-.12,y+.08]);O('#1f2f3a',x+.04,y-.015,.014)}}
  if(i===7){sky('#e9d5ab','#d9b77c');P('#d8d3c6',[.3,.2],[.46,.24],[.52,.5],[.44,.78],[.33,.72],[.36,.5]);B('#b58a34',.27,.17,.24,.06);P('#7a4a2a',[.34,.02],[.45,.02],[.43,.18],[.35,.18]);for(const y of[.34,.48,.6])B('#b58a34',.34,y,.15,.035);O('#c9b98f',.74,.62,.15);B('#a5623a',.66,.62,.16,.24);O('#e8a23c',.74,.46,.06)}
  return g.getImageData(0,0,W,H).data}
function mosaic(g,i,x0,y0,w,h,cw,ch){const d=scene(i,cw,ch),R=rng(i+31),tw=w/cw,th=h/ch;g.fillStyle='#8d8371';g.fillRect(x0,y0,w,h);for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const k=(y*cw+x)*4,v=.82+R()*.34,edge=x<3||y<3||x>=cw-3||y>=ch-3;let r=d[k]*v,q=d[k+1]*v,b=d[k+2]*v;if(edge){const s=(x+y)%3===0;r=s?205:32;q=s?186:52;b=s?130:104;r*=v;q*=v;b*=v}g.fillStyle=css(Math.min(255,r),Math.min(255,q),Math.min(255,b));g.fillRect(x0+x*tw+.4,y0+y*th+.4,tw-.8,th-.8)}}
function star(g,x,y,r,rot){g.beginPath();for(let i=0;i<4;i++){const a=rot+TAU*i/4;g[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath()}
function atlas(){const c=document.createElement('canvas'),k=MEM.home?.5:1;c.width=c.height=2048*k;const g=c.getContext('2d');g.scale(k,k);
  for(let i=0;i<4;i++)mosaic(g,i,(i%2)*1024,(i/2|0)*456,1024,452,146,64);for(let i=4;i<8;i++)mosaic(g,i,(i-4)*512,914,512,326,80,51);
  // blue tile field with the eight pointed star and the clock
  {const x=0,y=1246,w=800,h=672;g.fillStyle='#24468f';g.fillRect(x,y,w,h);for(let a=0;a<w;a+=20)for(let b=0;b<h;b+=20){g.fillStyle=(a/20+b/20)%2?'#3f6cc0':'#1b3370';g.fillRect(x+a+3,y+b+3,14,14);g.fillStyle='#b8cdf0';g.fillRect(x+a+8,y+b+8,4,4)}const X=x+w/2,Y=y+400,K=[[250,'#7a5a18'],[242,'#e0b653'],[222,'#1b3370'],[212,'#c99a3a'],[196,'#28324f']];for(const[r,q]of K)for(const t of[0,TAU/8]){g.fillStyle=q;star(g,X,Y,r,t);g.fill()}
    for(const t of[0,TAU/8]){g.strokeStyle='#e0b653';g.lineWidth=10;star(g,X,Y,232,t);g.stroke()}g.fillStyle='#e0b653';g.beginPath();g.arc(X,Y,154,0,TAU);g.fill();g.fillStyle='#fbf8ee';g.beginPath();g.arc(X,Y,142,0,TAU);g.fill();g.strokeStyle='#c9c2ae';g.lineWidth=2;for(let i=0;i<12;i++){g.beginPath();g.ellipse(X+Math.cos(TAU*i/12)*36,Y+Math.sin(TAU*i/12)*36,36,13,TAU*i/12,0,TAU);g.stroke()}
    g.fillStyle='#1c1c22';g.textAlign='center';g.textBaseline='middle';g.font='700 34px Tahoma,"Noto Naskh Arabic",sans-serif';const N='١٢,١,٢,٣,٤,٥,٦,٧,٨,٩,١٠,١١'.split(',');N.forEach((n,i)=>{const a=TAU*i/12;g.fillText(n,X+Math.sin(a)*113,Y-Math.cos(a)*113+2)});for(let i=0;i<60;i++){const a=TAU*i/60;g.lineWidth=i%5?2:5;g.strokeStyle='#1c1c22';g.beginPath();g.moveTo(X+Math.sin(a)*139,Y-Math.cos(a)*139);g.lineTo(X+Math.sin(a)*133,Y-Math.cos(a)*133);g.stroke()}}
  g.textAlign='center';g.textBaseline='middle';g.direction='rtl';const T=(s,y,f)=>{g.font=`700 ${f}px "Readex Pro","Noto Kufi Arabic","Geeza Pro",Tahoma,sans-serif`;g.fillStyle='#e6d9b4';g.fillText(s,1424,y)};T('برج الصحوة',1330,150);T('صفر ١٤٠٦هـ   أكتوبر ١٩٨٥م',1440,58);g.fillStyle='#17181c';g.fillRect(1990,1990,50,50);return c}
export function sahwaArt(SU){const [X,Z]=SAHWA,p=[],n=[],u=[],ix=[],S=2048;const face=(a,z,pts,uv)=>{const C=Math.cos(a),Q=Math.sin(a),b=p.length/3;for(let i=0;i<pts.length;i++){const[x,y]=pts[i];p.push(x*C+z*Q,y,-x*Q+z*C);n.push(Q,0,C);u.push(uv[i][0]/S,1-uv[i][1]/S)}for(let i=1;i+1<pts.length;i++)ix.push(b,b+i,b+i+1)},rect=(a,z,cx,cy,w,h,x,y,W,H)=>face(a,z,[[cx-w/2,cy-h/2],[cx+w/2,cy-h/2],[cx+w/2,cy+h/2],[cx-w/2,cy+h/2]],[[x,y+H],[x+W,y+H],[x+W,y],[x,y]]);
  for(let s=0;s<4;s++){const a=s*Math.PI/2;rect(a,22.36,0,5.75,19.4,8.55,(s%2)*1024,(s/2|0)*456,1024,452);rect(a+Math.PI/4,23.84,0,6.3,7.4,4.7,s*512,914,512,326);rect(a,11.8,0,44.8,11.6,4.3,950,1240,950,270*1.3);
    const pts=[[-7.1,30.1],[7.1,30.1]];for(let i=0;i<=20;i++){const x=7.1-14.2*i/20;pts.push([x,arch(x,7.15,37,41.6)])}face(a,10.95,pts,pts.map(([x,y])=>[400+x*55.6,1246+672-(y-30.1)*57]))}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
  const t=slimCanvas(new THREE.CanvasTexture(atlas()));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;document.fonts?.load?.('700 60px "Readex Pro"','برج').then(()=>{t.image=atlas();t.needsUpdate=true}).catch(()=>{});
  const m=new THREE.MeshLambertMaterial({map:t,alphaTest:.4,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.05}),G=new THREE.Group;G.position.set(X,0,Z);G.add(new THREE.Mesh(g,m));
  const hm=new THREE.MeshLambertMaterial({color:'#15161a'}),bar=(w,l)=>{const b=new THREE.PlaneGeometry(w,l);b.translate(0,l/2-.25,0);return b},H=[];for(let s=0;s<4;s++){const q=new THREE.Group;q.rotation.y=s*Math.PI/2;for(const[b,z]of[[bar(.3,1.55),11.02],[bar(.18,2.45),11.05]]){const e=new THREE.Mesh(b,hm);e.position.set(0,34.87,z);q.add(e);H.push(e)}G.add(q)}
  return{g:G,tick(hr,x,z){G.visible=hyp(X-x,Z-z)<2600;if(!G.visible)return;m.emissiveIntensity=.04+SU.night.value*.62;H.forEach((h,i)=>{h.rotation.z=-(i%2?hr%1:hr%12/12)*TAU})}}}
