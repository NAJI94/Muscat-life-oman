// Story scenes: people who stand and talk, a camera that knows who is speaking, memories in warm colours, and the dhow «نسمة».
import * as THREE from 'three';
import {hyp,clamp,damp,angDiff} from './util.js';
import {makePerson,LOOKS,SKIN} from './people.js';
import {loadProp} from './furniture.js';
import {wear} from './creatures.js';
const L=(i,o={})=>({...LOOKS[i],...o});
// who is who in the story
export const FACES={'جدتي زهرة':{robe:'#5a1a2c',f:1,hat:'#8a4a2e',trim:'#d0a14a',skin:SKIN[0],trad:1,hd:'salma'},'خالة مريم':LOOKS.aunt,'أبو ناصر':LOOKS.nasser,'العم خميس':LOOKS.khamis,'الشيخ سعيد':LOOKS.sheikh,'الكابتن ماجد':LOOKS.majid,'راشد البرق':LOOKS.rashid,'صوت الوالد':L(3,{robe:'#efe7d4',massar:'#24568f',sash:1,skin:SKIN[1],hd:'saif',long:1}),'عم مسلّم اللبّان':L(2,{robe:'#dfe6df',massar:'#3a5a3a',stitch:'#3a5a3a',skin:SKIN[3],stick:1,sash:0}),'بي أمينة':{robe:'#b5532a',f:1,hat:'#e0a83a',trim:'#e0a83a',skin:SKIN[3],trad:1,hd:'jokha'},
 'المحامية شمسة':{robe:'#1f2430',f:1,trim:'#cfd6e2',skin:SKIN[2],hd:'zain',fm:911},'منصور التاجر':{robe:'#cfd8de',massar:'#2f4a7a',beard:'#1',bs:'goat',skin:SKIN[2],hd:'nabil',fm:733},'يونس':{robe:'#3f5d78',pants:'#2b3446',short:1,hat:'none',hair:'short',skin:SKIN[0],hd:'faris',fm:377,sc:.95},'نور الصغيرة':{robe:'#24568f',trim:'#e6c98a',kid:'g',sc:.86},'الملازم سالم':{robe:'#8f7f5e',pants:'#6f6248',hat:'cap',beard:'#1',skin:SKIN[1],hd:'sami',fm:618},
 'المهندسة بدرية':{robe:'#1f5650',f:1,trim:'#d9b36a',skin:SKIN[2],hd:'layla',fm:402},'الدكتورة هدى':{robe:'#93a5a8',f:1,trim:'#7fb0a8',skin:SKIN[0],hd:'asma',fm:287},'الأستاذ هلال':{robe:'#e4dac6',stitch:'#24568f',grey:'#d9d5cc',own:1,skin:SKIN[2],hd:'hamdan',fm:829},'الوالد مطر':{robe:'#d9cdb4',massar:'#7d2b3a',beard:'#1',vlong:1,grey:'#d9d5cc',stick:1,khanjar:1,skin:SKIN[1],hd:'jaber',fm:544},
 'زاهر':{robe:'#24272c',pants:'#3a4454',short:1,hat:'none',hair:'short',beard:'#1',skin:SKIN[1],hd:'yusuf',fm:158},'الأستاذ حسن':{robe:'#eef0ea',stitch:'#1d6b63',beard:'#1',skin:SKIN[3],hd:'jaber',fm:695},'سرحان':{robe:'#a99a86',massar:'#3a5a3a',beard:'#1',skin:SKIN[1],hd:'talal',fm:471},'الوالدة ريّا':{robe:'#7a3a12',f:1,trad:1,trim:'#d9b36a',skin:SKIN[1],hd:'rahma',fm:366},'أم جنى':{robe:'#2b2622',f:1,trim:'#c9a45a',skin:SKIN[0],hd:'noor',fm:215},'أم يونس':{robe:'#331c26',f:1,trim:'#d9a56b',skin:SKIN[0],hd:'jokha',fm:842},'أم خالد':{robe:'#23262f',f:1,trim:'#b9b9c6',skin:SKIN[2],hd:'asma',fm:127},
 'هود':{robe:'#cfd8de',stitch:'#8a4a1e',kid:2,skin:SKIN[1],sc:.94},'إلياس':{robe:'#f1eee6',stitch:'#1f6f78',kid:1,skin:SKIN[0],sc:.92},'جنى':{robe:'#8a2f3a',trim:'#cfd6e2',kid:'g',sc:.93},'سالم':{robe:'#f6f3ec',stitch:'#1f6f78',kid:1,skin:SKIN[0],sc:.86},'طفل':{robe:'#e4dac6',stitch:'#24568f',kid:1,skin:SKIN[2],sc:.84},'الأولاد':{robe:'#cfd6da',stitch:'#a8763a',kid:2,skin:SKIN[0],sc:.94},'التلاميذ':{robe:'#f1eee6',stitch:'#3a5a3a',beard:'#1',skin:SKIN[3],hd:'yusuf',fm:553},'التلميذة رحمة':{robe:'#6a2a5a',trim:'#e6c98a',kid:'g',sc:.9},
 'زوجة الصياد':{robe:'#1c2b2a',f:1,trim:'#7fb0a8',skin:SKIN[1],hd:'salma',fm:266},'جمعة الصياد':{robe:'#b9b2a4',massar:'#1d4a63',beard:'#1',skin:SKIN[3],hd:'saif',fm:388},'سائق':{robe:'#8fa79a',pants:'#24272d',top:'shirt',hat:'none',beard:'#1',bs:'goat',skin:SKIN[0],hd:'khalfan',fm:499},'والد بدرية':{robe:'#eeeae0',massar:'#c9a45a',beard:'#1',long:1,grey:'#d9d5cc',skin:SKIN[2],hd:'talal',fm:777}};
export const KID={robe:'#f6f3ec',stitch:'#1f6f78',hat:'kumma',skin:SKIN[0],face:'m0',kid:1};
export function createDhow(){const g=new THREE.Group;g.visible=false;let q=null;const K=2.4;return{g,async load(){q??=loadProp('dhow').then(r=>{r.parts.forEach((p,i)=>{const m=p.mt.clone();m.side=THREE.DoubleSide;m.roughness=i===2?.95:.72;m.roughnessMap=null;m.metalnessMap=null;m.metalness=0;const o=new THREE.Mesh(p.g,m);o.castShadow=o.receiveShadow=true;o.scale.setScalar(K);o.rotation.y=.872;o.userData.rig=i===2||i===3;g.add(o)});g.updateMatrixWorld(true)});return q},
  rig(on){for(const o of g.children)if(o.userData.rig)o.visible=on},
  // floats when the ground is under water, leans a little when it rests on sand
  sit(x,z,h,sea,t){const wet=clamp((sea+1)/5,0,1);g.position.set(x,(1-wet)*-.12-wet*.62+Math.sin(t*1.1)*.07*wet,z);g.rotation.set(Math.sin(t*.8)*.02*wet,h,Math.sin(t*.95+1)*.035*wet+(1-wet)*.07,'YXZ')}}}
export function createCinema({scene,camera,G,P,W,col,spot,face,gen,me,fade,crowd=[]}){
  const pool=new Map,dhow=createDhow(),v=new THREE.Vector3,at=new THREE.Vector3;scene.add(dhow.g);let c=null,extra={};
  const actor=(n,look,k=1)=>{let p=pool.get(n);if(p&&p.lk!==look&&JSON.stringify(p.lk)!==JSON.stringify(look)){scene.remove(p.root);p=null}if(!p){p=makePerson(look,k);p.key=n;p.lk=look;if(look.wear)wear(p,look.wear);pool.set(n,p)}scene.add(p.root);p.root.visible=true;p.pose='idle';p.v=0;return p};
  // an open patch near a place: no walls, no road, dry; by the sea it is the shoreline
  const dry=(x,z,r=2.6)=>{for(let a=0;a<8;a++)for(const d of[r*.5,r])if(col.height(x+Math.sin(a*.785)*d,z+Math.cos(a*.785)*d)>.3)return false;return col.height(x,z)<.3&&W.surf.at(x,z)!==1&&W.sea(x,z)<-2};
  const slope=(x,z)=>{const e=6,gx=W.sea(x+e,z)-W.sea(x-e,z),gz=W.sea(x,z+e)-W.sea(x,z-e),l=hyp(gx,gz)||1;return[gx/l,gz/l]};
  function stage(where){const s=typeof where==='string'?spot(where):where;let x=s.x,z=s.z,f=typeof where==='string'?face(where):s.h||0,sea=0;if(where==='beach'||where==='mouj'){for(let i=0;i<60;i++){const d=W.sea(x,z);if(d>-9&&d<-5)break;const g=slope(x,z),k=clamp(-7-d,-9,9);x+=g[0]*k;z+=g[1]*k}const g=slope(x,z);f=Math.atan2(g[0],g[1]);sea=1}
    let b=null;for(let r=0;r<=26&&!b;r+=2.5)for(let i=0;i<(r?12:1);i++){const a=f+i*Math.PI/6,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(dry(X,Z)&&!G.cars.some(q=>hyp(q.s.x-X,q.s.z-Z)<4.4)){b=[X,Z];break}}if(b)[x,z]=b;return{x,z,f,sea}}
  const berth=S=>{let d=6;while(d<60&&W.sea(S.x+Math.sin(S.f)*d,S.z+Math.cos(S.f)*d)<4)d+=1;return d+4};
  function open(o){W.ensure(o.S.x,o.S.z,420);W.ensure(o.S.x,o.S.z,260);document.body.classList.add('cine');document.body.classList.toggle('mem',!!o.mem);fade();
    const hid=[];for(const p of[...G.walkers,...G.cast])if(p.root.visible&&(hyp(p.x-o.S.x,p.z-o.S.z)<7||o.names.includes(p.name))){p.root.visible=false;hid.push(p)}for(const n of o.names){const p=pool.get('m:'+n);if(p?.root.visible){p.root.visible=false;hid.push(p)}}
    c={...o,hid,k:-1,t:0,back:{x:P.x,z:P.z,h:P.h,hour:G.hour,yaw:G.cam.yaw}};P.x=o.S.x;P.z=o.S.z;if(o.h!==undefined)G.hour=o.h;P.root.visible=false}
  function close(){if(!c)return;const o=c;c=null;for(const p of o.A)p.root.visible=false;for(const p of o.hid)p.root.visible=true;document.body.classList.remove('cine','mem');fade();const b=o.back;P.pose='idle';P.x=b.x;P.z=b.z;P.h=b.h;if(o.mem)G.hour=b.hour;G.cam.yaw=b.yaw;P.root.scale.setScalar(1);W.ensure(b.x,b.z,260);G.cam.hold=0;if(!o.keep&&!o.boat)dhow.g.visible=false}
  // lines: [[who, words]…]; every named speaker is brought on stage
  function play(s,looks={}){const S=stage(s.at),names=[...new Set(s.lines.map(l=>l[0]))].filter(n=>n&&n!=='الكل'),mine=names.includes('{N}'),who=names.filter(n=>n!=='{N}'),dad=who.includes('صوت الوالد'),sn=Math.sin(S.f),cs=Math.cos(S.f),A=[];
    const cast=s.with||who,n=cast.length,solo=dad||!mine&&s.mem;
    cast.forEach((w,i)=>{const p=actor(w,looks[w]||FACES[w]||L((i*5+1)%5),FACES[w]?.sc||(w==='جدتي زهرة'||w==='بي أمينة'?.95:1)),o=(i-(n-1)/2)*1.02,d=1.15+Math.abs(o)*-.22;p.x=S.x+sn*d+cs*o;p.z=S.z+cs*d-sn*o;p.h=solo?S.f+(i?.4:0):Math.atan2(S.x-sn*.6-p.x,S.z-cs*.6-p.z);A.push(p)});
    for(let i=0,q=0;i<(s.crowd||0)&&q<40;q++){const e=crowd[i%crowd.length],o=((q>>1)+.5)*(q&1?1:-1)*.82,d=2.75+(q%3)*.42-Math.abs(o)*.05,x=S.x+sn*d+cs*o,z=S.z+cs*d-sn*o;if(Math.abs(o)>9||col.height(x,z)>.3||W.sea(x,z)>-1.2)continue;const p=actor('_c'+i,e.look,e.k||1);p.x=x;p.z=z;p.h=S.f+Math.PI+(i%5-2)*.09;A.push(p);i++}
    if(dad){const k=actor('_kid',KID,.86);k.x=S.x+sn*.95+cs*(n*.5+.35);k.z=S.z+cs*.95-sn*(n*.5+.35);k.h=S.f;A.push(k)}
    open({S,A,names,mem:s.mem,h:s.h,keep:s.keep,boat:s.boat,lines:s.lines,solo});P.x=S.x-sn*.75;P.z=S.z-cs*.75;P.h=S.f;c.me=!solo;P.pose='idle';
    if(S.sea&&!s.boat){dhow.load().then(()=>{if(!c||c.S!==S)return;const half=s.half,d=half?7:berth(S),o=half?3.5:5;dhow.rig(!half);dhow.g.visible=true;c.bp=[S.x+sn*d+cs*o,S.z+cs*d-sn*o,S.f+(half?2.2:1.9)]}).catch(()=>{})}}
  // a wide picture of something going on, without words
  function show(o){const S=o.S||stage(o.at);open({S,A:[],names:[],h:o.h,keep:1,boat:o.boat,lines:[],wide:o.wide||12,look:o.look,free:1,far:o.far});c.me=o.me}
  const free=(x,y,z)=>col.height(x,z)<y-.2;
  function update(dt,line){if(!c)return;const S=c.S,sn=Math.sin(S.f),cs=Math.cos(S.f);if(line!==c.k){c.k=line;c.t=0}c.t+=dt;c.T=(c.T||0)+dt;
    const w=c.lines[c.k]?.[0],tx=c.lines[c.k]?.[1]||'',mood=/بكي|دمع|رحمة الله|فقد|اشتق|سامح/.test(tx)?'sad':/!|مبروك|ههه|ما شاء الله/.test(tx)?'glad':'',n=w==='{N}',sp=n?(c.me?P:null):c.A.find(p=>p.key===w);
    for(const p of c.A){p.pose=p===sp?'talk':sp?'hear':'idle';if(p===sp)p.mood=mood;const to=sp&&sp!==p&&!c.solo?sp:null;p.look=to?clamp(angDiff(Math.atan2(to.x-p.x,to.z-p.z),p.h),-.7,.7):0;p.y=W.surf.at(p.x,p.z)===2?.17:.03;p.animate(dt,0,G.time);p.sync()}
    P.root.visible=!!c.me;if(c.me){P.y=W.surf.at(P.x,P.z)===2?.17:.03;P.pose=n?'talk':sp?'hear':'idle';if(n)P.mood=mood;P.animate(dt,0,G.time);P.sync()}
    if(c.bp)dhow.sit(...c.bp,W.sea(c.bp[0],c.bp[1]),G.time);
    const port=camera.aspect<.8;let fov=port?56:38;
    if(sp&&!(c.k%4===3)&&!c.free){const s=c.k%2?1:-1;let best=null;for(const a of[.55*s,-.55*s,.95*s,-.95*s,0]){const h=sp.h+a,d=(port?2.9:2.7)-Math.min(.5,c.t*.05),x=sp.x+Math.sin(h)*d,z=sp.z+Math.cos(h)*d;if(!free(x,1.9,z)||!free((x+sp.x)/2,1.9,(z+sp.z)/2))continue;if(![P,...c.A].some(q=>q!==sp&&(q!==P||c.me)&&hyp(q.x-x,q.z-z)<.55)){best=[x,z];break}best??=[x,z]}
      if(best){const k=sp.root.scale.y||1,y=(sp.y||0)+1.5*k;camera.position.set(best[0],y+.1,best[1]);at.set(sp.x+Math.cos(sp.h)*.0,y-(port?.22:.12),sp.z)}else fov=0}else fov=0;
    if(!fov){const R=c.wide||(port?9.5:7.6);let ok=null;if(c.pick===undefined||c.pickP!==port){c.pickP=port;c.pick=[1,2.5,.5];const see=(x,z)=>{for(let i=0;i<=48;i++){const k=i/48;if(!free(x+(S.x-x)*k,2.4-k*1.1,z+(S.z-z)*k)||k<.97&&col.resolve({x:x+(S.x-x)*k,z:z+(S.z-z)*k},.12))return false}return true};out:for(const m of[1,.8,.62,.48])for(const b of[2.5,2.1,2.9,1.6,3.5])for(const q of[1,-1]){const a=S.f+q*b;if(see(S.x+Math.sin(a)*R*m,S.z+Math.cos(a)*R*m)){c.pick=[q,b,m];break out}}}
      {const[q,b,m]=c.pick,a=S.f+q*b+Math.min(c.T,18)*.012*q;ok=[S.x+Math.sin(a)*R*m,S.z+Math.cos(a)*R*m]}
      const lk=c.look?.()||[S.x+sn*1.2,1.25,S.z+cs*1.2];camera.position.set(ok[0],Math.max(c.far||2.3,W.deck(ok[0],ok[1],0)+1.6),ok[1]);at.set(...lk);fov=port?64:46}
    camera.lookAt(at);if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}G.cam.x=camera.position.x;G.cam.y=camera.position.y;G.cam.z=camera.position.z}
  return{play,show,close,update,stage,berth,actor,dhow,get on(){return!!c},get now(){return c},drop(n){const p=pool.get(n);if(p)p.root.visible=false},clear(){close();dhow.g.visible=false;for(const p of pool.values())p.root.visible=false}}}
