// Some old chips cannot draw into the wide colour formats the light needs, and everything drawn there stays black. They get
// ordinary 8-bit pictures stored the way the eye sees (sRGB): dark tones stay smooth, only the brightest glow is cut.
import {HalfFloatType,FloatType,UnsignedByteType,SRGBColorSpace,RGBAFormat} from 'three';
/** can this chip draw into half-float pictures? asked of the chip, not of its list of features */
export function drawsWide(g){try{const t=g.createTexture(),f=g.createFramebuffer();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,4,4,0,g.RGBA,g.HALF_FLOAT,null);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);const ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,null);g.deleteFramebuffer(f);g.deleteTexture(t);g.getError();return ok}catch{return true}}
export const narrow=t=>{const x=t?.texture;if(x&&(x.type===HalfFloatType||x.type===FloatType)){x.type=UnsignedByteType;x.format=RGBAFormat;x.internalFormat=null;x.colorSpace=SRGBColorSpace}return t};
/** true when the chip needed the simpler pictures */
export function fitTargets(renderer){const g=renderer.getContext();if(g.isContextLost()||(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'),drawsWide(g)))return false;for(const k of['setRenderTarget','initRenderTarget']){const f=renderer[k];if(f)renderer[k]=(t,...a)=>f.call(renderer,narrow(t),...a)}return true}
