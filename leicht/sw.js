/* Entschlüsselt die Dateien der Vorschau im Browser. Der Schlüssel kommt von der Kennwort-Seite und liegt nur auf diesem Gerät. */
const FIRMA='Stephan Leicht Kachelofen- und Luftheizungsbau GmbH';
const SALT=Uint8Array.from(atob('nHk3zTCSub3AQEbjHX1o6g=='),c=>c.charCodeAt(0));
const BASIS=new URL('./',self.location).pathname, APP=BASIS+'s/';
const TYP={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',avif:'image/avif',gif:'image/gif',ico:'image/x-icon',woff2:'font/woff2',woff:'font/woff',mp4:'video/mp4',webm:'video/webm',txt:'text/plain; charset=utf-8'};
let key=null;
function db(){return new Promise((ok,no)=>{const r=indexedDB.open('vorschau'+BASIS,1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function merke(k){const d=await db();await new Promise((ok,no)=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(k,'k');t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function hole(){if(key)return key;try{const d=await db();key=await new Promise(ok=>{const r=d.transaction('k').objectStore('k').get('k');r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)})}catch(e){}return key}
async function name(p){const b=new TextEncoder().encode(p),a=new Uint8Array(SALT.length+b.length);a.set(SALT);a.set(b,SALT.length);const h=new Uint8Array(await crypto.subtle.digest('SHA-256',a));return [...h].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,32)}

function antwort(){
  const m='gojicweb@gmail.com', f=FIRMA, q=s=>encodeURIComponent(s);
  const ja='mailto:'+m+'?subject='+q('Gefällt mir: '+f)+'&body='+q('Guten Tag Herr Gojic,\n\ndie Website gefällt mir. Bitte melden Sie sich bei mir.\n\nAm besten erreichen Sie mich unter: \n\nViele Grüße');
  const nein='mailto:'+m+'?subject='+q('Passt nicht: '+f)+'&body='+q('Guten Tag Herr Gojic,\n\ndanke für die Mühe, aber die Website passt für uns nicht.\n\nViele Grüße');
  return '<section id="ig-antwort" style="all:initial;display:block;background:#161614;color:#f4f1ea;font:17px/1.5 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;padding:44px 22px 120px;position:relative;z-index:1"><div style="max-width:560px;margin:0 auto"><div style="font-size:14px;color:#b9b4a8;margin-bottom:10px">Eine Frage von Ivan Gojic, der diese Seite für Sie gebaut hat</div><div style="font-size:27px;line-height:1.2;font-weight:600;margin-bottom:22px">Wie gefällt Ihnen Ihre neue Website?</div><div style="display:flex;gap:12px;flex-wrap:wrap"><a href="'+ja+'" style="flex:1 1 180px;display:block;text-align:center;background:#f4f1ea;color:#161614;text-decoration:none;font-weight:600;padding:16px 14px;min-height:56px;box-sizing:border-box">Gefällt mir</a><a href="'+nein+'" style="flex:1 1 180px;display:block;text-align:center;border:1.5px solid #f4f1ea;color:#f4f1ea;text-decoration:none;font-weight:600;padding:16px 14px;min-height:56px;box-sizing:border-box">Passt nicht</a></div><div style="font-size:14px;color:#b9b4a8;margin-top:16px">Es öffnet sich eine fertige Mail an mich. Sie tippen nur noch auf Senden.</div></div></section>';
}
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
      let klar=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));
      if(p==='index.html'){let t=new TextDecoder().decode(klar);const i=t.lastIndexOf('</body>');t=i>=0?t.slice(0,i)+antwort()+t.slice(i):t+antwort();klar=new TextEncoder().encode(t)}
      const end=(p.split('.').pop()||'').toLowerCase();
      return new Response(klar,{headers:{'Content-Type':TYP[end]||'application/octet-stream','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
    }catch(err){return Response.redirect(BASIS,302)}
  })());
});
