const CACHE='pastor-de-nuvens-v1';
const base=new URL('./',self.location.href);
const urls=['','index.html','manifest.webmanifest','icon.svg'].map(path=>new URL(path,base).href);
const allowed=new Set(urls);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(urls)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(self.clients.claim());});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;const url=new URL(event.request.url);url.search='';url.hash='';if(!allowed.has(url.href))return;event.respondWith(caches.open(CACHE).then(async cache=>{const saved=await cache.match(url.href);if(saved)return saved;const response=await fetch(event.request);if(response.ok)cache.put(url.href,response.clone());return response;}));});