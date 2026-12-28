// Cache restrito a esta instalação, sem interceptar a Central ou jogos externos.
const base = self.registration.scope
const prefix = 'estudio-b-152@' + base + ':'
const storage = prefix + 'v1'
const shell = [
  'index.html',
  'estudio.css',
  'app.js',
  'catalogo.js',
  'ensaio.js',
  'salas.js',
  'manifest.webmanifest',
  'arte/icones.js',
  'arte/planta.webp',
  'arte/salas.webp',
  'arte/pasqualin.webp',
  'acervo.json',
  ...[180, 192, 512, 1024].map((n) => 'icone/icone-' + n + '.png'),
  ...[
    'pinguim-e.webp',
    'resmungo.mp3',
    'captura.mp3',
    'caca.webp',
    'v91.webp',
    'anel.mp3',
    'impressora.mp3',
    'encaixe.mp3',
    'propulsor.js',
    'chaves.webp',
    'mesa.webp',
    'no.webp',
    'lateral.webp',
    'jardim.webp',
    'fim.webp',
    'percurso.webp',
    'novo.webp',
  ].map((f) => 'materiais/' + f),
]
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(storage)
      const data = await fetch(new URL('acervo.json', base), { cache: 'reload' }).then((r) => r.json())
      const files = new Set(shell.concat(data.projects.map((p) => p.cover).filter(Boolean)))
      await cache.addAll([...files].map((f) => new Request(new URL(f, base), { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== storage) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(base)) return
  const key =
    request.mode === 'navigate' && [base, base + 'index.html'].includes(request.url.split('?')[0])
      ? base + 'index.html'
      : request.url
  event.respondWith(
    caches
      .open(storage)
      .then((c) => c.match(key))
      .then((hit) => hit || fetch(request)),
  )
})
