// Guarda o aplicativo no aparelho: abre sem internet e percebe quando há versão nova.
// Não precisa de número de versão: compara os arquivos publicados com os guardados.
const CACHE="painel-estudio-casca",BASE=new URL("./",self.location).href;
const PAGINA=BASE+"index.html",CASCA=[PAGINA,BASE+"github.js",BASE+"lista.js",BASE+"icone/icone-180.png",BASE+"icone/icone-192.png"];
let andando=null;
// Troca tudo junto, só se todos os arquivos vieram. Devolve true se já havia uma versão e ela mudou.
function verificar(){
  return andando=andando||(async()=>{
    const novos=await Promise.all(CASCA.map(u=>fetch(u,{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error(u);return r})));
    const cache=await caches.open(CACHE);let mudou=false,havia=true;
    for(const [i,u] of CASCA.entries()){
      const velho=await cache.match(u);if(!velho){havia=false;mudou=true;break}
      const a=new Uint8Array(await velho.arrayBuffer()),b=new Uint8Array(await novos[i].clone().arrayBuffer());
      if(a.length!==b.length||a.some((x,k)=>x!==b[k])){mudou=true;break}
    }
    if(mudou)await Promise.all(CASCA.map((u,i)=>cache.put(u,novos[i])));
    return havia&&mudou;
  })().finally(()=>{andando=null});
}
async function avisar(){
  if(await verificar())for(const c of await self.clients.matchAll())c.postMessage("versao-nova");
}
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(verificar())});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("message",e=>{if(e.data==="verificar")e.waitUntil(avisar().catch(()=>{}))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=e.request.url.split(/[?#]/)[0],alvo=u===BASE?PAGINA:u;
  if(!CASCA.includes(alvo))return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(alvo)).then(r=>r||fetch(e.request)));
  // Garantia: mesmo que a página guardada falhe, a versão nova chega na próxima abertura.
  if(e.request.mode==="navigate")e.waitUntil(new Promise(ok=>setTimeout(ok,10000)).then(avisar).catch(()=>{}));
});
