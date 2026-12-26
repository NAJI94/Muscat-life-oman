// A forked path of lightning as flat ribbons that face the viewer. Pure numbers, so it can be tested alone.
export function ribbon(x,z,top,eye,d,rnd=Math.random){const out=[],px=(eye.z-z)/d,pz=-(eye.x-x)/d;
  const seg=(a,b,w,v)=>{const q=(p,s,k)=>[p[0]+px*s*k,p[1],p[2]+pz*s*k],A=q(a,-1,w),B=q(a,1,w),C=q(b,1,v),E=q(b,-1,v);out.push(...A,...B,...C,...A,...C,...E)};
  const run=(p,to,n,w,depth)=>{let a=p;const s=[(to[0]-p[0])/n,(to[1]-p[1])/n,(to[2]-p[2])/n],j=Math.hypot(...s)*.55;for(let i=1;i<=n;i++){const l=i===n,o=(rnd()-.5)*j*2,b=[p[0]+s[0]*i+(l?0:px*o),p[1]+s[1]*i+(l?0:(rnd()-.5)*j*.5),p[2]+s[2]*i+(l?0:pz*o)],k=w*(1-.5*i/n),kp=w*(1-.5*(i-1)/n);seg(a,b,kp,k);
      if(depth<2&&i>1&&i<n-2&&rnd()<(depth?.12:.24)){const r=(rnd()<.5?-1:1)*(40+rnd()*110)*top/500,h=b[1]*(.25+rnd()*.45);run(b,[b[0]+px*r,b[1]-h,b[2]+pz*r],5+(rnd()*5|0),k*.42,depth+1)}a=b}};
  const lean=(rnd()-.5)*top*.5;run([x+px*lean,top,z+pz*lean],[x,0,z],22,Math.max(.5,d*.0021),0);return out}
