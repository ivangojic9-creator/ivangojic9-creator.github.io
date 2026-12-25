/* Entschlüsselt die Dateien der Vorschau im Browser. Der Schlüssel kommt von der Kennwort-Seite und liegt nur auf diesem Gerät. */
const SALT=Uint8Array.from(atob('OaZthJuH7itoNaj2/r6z1g=='),c=>c.charCodeAt(0));
const BASIS=new URL('./',self.location).pathname, APP=BASIS+'s/';
const TYP={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',avif:'image/avif',gif:'image/gif',ico:'image/x-icon',woff2:'font/woff2',woff:'font/woff',mp4:'video/mp4',webm:'video/webm',txt:'text/plain; charset=utf-8'};
let key=null;
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('vorschau'+BASIS,1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function merke(k){const d=await db();await new Promise((ok,no)=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(k,'k');t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function hole(){if(key)return key;try{const d=await db();key=await new Promise(ok=>{const r=d.transaction('k').objectStore('k').get('k');r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)})}catch(e){}return key}
async function name(p){const b=new TextEncoder().encode(p),a=new Uint8Array(SALT.length+b.length);a.set(SALT);a.set(b,SALT.length);const h=new Uint8Array(await crypto.subtle.digest('SHA-256',a));return [...h].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,32)}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data&&e.data.k){e.waitUntil((async()=>{key=await crypto.subtle.importKey('raw',e.data.k,'AES-GCM',false,['decrypt']);await merke(key);e.ports[0]&&e.ports[0].postMessage('ok')})())}});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin||!u.pathname.startsWith(APP)||e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const k=await hole();
    if(!k)return Response.redirect(BASIS,302);
    let p=decodeURIComponent(u.pathname.slice(APP.length));if(p===''||p.endsWith('/'))p+='index.html';
    const r=await fetch(BASIS+'e/'+await name(p)+'.bin',{cache:'force-cache'});
    if(!r.ok)return new Response('Nicht gefunden',{status:404});
    const b=new Uint8Array(await r.arrayBuffer());
    try{
      const klar=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));
      const end=(p.split('.').pop()||'').toLowerCase();
      return new Response(klar,{headers:{'Content-Type':TYP[end]||'application/octet-stream','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
    }catch(err){return Response.redirect(BASIS,302)}
  })());
});
