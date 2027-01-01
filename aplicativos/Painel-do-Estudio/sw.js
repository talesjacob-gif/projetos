// Guarda o aplicativo no aparelho: abre sem internet e percebe quando há versão nova.
// O aplicativo inteiro é um arquivo só, então nunca mistura versões. Os ícones são opcionais e não seguram nada.
const CACHE="painel-estudio-v2",ANTIGO="painel-estudio-casca",BASE=new URL("./",self.location).href;
const PAGINA=BASE+"index.html",ICONES=[BASE+"icone/icone-180.png",BASE+"icone/icone-192.png"];
let andando=null;
// Sem resposta em 20 segundos, desiste.
const buscar=u=>fetch(u,{cache:"no-store",signal:AbortSignal.timeout?.(20000)});
const guardarIcones=()=>Promise.allSettled(ICONES.map(async u=>{const i=await buscar(u);if(i.ok)await (await caches.open(CACHE)).put(u,i)}));
// Devolve true se já havia uma versão guardada e ela mudou.
function verificar(){
  return andando=andando||(async()=>{
    const r=await buscar(PAGINA);if(!r.ok)throw new Error("Erro "+r.status);
    const novo=await r.clone().text();// Só aceita a página inteira e de um arquivo só: uma versão antiga pediria arquivos que não existem mais.
    if(!novo.includes('name="painel-versao"')||!novo.trimEnd().endsWith("</html>"))throw new Error("Página incompleta");
    const cache=await caches.open(CACHE),velho=await cache.match(PAGINA),mudou=!velho||await velho.text()!==novo;
    if(mudou)await cache.put(PAGINA,r);
    return !!velho&&mudou;
  })().finally(()=>{andando=null});
}
// Avisa também a página que ainda não é controlada por esta versão do arquivo.
async function dizer(m){for(const c of await self.clients.matchAll({includeUncontrolled:true}))if(c.url.startsWith(BASE))c.postMessage(m)}
const conferir=()=>verificar().then(mudou=>dizer(mudou?"versao-nova":"versao-ok"),()=>dizer("versao-erro"));
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(verificar().then(mudou=>mudou&&dizer("versao-nova")))});
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  await self.clients.claim();guardarIcones();
  if(await caches.has(ANTIGO)){await caches.delete(ANTIGO);await dizer("versao-nova")}
})()));
self.addEventListener("message",e=>{if(e.data==="verificar"){e.waitUntil(conferir());e.waitUntil(guardarIcones())}});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=e.request.url.split(/[?#]/)[0],alvo=u===BASE?PAGINA:u;
  if(alvo!==PAGINA&&!ICONES.includes(alvo))return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(alvo)).then(r=>r||fetch(e.request)));
  // Garantia: mesmo que a página guardada falhe, a versão nova chega na próxima abertura.
  if(e.request.mode==="navigate")e.waitUntil(new Promise(ok=>setTimeout(ok,3000)).then(conferir));
});
