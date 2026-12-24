// Garde la page d'ouverture et l'icône hors ligne. Le jeu (jeu.txt) est gardé par index.html.
const C='cenote-app',A=['./','icone.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(A)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),base=new URL('./',self.location);
  if(e.request.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname)||u.pathname.endsWith('/jeu.txt'))return;
  const key=e.request.mode==='navigate'?base.href:u.origin+u.pathname;
  e.respondWith((async()=>{const c=await caches.open(C);
    try{const r=await fetch(e.request,{signal:AbortSignal.timeout(4000)});if(r.ok)await c.put(key,r.clone());return r}
    catch(x){return(await c.match(key))||Response.error()}})())});
