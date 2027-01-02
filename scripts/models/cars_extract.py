# opens a licensed car in the browser, decodes it and stores plain geometry per material
from run import *
import base64,json,os,sys
D='/home/claude/dl/';SRC=dict(lcgr=D+'lcgr/car.glb',p930=D+'3D-Porsche-911/free_1975_porsche_911_930_turbo.glb',gt3rs=D+'cars-3d/models/porsche-911/992-gt3rs.glb',turbos=D+'cars-3d/models/porsche-911/992-turbo-s.glb',m4=D+'cars-3d/models/bmw/m4.glb',f40=D+'JACK_F1_RACING_GAME/public/models/ferrari_f40.glb',camry=D+'w210-e55-amg-game/car_camry.glb',maybach=D+'w210-e55-amg-game/car_maybach.glb',gclass=D+'mujassamat/data/mercedes-g-class/preview.glb',hilux=D+'mujassamat/data/hilux-revo/preview.glb')
HT="""<html><body style="margin:0"><script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script><script type="module">
import * as T from 'three';import{GLTFLoader}from'/three/examples/jsm/loaders/GLTFLoader.js';import{DRACOLoader}from'/three/examples/jsm/loaders/DRACOLoader.js';
import{MeshoptDecoder}from'/mo.js';const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(960,540);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;const s=new T.Scene;s.background=new T.Color('#9aa3a8');s.add(new T.HemisphereLight('#fff','#777',2.4));const L=new T.DirectionalLight('#fff',3);L.position.set(4,6,5);s.add(L);const cam=new T.PerspectiveCamera(32,16/9,.01,1000);
const dl=new DRACOLoader().setDecoderPath('/draco/');dl.setDecoderConfig({type:'js'});
const es=new T.Scene;es.background=new T.Color('#aab4bd');s.environment=new T.PMREMGenerator(r).fromScene(es).texture;
const px=t=>{const i=t.image;if(!i)return null;if(t._p)return t._p;const w=Math.min(256,i.width),h=Math.min(256,i.height),c=new OffscreenCanvas(w,h),g=c.getContext('2d');g.drawImage(i,0,0,w,h);return t._p={w,h,d:g.getImageData(0,0,w,h).data,f:t.flipY}};
const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let o='';for(let i=0;i<u.length;i+=32768)o+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(o)};
new GLTFLoader().setDRACOLoader(dl).setMeshoptDecoder(MeshoptDecoder).load('/car.glb',g=>{g.scene.updateMatrixWorld(true);s.add(g.scene);const B=new T.Box3().setFromObject(g.scene),c=B.getCenter(new T.Vector3),z=B.getSize(new T.Vector3);window.size=[z.toArray(),c.toArray()];
const M=[];g.scene.traverse(o=>{if(!o.isMesh)return;let p=[],q=o;while(q&&q!==g.scene){p.unshift(q.name);q=q.parent}for(const m of[o.material].flat())M.push({o,m,path:p.join('/')})});window.M=M;
window.list=()=>M.map((e,i)=>{const m=e.m,b=new T.Box3().setFromObject(e.o),n=(e.o.geometry.index?.count||e.o.geometry.attributes.position.count)/3;return[i,e.path.slice(-70),m.name,n|0,m.color?.getHexString(),+(m.metalness||0).toFixed(2),+(m.roughness||0).toFixed(2),+m.opacity.toFixed(2),m.transmission||0,m.emissive?.getHexString(),!!m.map,b.min.toArray().map(v=>+v.toFixed(2)),b.max.toArray().map(v=>+v.toFixed(2))]});
window.get=i=>{const{o,m}=M[i],G=o.geometry,P=G.attributes.position,N=G.attributes.normal,n=P.count,p=new Float32Array(n*3),nn=new Float32Array(n*3),col=new Uint8Array(n*3),v=new T.Vector3,nm=new T.Matrix3().getNormalMatrix(o.matrixWorld),t=m.map&&px(m.map),uv=t&&G.attributes[m.map.channel?'uv'+m.map.channel:'uv'],C=(m.color||new T.Color(1,1,1)).clone().convertLinearToSRGB(),w2=new T.Vector2,vc=G.attributes.color;for(let k=0;k<n;k++){v.fromBufferAttribute(P,k).applyMatrix4(o.matrixWorld);v.toArray(p,k*3);if(N){v.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();v.toArray(nn,k*3)}let q=[C.r,C.g,C.b];if(uv){w2.fromBufferAttribute(uv,k);m.map.updateMatrix();w2.applyMatrix3(m.map.matrix);let a=w2.x-Math.floor(w2.x),b=w2.y-Math.floor(w2.y);if(t.f)b=1-b;const e=(Math.min(t.h-1,b*t.h|0)*t.w+Math.min(t.w-1,a*t.w|0))*4;q=[q[0]*t.d[e]/255,q[1]*t.d[e+1]/255,q[2]*t.d[e+2]/255]}for(let j=0;j<3;j++)col[k*3+j]=Math.min(255,q[j]*255)}
const ix=G.index?new Uint32Array(G.index.array):Uint32Array.from({length:n},(_,i)=>i);if(o.matrixWorld.determinant()<0)for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}return[b64(p),b64(nn),b64(col),b64(ix)]};
window.shot=(a,h)=>{const R=Math.max(z.x,z.z)*1.9;cam.position.set(c.x+Math.sin(a)*R,c.y+R*h,c.z+Math.cos(a)*R);cam.lookAt(c);r.render(s,cam)};window.ok=1},undefined,e=>{console.log('ERR',e.message);window.ok=-1});
</script></body></html>"""
def run(ids):
    with sync_playwright() as p:
        b=p.chromium.launch(args=ARGS)
        for k in ids:
            pg=b.new_page(viewport={'width':960,'height':540});pg.set_default_timeout(170000);pg.on('pageerror',lambda e:print('PE',e));pg.on('console',lambda m:'ERR' in m.text and print(m.text))
            pg.route('**/h.html',lambda r:r.fulfill(body=HT,content_type='text/html'));pg.route('**/car.glb',lambda r:r.fulfill(path=SRC[k]));pg.route('**/mo.js',lambda r:r.fulfill(path='/home/claude/t/mo.js',content_type='text/javascript'));pg.route('**/draco/*',lambda r:r.fulfill(path=D+'JACK_F1_RACING_GAME/public/draco/gltf/'+r.request.url.split('/')[-1]))
            pg.goto(f'http://127.0.0.1:{P}/h.html');pg.wait_for_function('window.ok');sz=pg.evaluate('window.size');L=pg.evaluate('list()');os.makedirs(f'/home/claude/cars/{k}',exist_ok=True)
            for a,h,n in[(.6,.16,0),(2.6,.2,1)]:pg.evaluate(f'shot({a},{h})');pg.screenshot(path=f'/home/claude/cars/{k}/v{n}.jpg',type='jpeg',quality=85)
            for e in L:
                for q,x in zip(['p','n','c','i','u'],pg.evaluate(f'get({e[0]})')):open(f'/home/claude/cars/{k}/{e[0]}.{q}','wb').write(base64.b64decode(x))
            for e in L[:int(os.environ.get('PIC','0'))]:open(f'/home/claude/cars/{k}/pic{e[0]}.png','wb').write(base64.b64decode(pg.evaluate(f'pic({e[0]})')[0]))
            json.dump(dict(size=sz,list=L),open(f'/home/claude/cars/{k}/i.json','w'));print(k,sz,len(L));pg.close()
if __name__=='__main__':run(sys.argv[1:] or list(SRC))
