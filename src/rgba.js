// Pictures whose alpha is a mask and not see-through. Safari throws away the colour under alpha 0, so these files are
// opaque, colour above and mask below (scripts/models/splitalpha.py), and are put together here, one at a time.
import * as THREE from 'three';
/** what a phone may hold: the longest side of a picture of a car (cap) and of a thing in the house (home); 0 = as it is. `tight` = pictures are not kept in the page's own memory once the graphics card has them */
export const MEM={cap:0,home:0,tight:false};
/** the page lets go of its copy as soon as the graphics card has one */
export const slim=t=>{if(MEM.tight)t.onUpdate=()=>{const i=t.source.data;if(i?.width){t.source.data={width:i.width,height:i.height,complete:true,data:null};i.close?.()}t.onUpdate=null};return t};
/** the same for a picture drawn here: the canvas is emptied once the graphics card has it. A new canvas in t.image is let go again after its turn */
export const slimCanvas=t=>{if(MEM.tight)t.onUpdate=()=>{const c=t.source.data;if(c?.getContext){t.source.data={width:c.width,height:c.height,complete:true,data:null};c.width=c.height=0}};return t};
/** a picture from its file, made smaller where the longest side is over the cap */
export async function fitted(b,cap,o={}){let im=await createImageBitmap(b,o);const k=cap/Math.max(im.width,im.height);if(!cap||k>=1)return im;const w=Math.round(im.width*k),h=Math.round(im.height*k);im.close?.();im=await createImageBitmap(b,{...o,resizeWidth:w,resizeHeight:h,resizeQuality:'high'});return im}
export const SPLIT=new Set('abaya beret cover dish dress girl h_amin h_asma h_faris h_hadi h_hamdan h_jaber h_jokha h_khalfan h_layla h_nabil h_noor h_omar h_rahma h_saif h_salma h_sami h_talal h_yusuf h_zain helmet kumma kumma1 massar pcap police shirt tee taxi58 luaz logan uno frvan mazda6 must65 citybus zuk towflat garb2 crownvic'.split(' '));
let line=Promise.resolve(),cv=null,cx=null,rest=0;
const half=(im,y,h,W,H)=>{if(!cv){cv=document.createElement('canvas');cx=null}if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;cx=null}cx??=cv.getContext('2d',{willReadFrequently:true,alpha:false});cx.imageSmoothingQuality='high';cx.drawImage(im,0,y,im.width,h,0,0,W,H);return cx.getImageData(0,0,W,H).data};
async function join(url,k,srgb){const r=await fetch(url);if(!r.ok)throw new Error(url);const im=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none'}),h=im.height>>1,s=im.width>256?Math.min(k,MEM.cap&&/cars/.test(url)?MEM.cap/Math.max(im.width,h):1):1,W=Math.round(im.width*s),H=Math.round(h*s),D=half(im,0,h,W,H);await new Promise(q=>setTimeout(q));const A=half(im,h,h,W,H);im.close?.();
  for(let i=0,n=W*H*4;i<n;i+=4)D[i+3]=A[i];clearTimeout(rest);rest=setTimeout(()=>{if(cv)cv.width=cv.height=1;cv=cx=null},3000);
  const t=new THREE.DataTexture(new Uint8Array(D.buffer),W,H);t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};
  return t}
export const loadSplit=(url,k=1,srgb=true)=>{const p=line.then(()=>join(url,k,srgb));line=p.catch(()=>{});return p};
