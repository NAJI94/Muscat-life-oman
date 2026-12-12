import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './style.css';

// World coordinates are local metres around South Al Mawaleh. OSM data is used for
// geographic layout; visual assets are replaceable through the GLB registry below.
const ORIGIN={lat:23.6105,lon:58.2050}, BOUNDS={s:23.600,n:23.621,w:58.190,e:58.220};
const toWorld=(lat,lon)=>new THREE.Vector3((lon-ORIGIN.lon)*102700,0,-(lat-ORIGIN.lat)*111100);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9db6c3);scene.fog=new THREE.Fog(0x9db6c3,170,650);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1200);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;document.querySelector('#viewport').append(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xeaf5ff,0x75634e,1.45));const sun=new THREE.DirectionalLight(0xffe2b5,2.25);sun.position.set(-120,170,90);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-180;sun.shadow.camera.right=180;sun.shadow.camera.top=180;sun.shadow.camera.bottom=-180;scene.add(sun);
const mats={sand:new THREE.MeshStandardMaterial({color:0xc8b38d,roughness:1}),road:new THREE.MeshStandardMaterial({color:0x343a3d,roughness:.95}),line:new THREE.MeshStandardMaterial({color:0xe7e2d5}),wall:[0xe6dfd1,0xd9d0bf,0xf0e9dd,0xcfc4b2].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.92})),glass:new THREE.MeshStandardMaterial({color:0x294653,roughness:.22,metalness:.15}),roof:new THREE.MeshStandardMaterial({color:0xb9a78d}),green:new THREE.MeshStandardMaterial({color:0x536b4c}),trunk:new THREE.MeshStandardMaterial({color:0x806448})};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500),mats.sand);ground.rotation.x=-Math.PI/2;ground.position.y=-.16;ground.receiveShadow=true;scene.add(ground);
const roads=new THREE.Group(),buildings=new THREE.Group(),props=new THREE.Group(),trafficGroup=new THREE.Group();scene.add(roads,buildings,props,trafficGroup);const obstacles=[],roadSegments=[],trafficCars=[],trafficJunctions=[],junctionBySegment=new Map();
function addRoad(points,width){
  if(points.length<2)return;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],d=b.clone().sub(a),len=d.length();if(len<1)continue;
    roadSegments.push({a:a.clone(),b:b.clone(),length:len,width});
    const center=a.clone().add(b).multiplyScalar(.5),angle=-Math.atan2(d.z,d.x),side=new THREE.Vector3(-d.z/len,0,d.x/len);
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(len,.12,width),mats.road);
    mesh.position.copy(center);mesh.position.y=.02;mesh.rotation.y=angle;mesh.receiveShadow=true;roads.add(mesh);
    for(const sign of [-1,1]){
      const walk=new THREE.Mesh(new THREE.BoxGeometry(len,.16,1.45),new THREE.MeshStandardMaterial({color:0xaaa395,roughness:1}));
      walk.position.copy(center).addScaledVector(side,sign*(width/2+.72));walk.position.y=-.005;walk.rotation.y=angle;walk.receiveShadow=true;roads.add(walk);
      const curb=new THREE.Mesh(new THREE.BoxGeometry(len,.22,.16),new THREE.MeshStandardMaterial({color:0xd0c8b8,roughness:.9}));
      curb.position.copy(center).addScaledVector(side,sign*(width/2+.08));curb.position.y=.06;curb.rotation.y=angle;roads.add(curb);
    }
    const stripeCount=Math.floor(len/8);
    for(let k=0;k<stripeCount;k++){
      const mark=new THREE.Mesh(new THREE.BoxGeometry(2.8,.025,.16),mats.line);
      mark.position.set(a.x+d.x*(k+.5)/stripeCount,.095,a.z+d.z*(k+.5)/stripeCount);mark.rotation.y=angle;roads.add(mark);
    }
    if(len>62){
      const count=Math.min(3,Math.floor(len/65));
      for(let j=0;j<count;j++){
        const t=(j+1)/(count+1),p=a.clone().lerp(b,t),offset=side.clone().multiplyScalar((width/2)+2.3);
        p.add(offset);const lamp=new THREE.Group();
        const pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.085,5.4,8),new THREE.MeshStandardMaterial({color:0x59636a,metalness:.65,roughness:.42}));
        pole.position.y=2.7;lamp.add(pole);
        const arm=new THREE.Mesh(new THREE.BoxGeometry(.09,.09,1.15),pole.material);arm.position.set(.48,5.25,0);lamp.add(arm);
        const head=new THREE.Mesh(new THREE.BoxGeometry(.38,.14,.3),new THREE.MeshStandardMaterial({color:0xf1d9a0,emissive:0xb58b48,emissiveIntensity:.35}));
        head.position.set(.98,5.18,0);lamp.add(head);lamp.position.set(p.x,0,p.z);props.add(lamp);
      }
    }
  }
}
function buildTrafficJunctions(){
  trafficJunctions.length=0;junctionBySegment.clear();
  const cells=new Map(),cellSize=7;
  for(const segment of roadSegments){
    junctionBySegment.set(segment,{a:null,b:null});
    for(const end of ['a','b']){
      const p=segment[end],cx=Math.floor(p.x/cellSize),cz=Math.floor(p.z/cellSize);
      let match=null;
      for(let dx=-1;dx<=1&&!match;dx++)for(let dz=-1;dz<=1&&!match;dz++){
        for(const candidate of cells.get((cx+dx)+','+(cz+dz))||[]){
          if(candidate.position.distanceTo(p)<5){match=candidate;break}
        }
      }
      if(!match){match={position:p.clone(),links:[]};const key=cx+','+cz;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(match)}
      if(!match.links.some(link=>link.segment===segment))match.links.push({segment,end});
      junctionBySegment.get(segment)[end]=match;
    }
  }
  const redMat=new THREE.MeshStandardMaterial({color:0x681d19,emissive:0x390400,emissiveIntensity:.7});
  const amberMat=new THREE.MeshStandardMaterial({color:0x76521c,emissive:0x392000,emissiveIntensity:.35});
  const greenMat=new THREE.MeshStandardMaterial({color:0x1b603b,emissive:0x003b16,emissiveIntensity:.35});
  for(const node of cells.values())for(const junction of node){
    const links=junction.links.filter(link=>link.segment.length>10);
    if(links.length<3)continue;
    const first=links[0].segment.b.clone().sub(links[0].segment.a).normalize();
    junction.axis=new THREE.Vector3(first.x,0,first.z);junction.phaseOffset=trafficJunctions.length*2.3;
    junction.lamps=[];
    const poleMat=new THREE.MeshStandardMaterial({color:0x3d474c,metalness:.55,roughness:.45});
    for(const sign of [-1,1]){
      const pole=new THREE.Group();
      const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,4.2,8),poleMat);shaft.position.y=2.1;pole.add(shaft);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.05),poleMat);arm.position.set(.42,4.05,0);pole.add(arm);
      const housing=new THREE.Mesh(new THREE.BoxGeometry(.42,.98,.3),new THREE.MeshStandardMaterial({color:0x171d20,roughness:.6}));housing.position.set(.65,3.55,0);pole.add(housing);
      const lamps=[];
      [redMat,amberMat,greenMat].forEach((mat,i)=>{const bulb=new THREE.Mesh(new THREE.SphereGeometry(.105,10,8),mat);bulb.position.set(.65,3.88-i*.32,.17);pole.add(bulb);lamps.push(bulb)});
      pole.position.set(junction.position.x+sign*3.4,0,junction.position.z+sign*3.4);props.add(pole);junction.lamps.push(lamps);
    }
    trafficJunctions.push(junction);
  }
  return trafficJunctions.length;
}
function junctionGreen(junction,segment){
  const axis=segment.b.clone().sub(segment.a).normalize();
  const sameAxis=Math.abs(axis.dot(junction.axis))>.72;
  const phase=(performance.now()/1000+junction.phaseOffset)%18;
  return sameAxis?phase<8:phase>=9;
}
function updateTrafficSignals(){
  for(const junction of trafficJunctions){
    const phase=(performance.now()/1000+junction.phaseOffset)%18;
    const axisA=phase<8,axisB=phase>=9;
    const red=phase>=8&&phase<9;
    const axisFor=(lampIndex)=>lampIndex===0?axisA:axisB;
    junction.lamps.forEach((lamps,index)=>{
      const green=axisFor(index);
      lamps[0].material.emissiveIntensity=green?.12:1.7;
      lamps[1].material.emissiveIntensity=red?1.25:.08;
      lamps[2].material.emissiveIntensity=green?1.8:.08;
    });
  }
}
function addBuilding(el){
  const pts=el.geometry?.map(p=>toWorld(p.lat,p.lon));if(!pts||pts.length<4)return;
  let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
  for(const p of pts){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minZ=Math.min(minZ,p.z);maxZ=Math.max(maxZ,p.z)}
  const w=maxX-minX,d=maxZ-minZ;if(w<3||d<3||w>100||d>100)return;
  const centerX=(minX+maxX)/2,centerZ=(minZ+maxZ)/2;
  const footprint=pts.map(p=>new THREE.Vector2(p.x-centerX,-(p.z-centerZ)));
  if(footprint.length>1&&footprint[0].distanceTo(footprint[footprint.length-1])<.01)footprint.pop();
  if(footprint.length<3)return;
  const shape=new THREE.Shape();shape.moveTo(footprint[0].x,footprint[0].y);
  for(let i=1;i<footprint.length;i++)shape.lineTo(footprint[i].x,footprint[i].y);
  shape.closePath();
  const levels=Number(el.tags?.['building:levels']||0);
  const h=THREE.MathUtils.clamp(levels?levels*3:4.5+((Number(el.id)||0)%4)*.8,3.2,24);
  const g=new THREE.Group(),wallMat=mats.wall[(Number(el.id)||0)%mats.wall.length];
  const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:1}),wallMat);
  shell.rotation.x=-Math.PI/2;shell.position.set(centerX,0,centerZ);shell.castShadow=true;shell.receiveShadow=true;g.add(shell);
  const roofShape=new THREE.ShapeGeometry(shape);
  const roof=new THREE.Mesh(roofShape,new THREE.MeshStandardMaterial({color:0xb9a78d,roughness:.95}));
  roof.rotation.x=-Math.PI/2;roof.position.set(centerX,h+.035,centerZ);roof.receiveShadow=true;g.add(roof);
  // Simple recessed-looking windows follow the front elevation without replacing the mapped footprint.
  const facadeZ=maxZ+.055,windowMat=mats.glass;
  const count=Math.max(1,Math.min(5,Math.floor(w/5)));
  for(let i=0;i<count;i++){
    const x=minX+(i+1)*w/(count+1);
    for(let floor=0;floor<Math.min(4,Math.floor(h/3));floor++){
      const pane=new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.25,w/(count+1)*.55),.9,.07),windowMat);
      pane.position.set(x,1.55+floor*2.65,facadeZ);g.add(pane);
    }
  }
  obstacles.push({minX:minX-1.2,maxX:maxX+1.2,minZ:minZ-1.2,maxZ:maxZ+1.2});buildings.add(g);
}
function palm(x,z){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,4.7,9),mats.trunk);trunk.position.y=2.35;g.add(trunk);for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const leaf=new THREE.Mesh(new THREE.BoxGeometry(.18,.14,2.5),mats.green);leaf.position.set(Math.sin(a)*.9,4.65,Math.cos(a)*.9);leaf.rotation.y=a;leaf.rotation.x=-.18;g.add(leaf)}g.position.set(x,0,z);props.add(g)}
function makePerson(){
  const p=new THREE.Group(),cloth=new THREE.MeshStandardMaterial({color:0xf1eee5,roughness:.9}),skin=new THREE.MeshStandardMaterial({color:0x986b4c}),dark=new THREE.MeshStandardMaterial({color:0x55483e});
  const robe=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.95,5,12),cloth);robe.position.y=1.03;robe.castShadow=true;p.add(robe);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,18,14),skin);head.position.y=1.86;head.castShadow=true;p.add(head);
  const kumma=new THREE.Mesh(new THREE.CylinderGeometry(.225,.23,.15,24),new THREE.MeshStandardMaterial({color:0xd8d0bd}));kumma.position.y=2.04;p.add(kumma);
  const arms=[],legs=[];
  for(const side of [-1,1]){
    const arm=new THREE.Group();arm.position.set(side*.36,1.52,0);
    const sleeve=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,4,8),cloth);sleeve.position.y=-.27;sleeve.castShadow=true;arm.add(sleeve);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),skin);hand.position.y=-.56;arm.add(hand);p.add(arm);arms.push(arm);
    const leg=new THREE.Group();leg.position.set(side*.15,.42,0);
    const lower=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.38,4,8),cloth);lower.position.y=-.2;lower.castShadow=true;leg.add(lower);
    const foot=new THREE.Mesh(new THREE.BoxGeometry(.18,.1,.32),dark);foot.position.set(0,-.47,.07);leg.add(foot);p.add(leg);legs.push(leg);
  }
  p.userData.limbs={arms,legs,phase:0};return p;
}
function animatePerson(dt,moving,pace=1,person=player){
  const limbs=person.userData.limbs;if(!limbs)return;
  if(moving)limbs.phase+=dt*(pace>1.4?12:8);
  const swing=moving?Math.sin(limbs.phase)*.48:0;
  limbs.legs[0].rotation.x=swing;limbs.legs[1].rotation.x=-swing;
  limbs.arms[0].rotation.x=-swing*.72;limbs.arms[1].rotation.x=swing*.72;
  person.position.y=Math.max(0,person.position.y);
}
const pedestriansGroup=new THREE.Group();scene.add(pedestriansGroup);const pedestrians=[];
function spawnPedestrians(){
  const paths=roadSegments.filter(r=>r.length>70&&r.length<330);
  const count=Math.min(8,paths.length);
  for(let i=0;i<count;i++){
    const segment=paths[(i*5+2)%paths.length],direction=i%2? -1:1,side=i%3?1:-1;
    const person=makePerson();person.scale.setScalar(.82);pedestriansGroup.add(person);
    pedestrians.push({person,segment,direction,side,t:.16+(i*.137)% .66,speed:.65+(i%3)*.16,name:['سالم','مازن','خالد','حمد','راشد','سيف','علي','ناصر'][i%8],talks:['مرحبا! حياك في الموالح الجنوبية.','الشارع القادم يوصلك إلى المنطقة التجارية.','انتبه عند التقاطعات، بعض الإشارات مزدحمة.','الجو جميل اليوم، جولة موفقة!','إذا تبحث عن الطريق الرئيسي، اتبع الشارع الواسع.','أهلاً وسهلاً، نورت الحي.','خفف السرعة قرب المشاة، الله يسلمك.','نتمنى لك قيادة آمنة في مسقط.']});
  }
  return pedestrians.length;
}
function updatePedestrians(dt){
  for(const npc of pedestrians){
    npc.t+=npc.direction*npc.speed*dt/npc.segment.length;
    if(npc.t>.94){npc.t=.94;npc.direction=-1}else if(npc.t<.06){npc.t=.06;npc.direction=1}
    const d=npc.segment.b.clone().sub(npc.segment.a),len=Math.max(d.length(),.001);
    const p=npc.segment.a.clone().lerp(npc.segment.b,npc.t);
    const side=new THREE.Vector3(-d.z/len,0,d.x/len).multiplyScalar(npc.side*(npc.segment.width/2+2.2));
    p.add(side);
    const dx=p.x-car.position.x,dz=p.z-car.position.z,dist=Math.hypot(dx,dz);
    let pace=1;
    if(dist<11){
      const strength=THREE.MathUtils.clamp((11-dist)*.48,0,4.2);
      const inv=1/Math.max(dist,.01);p.x+=dx*inv*strength;p.z+=dz*inv*strength;
      pace=dist<4?.35:.7;
    }
    npc.person.position.set(p.x,0,p.z);
    npc.person.rotation.y=dist<8?Math.atan2(dx,dz):Math.atan2(d.x*npc.direction,d.z*npc.direction);
    animatePerson(dt,true,pace,npc.person);
  }
}
function makeSUV(style='luxurySUV',bodyColor=0xe8edf0){
  const g=new THREE.Group();
  const paint=new THREE.MeshPhysicalMaterial({color:bodyColor,metalness:.52,roughness:.23,clearcoat:1,clearcoatRoughness:.12});
  const trim=new THREE.MeshStandardMaterial({color:0x111619,metalness:.42,roughness:.38});
  const chrome=new THREE.MeshStandardMaterial({color:0xb9c2c5,metalness:.88,roughness:.2});
  const glass=new THREE.MeshPhysicalMaterial({color:0x172e38,metalness:.25,roughness:.13,transparent:true,opacity:.94});
  const rubber=new THREE.MeshStandardMaterial({color:0x101214,roughness:.92});
  const alloy=new THREE.MeshStandardMaterial({color:0x9da7ab,metalness:.9,roughness:.22});
  const headMat=new THREE.MeshStandardMaterial({color:0xfff4d8,emissive:0xffd98b,emissiveIntensity:.08});
  const tailMat=new THREE.MeshStandardMaterial({color:0xa31619,emissive:0x650000,emissiveIntensity:.22});
  const addBox=(w,h,d,mat,x,y,z,bevel=0)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;g.add(mesh);return mesh};
  let length=4.65,width=2.04,wheelR=.43,baseY=.9,cabinY=1.68,cabinH=.88,cabinL=2.42;
  if(style==='boxy4x4'){length=4.85;width=2.12;wheelR=.48;cabinY=1.76;cabinH=1.08;cabinL=2.8}
  if(style==='sportCoupe'){length=4.55;width=1.98;wheelR=.4;cabinY=1.45;cabinH=.66;cabinL=2.25}
  if(style==='performanceSUV'){length=4.72;width=2.08;wheelR=.46;cabinY=1.7;cabinH=.88;cabinL=2.35}
  const base=addBox(width,.68,length,paint,0,.9,0);
  const hood=addBox(width*.96,.18,length*.34,paint,0,1.19,length*.32);
  const rear=addBox(width*.94,.2,length*.22,paint,0,1.18,-length*.37);
  const cabin=addBox(width*.83,cabinH,cabinL,paint,0,cabinY,-.22);
  const windowBand=addBox(width*.835,cabinH*.7,cabinL*.94,glass,0,cabinY+.015,-.22);
  const roof=addBox(width*.86,.13,cabinL*.94,paint,0,cabinY+cabinH*.53,-.22);
  if(style==='boxy4x4'){
    addBox(width*.94,.2,.22,trim,0,1.35,length*.48);
    addBox(width*.91,.18,.2,trim,0,.7,-length*.48);
    addBox(.09,.12,length*.62,chrome,-width*.48,1.45,-.2);
    addBox(.09,.12,length*.62,chrome,width*.48,1.45,-.2);
  }else if(style==='sportCoupe'){
    cabin.scale.set(1,.86,1);cabin.rotation.x=-.09;windowBand.scale.set(1,.82,1);windowBand.rotation.x=-.09;
    addBox(width*.92,.13,.34,trim,0,.78,-length*.47);
    addBox(width*.9,.1,.22,trim,0,1.02,length*.49);
  }else{
    addBox(width*.9,.12,.16,trim,0,.73,-length*.48);
    addBox(width*.92,.12,.15,trim,0,.76,length*.49);
  }
  // Front fascia, grille and a thin signature light strip.
  addBox(width*.57,.34,.09,trim,0,.91,length*.505);
  addBox(width*.46,.075,.025,chrome,0,.95,length*.53);
  if(style==='boxy4x4')for(let x of [-.69,-.23,.23,.69])addBox(.1,.27,.06,chrome,x,.91,length*.525);
  const lamps=[],tails=[];
  for(const x of [-.72,.72]){
    const h=addBox(style==='boxy4x4'?.32:.52,.14,.075,headMat,x,1.08,length*.505);lamps.push(h);
    const t=addBox(.48,.16,.07,tailMat,x,1.08,-length*.505);tails.push(t);
    addBox(.12,.18,.06,trim,x,.88,length*.52);
  }
  // Wheel arches, tires and multi-spoke alloy faces.
  const wheelZ=[-length*.32,length*.32],wheelMeshes=[];
  for(const x of [-1,1])for(const z of wheelZ){
    const arch=new THREE.Mesh(new THREE.TorusGeometry(wheelR+.035,.075,8,24,Math.PI),trim);arch.rotation.z=Math.PI;arch.rotation.y=x===1?Math.PI/2:-Math.PI/2;arch.position.set(x*(width*.49),.52,z);g.add(arch);
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(wheelR,wheelR,.28,28),rubber);tire.rotation.z=Math.PI/2;tire.position.set(x*(width*.49),.49,z);tire.castShadow=true;g.add(tire);wheelMeshes.push({mesh:tire,front:z>0,baseY:0});
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(wheelR*.66,wheelR*.66,.295,24),alloy);rim.rotation.z=Math.PI/2;rim.position.copy(tire.position);g.add(rim);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.31,16),chrome);hub.rotation.z=Math.PI/2;hub.position.copy(tire.position);g.add(hub);
    for(let k=0;k<8;k++){const a=k*Math.PI/4;const spoke=addBox(.035,.025,wheelR*.92,chrome,x*(width*.49),.49,z);spoke.rotation.x=a;}
  }
  // Mirrors and door detailing give the body a less toy-like silhouette.
  for(const x of [-1,1]){
    addBox(.22,.14,.3,paint,x*(width*.51),1.5,.72);
    addBox(.025,.035,1.3,trim,x*(width*.505),1.13,-.12);
    addBox(.025,.035,.9,trim,x*(width*.505),1.13,.85);
  }
  const beams=[];
  for(const x of [-.65,.65]){
    const beam=new THREE.SpotLight(0xffe7b5,0,48,Math.PI/8,.55,1.5);beam.position.set(x,.98,length*.51);beam.target.position.set(x*.9,.15,25);g.add(beam);g.add(beam.target);beams.push(beam);
  }
  g.userData.vehicleLights={headlights:lamps,taillights:tails,beams};
  g.userData.wheels=wheelMeshes;g.userData.vehicleStyle=style;
  return g;
}
function setVehicleLights(vehicle,on){
  const lights=vehicle?.userData?.vehicleLights;if(!lights)return;
  lights.headlights.forEach(m=>m.material.emissiveIntensity=on?2.8:.08);
  lights.taillights.forEach(m=>m.material.emissiveIntensity=on?1.1:.22);
  lights.beams.forEach(l=>l.intensity=on?85:0);
}
function setWorldVehicleLights(on){
  setVehicleLights(car,on);
  trafficCars.forEach(state=>setVehicleLights(state.mesh,on));
  policeUnits.forEach(unit=>setVehicleLights(unit.mesh,on));
}
const player=makePerson();scene.add(player);
const car=makeSUV('luxurySUV',0xe8edf0);car.position.set(5,0,4);scene.add(car);
const vehicleChoices=[
  {style:'luxurySUV',name:'SUV فاخرة · طابع Lexus NX',asset:'lexus',color:0xe8edf0},
  {style:'boxy4x4',name:'دفع رباعي · طابع G-Class / Patrol',asset:'gClass',color:0x17232b},
  {style:'performanceSUV',name:'SUV رياضية · طابع Range Rover Sport',asset:'rangeRover',color:0x8d969b},
  {style:'sportCoupe',name:'كوبيه رياضية · طابع Porsche 911',asset:'porsche911',color:0x7d2424},
  {style:'sportCoupe',name:'كوبيه عضلية · طابع BMW M4',asset:'bmwM4',color:0x222222},
  {style:'boxy4x4',name:'دفع رباعي كبير · طابع Land Cruiser 300',asset:'landCruiser',color:0xc3bba8},
  {style:'sportCoupe',name:'GT رياضية · طابع Mercedes-AMG GT',asset:'amgGT',color:0x263c48}
];
let selectedVehicle=0;
const vehiclePrices=[0,500,750,900,1000,850,1200];
let ownedVehicles=[0];
function applyVehicleChoice(index,notify=false){
  selectedVehicle=THREE.MathUtils.clamp(index,0,vehicleChoices.length-1);
  const choice=vehicleChoices[selectedVehicle],replacement=makeSUV(choice.style,choice.color);
  while(car.children.length){
    const child=car.children[0];car.remove(child);
    child.traverse?.(node=>{if(node.geometry)node.geometry.dispose();if(node.material){for(const mat of (Array.isArray(node.material)?node.material:[node.material]))mat.dispose?.()}});
  }
  car.userData.vehicleLights=replacement.userData.vehicleLights;car.userData.wheels=replacement.userData.wheels;
  car.userData.vehicleStyle=choice.style;car.userData.hasExternalModel=false;
  replacement.children.slice().forEach(child=>{replacement.remove(child);car.add(child)});
  setVehicleLights(car,night);
  if(choice.asset)installVehicleAsset(car,choice.asset,{x:2.12,y:2.12,z:4.75});
  document.querySelector('#vehicle-label').textContent=choice.name;
  if(notify){toast('تم اختيار: '+choice.name);saveGame(false)}
}
function renderGarage(){
  const list=document.querySelector('#garage-list');
  list.innerHTML='';
  vehicleChoices.forEach((choice,index)=>{
    const owned=ownedVehicles.includes(index),selected=selectedVehicle===index,price=vehiclePrices[index];
    const card=document.createElement('article');card.className='garage-card'+(selected?' selected':'');
    const title=document.createElement('b');title.textContent=choice.name;
    const status=document.createElement('span');status.textContent=selected?'المركبة الحالية':owned?'مملوكة لك':`السعر: ${price.toLocaleString('en-US')} ر.ع`;
    const action=document.createElement('button');action.type='button';
    action.textContent=selected?'مستخدمة':owned?'اختيار المركبة':credits>=price?'شراء المركبة':'رصيد غير كافٍ';
    action.disabled=selected||(!owned&&credits<price);
    action.addEventListener('click',()=>{
      if(!owned){
        if(credits<price){toast('رصيدك غير كافٍ لشراء هذه المركبة');return}
        credits-=price;ownedVehicles.push(index);
        document.querySelector('#credits').textContent=`الرصيد ${credits.toLocaleString('en-US')} ر.ع`;
        toast(`تم شراء ${choice.name} · ${price} ر.ع`);
      }
      applyVehicleChoice(index,true);renderGarage();
    });
    card.append(title,status,action);list.append(card);
  });
}
function changeVehicle(){
  if(inCar){toast('انزل من السيارة أولاً لزيارة المرآب');return}
  if(player.position.distanceTo(car.position)>12){toast('اقترب من السيارة لفتح المرآب');return}
  renderGarage();document.querySelector('#garage-modal').hidden=false;
}
installVehicleAsset(car,'lexus',{x:2.12,y:2.12,z:4.75});

const repairPoint=new THREE.Vector3(34,0,4);
const repairBay=new THREE.Group();
const bayPad=new THREE.Mesh(new THREE.CylinderGeometry(7.2,7.2,.16,40),new THREE.MeshStandardMaterial({color:0x38524c,roughness:.85}));
bayPad.position.set(repairPoint.x,.02,repairPoint.z);repairBay.add(bayPad);
const bayRing=new THREE.Mesh(new THREE.TorusGeometry(5.6,.22,10,48),new THREE.MeshStandardMaterial({color:0x72d2a0,emissive:0x174d32,emissiveIntensity:.7}));
bayRing.rotation.x=Math.PI/2;bayRing.position.set(repairPoint.x,.22,repairPoint.z);repairBay.add(bayRing);
const bayPost=new THREE.Mesh(new THREE.BoxGeometry(.22,3.5,.22),new THREE.MeshStandardMaterial({color:0xe2e5dc}));
bayPost.position.set(repairPoint.x,1.8,repairPoint.z-5.2);repairBay.add(bayPost);
const baySign=new THREE.Mesh(new THREE.BoxGeometry(3.6,.85,.18),new THREE.MeshStandardMaterial({color:0x1e6c4a,emissive:0x092b1b,emissiveIntensity:.5}));
baySign.position.set(repairPoint.x,3.25,repairPoint.z-5.2);repairBay.add(baySign);
scene.add(repairBay);

// A compact first playable activity loop: visit three grounded locations in the South Al Mawaleh play area.
const missionStops=[
  {name:'نقطة البداية',x:-180,z:-210},
  {name:'استكشف الحي',x:210,z:120},
  {name:'أكمل الجولة',x:-110,z:430}
];
let missionIndex=0;
function snapMissionStopsToRoads(){
  if(!roadSegments.length)return;
  for(let i=0;i<missionStops.length;i++){
    const stop=missionStops[i];let best=null,bestDist=Infinity;
    for(const segment of roadSegments){
      const dx=segment.b.x-segment.a.x,dz=segment.b.z-segment.a.z;
      const len2=dx*dx+dz*dz;if(len2<.01)continue;
      const t=THREE.MathUtils.clamp(((stop.x-segment.a.x)*dx+(stop.z-segment.a.z)*dz)/len2,0,1);
      const x=segment.a.x+dx*t,z=segment.a.z+dz*t,dist=Math.hypot(x-stop.x,z-stop.z);
      if(dist<bestDist){bestDist=dist;best={x,z}}
    }
    if(best){stop.x=best.x;stop.z=best.z;missionMarkers[i]?.position.set(best.x,0,best.z)}
  }
}
const missionMarkers=[];
const missionGroup=new THREE.Group();scene.add(missionGroup);
missionStops.forEach((stop,i)=>{
  const marker=new THREE.Group();
  const ring=new THREE.Mesh(new THREE.TorusGeometry(4.2,.28,8,36),new THREE.MeshStandardMaterial({color:0xe7b15f,emissive:0x7a4211,emissiveIntensity:.7}));
  ring.rotation.x=Math.PI/2;ring.position.y=1.2;marker.add(ring);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,7,8),new THREE.MeshBasicMaterial({color:0xe7b15f,transparent:true,opacity:.32}));
  beam.position.y=4.7;marker.add(beam);marker.position.set(stop.x,0,stop.z);marker.visible=i===0;missionGroup.add(marker);missionMarkers.push(marker);
});
let inCar=false,speed=0,heading=0,night=false,jump=0,vertical=0,playerHealth=100,credits=0,damageCooldown=0,autoSaveElapsed=0,wantedLevel=0,wantedTimer=0,policeArrestCooldown=0;const input={};const clock=new THREE.Clock();let toastTimer;
let deliveryState='idle';
const deliveryGroup=new THREE.Group();scene.add(deliveryGroup);
const deliveryPassenger=makePerson();deliveryPassenger.scale.setScalar(.9);deliveryPassenger.visible=false;deliveryGroup.add(deliveryPassenger);
const deliveryRing=new THREE.Mesh(new THREE.TorusGeometry(3.8,.24,8,32),new THREE.MeshStandardMaterial({color:0x5bd0ad,emissive:0x145d49,emissiveIntensity:.8}));
deliveryRing.rotation.x=Math.PI/2;deliveryRing.position.y=1.1;deliveryRing.visible=false;deliveryGroup.add(deliveryRing);
const deliveryBeam=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,6,8),new THREE.MeshBasicMaterial({color:0x5bd0ad,transparent:true,opacity:.28}));
deliveryBeam.position.y=4;deliveryBeam.visible=false;deliveryGroup.add(deliveryBeam);
const deliveryPickup=new THREE.Vector3(),deliveryDrop=new THREE.Vector3();
function positionDeliveryMission(){
  const pickup=missionStops[1],drop=missionStops[2];
  deliveryPickup.set(pickup.x+10,0,pickup.z+7);deliveryDrop.set(drop.x-10,0,drop.z-7);
  deliveryPassenger.position.copy(deliveryPickup);deliveryRing.position.set(deliveryDrop.x,1.1,deliveryDrop.z);deliveryBeam.position.set(deliveryDrop.x,4,deliveryDrop.z);
  deliveryPassenger.visible=deliveryState==='pickup';deliveryRing.visible=deliveryState==='dropoff';deliveryBeam.visible=deliveryState==='dropoff';
}
const SAVE_KEY='muscat-life-oman-save-v1';
function saveGame(showMessage=true){
  const data={version:5,ownedVehicles,deliveryState,x:player.position.x,z:player.position.z,playerRotation:player.rotation.y,carX:car.position.x,carZ:car.position.z,carRotation:car.rotation.y,inCar,missionIndex,playerHealth,credits,night,selectedVehicle,savedAt:Date.now()};
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(data));if(showMessage)toast('تم حفظ تقدمك على هذا الجهاز');return true}catch(e){if(showMessage)toast('تعذر حفظ التقدم في هذا المتصفح');return false}
}
function loadGame(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);if(!raw)return false;
    const data=JSON.parse(raw);
    if(!data||typeof data!=='object')return false;
    const nums=['x','z','carX','carZ','carRotation','missionIndex','playerHealth'];
    if(nums.some(k=>!Number.isFinite(data[k])))return false;
    player.position.set(THREE.MathUtils.clamp(data.x,-700,700),0,THREE.MathUtils.clamp(data.z,-700,700));
    car.position.set(THREE.MathUtils.clamp(data.carX,-700,700),0,THREE.MathUtils.clamp(data.carZ,-700,700));
    car.rotation.y=data.carRotation;heading=data.carRotation;
    if(Number.isFinite(data.playerRotation))player.rotation.y=data.playerRotation;
    inCar=Boolean(data.inCar);speed=0;if(inCar)player.position.copy(car.position);
    missionIndex=THREE.MathUtils.clamp(Math.floor(data.missionIndex),0,missionStops.length);
    deliveryState=['idle','pickup','dropoff','completed'].includes(data.deliveryState)?data.deliveryState:'idle';
    playerHealth=THREE.MathUtils.clamp(data.playerHealth,0,100);
    credits=Number.isFinite(data.credits)?Math.max(0,Math.floor(data.credits)):0;
    ownedVehicles=Array.isArray(data.ownedVehicles)?[...new Set(data.ownedVehicles.filter(i=>Number.isInteger(i)&&i>=0&&i<vehicleChoices.length))]:[0];
    if(!ownedVehicles.includes(0))ownedVehicles.unshift(0);
    if(!ownedVehicles.includes(selectedVehicle))selectedVehicle=0;
    document.querySelector('#credits').textContent=`الرصيد ${credits.toLocaleString('en-US')} ر.ع`;
    night=Boolean(data.night);selectedVehicle=Number.isInteger(data.selectedVehicle)?THREE.MathUtils.clamp(data.selectedVehicle,0,vehicleChoices.length-1):0;
    applyVehicleChoice(selectedVehicle,false);
    document.querySelector('#health').textContent=`سلامة المركبة ${playerHealth}%`;
    if(night){setWorldVehicleLights(true);scene.background.setHex(0x111d2b);scene.fog.color.setHex(0x111d2b);sun.intensity=.22;scene.children.find(o=>o.isHemisphereLight).intensity=.35;document.querySelector('#day-night').textContent='☾'}
    return true;
  }catch{return false}
}
function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.opacity=0,1900)}
function spawnTraffic(){
  const candidates=roadSegments.filter(r=>r.length>45&&r.length<360);
  if(!candidates.length)return 0;
  const count=Math.min(12,Math.max(4,Math.floor(candidates.length/18)));
  for(let i=0;i<count;i++){
    const seg=candidates[(i*7+Math.floor(i*13.7))%candidates.length];
    const styles=['luxurySUV','boxy4x4','sportCoupe','performanceSUV'];const colors=[0xe8edf0,0x17232b,0x8d969b,0x7d2424,0x222222,0xc3bba8];const vehicle=makeSUV(styles[i%styles.length],colors[i%colors.length]);vehicle.scale.setScalar(styles[i%styles.length]==='sportCoupe'?.62:.68);
    const t=(.18+(i*.173)% .64),direction=i%2===0?1:-1;
    const delta=seg.b.clone().sub(seg.a);
    const pos=seg.a.clone().addScaledVector(delta,t);
    const laneOffset=Math.min(1.65,seg.width*.22);
    pos.x+=(delta.x/seg.length)*direction*laneOffset;
    pos.z+=(-delta.z/seg.length)*direction*laneOffset;
    vehicle.position.set(pos.x,0,pos.z);
    vehicle.rotation.y=Math.atan2(delta.x*direction,delta.z*direction);
    trafficGroup.add(vehicle);
    const cruiseSpeed=5.5+(i%4)*1.1;trafficCars.push({mesh:vehicle,segment:seg,t,direction,speed:cruiseSpeed,cruiseSpeed,currentSpeed:cruiseSpeed});
  }
  return trafficCars.length;
}
const policeGroup=new THREE.Group();scene.add(policeGroup);
const policeUnits=[];
function makePoliceCar(){
  const g=makeSUV('boxy4x4',0xffffff);
  const red=new THREE.MeshStandardMaterial({color:0xc92727,emissive:0x8a0000,emissiveIntensity:.5});
  const blue=new THREE.MeshStandardMaterial({color:0x174fba,emissive:0x001b75,emissiveIntensity:.5});
  const bar=new THREE.Group();
  for(const [x,m] of [[-.32,red],[.32,blue]]){
    const lamp=new THREE.Mesh(new THREE.BoxGeometry(.42,.14,.22),m);
    lamp.position.set(x,2.34,0);bar.add(lamp);
  }
  g.add(bar);return g;
}
function spawnPolice(){
  const candidates=roadSegments.filter(r=>r.length>80&&r.length<420);
  if(!candidates.length)return 0;
  for(let i=0;i<Math.min(2,candidates.length);i++){
    const segment=candidates[(i*11+3)%candidates.length];
    const mesh=makePoliceCar();mesh.scale.setScalar(.72);policeGroup.add(mesh);
    policeUnits.push({mesh,segment,t:.12+i*.32,direction:i===0?1:-1,speed:7.2});
  }
  return policeUnits.length;
}
function updatePolice(dt){
  wantedTimer=Math.max(0,wantedTimer-dt);policeArrestCooldown=Math.max(0,policeArrestCooldown-dt);
  if(wantedTimer===0&&wantedLevel>0){wantedLevel=Math.max(0,wantedLevel-dt*.18);if(wantedLevel<.08)wantedLevel=0;document.querySelector('#wanted').textContent=wantedLevel>0?'مطلوب للشرطة '+'★'.repeat(Math.ceil(wantedLevel)):'لا توجد مطاردة';}
  for(const unit of policeUnits){
    if(wantedLevel>=1){
      const target=inCar?car:player,dx=target.position.x-unit.mesh.position.x,dz=target.position.z-unit.mesh.position.z,dist=Math.hypot(dx,dz);
      if(dist>3.8){
        const desired=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(desired-unit.mesh.rotation.y),Math.cos(desired-unit.mesh.rotation.y));
        unit.mesh.rotation.y+=THREE.MathUtils.clamp(delta,-dt*1.35,dt*1.35);
        const chaseSpeed= Math.min(19,9+wantedLevel*3.4);
        unit.mesh.position.x+=Math.sin(unit.mesh.rotation.y)*chaseSpeed*dt;
        unit.mesh.position.z+=Math.cos(unit.mesh.rotation.y)*chaseSpeed*dt;
      }else if(policeArrestCooldown===0){
        policeArrestCooldown=7;wantedLevel=0;wantedTimer=0;speed=0;
        if(inCar){inCar=false;player.position.set(car.position.x+2.8,0,car.position.z);player.rotation.y=car.rotation.y;}
        document.querySelector('#wanted').textContent='لا توجد مطاردة';toast('أوقفتك الشرطة — انتهت المطاردة');
      }
    }else{
      let segment=unit.segment;unit.t+=unit.direction*unit.speed*dt/segment.length;
      if(unit.t>1||unit.t<0){
        const atEnd=unit.t>1,node=atEnd?segment.b:segment.a;
        const oldDir=segment.b.clone().sub(segment.a).normalize().multiplyScalar(unit.direction);
        let best=null,bestScore=-Infinity;
        for(const next of roadSegments){
          if(next===segment||next.length<12)continue;
          const nearA=next.a.distanceTo(node)<4.5,nearB=next.b.distanceTo(node)<4.5;
          if(!nearA&&!nearB)continue;
          const direction=nearA?1:-1,travel=next.b.clone().sub(next.a).normalize().multiplyScalar(direction),score=oldDir.dot(travel);
          if(score>bestScore){bestScore=score;best={segment:next,t:nearA?0:1,direction}}
        }
        if(best&&bestScore>-.15){unit.segment=best.segment;unit.t=best.t;unit.direction=best.direction;segment=unit.segment}
        else{unit.t=atEnd?1:0;unit.direction=atEnd?-1:1}
      }
      const d=segment.b.clone().sub(segment.a),p=segment.a.clone().lerp(segment.b,unit.t),laneOffset=Math.min(1.55,segment.width*.2);
      p.x+=(d.x/segment.length)*unit.direction*laneOffset;p.z+=(-d.z/segment.length)*unit.direction*laneOffset;
      unit.mesh.position.set(p.x,0,p.z);unit.mesh.rotation.y=Math.atan2(d.x*unit.direction,d.z*unit.direction);
    }
    const flash=(Math.floor(performance.now()/180)%2)===0;
    unit.mesh.children.forEach(child=>{if(child.material?.emissive)child.material.emissiveIntensity=flash?2.1:.12});
  }
}
function updateTraffic(dt){
  for(let i=0;i<trafficCars.length;i++){
    const state=trafficCars[i];let segment=state.segment;
    let targetSpeed=state.cruiseSpeed||state.speed;
    for(let j=0;j<trafficCars.length;j++){
      if(i===j)continue;
      const other=trafficCars[j];
      if(other.segment!==segment||other.direction!==state.direction)continue;
      const gap=(other.t-state.t)*state.direction*segment.length;
      if(gap>0&&gap<13)targetSpeed=Math.min(targetSpeed,Math.max(1.8,other.currentSpeed||other.speed)*Math.max(.18,(gap-3)/10));
    }
    const junctionEnd=state.direction>0?'b':'a',junction=junctionBySegment.get(segment)?.[junctionEnd];
    let stopDistance=Infinity;
    if(junction&&!junctionGreen(junction,segment)){
      const remaining=(state.direction>0?1-state.t:state.t)*segment.length;
      if(remaining<13){stopDistance=Math.max(0,remaining-3);targetSpeed=Math.min(targetSpeed,stopDistance*1.15)}
    }
    state.currentSpeed=THREE.MathUtils.damp(state.currentSpeed??state.speed,targetSpeed,stopDistance<Infinity?5.5:3.2,dt);
    if(stopDistance<.25)state.currentSpeed=0;
    state.t+=state.direction*state.currentSpeed*dt/segment.length;
    if(stopDistance<Infinity){
      const maxAdvance=Math.max(0,stopDistance);
      if(state.currentSpeed*dt>maxAdvance)state.t-=state.direction*(state.currentSpeed*dt-maxAdvance)/segment.length;
    }
    // At a mapped road endpoint, continue onto a connected OSM segment instead of reversing.
    if(state.t>1||state.t<0){
      const atEnd=state.t>1,node=atEnd?segment.b:segment.a;
      const candidates=[];
      for(const next of roadSegments){
        if(next===segment||next.length<8)continue;
        const nearA=next.a.distanceTo(node)<4.5,nearB=next.b.distanceTo(node)<4.5;
        if(nearA)candidates.push({segment:next,t:0,direction:1});
        if(nearB)candidates.push({segment:next,t:1,direction:-1});
      }
      if(candidates.length){
        const incoming=segment.b.clone().sub(segment.a).normalize().multiplyScalar(state.direction);
        let bestScore=-Infinity,choice=null;
        candidates.forEach((candidate,index)=>{
          const outgoing=candidate.segment.b.clone().sub(candidate.segment.a).normalize().multiplyScalar(candidate.direction);
          const continuity=incoming.dot(outgoing);
          const lanePenalty=candidate.segment.width<5.5?.08:0;
          const tieBreak=((i*7+index*11)%13)*.001;
          const score=continuity-lanePenalty+tieBreak;
          if(score>bestScore){bestScore=score;choice=candidate}
        });
        state.segment=choice.segment;state.t=choice.t;state.direction=choice.direction;segment=state.segment;
      }else{
        state.t=atEnd?1:0;state.direction=atEnd?-1:1;
      }
    }
    const p=segment.a.clone().lerp(segment.b,state.t),d=segment.b.clone().sub(segment.a);
    // Right-hand traffic: offset each direction into its own lane.
    const laneOffset=Math.min(1.65,segment.width*.22);
    p.x+=(d.x/segment.length)*state.direction*laneOffset;
    p.z+=(-d.z/segment.length)*state.direction*laneOffset;
    state.mesh.position.set(p.x,0,p.z);
    state.mesh.rotation.y=Math.atan2(d.x*state.direction,d.z*state.direction);
    (state.mesh.userData.wheels||[]).forEach(w=>{w.mesh.rotation.x+=state.direction*state.currentSpeed*dt/.43});
  }
}
const OSM_CACHE_KEY='muscat-life-osm-v1',OSM_CACHE_MAX_AGE=7*24*60*60*1000;
function buildOSMWorld(data){
  roads.clear();buildings.clear();obstacles.length=0;roadSegments.length=0;
  let roadCount=0,buildingCount=0;
  for(const el of data.elements||[]){
    if(el.tags?.highway&&el.geometry){const pts=el.geometry.map(p=>toWorld(p.lat,p.lon));const w=el.tags.highway==='primary'?12:el.tags.highway==='secondary'?10:el.tags.highway==='tertiary'?8:6;addRoad(pts,w);roadCount++}
    else if(el.tags?.building&&el.geometry){addBuilding(el);buildingCount++}
  }
  return {roadCount,buildingCount};
}
async function loadOSM(){
  try{
    const cached=JSON.parse(localStorage.getItem(OSM_CACHE_KEY)||'null');
    if(cached?.savedAt&&Date.now()-cached.savedAt<OSM_CACHE_MAX_AGE&&Array.isArray(cached.data?.elements)){
      const result=buildOSMWorld(cached.data);if(result.roadCount)return {...result,source:'cache'};
    }
  }catch(error){console.info('OSM cache unavailable',error)}
  const q=`[out:json][timeout:20];(way["highway"~"primary|secondary|tertiary|residential|service|unclassified"](${BOUNDS.s},${BOUNDS.w},${BOUNDS.n},${BOUNDS.e});way["building"](${BOUNDS.s},${BOUNDS.w},${BOUNDS.n},${BOUNDS.e}););out body geom;`;
  for(const host of ['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter']){
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),23000);
    try{
      const res=await fetch(host,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q),signal:controller.signal});
      if(!res.ok)continue;
      const data=await res.json();if(!Array.isArray(data.elements))continue;
      const result=buildOSMWorld(data);if(!result.roadCount)continue;
      try{localStorage.setItem(OSM_CACHE_KEY,JSON.stringify({savedAt:Date.now(),data}))}catch(error){console.info('OSM cache storage full',error)}
      return {...result,source:'live'};
    }catch(error){console.warn('OSM source unavailable',host,error)}finally{clearTimeout(timeout)}
  }
  return {roadCount:0,buildingCount:0,source:'unavailable'};
}
for(let z=-140;z<=140;z+=35){palm(-13,z);palm(13,z)}
const gltf=new GLTFLoader();
const assetRegistry={
  player:'/assets/models/omani-character.glb',
  lexus:'/assets/models/lexus-nx-350-2024.glb',
  gClass:'/assets/models/mercedes-g-class.glb',
  rangeRover:'/assets/models/range-rover-sport.glb',
  porsche911:'/assets/models/porsche-911.glb',
  bmwM4:'/assets/models/bmw-m4.glb',
  patrol:'/assets/models/nissan-patrol.glb',
  landCruiser:'/assets/models/land-cruiser-300.glb',
  amgGT:'/assets/models/mercedes-amg-gt.glb',
  trafficSUV:'/assets/models/city-suv.glb'
};
async function loadOptionalAsset(key){
  const url=assetRegistry[key];if(!url)return null;
  try{const result=await gltf.loadAsync(url);return result.scene}catch(error){console.info('Optional licensed model not installed yet:',key);return null}
}
function fitVehicleModel(model,vehicle,target={x:2.1,y:2.15,z:4.8}){
  model.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  if(!Number.isFinite(size.x)||size.x<.01||size.y<.01||size.z<.01)return false;
  const scale=Math.min(target.x/size.x,target.y/size.y,target.z/size.z);
  model.scale.multiplyScalar(scale);
  model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
  model.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;if(node.material){for(const mat of (Array.isArray(node.material)?node.material:[node.material])){if(mat.map)mat.map.colorSpace=THREE.SRGBColorSpace;mat.needsUpdate=true}}}});
  const keep=new Set([...(vehicle.userData.vehicleLights?.headlights||[]),...(vehicle.userData.vehicleLights?.taillights||[]),...(vehicle.userData.vehicleLights?.beams||[])]);
  vehicle.children.forEach(child=>{if(!keep.has(child)&&!keep.has(child.target))child.visible=false});
  model.name='licensed-vehicle-model';vehicle.add(model);vehicle.userData.hasExternalModel=true;return true;
}
async function installVehicleAsset(vehicle,key,target){
  const model=await loadOptionalAsset(key);if(!model)return false;
  const installed=fitVehicleModel(model,vehicle,target);if(installed)toast('تم تحميل موديل المركبة');return installed;
}

const followTarget=new THREE.Vector3(),desiredCamera=new THREE.Vector3();let dragX=null;renderer.domElement.addEventListener('pointerdown',e=>{dragX=e.clientX});renderer.domElement.addEventListener('pointermove',e=>{if(dragX!==null){const dx=e.clientX-dragX;dragX=e.clientX;heading-=dx*.004;if(!inCar)player.rotation.y=heading;else car.rotation.y=heading}});renderer.domElement.addEventListener('pointerup',()=>dragX=null);renderer.domElement.addEventListener('pointercancel',()=>dragX=null);
function cameraFollow(target,offset,dt){const off=offset.clone().applyAxisAngle(new THREE.Vector3(0,1,0),target.rotation.y);desiredCamera.copy(target.position).add(off);camera.position.lerp(desiredCamera,1-Math.pow(.001,dt));followTarget.copy(target.position);followTarget.y+=1.15;camera.lookAt(followTarget)}
function blocked(x,z){return obstacles.some(o=>x>o.minX&&x<o.maxX&&z>o.minZ&&z<o.maxZ)}
function updateDamage(dt){
  damageCooldown=Math.max(0,damageCooldown-dt);
  if(!inCar||damageCooldown>0)return;
  const trafficHit=trafficCars.some(v=>Math.hypot(v.mesh.position.x-car.position.x,v.mesh.position.z-car.position.z)<2.75);
  const pedestrianHit=pedestrians.find(n=>Math.hypot(n.person.position.x-car.position.x,n.person.position.z-car.position.z)<1.9);
  if((trafficHit||pedestrianHit)&&Math.abs(speed)>2.2){
    const impact=Math.min(24,Math.round(6+Math.abs(speed)*.55));
    playerHealth=Math.max(0,playerHealth-impact);damageCooldown=1.6;speed*=.22;wantedLevel=Math.min(3,wantedLevel+1);wantedTimer=45;document.querySelector('#wanted').textContent='مطلوب للشرطة '+ '★'.repeat(wantedLevel);
    toast(pedestrianHit?'اصطدام بمشاة! خفف السرعة وانتبه للطريق.':`اصطدام مروري! ضرر المركبة ${impact}%`);
    document.querySelector('#health').textContent=`سلامة المركبة ${playerHealth}%`;
    if(playerHealth===0){speed=0;toast('توقفت المركبة بسبب الضرر. توجه إلى نقطة الإصلاح.');}
  }
}

function playerRedLightDistance(position,direction){
  let best=null,bestLateral=Infinity;
  for(const segment of roadSegments){
    const dx=segment.b.x-segment.a.x,dz=segment.b.z-segment.a.z,len2=dx*dx+dz*dz;
    if(len2<1)continue;
    const t=THREE.MathUtils.clamp(((position.x-segment.a.x)*dx+(position.z-segment.a.z)*dz)/len2,0,1);
    const px=segment.a.x+dx*t,pz=segment.a.z+dz*t,lateral=Math.hypot(position.x-px,position.z-pz);
    if(lateral>segment.width*.5+3||lateral>=bestLateral)continue;
    const along=new THREE.Vector3(dx,0,dz).normalize();
    if(Math.abs(along.dot(direction))<.72)continue;
    best={segment,t,forward:along.dot(direction)>=0?1:-1};bestLateral=lateral;
  }
  if(!best)return Infinity;
  const end=best.forward>0?'b':'a',junction=junctionBySegment.get(best.segment)?.[end];
  if(!junction||junctionGreen(junction,best.segment))return Infinity;
  return (best.forward>0?1-best.t:best.t)*best.segment.length;
}
function trafficBlocked(x,z){
  return trafficCars.some(v=>Math.hypot(v.mesh.position.x-x,v.mesh.position.z-z)<2.65);
}
function drawMiniMap(){
  const canvas=document.querySelector('#mini-map'),ctx=canvas?.getContext('2d');if(!ctx)return;
  const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,range=210,scale=(w*.46)/range;
  ctx.clearRect(0,0,w,h);ctx.save();ctx.beginPath();ctx.arc(cx,cy,w*.48,0,Math.PI*2);ctx.clip();
  ctx.fillStyle=night?'#18252c':'#d6d0c3';ctx.fillRect(0,0,w,h);
  const origin=inCar?car.position:player.position;
  for(const seg of roadSegments){
    const mx=(seg.a.x+seg.b.x)*.5-origin.x,mz=(seg.a.z+seg.b.z)*.5-origin.z;
    if(Math.abs(mx)>range+seg.length||Math.abs(mz)>range+seg.length)continue;
    ctx.beginPath();ctx.moveTo(cx+(seg.a.x-origin.x)*scale,cy+(seg.a.z-origin.z)*scale);ctx.lineTo(cx+(seg.b.x-origin.x)*scale,cy+(seg.b.z-origin.z)*scale);
    ctx.strokeStyle=seg.width>=10?'#f4f0e7':'#a7a49c';ctx.lineWidth=Math.max(1.4,seg.width*scale);ctx.lineCap='round';ctx.stroke();
  }
  const stop=missionStops[missionIndex];if(stop){ctx.beginPath();ctx.arc(cx+(stop.x-origin.x)*scale,cy+(stop.z-origin.z)*scale,5,0,Math.PI*2);ctx.fillStyle='#e7a94e';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke()}
  if(!inCar){ctx.beginPath();ctx.arc(cx+(car.position.x-origin.x)*scale,cy+(car.position.z-origin.z)*scale,3.5,0,Math.PI*2);ctx.fillStyle='#f7f7f2';ctx.fill()}
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-(inCar?car.rotation.y:player.rotation.y));ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fillStyle='#d35b42';ctx.fill();ctx.restore();
  ctx.restore();
}
function nearestPedestrian(){
  if(inCar)return null;let nearest=null,best=3.8;
  for(const npc of pedestrians){const d=player.position.distanceTo(npc.person.position);if(d<best){best=d;nearest=npc}}
  return nearest?{npc:nearest,distance:best}:null;
}
function updateInteractionHint(){
  const interact=document.querySelector('#interact'),near=nearestPedestrian();
  if(inCar){interact.textContent=car.position.distanceTo(repairPoint)<9?'إصلاح المركبة · 25 ر.ع':'النزول من السيارة';return}
  if(near){interact.textContent='تحدث مع '+near.npc.name;return}
  interact.textContent=player.position.distanceTo(car.position)<6?'دخول السيارة':'اقترب من شخص للتحدث';
}
function updateDeliveryMission(dt){
  const actor=inCar?car:player;
  if(deliveryState==='idle'){document.querySelector('#delivery-status').textContent='مهمة جانبية متاحة · مكافأة 350 ر.ع';deliveryPassenger.visible=false;deliveryRing.visible=false;deliveryBeam.visible=false;return}
  if(deliveryState==='completed'){document.querySelector('#delivery-status').textContent='أنجزت مهمة التوصيل';document.querySelector('#delivery-mission').textContent='اكتملت المهمة';document.querySelector('#delivery-mission').disabled=true;deliveryPassenger.visible=false;deliveryRing.visible=false;deliveryBeam.visible=false;return}
  const target=deliveryState==='pickup'?deliveryPickup:deliveryDrop;
  const distance=Math.hypot(actor.position.x-target.x,actor.position.z-target.z);
  document.querySelector('#delivery-status').textContent=deliveryState==='pickup'?'توجه لاستلام الراكب · '+Math.round(distance)+' م':'أوصل الراكب إلى وجهته · '+Math.round(distance)+' م';
  if(deliveryState==='pickup')animatePerson(dt,true,1,deliveryPassenger);
  if(distance<8){
    if(deliveryState==='pickup'){deliveryState='dropoff';positionDeliveryMission();toast('تم استلام الراكب! توجه إلى نقطة التوصيل')}
    else{deliveryState='completed';credits+=350;document.querySelector('#credits').textContent='الرصيد '+credits.toLocaleString('en-US')+' ر.ع';positionDeliveryMission();saveGame(false);toast('تم توصيل الراكب بنجاح · مكافأة +350 ر.ع')}
  }
}
function updateMission(dt){
  const actor=inCar?car:player;
  const stop=missionStops[missionIndex];
  missionMarkers.forEach((m,i)=>{m.visible=i===missionIndex;if(i===missionIndex){m.rotation.y+=dt*.55;const pulse=1+Math.sin(performance.now()*.003)*.06;m.scale.setScalar(pulse)}});
  if(!stop){document.querySelector('#objective').textContent='اكتملت الجولة التجريبية · يمكنك إعادة اللعب';document.querySelector('#restart-mission').hidden=false;return}
  document.querySelector('#restart-mission').hidden=true;
  const distance=Math.hypot(actor.position.x-stop.x,actor.position.z-stop.z);
  document.querySelector('#objective').textContent=`الهدف ${missionIndex+1}/${missionStops.length}: ${stop.name} · ${Math.round(distance)} م`;
  if(distance<9){
    const reward=missionIndex===missionStops.length-1?500:250;
    missionIndex++;credits+=reward;
    document.querySelector('#credits').textContent=`الرصيد ${credits.toLocaleString('en-US')} ر.ع`;
    saveGame(false);
    toast(missionIndex===missionStops.length?`اكتملت الجولة! مكافأة ختامية +${reward} ر.ع`:`وصلت إلى الوجهة! مكافأة +${reward} ر.ع`);
  }
}
function frame(dt){autoSaveElapsed+=dt;if(autoSaveElapsed>=20){autoSaveElapsed=0;saveGame(false)}updateTrafficSignals();updateTraffic(dt);updatePolice(dt);updatePedestrians(dt);updateDamage(dt);let characterMoving=false,characterPace=1;const turn=(input.right?1:0)-(input.left?1:0);if(inCar){const throttle=input.accelerate?1:0,brake=input.brake?1:0;if(throttle)speed=Math.min(32,speed+dt*(9.5-Math.min(Math.abs(speed)*.12,3.2)));else if(brake){if(speed>0.8)speed=Math.max(0,speed-dt*19);else speed=Math.max(-7,speed-dt*7)}else speed*=Math.pow(speed>=0?.982:.975,dt*60);if(Math.abs(speed)<.035)speed=0;const steerFactor=Math.min(1,Math.abs(speed)/4);heading-=turn*dt*(.18+steerFactor*.95)*(speed<0?-1:1);car.rotation.y=heading;const travelDirection=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading)),redDistance=playerRedLightDistance(car.position,travelDirection);if(redDistance<12){const allowed=Math.max(0,redDistance-3);if(speed*dt>allowed)speed=allowed/Math.max(dt,.001);if(redDistance<3.15)speed=0;}const nx=car.position.x+Math.sin(heading)*speed*dt,nz=car.position.z+Math.cos(heading)*speed*dt;if(!blocked(nx,nz)&&!trafficBlocked(nx,nz)){car.position.x=nx;car.position.z=nz}else{if(Math.abs(speed)>4)toast('انتبه لحركة المرور');speed=0;}const wheelSpin=speed*dt/.43;(car.userData.wheels||[]).forEach(w=>{w.mesh.rotation.x+=wheelSpin;w.mesh.rotation.y=w.front?turn*.22:0});(car.userData.vehicleLights?.taillights||[]).forEach(light=>light.material.emissiveIntensity=input.brake?2.2:night?1.1:.22);player.position.copy(car.position);cameraFollow(car,new THREE.Vector3(0,6.5,-12.5),dt)}else{const f=(input.forward?1:0)-(input.back?1:0),s=(input.right?1:0)-(input.left?1:0);if(f||s){characterMoving=true;characterPace=input.run?2:1;const v=new THREE.Vector3(s,0,-f).normalize(),pace=input.run?8:4.5;v.applyAxisAngle(new THREE.Vector3(0,1,0),heading);const nx=player.position.x+v.x*pace*dt,nz=player.position.z+v.z*pace*dt;if(!blocked(nx,nz)){player.position.x=nx;player.position.z=nz}player.rotation.y=Math.atan2(v.x,-v.z)}if(input.jump&&jump===0){vertical=5.2;jump=1}vertical-=13*dt;player.position.y=Math.max(0,player.position.y+vertical*dt);if(player.position.y===0){vertical=0;jump=0}cameraFollow(player,new THREE.Vector3(0,5.3,8.8),dt)}
animatePerson(dt,characterMoving,characterPace);updateMission(dt);updateDeliveryMission(dt);updateInteractionHint();drawMiniMap();const near=player.position.distanceTo(car.position)<6;const atRepair=inCar&&car.position.distanceTo(repairPoint)<9;document.querySelector('#interact').textContent=atRepair?'إصلاح المركبة':inCar?'النزول من السيارة':near?'دخول السيارة':'اقترب من السيارة';document.querySelector('#speed').textContent=Math.round(Math.abs(speed)*3.6)+' km/h';document.querySelector('#mode-label').textContent=inCar?'قيادة حرة':'استكشف الموالح الجنوبية';document.querySelector('#hint').textContent=inCar?'استخدم الدعس والفرامل والتوجيه.':'تحرك واستكشف، واقترب من السيارة للدخول.'}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    Object.keys(input).forEach(key=>input[key]=false);
    document.querySelectorAll('[data-control]').forEach(btn=>btn.classList.remove('held'));
    speed=0;saveGame(false);
  }
});
document.querySelector('#save-game').addEventListener('click',()=>saveGame(true));
document.querySelector('#delivery-mission').addEventListener('click',()=>{if(deliveryState!=='idle')return;deliveryState='pickup';positionDeliveryMission();saveGame(false);toast('بدأت مهمة التوصيل · توجه إلى الراكب')});
document.querySelector('#restart-mission').addEventListener('click',()=>{
  missionIndex=0;missionMarkers.forEach((marker,index)=>{marker.visible=index===0;marker.scale.setScalar(1)});
  document.querySelector('#restart-mission').hidden=true;
  document.querySelector('#objective').textContent='الهدف 1/3: نقطة البداية';
  saveGame(false);toast('بدأت جولة استكشاف جديدة');
});
document.querySelector('#change-vehicle').addEventListener('click',changeVehicle);
document.querySelector('#close-garage').addEventListener('click',()=>{document.querySelector('#garage-modal').hidden=true});
document.querySelector('#garage-modal').addEventListener('click',event=>{if(event.target.id==='garage-modal')event.currentTarget.hidden=true});
document.querySelector('#interact').addEventListener('click',()=>{
  if(inCar&&car.position.distanceTo(repairPoint)<9){
    if(playerHealth>=100){toast('المركبة لا تحتاج إلى إصلاح');return}
    const repairCost=25;
    if(credits<repairCost){toast(`رصيدك غير كافٍ. الإصلاح يحتاج ${repairCost} ر.ع`);return}
    credits-=repairCost;playerHealth=100;document.querySelector('#health').textContent='سلامة المركبة 100%';document.querySelector('#credits').textContent=`الرصيد ${credits.toLocaleString('en-US')} ر.ع`;speed=0;saveGame(false);toast(`تم الإصلاح بنجاح · ${repairCost} ر.ع`);return;
  }
  if(inCar){inCar=false;player.position.set(car.position.x+2.5,0,car.position.z);speed=0}
  else{const nearby=nearestPedestrian();if(nearby){const npc=nearby.npc;toast(npc.name+': '+npc.talks[Math.floor(Math.random()*npc.talks.length)]);return}
    if(player.position.distanceTo(car.position)<6){inCar=true;heading=car.rotation.y}
    else toast('اقترب من أحد السكان للتحدث أو من السيارة للدخول');}
});
document.querySelector('#horn').addEventListener('click',()=>{
  if(!inCar){toast('البوق يعمل أثناء القيادة فقط');return}
  try{
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return;
    const ctx=new AudioContextClass(),now=ctx.currentTime;
    [392,494].forEach((frequency,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sawtooth';osc.frequency.value=frequency;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.12,now+.025);gain.gain.setValueAtTime(.12,now+.22);gain.gain.exponentialRampToValueAtTime(.0001,now+.42);osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+.44)});
    setTimeout(()=>ctx.close(),650);
  }catch(error){toast('الصوت غير متاح في هذا المتصفح')}
});
document.querySelector('#day-night').addEventListener('click',()=>{night=!night;setWorldVehicleLights(night);const c=night?0x111d2b:0x9db6c3;scene.background.setHex(c);scene.fog.color.setHex(c);sun.intensity=night ? 0.22 : 2.25;scene.children.find(o=>o.isHemisphereLight).intensity=night ? 0.35 : 1.45;document.querySelector('#day-night').textContent=night?'☾':'☼';toast(night?'الوضع الليلي':'الوضع النهاري')});
document.querySelectorAll('[data-control]').forEach(btn=>{const key=btn.dataset.control;const down=e=>{e.preventDefault();input[key]=true;btn.classList.add('held')},up=()=>{input[key]=false;btn.classList.remove('held')};btn.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,up))});
addEventListener('keydown',e=>{const map={ArrowUp:'forward',w:'forward',ArrowDown:'back',s:'back',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',Shift:'run',' ':'jump'};if(map[e.key])input[map[e.key]]=true;if(e.key.toLowerCase()==='e')document.querySelector('#interact').click()});addEventListener('keyup',e=>{const map={ArrowUp:'forward',w:'forward',ArrowDown:'back',s:'back',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',Shift:'run',' ':'jump'};if(map[e.key])input[map[e.key]]=false});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);frame(dt);renderer.render(scene,camera)}animate();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
const restored=loadGame();positionDeliveryMission();if(restored)toast('تم استرجاع تقدمك السابق');addEventListener('pagehide',()=>saveGame(false));document.querySelector('#world-state').textContent='تحميل بيانات الطرق والمباني';loadOSM().then(({roadCount,buildingCount,source})=>{if(roadCount)snapMissionStopsToRoads();positionDeliveryMission();const junctionCount=roadCount?buildTrafficJunctions():0;const trafficCount=roadCount?spawnTraffic():0;const policeCount=roadCount?spawnPolice():0;if(night){trafficCars.forEach(state=>setVehicleLights(state.mesh,true));policeUnits.forEach(unit=>setVehicleLights(unit.mesh,true))}const pedestrianCount=roadCount?spawnPedestrians():0;document.querySelector('#world-state').textContent=roadCount?`OSM · ${roadCount} طرق · ${buildingCount} مبانٍ · ${junctionCount} تقاطعات بإشارات · ${trafficCount} مركبات · ${policeCount} شرطة · ${pedestrianCount} مشاة · ${source==='cache'?'محفوظ':'مباشر'}`:'مشهد احتياطي · OSM غير متاح';if(!roadCount)toast('تعذر تحميل خريطة OSM حالياً');document.querySelector('#loading').style.opacity=0;setTimeout(()=>document.querySelector('#loading')?.remove(),550)});
