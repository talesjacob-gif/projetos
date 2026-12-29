// Fotografa o Pasqualin do Laboratório nas três caras, sem fundo, para as salas e a partida leve.
// node receita/fotos.cjs   (na pasta criacao; depende de Pillow para gravar WebP)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), os = require('os')
const raiz = path.resolve(__dirname, '../../../..'), app = '/aplicativos/Estudio-de-Projetos/criacao/'
;(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/f') return r.writeHead(200, { 'Content-Type': 'text/html' }).end('<body style="margin:0"><canvas style="width:732px;height:732px">'); const f = path.join(raiz, decodeURIComponent(u)); if (!f.startsWith(raiz) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r) })
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok))
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await nav.newPage()
  pg.on('pageerror', (e) => console.log('ERRO', e.message)); await pg.goto(`http://127.0.0.1:${srv.address().port}/f`)
  const l = await pg.evaluate(async (app) => { const a = await (await import(app + 'src/avatar.js')).abrir(document.querySelector('canvas')); return ['desconfiado', 'sorriso', 'curioso'].map((n) => [n, a.foto(n)]) }, app)
  const pasta = path.join(__dirname, '../pecas'); fs.mkdirSync(pasta, { recursive: true })
  for (const [n, u] of l) { const t = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'p-')), 'p.png'); fs.writeFileSync(t, Buffer.from(u.split(',')[1], 'base64')); execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGBA");print(i.size,i.getbbox());i.save(sys.argv[2],quality=88,method=6)', t, path.join(pasta, `pasqualin-${n}.webp`)], { stdio: 'inherit' }) }
  await nav.close(); srv.close()
})().catch((e) => { console.error(e.message); process.exit(1) })
