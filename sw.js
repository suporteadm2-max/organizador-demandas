// Rede primeiro (recebe atualizações); cache quando estiver sem internet
const CACHE='demandas-v3';
const ARQUIVOS=['./','index.html','css/style.css','js/config.js','js/tema.js','js/util.js','js/repo.js','js/plataforma.js','js/app.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('demandas-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const copia=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copia)))}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:true})));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(l=>{
    const app=l.find(c=>c.url.startsWith(registration.scope));
    return app?app.focus():clients.openWindow('./');
  }));
});
self.addEventListener('push',e=>{
  const d=e.data.json();
  e.waitUntil(registration.showNotification(d.titulo,{body:d.corpo,tag:d.id,icon:'icons/icon-192.png'}));
});
