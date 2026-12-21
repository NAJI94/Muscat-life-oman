// Omani-flavoured architecture. Every function draws into a "kit": {solid, glass, lit, sign, wall(), post()}.
import {rng,TAU} from './util.js';
const WALL=['#f3ecdf','#efe4d0','#f7f3ea','#e8d9c0','#eadfce','#f1e6d8','#dfcdb2','#f5efe6'];
const WOOD='#6b4226',FRAME='#fbf7ef',STONE='#cdb692',DARK='#3a3431';
export const SIGNS=['كرك وفطاير','بقالة النور','خياط دشاديش','حلوى عمانية','مخبز الحي','مشاكيك بو سالم','صيدلية','حلاق الموالح','عطور ولبان','مغسلة ملابس','قهوة مختصة','مغسلة السيارات','نادي اللياقة','أسماك طازجة','تمور النخيل','كماليات سيارات',
 'مول الموالح','سوق الموالح','محطة الوقود','كراج أبو ناصر','معرض المركبات','مركز الشرطة','كرك الكورنيش','فندق البحر','مصنع اللبان','المستوصف','ملعب الفريق','حصن الموالح','الكورنيش ↑','وسط الحي ↓','مكتب التوصيل','موقع الحفر'];
export const SIGN={mall:16,market:17,fuel:18,garage:19,showroom:20,police:21,cafe:22,hotel:23,workshop:24,clinic:25,pitch:26,fort:27,rig:31},BIZSIGN={grocery:1,barber:7,grill:5,wash:11,gym:12,tailor:2,courier:30};

// window on a wall whose outward normal is +z of the current frame; x,y = centre-bottom, z = wall plane
function win(k,x,y,z,w,h,arch,lit,frame=FRAME){
  const G=k.det,L=lit?k.lit:k.glass,o=z+.09,i=z+.1,e=.13;
  if(!arch){G.box(x,y-e,z+.045,w+e*2,h+e*2,.09,frame,{skip:'b'});L.quad([x-w/2,y,i],[x+w/2,y,i],[x+w/2,y+h,i],[x-w/2,y+h,i],'#ffffff');G.box(x,y,i+.01,.05,h,.03,frame,{skip:'b',top:false})}
  else{const s=6,fan=(B,r,zz,c,bot)=>{const yy=y+h-w/2;let pr=null;B.quad([x-r,bot,zz],[x+r,bot,zz],[x+r,yy,zz],[x-r,yy,zz],c);for(let q=0;q<=s;q++){const t=Math.PI*q/s,p=[x+Math.cos(t)*r,yy+Math.sin(t)*r*1.25,zz];if(pr)B.tri([x,yy,zz],pr,p,c);pr=p}};
    fan(G,w/2+e,o,frame,y-e);fan(L,w/2,i,'#ffffff',y);G.box(x,y-e-.06,z+.12,w+.5,.09,.24,frame,{skip:'b'})}
}
// run fn on each side of a w×d box: frame is rotated so +z is the wall's outward normal
function sides(k,l,cx,cz,w,d,fn,list='fbrl'){
  const all={f:[0,d/2,w],r:[Math.PI/2,w/2,d],b:[Math.PI,d/2,w],l:[-Math.PI/2,w/2,d]};
  for(const s of list){const[a,off,len]=all[s],c=Math.cos(l.rot),n=Math.sin(l.rot),x=l.x+cx*c+cz*n,z=l.z-cx*n+cz*c;k.frame(x,z,l.rot+a);fn(off,len,s)}k.frame(l.x,l.z,l.rot);
}
const parapet=(G,x,z,y,w,d,c,h=.8)=>{const t=.22;G.box(x,y,z+d/2-t/2,w,h,t,c);G.box(x,y,z-d/2+t/2,w,h,t,c);G.box(x-w/2+t/2,y,z,t,h,d-t*2,c);G.box(x+w/2-t/2,y,z,t,h,d-t*2,c)};
const merlons=(G,x,z,y,w,d,c,step=1.1)=>{G=G.det||G;const one=(px,pz)=>{G.box(px,y,pz,.5,.34,.22,c);G.box(px,y+.34,pz,.24,.2,.22,c)};for(let a=-w/2+.3;a<=w/2-.2;a+=step){one(x+a,z+d/2-.11);one(x+a,z-d/2+.11)}for(let a=-d/2+1.2;a<=d/2-1;a+=step){G.box(x-w/2+.11,y,z+a,.22,.45,.45,c);G.box(x+w/2-.11,y,z+a,.22,.45,.45,c)}};
const tank=(G,x,y,z)=>{G=G.det||G;G.box(x,y,z,1.5,.35,1.5,'#9a948a');G.cyl(x,y+.35,z,.62,.62,1.15,10,'#f4f1ea');G.cyl(x,y+1.5,z,.3,.25,.14,8,'#d9d4c8')};
const dish=(G,x,y,z)=>{G=G.det||G;G.beam([x,y,z],[x,y+.9,z],.07,'#8c8f92');G.quad([x-.45,y+.6,z+.1],[x+.45,y+.6,z+.1],[x+.45,y+1.35,z-.25],[x-.45,y+1.35,z-.25],'#dedbd4')};
const ac=(G,x,y,z)=>{G=G.det||G;G.box(x,y,z,.85,.65,.4,'#d6d4cd');G.box(x,y+.12,z+.21,.55,.42,.03,'#6d7072',{skip:'b'})};

export function villa(k,l){
  const R=rng(l.seed),G=k.solid,{w:W,d:D}=l,col=WALL[R()*WALL.length|0],trim=R()<.35?STONE:FRAME,arch=R()<.55,bw=W-6.4-R()*1.6,bd=D-10.5-R()*1.5,cz=-D/2+2.2+bd/2,cx=(R()-.5)*1.4,fl=3.35,floors=R()<.86?2:1,H=.45+fl*floors;
  k.frame(l.x,l.z,l.rot);
  G.box(cx,0,cz,bw+.5,.45,bd+.5,STONE);G.box(cx,.45,cz,bw,H-.45,bd,col,{ao:.22,topCol:'#cfc3ae'});
  // offset wing gives each villa its own silhouette
  const ww=bw*(.38+R()*.12),ws=R()<.5?-1:1,wz=cz+bd/2+.9,wh=H+(R()<.5?.6:-fl*(floors-1));
  G.box(cx+ws*(bw-ww)/2,.45,wz,ww,Math.max(3.4,wh-.45),1.9,col,{ao:.22,topCol:'#cfc3ae'});
  const wH=.45+Math.max(3.4,wh-.45);if(wh>H-1)parapet(G,cx+ws*(bw-ww)/2,wz,wH,ww,1.9,trim,.5);
  G.box(cx,.45+fl-.12,cz,bw+.14,.2,bd+.14,trim,{top:true});
  parapet(G,cx,cz,H,bw,bd,col,.85);G.box(cx,H+.85,cz+bd/2-.1,bw+.1,.1,.34,trim);if(R()<.42)merlons(G,cx,cz,H+.85,bw,bd,trim,1.25);
  // entrance portico
  const px=cx-ws*(ww/2+.1),pw=Math.min(4.4,bw-ww-.4),pz=cz+bd/2;
  G.box(px,.0,pz+1.2,pw+.6,.42,2.6,STONE);G.box(px,.42+2.95,pz+1.15,pw+.3,.5,2.5,trim);for(const s of[-1,1]){G.cyl(px+s*(pw/2-.15),.42,pz+2.1,.19,.16,2.95,10,trim);G.box(px+s*(pw/2-.15),3.12,pz+2.1,.5,.26,.5,trim)}
  G.box(px,.45,pz+.05,1.7,2.55,.1,trim,{skip:'b'});G.box(px-.38,.45,pz+.1,.7,2.3,.1,WOOD,{skip:'b'});G.box(px+.38,.45,pz+.1,.7,2.3,.1,WOOD,{skip:'b'});
  k.lamp&&k.lit.box(px,3.2,pz+1.1,.4,.12,.4,'#fff');
  sides(k,l,cx,cz,bw,bd,(o,len,s)=>{const n=Math.max(2,Math.floor(len/3.6));for(let f=0;f<floors;f++)for(let i=0;i<n;i++){const x=-len/2+(i+.5)*len/n;if(s==='f'){const gx=x;if(Math.abs(gx-ws*(bw-ww)/2)<ww/2+.6)continue;if(f===0&&Math.abs(gx+ws*(ww/2+.1))<pw/2)continue}if(R()<.1)continue;win(k,x,1.35+f*fl,o,s==='f'?1.35:1.05,1.6,arch,R()<.42,trim);if(s!=='f'&&R()<.25)ac(G,x+1.1,1+f*fl,o+.22)}});
  k.frame(l.x,l.z,l.rot);{const x=cx+ws*(bw-ww)/2,o=wz+.95;for(let f=0;f<(wh>H-1?floors:1);f++)win(k,x,1.3+f*fl,o,Math.min(2.1,ww-1.2),1.75,arch,R()<.5,trim)}
  // roof life
  G.box(cx-ws*bw*.24,H,cz-bd*.18,3.2,2.3,2.8,col,{topCol:'#cfc3ae'});tank(G,cx+ws*bw*.25,H,cz-bd*.25);if(R()<.7)dish(G,cx+ws*bw*.05,H,cz+bd*.1);
  // boundary wall with a car gate
  const hw=W/2-.25,hd=D/2-.25,wl=1.9+R()*.5,wc=R()<.5?col:'#e6d8bf',gx=-ws*(W/2-3.6),g=2.3;
  const seg=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);if(L<.3)return;G.box((x0+x1)/2,0,(z0+z1)/2,Math.abs(x1-x0)+.26,wl,Math.abs(z1-z0)+.26,wc,{ao:.25});G.box((x0+x1)/2,wl,(z0+z1)/2,Math.abs(x1-x0)+.4,.12,Math.abs(z1-z0)+.4,trim);k.wall(x0,z0,x1,z1)};
  seg(-hw,-hd,hw,-hd);seg(-hw,-hd,-hw,hd);seg(hw,-hd,hw,hd);seg(-hw,hd,gx-g,hd);seg(gx+g,hd,hw,hd);
  for(const s of[-1,1]){G.box(gx+s*g,0,hd,.6,wl+.55,.6,trim);G.box(gx+s*g,wl+.55,hd,.76,.12,.76,wc);k.post(gx+s*g,hd,.45)}
  if(R()<.5){for(let i=0;i<7;i++)G.box(gx-g+.5+i*.6,.15,hd,.07,wl-.1,.05,WOOD);G.box(gx,wl*.5,hd,g*2-.4,.1,.07,WOOD);k.wall(gx-g,hd,gx+g,hd)}
  else G.quad([gx-g,.03,hd+3.4],[gx+g,.03,hd+3.4],[gx+g,.03,cz+bd/2+2],[gx-g,.03,cz+bd/2+2],'#b9ab95');
  k.rect(cx,cz,bw+.1,bd+.1,H);k.rect(cx+ws*(bw-ww)/2,wz,ww,1.9,wH);
  if(R()<.75)k.palm(ws*(W/2-1.7),D/2-2.2,.75+R()*.3);if(R()<.55)k.bush(ws*(W/2-4),D/2-1.6,R());if(R()<.35)k.bougain(ws*(W/2-.6),D/2-.2,R());
}
function signBoard(k,x,y,z,w,h,i){const c=i%2,r=i/2|0,e=.004;k.solid.box(x,y,z-.06,w+.14,h+.14,.12,DARK);k.sign.quad([x-w/2,y+.07,z+.02],[x+w/2,y+.07,z+.02],[x+w/2,y+h+.07,z+.02],[x-w/2,y+h+.07,z+.02],'#ffffff',[1,1,1,1],[c/2+e,1-(r+1)/16+e,c/2+.5-e,1-r/16-e])}
export {signBoard};

export function shops(k,l){
  const R=rng(l.seed),G=k.solid,{w:W,d:D}=l,col=WALL[R()*WALL.length|0],acc=R()<.4?STONE:R()<.5?'#c7a27c':'#d8cdbb',floors=2+(R()*3|0),bw=W-1.4,bd=D-9,cz=-D/2+.8+bd/2,g=4.1,fl=3.2,H=g+fl*floors,zf=cz+bd/2;
  k.frame(l.x,l.z,l.rot);G.box(0,0,zf+2.1,W-.6,.14,4.2,'#b8ad9c');
  G.box(0,0,cz,bw,g,bd,acc,{ao:.2});G.box(0,g,cz,bw,H-g,bd,col,{ao:.1,topCol:'#cabfa9'});G.box(0,g-.1,cz,bw+.4,.35,bd+.4,FRAME);parapet(G,0,cz,H,bw,bd,col,.9);G.box(0,H+.9,zf-.1,bw+.12,.12,.4,FRAME);
  const n=3,sw=bw/n;for(let i=0;i<n;i++){const x=-bw/2+(i+.5)*sw,lit=R()<.8?k.lit:k.glass;lit.quad([x-sw/2+.45,.2,zf+.05],[x+sw/2-.45,.2,zf+.05],[x+sw/2-.45,2.75,zf+.05],[x-sw/2+.45,2.75,zf+.05],'#fff');for(const s of[-1,0,1])G.box(x+s*(sw/2-.45),.14,zf+.06,.1,2.7,.08,DARK,{skip:'b'});signBoard(k,x,2.95,zf+.1,sw-.7,.82,l.biz?BIZSIGN[l.biz]:[0,1,2,3,4,5,6,7,8,9,10,13,14,15][R()*14|0]);
    const ac1=['#b5342b','#1d6b63','#c98a2b','#2f4a7a','#6b2f4f'][R()*5|0];if(R()<.6)G.quad([x-sw/2+.3,2.35,zf+1.75],[x+sw/2-.3,2.35,zf+1.75],[x+sw/2-.3,2.95,zf+.12],[x-sw/2+.3,2.95,zf+.12],ac1).quad([x+sw/2-.3,2.35,zf+1.75],[x-sw/2+.3,2.35,zf+1.75],[x-sw/2+.3,2.95,zf+.12],[x+sw/2-.3,2.95,zf+.12],ac1,[.6,.6,.6,.6])}
  const arch=R()<.5,bal=R()<.6;
  sides(k,l,0,cz,bw,bd,(o,len,s)=>{const m=Math.floor(len/3.4);for(let f=0;f<floors;f++)for(let i=0;i<m;i++){const x=-len/2+(i+.5)*len/m,y=g+.75+f*fl;if(s!=='f'&&R()<.3)continue;win(k,x,y,o,1.4,1.75,arch,R()<.45);if(s==='f'&&bal&&i%2===1){G.box(x,y-.55,o+.55,2.5,.14,1.1,FRAME);for(let q=-1.15;q<1.2;q+=.23)G.det.box(x+q,y-.41,o+1.05,.05,.8,.05,WOOD,{top:false});G.box(x,y+.4,o+1.05,2.5,.07,.09,WOOD)}else if(R()<.4)ac(G,x+.2,y-.7,o+.25)}});
  k.frame(l.x,l.z,l.rot);tank(G,-bw*.3,H,cz);tank(G,-bw*.18,H,cz);G.box(bw*.25,H,cz-1,3.4,2.4,3,col);dish(G,bw*.05,H,cz+1);k.rect(0,cz,bw,bd,H);k.post(-W/2+1,zf+3.7,.2);
  for(const s of[-1,1])if(R()<.6)k.bush(s*(W/2-1.4),zf+3.4,R());
}
const pave=(G,w,d,c='#a59c8e')=>G.quad([-w/2,.05,d/2],[w/2,.05,d/2],[w/2,.05,-d/2],[-w/2,.05,-d/2],c);
const bays=(G,x0,x1,z,d=5)=>{for(let x=x0;x<=x1+.01;x+=2.9)G.quad([x-.06,.065,z+d/2],[x+.06,.065,z+d/2],[x+.06,.065,z-d/2],[x-.06,.065,z-d/2],'#f2efe6')};

export const landmarks={
  mall(k,p){const G=k.solid;pave(G,150,96,'#8d8880');const c='#efe6d6';k.r(0,-20,128,50,14,c);
    for(let i=0;i<9;i++){const x=-56+i*14;G.box(x,0,5.3,1.4,15.4,1,STONE,{ao:.2});if(Math.abs(x)>8){win(k,x+7<60?x+7:x,8.4,5,7,3.6,true,i%2,FRAME)}}
    k.lit.quad([-54,.3,5.12],[54,.3,5.12],[54,4.6,5.12],[-54,4.6,5.12],'#fff');for(let x=-54;x<=54;x+=3)G.box(x,.1,5.15,.14,4.6,.1,DARK,{skip:'b'});
    G.box(0,0,8,22,1,8,STONE);for(const x of[-9,-3.2,3.2,9])G.cyl(x,0,11.2,.55,.48,12,12,FRAME,{ao:.2});G.box(0,12,8.4,23,2.6,7.4,FRAME);signBoard(k,0,12.3,12.2,16,1.95,SIGN.mall);G.dome(0,14.6,2,9,7,24,'#2c7f86');G.cyl(0,14,2,9.4,9.4,.9,24,FRAME);G.cyl(0,21.4,2,.12,.05,2.2,6,'#d8b45a');
    for(const x of[-60,60]){G.box(x,0,3,9,18,9,c,{ao:.15});merlons(G,x,3,18,9,9,FRAME,1.4)}k.rect(-60,3,9,9,18);k.rect(60,3,9,9,18);parapet(G,0,-20,14,128,50,c,1.1);for(const x of[-40,-20,24,44])G.box(x,14,-22,7,1.8,5,'#b7b4ac');
    for(const z of[24,38])bays(G,-58,58,z);for(const x of[-66,-33,33,66])k.palm(x,31,1);k.post(0,11,1)},
  market(k,p){const G=k.solid;pave(G,96,70,'#b3a48c');k.r(0,-24,86,16,6.5,'#ead9bb');merlons(G,0,-24,6.5,86,16,FRAME,1.6);for(let i=0;i<12;i++){const x=-38.5+i*7;k.lit.quad([x-2.3,.2,-15.9],[x+2.3,.2,-15.9],[x+2.3,3,-15.9],[x-2.3,3,-15.9],'#fff');signBoard(k,x,3.4,-15.85,5,.75,[3,8,14,13,4,0,1,8,14,2,9,3][i])}signBoard(k,0,6.9,-16,13,1.6,SIGN.market);
    const cl=['#b5342b','#e8dcc2','#1d6b63','#c98a2b','#2f4a7a'];for(let r=0;r<2;r++)for(let i=0;i<8;i++){const x=-35+i*10,z=-2+r*15,c=cl[(i+r*2)%5];for(const s of[-1,1])for(const t of[-1,1])G.cyl(x+s*2.4,0,z+t*2,.06,.06,2.6,5,WOOD);G.quad([x-2.8,2.5,z+2.5],[x+2.8,2.5,z+2.5],[x+2.8,3.2,z],[x-2.8,3.2,z],c).quad([x+2.8,2.5,z-2.5],[x-2.8,2.5,z-2.5],[x-2.8,3.2,z],[x+2.8,3.2,z],c,[.85,.85,.85,.85]).quad([x+2.8,2.5,z+2.5],[x-2.8,2.5,z+2.5],[x-2.8,3.2,z],[x+2.8,3.2,z],c,[.5,.5,.5,.5]).quad([x-2.8,2.5,z-2.5],[x+2.8,2.5,z-2.5],[x+2.8,3.2,z],[x-2.8,3.2,z],c,[.5,.5,.5,.5]);G.box(x,0,z,4.4,.85,1.6,WOOD,{ao:.2});for(let q=0;q<4;q++)G.dome(x-1.6+q*1.06,.85,z,.46,.34,7,['#e0812d','#7a3b1c','#8fae3b','#c23b2e','#e3bd45'][(i+q+r)%5]);k.post(x,z,1.7)}},
  fuel(k,p){const G=k.solid;pave(G,64,58,'#8f8b84');for(const x of[-20,-4])for(const z of[-10,10]){G.box(x,0,z,1,5.6,1,FRAME,{ao:.2});k.post(x,z,.8)}G.box(-12,5.6,0,30,1.1,30,'#f7f3ea');G.box(-12,5.75,0,30.3,.5,30.3,'#1d6b63');k.lit.quad([-26,5.58,-14],[2,5.58,-14],[2,5.58,14],[-26,5.58,14],'#fff');
    for(const x of[-20,-4])for(const z of[-4,4]){G.box(x,0,z,1.6,.2,4.4,'#c9c2b4');G.box(x,.2,z,.9,1.9,.7,'#f4efe4');G.box(x,1.3,z,.95,.5,.72,'#1d6b63');k.post(x,z,1)}k.r(22,0,14,30,4.6,'#efe6d6');k.frame(p.x,p.z,-Math.PI/2);k.lit.quad([-12,.3,-14.9],[12,.3,-14.9],[12,3,-14.9],[-12,3,-14.9],'#fff');signBoard(k,0,3.3,-14.8,10,1.15,SIGN.fuel);k.frame(p.x,p.z);G.box(-29.5,0,25,.5,8,2.6,'#1d6b63');k.post(-29.5,25,.7)},
  garage(k,p){const G=k.solid;pave(G,66,44,'#7f7a73');k.r(-14,0,28,36,6.4,'#e2cfae');parapet(G,-14,0,6.4,28,36,FRAME,.9);k.frame(p.x,p.z,Math.PI/2);for(const x of[-11,0,11]){G.box(x,0,.05,8,4.6,.12,'#2d2b2b',{skip:'b'});for(let y=.4;y<4.4;y+=.45)G.box(x,y,.1,7.6,.06,.06,'#4a4745',{skip:'b'})}signBoard(k,0,4.95,.12,16,1.3,SIGN.garage);k.frame(p.x,p.z);
    for(let i=0;i<6;i++)G.lathe(-27+.9*(i%2)+26,15-.2*(i%3),[[.2,.24*(i/2|0)],[.42,.24*(i/2|0)],[.42,.24*(i/2|0)+.22],[.2,.24*(i/2|0)+.22]],10,'#1c1b1c');G.box(3,0,-14,3,1.1,1.4,'#b5342b');k.rect(3,-14,3,1.4,1)},
  showroom(k,p){const G=k.solid;pave(G,68,46,'#cfc8bb');k.r(18,0,26,38,7.4,'#f3f0ea');k.frame(p.x,p.z,-Math.PI/2);k.lit.quad([-18,.2,-4.9],[18,.2,-4.9],[18,5.2,-4.9],[-18,5.2,-4.9],'#fff');for(let x=-18;x<=18;x+=4)G.box(x,0,-4.85,.16,5.4,.16,DARK,{skip:'b'});G.box(0,5.3,-4.7,38,.5,1,'#0f4f55');signBoard(k,0,5.95,-4.75,14,1.2,SIGN.showroom);k.frame(p.x,p.z);for(const z of[-14,-4.5,5,14.5])G.cyl(-14,.02,z,3.4,3.4,.12,28,'#e9e4da')},
  mosque(k,p){const G=k.solid,W='#faf7f0',B='#2c7f86',Y='#d8b45a';pave(G,72,66,'#d9cfbd');k.r(-6,-8,34,30,9,W);G.box(-6,9,-8,35,.5,31,FRAME);merlons(G,-6,-8,9.5,34,30,W,1.35);
    G.cyl(-6,9.4,-8,8.6,8.6,2.6,28,W);for(let i=0;i<14;i++){const a=TAU*i/14;k.lit.box(-6+Math.sin(a)*8.6,10,-8+Math.cos(a)*8.6,.5,1.3,.5,'#fff')}G.onion(-6,12,-8,9,11,32,B);G.cyl(-6,22.8,-8,.16,.05,2.6,6,Y);for(const[x,z]of[[-19,-19],[7,-19],[-19,3],[7,3]]){G.cyl(x,9.4,z,2.1,2.1,.9,14,W);G.onion(x,10.2,z,2.3,3,16,B);G.cyl(x,13,z,.07,.03,1,5,Y)}
    // arcade facing the arterial (east) and south
    for(let i=0;i<7;i++){const z=-20+i*4.6;G.box(15.6,0,z,.7,5,.7,W,{ao:.15})}G.box(13.6,5,-6.2,5,1,29.6,W);k.frame(p.x+11,p.z-6.2,Math.PI/2);for(let i=0;i<6;i++)win(k,-11.5+i*4.6,.6,.02,2.2,3.7,true,true,W);k.frame(p.x-6,p.z+7,0);for(let i=0;i<7;i++)win(k,-13.5+i*4.5,1.4,.02,1.7,4.6,true,i%2,W);k.frame(p.x,p.z);for(let i=0;i<6;i++)k.post(15.6,-20+i*4.6,.4);
    // minaret
    const mx=20,mz=20;G.box(mx,0,mz,5.2,11,5.2,W,{ao:.18});G.box(mx,11,mz,6,.6,6,FRAME);G.cyl(mx,11.6,mz,2,1.8,13,12,W);G.cyl(mx,24.6,mz,2.9,2.9,.5,12,FRAME);for(let i=0;i<10;i++){const a=TAU*i/10;G.box(mx+Math.sin(a)*2.7,25.1,mz+Math.cos(a)*2.7,.12,.9,.12,W)}G.cyl(mx,25.1,mz,1.4,1.3,6,12,W);k.lit.cyl(mx,27.2,mz,1.45,1.42,1.8,12,'#fff');G.onion(mx,31,mz,1.8,3.4,16,B);G.cyl(mx,34.2,mz,.09,.03,1.5,5,Y);k.rect(mx,mz,5.2,5.2,20);
    for(const[x,z]of[[-30,28],[-18,28],[-6,28],[32,-26],[32,-12],[32,2],[-32,-26]])k.palm(x,z,1);G.cyl(-6,.05,17,3.4,3.4,.7,8,FRAME);G.cyl(-6,.75,17,3,3,.02,8,'#3d8f9c');k.post(-6,17,3.4)},
  police(k,p){const G=k.solid;pave(G,66,56,'#9a958c');k.r(12,-6,36,30,9.6,'#e9e3d6');G.box(12,9.6,-6,37,.6,31,'#234a86');parapet(G,12,-6,10.2,36,30,'#e9e3d6',.8);k.frame(p.x-6,p.z-6,-Math.PI/2);for(let i=0;i<7;i++)for(let f=0;f<2;f++)if(i!==3||f)win(k,-12+i*4,1.3+f*4.1,0,1.6,2,false,(i+f)%2);G.box(0,0,.9,4.4,3.8,1.8,'#234a86');k.lit.quad([-1.4,.1,1.82],[1.4,.1,1.82],[1.4,2.9,1.82],[-1.4,2.9,1.82],'#fff');signBoard(k,0,8.1,.12,9.5,1.15,SIGN.police);k.frame(p.x,p.z);bays(G,-28,-14,18);G.cyl(-24,0,-22,.09,.07,11,6,'#cfd2d4');
    ['#1f7a3d','#c8202f','#f7f5f0'].forEach((c,i)=>G.box(-22.1,8.4+i*.7,-22,3,.7,.04,c));G.box(-23.4,8.4,-22,.8,2.1,.06,'#c8202f');k.post(-24,-22,.2)},
  home(k,p){villa(k,{x:p.x,z:p.z,w:28,d:28,rot:-Math.PI/2,seed:4242})},
  park(k,p){const G=k.solid;G.quad([-75,.06,33],[75,.06,33],[75,.06,-33],[-75,.06,-33],'#7d9a4e');G.quad([-75,.08,2],[75,.08,2],[75,.08,-2],[-75,.08,-2],'#d6c7a8');G.quad([-2,.08,33],[2,.08,33],[2,.08,-33],[-2,.08,-33],'#d6c7a8');G.cyl(0,.05,0,8,8,.12,28,'#d6c7a8');G.cyl(0,.1,0,4.4,4.2,.8,20,FRAME);G.cyl(0,.9,0,3.9,3.9,.02,20,'#3d9caa');G.cyl(0,.9,0,.5,.3,1.8,10,FRAME);G.cyl(0,2.6,0,1.5,1.2,.25,14,FRAME);k.post(0,0,4.4);
    for(let i=0;i<26;i++){const x=-70+(i%13)*11.6,z=i<13?-22:20;(i%3?k.palm:k.tree)(x,z+((i*7)%5-2),.9+(i%4)*.08)}for(let i=0;i<8;i++){const x=-60+i*17;if(Math.abs(x)<6)continue;G.box(x,.4,4,2,.1,.6,WOOD);G.box(x,.9,4.3,2,.5,.08,WOOD);G.box(x,.05,4,1.6,.36,.3,DARK)}
    for(const x of[-40,40]){for(let i=0;i<6;i++){const a=TAU*i/6;G.cyl(x+Math.sin(a)*3,0,-12+Math.cos(a)*3,.12,.1,2.8,6,FRAME)}G.lathe(x,-12,[[4,2.8],[.2,4.7],[0,4.8]],6,'#b9623a',{flat:true})}},
  cafe(k,p){const G=k.solid;pave(G,44,42,'#a89c89');k.r(4,-2,16,12,4.4,'#7a4a2b');G.box(4,4.4,-2,19,.4,15,'#f4ead6');k.frame(p.x+4,p.z-8,Math.PI);k.lit.quad([-6,1,.05],[6,1,.05],[6,3,.05],[-6,3,.05],'#fff');G.box(0,.9,.4,12.6,.15,.8,FRAME);signBoard(k,0,4.9,.1,10,1.3,SIGN.cafe);k.frame(p.x,p.z);
    G.lathe(-12,-10,[[0,0],[1.3,0],[1.6,2.2],[1.75,2.3],[1.6,2.4],[0,2.4]],16,'#f4ead6',{cols:['#f4ead6','#c9702c','#f4ead6','#f4ead6','#8a4a1e']});k.post(-12,-10,1.7);for(let i=0;i<5;i++){const x=-14+i*7,z=11;G.cyl(x,0,z,.08,.08,2.7,6,WOOD);G.lathe(x,z,[[2,2.3],[.05,3.1]],8,i%2?'#c9702c':'#f4ead6',{flat:true});G.cyl(x,.7,z,.8,.8,.08,12,WOOD);k.post(x,z,.6);for(const s of[-1,1])G.box(x+s*1.2,0,z,.5,.5,.5,'#f4ead6')}},
  hotel(k,p){const G=k.solid;pave(G,86,62,'#b5a992');const c='#f4ede0';k.r(0,8,54,16,38,c);k.r(0,-6,66,16,6,'#e6d6ba');sides(k,{x:p.x,z:p.z,rot:0},0,8,54,16,(o,len,s)=>{const n=Math.floor(len/4.4);for(let f=0;f<9;f++)for(let i=0;i<n;i++){const x=-len/2+(i+.5)*len/n;win(k,x,7.4+f*3.4,o,2.3,2,f===8,((i*5+f*3+s.charCodeAt(0))%7)<3);if(s==='b'||s==='f')G.box(x,6.9+f*3.4,o+.5,3.2,.75,1,FRAME)}});merlons(G,0,8,38,54,16,FRAME,2);for(const x of[-22,22]){G.box(x,38,8,8,4,8,c);G.dome(x,42,8,3.8,3,18,'#b9623a')}k.frame(p.x,p.z-14,Math.PI);k.lit.quad([-28,.3,.05],[28,.3,.05],[28,4.4,.05],[-28,4.4,.05],'#fff');for(let x=-28;x<=28;x+=4)G.box(x,0,.1,.5,5.6,.4,FRAME);G.box(0,4.8,3.4,18,.6,7,FRAME);for(const x of[-8,8]){G.cyl(x,0,6.2,.4,.36,4.8,10,FRAME);k.post(x,6.2,.5)}signBoard(k,0,5.5,6.95,11,1.4,SIGN.hotel);k.frame(p.x,p.z);G.cyl(26,.06,24,5,5,.1,24,'#3d9caa');for(const x of[-38,-30,30,38])k.palm(x,-25,1.05)},
  fort(k,p){const G=k.solid,c='#c9a878',d='#b8946a';pave(G,116,92,'#c7ab7f');const tw=(x,z,r,h)=>{G.lathe(x,z,[[r*1.12,0],[r,h],[r*1.05,h],[r*1.05,h+1.6]],22,c,{ao:.25});for(let i=0;i<14;i++){const a=TAU*i/14;G.box(x+Math.sin(a)*r,h+1.6,z+Math.cos(a)*r,1,.9,1,c)}G.cyl(x,h-.1,z,r,r,.1,22,d);for(let i=0;i<8;i++){const a=TAU*i/8;G.box(x+Math.sin(a)*(r+.05),h*.62,z+Math.cos(a)*(r+.05),.5,1.1,.5,'#4a3524')}k.post(x,z,r*1.1);k.solidAt(x,z,r*1.7,r*1.7,h)};
    const wl=(x0,z0,x1,z1)=>{const X=(x0+x1)/2,Z=(z0+z1)/2,w=Math.abs(x1-x0)+2.2,D=Math.abs(z1-z0)+2.2;G.box(X,0,Z,w,7.5,D,c,{ao:.25,topCol:d});if(w>D)for(let x=x0+1;x<x1;x+=2.2)G.box(x,7.5,Z,1.1,1,.7,c);else for(let z=z0+1;z<z1;z+=2.2)G.box(X,7.5,z,.7,1,1.1,c);k.rect(X,Z,w,D,7.5)};
    wl(-36,28,36,28);wl(-36,-28,-7,-28);wl(7,-28,36,-28);wl(-36,-28,-36,28);wl(36,-28,36,28);tw(-36,28,7.5,14);tw(36,28,7.5,14);tw(-36,-28,6.4,11);tw(36,-28,6.4,11);G.box(0,6,-28,15,4.6,3.6,c,{ao:0});for(const s of[-1,1])G.box(s*8,0,-28.4,3,10.6,4,c,{ao:.2});merlons(G,0,-28,10.6,17,4,c,1.6);
    G.box(0,0,14,30,9,14,'#d8bd90',{ao:.2,topCol:d});k.rect(0,14,30,14,9);merlons(G,0,14,9,30,14,'#d8bd90',1.7);k.frame(p.x,p.z+7,Math.PI);for(let i=0;i<6;i++){win(k,-12+i*4.8,5,.02,1.3,2,true,i%2,'#ecd9b4');if(i!==2&&i!==3)win(k,-12+i*4.8,1,.02,1.3,2,true,(i+1)%2,'#ecd9b4')}G.box(0,0,.1,3.4,3.6,.2,WOOD);k.frame(p.x,p.z);
    G.cyl(0,.05,-10,.5,.5,.5,8,d);k.lit.cyl(0,.5,-10,.35,.05,.9,7,'#fff');k.palm(-20,-12,1);k.palm(20,-14,1.1);for(const s of[-1,1]){G.box(s*13,0,-36,2.4,.7,1,'#3a3431');G.beam([s*13,.9,-35],[s*13,1.5,-39],.5,'#2b2a2a')}},
  farm(k,p){const G=k.solid;G.quad([-75,.06,33],[75,.06,33],[75,.06,-33],[-75,.06,-33],'#a08a58');for(let r=0;r<4;r++)G.quad([-72,.075,-24+r*15],[72,.075,-24+r*15],[72,.075,-31+r*15],[-72,.075,-31+r*15],'#6f8a45');for(let i=0;i<40;i++)k.palm(-68+(i%10)*15,-26+(i/10|0)*15+((i*3)%4-2),.95+(i%5)*.08);G.box(0,.05,-3,146,.3,1.2,'#cdb692');G.quad([-72,.36,-2.7],[72,.36,-2.7],[72,.36,-3.3],[-72,.36,-3.3],'#4aa3b0');k.r(60,24,12,9,4,'#d9bf92');G.cyl(48,0,24,2.2,2.2,3.4,14,'#e8e2d4');k.post(48,24,2.3)},
  pitch(k,p){const G=k.solid;G.quad([-44,.05,30],[44,.05,30],[44,.05,-30],[-44,.05,-30],'#b99a68');const L=(x,z,w,d)=>G.quad([x-w/2,.07,z+d/2],[x+w/2,.07,z+d/2],[x+w/2,.07,z-d/2],[x-w/2,.07,z-d/2],'#f0e8d4');L(0,-26,80,.2);L(0,26,80,.2);L(-40,0,.2,52);L(40,0,.2,52);L(0,0,.2,52);for(let i=0;i<24;i++){const a=TAU*i/24;L(Math.sin(a)*7,Math.cos(a)*7,.9,.25)}for(const s of[-1,1]){G.beam([s*40,0,-3.6],[s*40,2.5,-3.6],.14,'#fff');G.beam([s*40,0,3.6],[s*40,2.5,3.6],.14,'#fff');G.beam([s*40,2.5,-3.6],[s*40,2.5,3.6],.14,'#fff');for(const z of[-30,30]){G.cyl(s*42,0,z,.16,.1,12,6,'#8c8f92');k.lit.box(s*42,12,z,1.8,.7,.5,'#fff');k.post(s*42,z,.25)}}signBoard(k,0,3,-31.5,8,1,SIGN.pitch);for(const s of[-4,4])G.beam([s,0,-31.6],[s,4,-31.6],.12,DARK)},
  rig(k,p){const G=k.solid,R1='#c8452a',W1='#f1ede3',S1='#8d9498';G.quad([-40,.04,40],[40,.04,40],[40,.04,-40],[-40,.04,-40],'#b7a076');G.box(-6,0,0,16,.35,14,'#8b8478');G.box(-6,.35,0,11,5.2,9,'#5d6468',{ao:.2});G.box(-6,5.55,0,13,.35,11,'#a8adb0');k.rect(-6,0,12,10,6);
    const H=38,at=(s,t,h)=>{const r=4.2-3.1*h/H;return[-6+s*r,5.9+h,t*r]},C=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];for(let j=0;j<8;j++){const h=j*H/8,g=(j+1)*H/8,c=j%2?W1:R1;G.beam(at(...a,h),at(...a,g),.34,c);G.beam(at(...a,g),at(...b,g),.2,c);G.beam(at(...a,h),at(...b,g),.13,c);G.beam(at(...b,h),at(...a,g),.13,c)}}
    G.box(-6,43.9,0,3,1.2,3,R1);G.beam([-6,6,0],[-6,43,0],.22,S1);G.box(-6,17,0,1.5,3,1.5,'#d8a94a');G.box(-9.5,22,0,2.6,.2,3,S1);k.lit.box(-6,45.1,0,.8,.7,.8,'#fff');for(let i=0;i<5;i++)k.lit.box(-6+(i%2?1.5:-1.5),12+i*6.4,3.2-i*.4,.35,.35,.35,'#fff');
    G.box(-14,5.9,-2.5,3.4,2.7,4,W1);for(let i=0;i<3;i++){G.box(16,0,-26+i*8,11,3,5,i%2?'#dfe3e4':W1,{ao:.15});k.glass.quad([12,1.2,-23.45+i*8],[15,1.2,-23.45+i*8],[15,2.3,-23.45+i*8],[12,2.3,-23.45+i*8],'#fff');k.rect(16,-26+i*8,11,5,3)}
    for(let i=0;i<4;i++){G.cyl(-30+i*6.4,0,-27,2.6,2.6,5.5,16,i%2?S1:W1,{ao:.15});k.post(-30+i*6.4,-27,2.7)}for(let i=0;i<14;i++)G.beam([-28,.6+(i/7|0)*.4,16+(i%7)*.42],[-6,.6+(i/7|0)*.4,16+(i%7)*.42],.32,S1);k.rect(-17,17.2,23,3.6,1.5);G.beam([-35,0,30],[-35,13,30],.4,S1);k.lit.dome(-35,13,30,.9,2.4,8,'#fff');k.post(-35,30,.4);
    k.frame(p.x+40,p.z,Math.PI/2);for(const s of[-9,9])G.box(s,0,0,.5,5,.5,R1);signBoard(k,0,3.6,.1,9,1.3,31);k.frame(p.x,p.z);for(const s of[-1,1])k.post(40,s*9,.4)},
  workshop(k,p){const G=k.solid;pave(G,90,56,'#988e7f');k.r(0,-6,60,26,8,'#e4d3b3');for(let i=0;i<5;i++){const x=-24+i*12;G.quad([x-6,8,7],[x+6,8,7],[x+6,11,-6],[x-6,11,-6],'#b9623a').quad([x+6,8,-19],[x-6,8,-19],[x-6,11,-6],[x+6,11,-6],'#a5542f')}k.frame(p.x,p.z+7);for(const x of[-20,0,20])G.box(x,0,.06,7,5,.14,'#4a3524',{skip:'b'});signBoard(k,0,5.5,.12,13,1.5,SIGN.workshop);k.frame(p.x,p.z);for(let i=0;i<8;i++){const x=-34+(i%4)*2.2,z=16+(i/4|0)*2.2;G.box(x,0,z,1.8,1.4,1.8,'#a87b48',{ao:.2})}k.rect(-30.7,17,9,4.5,1.4)},
  clinic(k,p){const G=k.solid;pave(G,60,50,'#a8a298');k.r(0,6,40,22,8,'#f5f3ee');G.box(0,8,6,41,.5,23,'#c8202f');k.frame(p.x,p.z-5,Math.PI);for(let i=0;i<9;i++)for(let f=0;f<2;f++)if(Math.abs(i-4)>1||f)win(k,-16+i*4,1.2+f*3.6,.02,1.7,1.8,false,(i*3+f)%2);k.lit.quad([-4,.1,.05],[4,.1,.05],[4,3.2,.05],[-4,3.2,.05],'#fff');signBoard(k,0,8.8,.1,9,1.2,SIGN.clinic);k.frame(p.x,p.z);bays(G,-20,20,-16)}
};
export function monument(k,r){const G=k.solid;G.cyl(0,0,0,r.r-5.4,r.r-5.4,.3,40,'#efe8da');G.cyl(0,.3,0,r.r-6,r.r-6,.02,40,'#7d9a4e');G.cyl(0,.3,0,5.6,5.2,1,28,'#e9dcc4');G.cyl(0,1.3,0,4.2,4,.6,28,'#d6c3a0');k.post(0,0,r.r-5.4,'curb');
  for(let i=0;i<8;i++){const a=TAU*i/8;k.palm(Math.sin(a)*(r.r-9),Math.cos(a)*(r.r-9),.8);k.bush(Math.sin(a+.4)*(r.r-8),Math.cos(a+.4)*(r.r-8),i/8)}
  if(r.id==='dallah'){const g='#d8a94a',s=1.25,P=[[0,0],[2.1,0],[2.5,.5],[2.6,1.4],[2.2,2.4],[1.35,3.3],[1.05,4],[1.25,4.7],[1.5,5.1],[1.3,5.3],[1,5.9],[.35,6.7],[.14,7.1],[.22,7.4],[0,7.7]].map(([a,b])=>[a*s,1.9+b*s]);G.lathe(0,0,P,28,g);G.beam([1.2,5.2*s+.4,0],[2.6,6.6*s,0],.7,g);G.beam([2.5,6.55*s,0],[4.6,6.9*s,0],.5,g);const h=[[-1.7,6.4],[-3.2,6.9],[-3.8,5.6],[-3.4,4],[-2.6,3.2]].map(([a,b])=>[a*s,b*s,0]);for(let i=0;i<4;i++)G.beam(h[i],h[i+1],.45,g)}
  else{const g='#e9dcc4',o='#b9623a';G.lathe(0,0,[[0,1.9],[2.6,1.9],[1.5,3.1],[1.2,4.2],[2,5.4],[2.7,6.2],[2.9,8],[2.6,8.1],[0,7.6]],8,g,{flat:true});for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;G.box(Math.sin(a)*2.75,8,Math.cos(a)*2.75,.8,1.3,.8,o);G.box(Math.sin(a)*2.5,6.6,Math.cos(a)*2.5,.6,.8,.6,'#3a2a20')}k.lit.dome(0,7.6,0,1.7,1.1,14,'#fff')}}
