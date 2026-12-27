/* Partagé par la page d'entrée et le gardien hors ligne : rangement de la clé, déchiffrement. */
const CACHE='cenote-jeu',BASE='cenote-hl';
const bd=()=>new Promise((ok,no)=>{const r=indexedDB.open(BASE,1);r.onupgradeneeded=()=>r.result.createObjectStore('o');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const op=async(m,f)=>{const d=await bd();try{return await new Promise((ok,no)=>{const t=d.transaction('o',m),q=f(t.objectStore('o'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error||Error('base'))})}finally{d.close()}};
const lit=k=>op('readonly',o=>o.get(k)),met=(k,v)=>op('readwrite',o=>o.put(v,k)),ote=k=>op('readwrite',o=>o.delete(k));
// un fichier chiffré : 12 octets de départ, puis le contenu (AES-GCM : un octet abîmé et l'ouverture échoue)
const ouvre=async(cle,b)=>{const u=new Uint8Array(b);return crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},cle,u.subarray(12))};
