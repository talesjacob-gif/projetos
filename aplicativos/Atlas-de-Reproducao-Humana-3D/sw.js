// Guarda o atlas no aparelho, para abrir sem internet. Com internet, a rede vale primeiro, e a versão nova chega sozinha.
// Arquivo novo do aplicativo entra nesta lista; o teste de tela confere.
const PREFIXO = 'atlas-reproducao-', CACHE = PREFIXO + 'v1', BASE = new URL('./', self.location).href;
const ARQUIVOS = [
  "index.html",
  "logo.svg",
  "manifest.webmanifest",
  "dados/fichas.json",
  "fontes/fraunces-latin-600-normal.woff2",
  "fontes/sora-latin-400-normal.woff2",
  "fontes/sora-latin-600-normal.woff2",
  "img/abertura.webp",
  "modelos/embriao.glb",
  "modelos/feminino.glb",
  "modelos/masculino.glb",
  "src/app.js",
  "src/celulas.js",
  "src/corte.js",
  "src/face.js",
  "src/espermatozoide.js",
  "src/estilo.css",
  "src/filme.js",
  "src/formacao.js",
  "src/icones.js",
  "src/materiais.js",
  "src/mitocondria.js",
  "src/nave.js",
  "src/formas.js",
  "src/ovario.js",
  "src/ovocito.js",
  "src/som.js",
  "src/testiculo.js",
  "src/tuba.js",
  "src/utero.js",
  "src/tubulo.js",
  "src/zoom.js",
  "bibliotecas/three/three.core.min.js",
  "bibliotecas/three/three.module.min.js",
  "bibliotecas/three/controls/OrbitControls.js",
  "bibliotecas/three/loaders/GLTFLoader.js",
  "bibliotecas/three/environments/RoomEnvironment.js",
  "bibliotecas/three/utils/BufferGeometryUtils.js",
  "icone/icone-180.png",
  "icone/icone-192.png",
  "icone/icone-512.png",
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS.map((a) => new Request(BASE + a, { cache: 'reload' })))));
});

// Só apaga o que é do atlas: outros aplicativos usam o mesmo endereço.
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const nome of await caches.keys()) if (nome.startsWith(PREFIXO) && nome !== CACHE) await caches.delete(nome);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const u = e.request.url.split(/[?#]/)[0], alvo = u === BASE ? BASE + 'index.html' : u;
  if (e.request.method !== 'GET' || !alvo.startsWith(BASE) || !ARQUIVOS.includes(alvo.slice(BASE.length))) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(alvo, { cache: 'no-cache' });
      if (!r.ok) throw new Error(r.status);
      await cache.put(alvo, r.clone()).catch(() => {}); // sem espaço: segue só com a rede
      return r;
    } catch (erro) {
      const guardado = await cache.match(alvo);
      if (guardado) return guardado;
      throw erro;
    }
  })());
});
