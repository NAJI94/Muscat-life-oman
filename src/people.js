// Procedurally modelled, bone-rigged people: one skinned mesh each. Dishdasha + kumma, massar, abaya, workwear.
import * as THREE from 'three';
import {Geo,smoothN} from './geo.js';
import {clamp,damp,smooth,TAU} from './util.js';
// bones: 0 hips 1 spine 2 head 3/5 upper arms 4/6 forearms 7/9 thighs 8/10 shins
const J=[[0,.94,0,-1],[0,1.14,0,0],[0,1.52,.01,1],[.215,1.42,0,1],[.235,1.15,0,3],[-.215,1.42,0,1],[-.235,1.15,0,5],[.095,.9,0,0],[.1,.49,0,7],[-.095,.9,0,0],[-.1,.49,0,9]];
const SKIN=['#a9764f','#8d5e3e','#b98a62','#7a4e34','#c79a72'],cache=new Map();
function body(o){
  const key=JSON.stringify(o);if(cache.has(key))return cache.get(key);
  const G=new Geo,si=[],sw=[];const tag=(from,fn)=>{for(let i=from;i<G.p.length;i+=3){const w=fn(G.p[i],G.p[i+1],G.p[i+2]);const a=[0,0,0,0],b=[0,0,0,0];w.slice(0,4).forEach(([k,v],j)=>{a[j]=k;b[j]=v});si.push(...a);sw.push(...b)}};
  const part=(bone,fn)=>{const n=G.p.length;fn();tag(n,typeof bone==='function'?bone:()=>[[bone,1]])};
  const{robe,skin,hat,beard,sash}=o,sk=skin,pants=o.pants;
  const torso=(x,y)=>{const t=smooth(1.02,1.24,y);return[[0,1-t],[1,t]]};
  const skirt=(x,y)=>{if(y>1.0)return torso(x,y);const t=smooth(.98,.62,y)*.92,l=smooth(-.09,.09,x),s=smooth(.62,.3,y);return[[7,t*l*(1-s*.75)],[9,t*(1-l)*(1-s*.75)],[8,t*l*s*.75],[10,t*(1-l)*s*.75]].concat(t<.9?[[0,1-t]]:[]).sort((a,b)=>b[1]-a[1]).slice(0,4)};
  const norm=f=>(x,y,z)=>{const w=f(x,y,z),s=w.reduce((a,b)=>a+b[1],0)||1;return w.map(([k,v])=>[k,v/s])};
  if(!pants){part(norm(skirt),()=>{const w=o.f?1.1:1;G.lathe(0,0,[[0,.09],[.245*w,.09],[.232*w,.3],[.222*w,.5],[.212*w,.7],[.206*w,.88],[.2*w,1.02],[.205,1.18],[.218,1.32],[.205,1.42],[.13,1.475],[.075,1.5]],18,robe,{sz:.72,ao:.12})});
    if(!o.f){part(norm(torso),()=>{G.box(0,1.2,.158,.012,.26,.012,'#cfc6b4');for(let i=0;i<4;i++)G.box(.0,1.24+i*.055,.166,.014,.014,.008,'#a99f8c')});part(1,()=>{G.cyl(0,1.46,.0,.079,.077,.045,14,robe);G.beam([.035,1.46,.075],[.055,1.27,.17],.017,'#c9a463');G.lathe(.055,.17,[[.018,1.2],[.012,1.27],[0,1.28]],6,'#c9a463')})}
    if(sash)part(0,()=>{G.lathe(0,0,[[.214,.95],[.22,.99],[.214,1.04]],18,'#6f4a26',{sz:.75});G.beam([-.03,1.03,.17],[.0,.93,.19],.06,'#c8ccd0');G.beam([0,.93,.19],[.07,.87,.185],.055,'#c8ccd0');G.box(-.035,1.02,.17,.07,.05,.05,'#3a2415')})}
  else{part(norm(torso),()=>G.lathe(0,0,[[0,.86],[.17,.88],[.172,1.0],[.19,1.2],[.212,1.34],[.2,1.42],[.12,1.475],[.07,1.5]],16,robe,{sz:.68}));if(o.vest)part(norm(torso),()=>{G.lathe(0,0,[[.182,1.0],[.202,1.2],[.224,1.34],[.212,1.42]],16,o.vest,{sz:.7,cols:[o.vest,'#e8ecd8',o.vest]})});
    for(const s of[1,-1]){const a=s>0?7:9,b=a+1;part((x,y)=>{const t=smooth(.56,.42,y);return[[a,1-t],[b,t]]},()=>G.lathe(s*.095,0,[[.062,.1],[.07,.3],[.076,.48],[.09,.7],[.1,.92]],10,pants))}}
  for(const s of[1,-1]){const a=s>0?3:5,b=a+1,x=s*.206;part((_,y)=>{const t=smooth(1.2,1.1,y);return[[a,1-t],[b,t]]},()=>{G.lathe(x+s*.012,0,[[pants?.045:.072,.9],[pants?.05:.066,1.02],[.062,1.16],[.07,1.32],[.078,1.4],[.04,1.45],[0,1.46]],10,o.sleeve||robe)});part(b,()=>{G.lathe(x+s*.016,.005,[[0,.755],[.032,.775],[.04,.83],[.034,.92]],8,sk,{sz:.75});G.beam([x-s*.01,.87,.02],[x-s*.02,.81,.05],.022,sk)});
    part(s>0?8:10,()=>{G.box(s*.1,.0,.035,.095,.035,.27,'#4a3020');G.lathe(s*.1,.03,[[.045,.03],[.05,.06],[.042,.1],[.038,.14]],8,o.f||pants?'#2a2220':sk,{sz:1.9});if(!o.f)G.box(s*.1,.06,.09,.1,.035,.05,'#5b3c26')})}
  part(2,()=>{G.lathe(0,0,[[.055,1.44],[.052,1.53]],10,sk);G.lathe(0,.012,[[0,1.505],[.05,1.512],[.076,1.55],[.092,1.61],[.1,1.67],[.1,1.73],[.086,1.79],[.05,1.825],[0,1.835]],16,sk,{sz:1.12});
    G.beam([0,1.7,.118],[0,1.645,.142],.028,sk,.97);G.box(0,1.632,.128,.042,.022,.03,sk);for(const s of[1,-1]){G.box(s*.036,1.69,.108,.031,.016,.012,'#f5f1ea');G.box(s*.036,1.689,.114,.014,.017,.01,'#1b120d');G.beam([s*.018,1.722,.118],[s*.058,1.72,.107],.011,'#1d130d');G.lathe(s*.102,.0,[[0,1.64],[.014,1.655],[.018,1.69],[0,1.71]],6,sk)}
    G.box(0,1.594,.112,.046,.009,.012,'#7c4034');
    if(o.long){G.lathe(0,.052,[[0,1.425],[.045,1.45],[.072,1.52],[.08,1.57]],12,o.long,{sz:.8})}if(beard){const c=beard;G.lathe(0,.016,[[0,1.497],[.055,1.503],[.082,1.55],[.097,1.612],[.101,1.65]],16,c,{sz:1.13});G.lathe(0,.05,[[.0,1.6],[.062,1.594],[.064,1.632],[0,1.64]],12,sk,{sz:1.12});G.box(0,1.594,.121,.046,.009,.012,'#7c4034');G.box(0,1.612,.122,.066,.013,.012,c)}
    if(o.f){G.lathe(0,-.012,[[.12,1.42],[.118,1.5],[.125,1.6],[.128,1.7],[.118,1.79],[.07,1.845],[0,1.86]],16,hat,{sz:1.02});G.lathe(0,.028,[[0,1.53],[.06,1.545],[.079,1.61],[.081,1.7],[.066,1.76],[0,1.785]],14,sk,{sz:1.36});for(const s of[1,-1]){G.box(s*.034,1.69,.132,.032,.016,.012,'#f5f1ea');G.box(s*.034,1.689,.138,.015,.017,.01,'#1b120d')}G.box(0,1.6,.131,.04,.011,.012,'#9a4a45');G.beam([0,1.69,.136],[0,1.645,.152],.022,sk)}
    else if(hat==='massar'||o.massar){const c=o.massar||'#7d2b3a';G.lathe(0,0,[[.103,1.735],[.124,1.75],[.128,1.79],[.116,1.835],[.07,1.868],[0,1.875]],16,c,{sz:1.1,cols:[c,'#e6cf9a',c,c,c]});G.beam([.1,1.76,-.05],[-.06,1.83,.1],.035,'#e6cf9a');G.beam([.06,1.77,-.1],[.09,1.6,-.13],.05,c)}
    else if(hat==='cap'){G.lathe(0,0,[[.106,1.74],[.108,1.79],[.08,1.85],[0,1.865]],14,'#c9ced1');G.box(0,1.745,.13,.15,.014,.09,'#c9ced1')}
    else if(hat==='hair'){G.lathe(0,-.008,[[.104,1.68],[.108,1.75],[.094,1.815],[.05,1.85],[0,1.856]],14,'#17100c',{sz:1.1})}
    else{// kumma: embroidered cap
      const n=44,rows=[[.1045,1.74],[.107,1.765],[.108,1.79],[.107,1.815],[.103,1.842]];for(let r=0;r<4;r++)for(let i=0;i<n;i++){const a=TAU*i/n,b=TAU*(i+1)/n,P=(q,t)=>[Math.sin(t)*q[0],q[1],Math.cos(t)*q[0]*1.12],e=r===0||r===3?((i%2)?'#f3ecdc':o.stitch):((i+(r===1?0:3))%6<2||i%6===4&&r===1?o.stitch:'#f3ecdc');G.quad(P(rows[r],a),P(rows[r],b),P(rows[r+1],b),P(rows[r+1],a),e)}G.lathe(0,0,[[.103,1.842],[.06,1.857],[0,1.86]],n,'#f3ecdc',{sz:1.12});G.lathe(0,-.012,[[.101,1.65],[.104,1.74]],14,'#17100c',{sz:1.08})}});
  smoothN(G,.5);const g=G.build();g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));cache.set(key,g);return g;
}
export const bodyFor=look=>body({skin:SKIN[0],...look});
const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,color:'#dcdcdc'});
export const LOOKS=[{robe:'#f6f3ec',beard:'#1d130d',stitch:'#8a4a1e'},{robe:'#f6f3ec',beard:'#1d130d',stitch:'#1d6b63',skin:SKIN[1]},{robe:'#e9dfc8',beard:'#d9d5cc',stitch:'#7d2b3a',massar:'#7d2b3a',sash:1,skin:SKIN[3]},{robe:'#cfd8de',beard:'#1d130d',stitch:'#2f4a7a',skin:SKIN[2]},{robe:'#f6f3ec',stitch:'#5b3a8a',skin:SKIN[4]},{robe:'#1b1a1f',f:1,hat:'#1b1a1f',skin:SKIN[2]},{robe:'#2b2230',f:1,hat:'#6b3d57',skin:SKIN[4]},{robe:'#24303a',f:1,hat:'#c9b79a',skin:SKIN[0]},{robe:'#3b6ea0',pants:'#2b2e33',hat:'cap',skin:SKIN[3],vest:'#e36f1e'},{robe:'#c94f3d',pants:'#3a4656',hat:'hair',skin:SKIN[1]},{robe:'#8b7b5c',beard:'#1d130d',stitch:'#8a4a1e',massar:'#1d6b63',skin:SKIN[1]},{robe:'#7f95a3',pants:'#c7b795',hat:'hair',beard:'#1d130d',skin:SKIN[0]}].map(l=>({skin:SKIN[0],...l}));
export const POLICE={robe:'#8f7f5e',pants:'#6f6248',hat:'cap',beard:'#1d130d',skin:SKIN[1]};
export function makePerson(look,scale=1){
  const mesh=new THREE.SkinnedMesh(body(look),mat),bones=J.map(()=>new THREE.Bone);J.forEach(([x,y,z,p],i)=>{const q=p<0?[0,0,0]:J[p];bones[i].position.set(x-q[0],y-q[1],z-q[2]);if(p>=0)bones[p].add(bones[i])});mesh.add(bones[0]);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.castShadow=true;mesh.frustumCulled=false;const root=new THREE.Group;root.add(mesh);root.scale.setScalar(scale);
  const st={phase:Math.random()*6,run:0,move:0};
  const p={root,mesh,bones,x:0,z:0,y:0,h:0,pose:'idle',
    // speed in m/s drives the gait; pose: idle | talk | fall | dance | drive
    animate(dt,speed,time){const w=clamp(speed/1.5,0,1),r=smooth(2.6,5.2,speed);st.move=damp(st.move,w,9,dt);st.run=damp(st.run,r,7,dt);const m=st.move,R=st.run;st.phase+=dt*(speed>.1?4.6+speed*1.15:0);const a=Math.sin(st.phase),b=Math.cos(st.phase),amp=(.42+R*.46)*m,set=(i,x,y=0,z=0,k=14)=>{const q=bones[i].rotation;q.x=damp(q.x,x,k,dt);q.y=damp(q.y,y,k,dt);q.z=damp(q.z,z,k,dt)},br=Math.sin(time*1.7+p.h)*.02;
      if(p.pose==='fall'){set(0,-1.45,0,0,7);set(1,.1);set(2,.25);set(3,-.6,0,1);set(5,-.3,0,-1.1);set(7,-.35);set(8,.7);set(9,-.1);set(10,.3);bones[0].position.y=damp(bones[0].position.y,.2,8,dt);return}
      bones[0].position.y=damp(bones[0].position.y,.94+Math.abs(b)*.045*m*(1+R)-.03*R,18,dt);
      set(0,.05*m+R*.16,a*.09*m,0,30);set(1,.03*m+R*.08+br,-a*.16*m,0,30);set(2,-R*.18+br,a*.05*m+(p.pose==='idle'&&m<.1?Math.sin(time*.4+p.h*3)*.35:0));
      set(7,-a*amp,0,0,30);set(9,a*amp,0,0,30);set(8,Math.max(0,b)*(.55+R*.95)*m+.05,0,0,30);set(10,Math.max(0,-b)*(.55+R*.95)*m+.05,0,0,30);
      if(p.pose==='talk'){set(3,-.55+Math.sin(time*2.6+p.h)*.22,0,.12);set(4,-.95+Math.sin(time*3.3)*.25);set(5,.05,0,-.09);set(6,-.2)}
      else if(p.pose==='dance'){const d=Math.sin(time*3.1+p.x);set(3,.05,0,.1);set(4,-.15);set(5,-2.2+d*.25,0,-.15);set(6,-.35);set(0,.06*d,.2*Math.sin(time*1.55),0);bones[0].position.y=.93+Math.abs(d)*.03}
      else if(p.pose==='work'){const d=Math.sin(time*9);bones[0].position.y=damp(bones[0].position.y,.55,8,dt);set(0,.55);set(1,.3);set(7,-1.5);set(8,1.9);set(9,-1.1);set(10,1.7);set(3,-.9+d*.12);set(4,-.6);set(5,-1+d*.2);set(6,-.5+d*.2)}
      else if(p.pose==='wave'){set(3,.05,0,.1);set(4,-.1);set(5,-2.5,0,-.25);set(6,-.4+Math.sin(time*7)*.35)}
      else{set(3,a*amp*.85,0,.05+R*.05,30);set(5,-a*amp*.85,0,-.05-R*.05,30);set(4,-.12-R*1.2-m*.12);set(6,-.12-R*1.2-m*.12)}
    },
    sync(){root.position.set(p.x,p.y,p.z);root.rotation.y=p.h}
  };return p;
}
