// Two things the language leaves open and chips answer differently: pow() of a negative number (nothing at all on
// Apple's, a square on others) and smoothstep() with its ends the wrong way round. Both get one meaning everywhere.
// normalize() of nothing is not a number either, and the glow then spreads one such pixel into a black square with a halo.
const T=['float','vec2','vec3','vec4'];
const HELP='\n'+T.map(t=>`${t} powS(${t} a,${t} b){return pow(abs(a),b);}\n${t} stepS(${t} a,${t} b,${t} x){${t} t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\n${t==='float'?'':`${t} stepS(float a,float b,${t} x){${t} t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\n`}`).join('')+T.slice(1).map(t=>`${t} normS(${t} v){return v*inversesqrt(max(dot(v,v),1e-12));}\n`).join('');
// At the edge of a triangle a pixel is worked out at its middle, which can lie outside: colours and light are then guessed past the end of the
// range and show as black or white specks on every edge. With centroid they are taken from the part that is really covered.
const inside=s=>s.replace(/#define varying (in|out)\b/,'#define varying centroid $1');
export function safeSource(s){s=inside(s);if(!/\b(pow|smoothstep|normalize)\s*\(/.test(s))return s;const m=/precision\s+\w+\s+int\s*;/.exec(s);if(!m)return s;const i=m.index+m[0].length;return s.slice(0,i)+HELP+s.slice(i).replace(/\bpow\s*\(/g,'powS(').replace(/\bsmoothstep\s*\(/g,'stepS(').replace(/\bnormalize\s*\(/g,'normS(')}
export function makeSafe(gl){const f=gl.shaderSource;gl.shaderSource=function(h,s){return f.call(gl,h,safeSource(s))}}
