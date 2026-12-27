/* Gardien hors ligne : sert la page d'entrée et le jeu depuis le téléphone, en ouvrant les fichiers chiffrés à la demande. */
importScripts('commun.js');
const VS='8338c51e04',ENTREE='cenote-entree-'+VS,PAGE=['./','index.html','entree.js','commun.js','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.webp'];
const MT={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',mp3:'audio/mpeg',woff2:'font/woff2',txt:'text/plain; charset=utf-8'};
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(ENTREE);await Promise.all(PAGE.map(async u=>{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw Error(u);await c.put(new URL(u,self.registration.scope),r)}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k==='cenote-app'||k.startsWith('cenote-entree-')&&k!==ENTREE)await caches.delete(k);await self.clients.claim()})()));
let J=null,T=0;const jeu=async neuf=>{if(!J||neuf||Date.now()-T>3000){J=await lit('jeu');T=Date.now();if(J)J.m=new Map(J.L.f.map(x=>[x.n,x.h]))}return J};
async function sert(n,req){const j=await jeu(n==='index.html');if(!j)return Response.redirect(self.registration.scope,302);const h=j.m.get(n);if(!h)return new Response('',{status:404});
 const c=await caches.open(CACHE),u=new URL('f/'+h,self.registration.scope);let r=await c.match(u);
 if(!r){r=await fetch(u);if(!r.ok)return new Response('',{status:504});const b=await r.arrayBuffer();await c.put(u,new Response(b.slice(0)));r=new Response(b)}
 const d=await ouvre(j.cle,await r.arrayBuffer()),t=MT[n.split('.').pop()]||'application/octet-stream',g=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||'');
 if(g&&(g[1]||g[2])){const N=d.byteLength,a=g[1]?+g[1]:Math.max(0,N-g[2]),z=g[1]&&g[2]?Math.min(+g[2],N-1):N-1;if(a>z)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+N}});return new Response(d.slice(a,z+1),{status:206,headers:{'Content-Type':t,'Content-Range':`bytes ${a}-${z}/${N}`,'Accept-Ranges':'bytes'}})}
 return new Response(d,{headers:{'Content-Type':t,'Cache-Control':'no-store'}})}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),S=new URL(self.registration.scope);if(q.method!=='GET'||u.origin!==S.origin||!u.pathname.startsWith(S.pathname))return;const n=decodeURIComponent(u.pathname.slice(S.pathname.length));
 if(n.startsWith('jeu/')||n==='jeu'){e.respondWith(sert(n.slice(4)||'index.html',q).catch(x=>q.mode==='navigate'?Response.redirect(S.href,302):new Response(String(x),{status:500})));return}
 if(n.startsWith('f/')||n==='version.json'||n==='porte.json')return;
 e.respondWith((async()=>{const c=await caches.open(ENTREE);return await c.match(n===''?S.href:u.origin+u.pathname)||fetch(q)})())});
