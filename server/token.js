// Who is asking? The game signs in with Firebase; the server checks that ticket itself against Google's public keys and never sees a password.
const KEYS='https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let keys=null,till=0;
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),json=s=>JSON.parse(new TextDecoder().decode(bytes(s)));
async function key(kid,get){if(!keys||Date.now()>till||!keys[kid]&&Date.now()>till-3000000){const r=await get(KEYS);if(!r.ok)throw new Error('keys');const j=await r.json();keys={};for(const k of j.keys)keys[k.kid]=k;till=Date.now()+3600000}return keys[kid]}
/** the uid of a valid ticket, or '' */
export async function whois(token,project,get=fetch,now=Date.now()){try{const[h,b,s]=String(token).split('.'),H=json(h),B=json(b),t=now/1000;
  if(H.alg!=='RS256'||B.aud!==project||B.iss!=='https://securetoken.google.com/'+project||!B.sub||typeof B.sub!=='string'||!(B.exp>t)||!(B.iat<=t+300))return'';
  const k=await key(H.kid,get);if(!k)return'';const c=await crypto.subtle.importKey('jwk',{kty:k.kty,n:k.n,e:k.e,alg:'RS256',ext:true},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',c,bytes(s),new TextEncoder().encode(h+'.'+b))?B.sub:''}catch{return''}}
