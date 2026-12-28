// Matriz do ícone: a mesa redonda vista de cima com salas em volta. node gerar.cjs PASTA_DO_THREE
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright')
const three = process.argv[2], raiz = path.join(__dirname, '../receita/escritorio')
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u.startsWith('/three/') ? path.join(three, u.slice(7)) : path.join(raiz, u); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(f).pipe(r) })
;(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok))
  const n = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await n.newPage()
  pg.on('pageerror', (e) => console.log(e.message))
  await pg.goto(`http://127.0.0.1:${srv.address().port}/pagina.html`); await pg.waitForFunction('window.pronto')
  const u = await pg.evaluate(async () => {
    const T = await import('three'), { RoundedBoxGeometry: RB } = await import('three/addons/geometries/RoundedBoxGeometry.js')
    const c = new T.Scene(), M = (k, r = 0.6, m = 0) => new T.MeshStandardMaterial({ color: k, roughness: r, metalness: m })
    const add = (g, m, x, y, z, ry = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; c.add(o); return o }
    add(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), M('#0a4a37', 0.9), 0, 0, 0)
    // Oito salas em anel, com uma abertura para o centro.
    const salas = 6, claro = M('#f6efe2', 0.8), mad = M('#d3a166', 0.6), verde = M('#0f7a57', 0.6), menta = M('#3ee6a8', 0.5)
    for (let i = 0; i < salas; i++) {
      const a0 = (i / salas) * Math.PI * 2 + 0.07 + Math.PI / 6, a1 = ((i + 1) / salas) * Math.PI * 2 - 0.07 + Math.PI / 6
      const setor = (r0, r1, h, m, y, b0 = a0, b1 = a1) => { const s = new T.Shape(); s.absarc(0, 0, r1, b0, b1, false); s.absarc(0, 0, r0, b1, b0, true); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 48 }).rotateX(-Math.PI / 2); return add(g, m, 0, y, 0) }
      setor(2.35, 4.15, 0.16, mad, 0); setor(3.98, 4.18, 1.0, claro, 0)
      const d = 0.045; setor(2.5, 4.1, 0.8, claro, 0, a0, a0 + d); setor(2.5, 4.1, 0.8, claro, 0, a1 - d, a1)
      const m = (a0 + a1) / 2; add(new RB(1.15, 0.34, 0.5, 5, 0.1), i === 1 ? menta : verde, Math.cos(m) * 3.35, 0.4, -Math.sin(m) * 3.35, m + Math.PI / 2)
    }
    add(new T.CylinderGeometry(1.5, 1.5, 0.3, 96), M('#d9b36c', 0.35, 0.6), 0, 0.5, 0); add(new T.CylinderGeometry(1.42, 1.42, 0.34, 96), M('#fbf7ee', 0.5), 0, 0.52, 0)
    add(new T.CylinderGeometry(0.62, 0.62, 0.42, 64), menta, 0, 0.54, 0)
    const cam = new T.PerspectiveCamera(20, 1, 1, 100); cam.position.set(0, 25.5, 7.2); cam.lookAt(0, 0.1, 0.05); cam.updateMatrixWorld()
    return (await E.criarRevelador().revelar({ cena: c, cam, l: 1024, a: 1024, passes: 120, alcance: 7, fundo: '#0a4a37' })).toDataURL('image/png')
  })
  fs.writeFileSync(path.join(__dirname, 'icone-1024.png'), Buffer.from(u.split(',')[1], 'base64')); await n.close(); srv.close()
})()
