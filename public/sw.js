// Keeps the game's files on the device and lets it start without a network. File names carry a hash of their content,
// so a new version only downloads what changed; the page itself always asks the network first.
const KEEP='hayat-files',PAGE='hayat-page',BASE=new URL('./',self.location).pathname;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(u.origin===self.location.origin){if(!u.pathname.startsWith(BASE)||/version\.json$|sw\.js$/.test(u.pathname))return;
    if(u.pathname.startsWith(BASE+'assets/'))return e.respondWith(caches.open(KEEP).then(async c=>{const h=await c.match(u.pathname);if(h)return h;const n=await fetch(r);if(n.ok&&n.status===200)c.put(u.pathname,n.clone()).catch(()=>{});return n}));
    return e.respondWith(caches.open(PAGE).then(async c=>{const k=r.mode==='navigate'?u.pathname.replace(/index\.html$/,''):u.pathname;try{const n=await fetch(r.mode==='navigate'?new Request(u.pathname,{cache:'no-cache',credentials:'same-origin'}):r);if(n.ok)c.put(k,n.clone()).catch(()=>{});return n}catch(x){const h=await c.match(k)||r.mode==='navigate'&&await c.match(BASE);if(h)return h;throw x}}))}
  if(/fonts\.(gstatic|googleapis)\.com$/.test(u.hostname))e.respondWith(caches.open(PAGE).then(async c=>{const h=await c.match(r.url);const n=fetch(r).then(q=>{if(q.ok)c.put(r.url,q.clone()).catch(()=>{});return q});if(h){n.catch(()=>{});return h}return n}))});
