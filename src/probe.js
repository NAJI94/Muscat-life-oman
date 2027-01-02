// What stands around the player, caught in a small cube picture one side at a time, so paint, chrome and car windows mirror the real street.
import * as THREE from 'three';
export function createProbe(renderer,scene,fleet){
  const SIZE=256,rt=new THREE.WebGLCubeRenderTarget(SIZE,{type:THREE.HalfFloatType}),cube=new THREE.CubeCamera(.5,6000,rt),pm=new THREE.PMREMGenerator(renderer);
  let out=null,side=-1,wait=0,X=0,Z=0,H=-99,on=false,gone=[];
  // the dark patch a car stands on, or its flanks would shine with sunlit ground
  const g=new THREE.CircleGeometry(4.2,36).rotateX(-Math.PI/2),q=g.attributes.position,c=new Float32Array(q.count*4);for(let i=0;i<q.count;i++)c[i*4+3]=i?0:1;g.setAttribute('color',new THREE.BufferAttribute(c,4));const patch=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.92,depthWrite:false,fog:false}));patch.visible=false;patch.renderOrder=9;scene.add(patch);
  const put=t=>{for(const m of fleet.shiny)if(m.envMap!==t){m.envMap=t;m.needsUpdate=true}};
  function shot(i){const cam=cube.children[i],a=renderer.shadowMap.autoUpdate,n=renderer.shadowMap.needsUpdate,t=renderer.toneMapping;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(rt,i);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=a;renderer.shadowMap.needsUpdate=n;renderer.toneMapping=t}
  function clear(v){patch.visible=v;if(v){patch.position.set(X,cube.position.y-1.15+.2,Z);gone=[];const hide=o=>{if(o&&o.visible){o.visible=false;gone.push(o)}};fleet.hide(hide);for(const o of probe.skip())hide(o)}else for(const o of gone)o.visible=true}
  const probe={skip:()=>[],get on(){return on},get texture(){return out?.texture},
    off(){if(!on)return;on=false;side=-1;put(null)},
    // every: frames between two sides
    step(p,y,hour,every,jump){if(side<0){const d=Math.hypot(p.x-X,p.z-Z);if(on&&d<9&&Math.abs(hour-H)<.12)return;X=p.x;Z=p.z;H=hour;cube.position.set(X,y+1.15,Z);cube.updateMatrixWorld(true);if(cube.coordinateSystem!==renderer.coordinateSystem){cube.coordinateSystem=renderer.coordinateSystem;cube.updateCoordinateSystem();cube.updateMatrixWorld(true)}side=0;wait=0;
        if(!on||d>70||jump){clear(true);for(let i=0;i<6;i++)shot(i);clear(false);side=6}}
      if(side<6){if(wait-->0)return;wait=every;clear(true);shot(side++);clear(false);return}
      side=-1;out=pm.fromCubemap(rt.texture,out);on=true;put(out.texture)}};
  return probe}
