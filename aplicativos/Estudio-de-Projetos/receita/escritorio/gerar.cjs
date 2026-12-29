// Gera as imagens prontas do escritório, sem Blender nem serviço externo.
// node gerar.cjs PASTA_DO_THREE SAIDA planta,arte,... PASSES ESCALA QUADROS
// QUADROS > 0 gera só a sequência de movimento dos especialistas.
// PAGINA=/criacao/salas.html com o nome trio gera as três salas de Criação lado a lado.
const http = require('http'), fs = require('fs'), path = require('path')
const { chromium } = require('playwright')
const [three, saida, oque, passes = '96', escala = '1', nq = '0'] = process.argv.slice(2), pagina = process.env.PAGINA || '/pagina.html'
const tipos = { '.js': 'text/javascript', '.html': 'text/html' }
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0])
  const f = u.startsWith('/three/') ? path.join(three, u.slice(7)) : u.startsWith('/criacao/') && !u.startsWith('/criacao/escritorio/') ? path.join(__dirname, '../../criacao/receita', u.slice(9)) : path.join(__dirname, u.replace('/criacao/escritorio', ''))
  if (!fs.existsSync(f)) return r.writeHead(404).end()
  r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' })
  fs.createReadStream(f).pipe(r)
})
const gravar = (nome, url) => fs.writeFileSync(path.join(saida, nome), Buffer.from(url.split(',')[1], 'base64'))
;(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok))
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const pg = await nav.newPage()
  pg.on('console', (m) => /GPU stall/.test(m.text()) || console.log('·', m.text()))
  pg.on('pageerror', (e) => console.log('ERRO', e.message))
  await pg.goto(`http://127.0.0.1:${srv.address().port}${pagina}`)
  await pg.waitForFunction('window.pronto', null, { timeout: 60000 })
  fs.mkdirSync(saida, { recursive: true })
  for (const nome of oque.split(',')) {
    const t0 = Date.now()
    const r = await pg.evaluate(async ({ nome, passes, escala, nq }) => {
      window.rev ||= E.criarRevelador()
      const planta = nome === 'planta'
      const [L, A] = E.medida?.(nome) || (planta ? [1290, 1830] : [1170, 1080]), tudo = planta || nome === 'trio'
      const l = Math.round(L * escala), a = Math.round(A * escala)
      const cam = E.camera(planta ? null : nome, l / a)
      cam.updateMatrixWorld(); cam.updateProjectionMatrix()
      const [cx, cz] = planta ? [0, 0] : E.centro(E.SALAS.indexOf(nome))
      const op = { cam, l, a, passes, alcance: planta ? 18 : tudo ? 7 : 5, alvo: [cx, 0, cz], fundo: planta ? '#06231c' : '#0b2f25' }
      if (nq) {
        // Recorte de cada especialista, em nq momentos do mesmo gesto.
        const m0 = E.montar({ t: 0, so: planta ? null : nome })
        const alvos = m0.gente.filter((p) => planta || p.sala === nome).map((p) => ({ sala: p.sala, rec: E.recorte(p, cam, l, a) }))
        const folhas = alvos.map(({ rec }) => Object.assign(document.createElement('canvas'), { width: rec[2] * nq, height: rec[3] }))
        for (let q = 0; q < nq; q++) {
          const m = E.montar({ t: q / nq, so: planta ? null : nome })
          if (planta) {
            const c = await rev.revelar({ ...op, cena: m.cena })
            alvos.forEach(({ rec: [x, y, w, h] }, i) => folhas[i].getContext('2d').drawImage(c, x, y, w, h, q * w, 0, w, h))
          } else {
            for (let i = 0; i < alvos.length; i++) folhas[i].getContext('2d').drawImage(await rev.revelar({ ...op, cena: m.cena, recorte: alvos[i].rec }), q * alvos[i].rec[2], 0)
          }
        }
        return { L, A, gestos: alvos.map((x, i) => ({ sala: x.sala, rec: x.rec.map((v) => v / escala), png: folhas[i].toDataURL('image/png') })) }
      }
      const m = E.montar({ t: 0, so: planta ? null : nome })
      const tela = await rev.revelar({ ...op, cena: m.cena })
      const meus = m.quadros.filter((q) => tudo || q.sala === nome)
      const vis = rev.mascara({ cena: m.cena, cam, l, a })
      // Camada da frente: só o que passa diante das telas.
      const f = Object.assign(document.createElement('canvas'), { width: l, height: a }), x = f.getContext('2d')
      x.beginPath()
      const quadros = {}, coberto = {}
      for (const q of meus) {
        const id = (tudo ? q.sala + '.' : '') + q.id, p = E.projetar(q, cam, l, a)
        quadros[id] = p.map(([u, v]) => [+(u / escala).toFixed(2), +(v / escala).toFixed(2)])
        p.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v))); x.closePath()
      }
      x.fillStyle = '#fff'; x.fill()
      const dentro = x.getImageData(0, 0, l, a), cor = tela.getContext('2d').getImageData(0, 0, l, a)
      let n = 0
      for (let i = 0; i < l * a; i++) {
        const y = Math.floor(i / l), k = (a - 1 - y) * l + (i % l)
        const al = dentro.data[i * 4 + 3] / 255 > 0.98 ? 1 - vis[k] : 0
        cor.data[i * 4 + 3] = al > 0.03 ? al * 255 : 0
        if (al > 0.5) n++
      }
      x.putImageData(cor, 0, 0)
      return { L, A, quadros, n, png: tela.toDataURL('image/png'), frente: f.toDataURL('image/png') }
    }, { nome, passes: +passes, escala: +escala, nq: +nq })
    if (r.gestos) {
      for (const g of r.gestos) gravar(`gesto-${nome === 'planta' ? 'planta-' : ''}${g.sala}.png`, g.png)
      fs.writeFileSync(path.join(saida, `gestos-${nome}.json`), JSON.stringify(r.gestos.map(({ sala, rec }) => ({ sala, rec }))))
    } else {
      gravar(nome + '.png', r.png); gravar(nome + '-frente.png', r.frente)
      fs.writeFileSync(path.join(saida, `quadros-${nome}.json`), JSON.stringify({ l: r.L, a: r.A, quadros: r.quadros }))
    }
    console.log(nome, ((Date.now() - t0) / 1000).toFixed(1) + 's', r.n === undefined ? '' : 'pontos na frente das telas: ' + r.n)
  }
  await nav.close(); srv.close()
})().catch((e) => { console.error(e); process.exit(1) })
