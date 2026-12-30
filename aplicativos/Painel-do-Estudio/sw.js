// Guarda o aplicativo no aparelho: abre sem internet e percebe quando há versão nova.
// O aplicativo inteiro é um arquivo só, então nunca mistura versões. Os ícones são opcionais.
const CACHE="painel-estudio-v2",ANTIGO="painel-estudio-casca",BASE=new URL("./",self.location).href;
const PAGINA=BASE+"index.html",ICONES=[BASE+"icone/icone-180.png",BASE+"icone/icone-192.png"];
let andando=null;
// Devolve true se já havia uma versão guardada e ela mudou.
function verificar(){
  return andando=andando||(async()=>{
    const r=await fetch(PAGINA,{cache:"no-store"});if(!r.ok)throw new Error("Erro "+r.status);
    const novo=await r.clone().text();if(!novo.includes("<title>Painel do Estúdio</title>")||!novo.trimEnd().endsWith("</html>"))throw new Error("Página incompleta");
    const cache=await caches.open(CACHE),velho=await cache.match(PAGINA),mudou=!velho||await velho.text()!==novo;
    if(mudou)await cache.put(PAGINA,r);
    await Promise.allSettled(ICONES.map(async u=>{const i=await fetch(u,{cache:"no-store"});if(i.ok)await cache.put(u,i)}));
    return !!velho&&mudou;
  })().finally(()=>{andando=null});
}
async function dizer(m){for(const c of await self.clients.matchAll())c.postMessage(m)}
const conferir=()=>verificar().then(mudou=>dizer(mudou?"versao-nova":"versao-ok"),()=>dizer("versao-erro"));
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(verificar())});
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  await self.clients.claim();
  if(await caches.has(ANTIGO)){await caches.delete(ANTIGO);await dizer("versao-nova")}
})()));
self.addEventListener("message",e=>{if(e.data==="verificar")e.waitUntil(conferir())});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=e.request.url.split(/[?#]/)[0],alvo=u===BASE?PAGINA:u;
  if(alvo!==PAGINA&&!ICONES.includes(alvo))return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(alvo)).then(r=>r||fetch(e.request)));
  // Garantia: mesmo que a página guardada falhe, a versão nova chega na próxima abertura.
  if(e.request.mode==="navigate")e.waitUntil(new Promise(ok=>setTimeout(ok,3000)).then(conferir));
});
