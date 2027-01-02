// The gear of the flatbed: two ramps that slide out of the tail and tip to the ground, and the winch rope to the car's nose.
import * as THREE from 'three';
export function createTowing(scene){let g=null,ramps=[],rope=null,drum=null,who=null;
  const make=()=>{g=new THREE.Group;const al=new THREE.MeshStandardMaterial({color:'#b9bec2',roughness:.42,metalness:.75}),dk=new THREE.MeshStandardMaterial({color:'#25282b',roughness:.8,metalness:.2}),box=(p,w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o)};
    for(const x of[-.72,.72]){const r=new THREE.Group;for(const q of[-.2,.2])box(r,.05,.09,1,q,0,-.5,al);for(let i=0;i<9;i++)box(r,.4,.03,.045,0,.02,-.06-i*.11,i%2?al:dk);r.position.x=x;g.add(r);ramps.push(r)}
    rope=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,1,6).rotateX(Math.PI/2).translate(0,0,.5),dk);rope.castShadow=true;g.add(rope);drum=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.5,14).rotateZ(Math.PI/2),dk);drum.position.set(0,1.32,.78);g.add(drum);scene.add(g)};
  return{off(T){if(who===T&&g){g.visible=false;who=null}},
    // k: how far the ramps are out (0 in, 1 on the ground); nose: where the rope is hooked, seen from the truck
    draw(T,s,k,nose,{TAIL,RAMP,DECK}){if(who&&who!==T||!(k>0)){if(who===T)this.off(T);return}if(!g)make();who=T;g.visible=true;g.position.set(s.x,0,s.z);g.rotation.y=s.h;const y=DECK-.05,out=Math.min(1,k/.6),tip=Math.max(0,(k-.6)/.4),len=Math.hypot(RAMP,y),a=Math.asin((y-.04)/len)*tip*tip*(3-2*tip);
      for(const r of ramps){r.scale.set(1,1,len*Math.max(.02,out));r.position.y=y;r.position.z=TAIL;r.rotation.x=-a}
      rope.visible=!!nose;if(nose){const dx=nose[0],dy=nose[2]-1.32,dz=nose[1]-.78,l=Math.hypot(dx,dy,dz);rope.visible=l>.4;rope.position.set(0,1.32,.78);rope.scale.set(1,1,l);rope.lookAt(rope.parent.localToWorld(new THREE.Vector3(nose[0],nose[2],nose[1])))}}}}
