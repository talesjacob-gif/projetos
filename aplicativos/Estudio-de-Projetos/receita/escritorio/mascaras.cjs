// Máscara de cada momento do gesto: onde a tela aparece, o recorte do especialista fica transparente.
// node mascaras.cjs PASTA_DO_THREE SAIDA planta,arte,... QUADROS
const http = require('http'), fs = require('fs'), path = require('path')
const { chromium } = require('playwright')
const [three, saida, oque, nq] = process.argv.slice(2)
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0])
  const f = u.startsWith('/three/') ? path.join(three, u.slice(7)) : path.join(__dirname, u)
  if (!fs.existsSync(f)) return r.writeHead(404).end()
  r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html' })
  fs.createReadStream(f).pipe(r)
})
;(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok))
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const pg = await nav.newPage()
  pg.on('pageerror', (e) => console.log('ERRO', e.message))
  await pg.goto(`http://127.0.0.1:${srv.address().port}/pagina.html`)
  await pg.waitForFunction('window.pronto')
  for (const nome of oque.split(',')) {
    const r = await pg.evaluate(async ({ nome, nq }) => {
      window.rev ||= E.criarRevelador()
      const planta = nome === 'planta', l = planta ? 1290 : 1170, a = planta ? 1830 : 1080
      const cam = E.camera(planta ? null : nome, l / a)
      cam.updateMatrixWorld(); cam.updateProjectionMatrix()
      let folhas
      for (let q = 0; q < nq; q++) {
        const m = E.montar({ t: q / nq, so: planta ? null : nome })
        const recs = m.gente.filter((p) => planta || p.sala === nome).map((p) => [p.sala, E.recorte(p, cam, l, a)])
        folhas ||= recs.map(([s, [, , w, h]]) => [s, Object.assign(document.createElement('canvas'), { width: w * nq, height: h })])
        const vis = rev.mascara({ cena: m.cena, cam, l, a })
        recs.forEach(([, [x, y, w, h]], i) => {
          const c = folhas[i][1].getContext('2d'), d = c.createImageData(w, h)
          for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { const o = (v * w + u) * 4, k = (a - 1 - (y + v)) * l + x + u; d.data[o] = d.data[o + 1] = d.data[o + 2] = (1 - vis[k]) * 255; d.data[o + 3] = 255 }
          c.putImageData(d, q * w, 0)
        })
      }
      return folhas.map(([s, c]) => [s, c.toDataURL('image/png')])
    }, { nome, nq: +nq })
    for (const [s, png] of r) fs.writeFileSync(path.join(saida, `mascara-${nome === 'planta' ? 'planta-' : ''}${s}.png`), Buffer.from(png.split(',')[1], 'base64'))
    console.log('máscara', nome)
  }
  await nav.close(); srv.close()
})().catch((e) => { console.error(e); process.exit(1) })
