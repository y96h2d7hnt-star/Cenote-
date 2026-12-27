/* Page d'entrée : code secret, téléchargement (il reprend où il s'est arrêté), mise à jour, lancement. */
const $=i=>document.getElementById(i),dit=s=>$('dit').textContent=s;
const app=navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
const vue=(s,{form=0,bar=0,a,b}={})=>{dit(s);$('f').hidden=!form;$('barre').hidden=!bar;for(const[k,x]of[['a',a],['b',b]]){$(k).hidden=!x;if(x){$(k).textContent=x[0];$(k).disabled=false;$(k).onclick=x[1]}}};
const bar=p=>{$('barre').firstElementChild.style.width=p+'%';$('barre').setAttribute('aria-valuenow',Math.round(p))};
const de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),mo=n=>(n/1e6).toFixed(1).replace('.',',')+' Mo';
const net=async(u,o)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),o?.ms||60000);try{const r=await fetch(u,{cache:'no-store',signal:c.signal});if(!r.ok)throw Error(u+' '+r.status);return await r.arrayBuffer()}finally{clearTimeout(t)}};
const json=async(u,ms)=>JSON.parse(new TextDecoder().decode(await net(u,{ms})));
const lance=()=>{location.replace('jeu/index.html')};
// la clé du jeu est enfermée dans porte.json ; le code secret l'en sort. Elle est gardée ici sans pouvoir être relue.
async function cleDe(code,porte){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(code.normalize('NFC').trim()),'PBKDF2',false,['deriveKey']);
 const e=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:de64(porte.sel),iterations:porte.tours},k,{name:'AES-GCM',length:256},false,['decrypt']);
 const v=await crypto.subtle.decrypt({name:'AES-GCM',iv:de64(porte.iv)},e,de64(porte.cle));return crypto.subtle.importKey('raw',v,'AES-GCM',false,['decrypt'])}
const liste=async(cle,b)=>JSON.parse(new TextDecoder().decode(await ouvre(cle,b)));
async function verifie(L){const c=await caches.open(CACHE),a=new Set((await c.keys()).map(r=>r.url.split('/').pop()));return L.f.filter(x=>!a.has(x.h))}
async function charge(cle,tete){let brut;vue('Préparation…',{bar:1});bar(0);
 try{brut=await net('f/'+tete.liste);const L=await liste(cle,brut),c=await caches.open(CACHE),tot=L.f.reduce((s,x)=>s+x.t,0);let q=await verifie(L),fait=tot-q.reduce((s,x)=>s+x.t,0);
  const m=()=>{bar(100*fait/tot);dit(`Téléchargement : ${mo(fait)} sur ${mo(tot)}`)};m();try{await navigator.storage?.persist?.()}catch{}
  const un=async()=>{for(let x;x=q.shift();){let e;for(let i=0;i<3;i++){e=0;try{const b=await net('f/'+x.h);await ouvre(cle,b);await c.put(new URL('f/'+x.h,location),new Response(b));break}catch(z){e=z;if(z?.name==='QuotaExceededError')break;await new Promise(r=>setTimeout(r,800*(i+1)))}}if(e)throw e;fait+=x.t;m()}};
  await Promise.all([un(),un(),un(),un()]);if((await verifie(L)).length)throw Error('fichiers manquants');
  await met('jeu',{cle,L,v:L.v});const G=new Set(L.f.map(x=>x.h));for(const r of await c.keys())if(!G.has(r.url.split('/').pop()))await c.delete(r);
  return L}
 catch(e){const p=e?.name==='QuotaExceededError';vue(p?'Il n’y a plus assez de place sur le téléphone. Libère environ 100 Mo, puis réessaie.':'Le téléchargement s’est arrêté. Il reprendra où il en était.',{a:['Réessayer',()=>depart()]});throw e}}
async function depart(){try{
 if(!('serviceWorker'in navigator)||!window.caches||!window.indexedDB||!crypto?.subtle){vue('Ce navigateur ne peut pas enregistrer le jeu. Ouvre cette page dans Safari ou Chrome, hors navigation privée.');return}
 await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;
 if(!navigator.serviceWorker.controller)await Promise.race([new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true})),new Promise(r=>setTimeout(r,4000))]);
 const J=await lit('jeu').catch(()=>null),cle=J?.cle||await lit('cle').catch(()=>null);
 let tete=null;try{tete=await json('version.json',J?4000:20000)}catch{}
 if(J){const abs=await verifie(J.L);
  if(!abs.length){if(!tete||tete.v===J.v){vue('Le jeu s’ouvre…');lance();return}
   vue(`Une nouvelle version est prête : ${tete.v}. Ta partie est gardée.`,{a:['Mettre à jour',()=>maj(J.cle,tete)],b:['Jouer sans mettre à jour',lance]});return}
  if(!tete){vue('Le téléphone a effacé une partie du jeu. Connecte-toi à internet pour le compléter. Ta partie n’est pas dans ces fichiers.',{a:['Réessayer',depart]});return}
  await maj(J.cle,tete);return}
 if(!tete){vue('La première fois, il faut internet pour enregistrer le jeu.',{a:['Réessayer',depart]});return}
 if(cle){await maj(cle,tete);return}
 if(ios&&!app){vue('Touche Partager, puis « Sur l’écran d’accueil ». Ouvre ensuite Cénote depuis son icône : c’est là qu’il s’enregistre.',{b:['Jouer dans Safari quand même',()=>code(tete)]});return}
 code(tete)}catch(e){console.error(e);vue('Le jeu n’a pas pu s’ouvrir. Détail : '+String(e?.message||e).slice(0,140),{a:['Réessayer',depart]})}}
function code(tete){vue(`Entre le code secret. Le jeu s’enregistre ensuite sur ce téléphone, environ ${mo(tete.taille)}.`,{form:1});$('f').onsubmit=async e=>{e.preventDefault();const b=$('f').querySelector('button'),v=$('c').value;if(!v.trim())return;b.disabled=true;dit('Vérification…');
 let cle;try{const p=await json('porte.json');try{cle=await cleDe(v,p)}catch{dit('Ce n’est pas le bon code. Vérifie les majuscules et les espaces.');b.disabled=false;$('c').select();return}}catch{dit('Pas de connexion. Réessaie dans un instant.');b.disabled=false;return}
 $('c').value='';await met('cle',cle).catch(()=>{});maj(cle,tete)}}
async function maj(cle,tete){let l=null;try{l=await navigator.wakeLock?.request('screen')}catch{}
 try{await charge(cle,tete);l?.release?.();vue('Le jeu est enregistré. Tu peux maintenant jouer sans internet.',{a:['Jouer',lance]})}catch(e){l?.release?.();
  if(e?.name==='OperationError'){await ote('cle').catch(()=>{});await ote('jeu').catch(()=>{});vue('Le code secret a changé. Demande le nouveau.',{a:['Entrer le code',()=>code(tete)]})}console.warn(e)}}
depart();
