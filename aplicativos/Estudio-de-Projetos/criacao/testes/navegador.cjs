// Percurso com toque no tamanho do iPhone 13, incluindo o jogo de verdade.
// node testes/navegador.cjs [PASTA_DAS_CAPTURAS]
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert')
const raiz = path.resolve(__dirname, '../../../..'), capt = process.argv[2], CH = 'estudio.criacao.150'
const tipos = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' }
;(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end(); r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) })
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok))
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), { defaultBrowserType, ...fone } = devices['iPhone 13'], local = `http://127.0.0.1:${srv.address().port}`, base = local + '/aplicativos/Estudio-de-Projetos/criacao/index.html', erros = []
  const abrir = async (hash, op = {}) => {
    const c = await nav.newContext({ ...fone, deviceScaleFactor: 1.5, viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'], ...op.tela }), p = await c.newPage(); p.setDefaultTimeout(12000)
    p.on('pageerror', (e) => erros.push(hash + ' ' + e.message)); p.on('console', (m) => m.type() === 'error' && erros.push(hash + ' ' + m.text())); p.on('request', (r) => { const u = r.url(); if (/^http/.test(u) && !u.startsWith(local) && !u.startsWith('https://github.com/')) erros.push('fora: ' + u); if (r.method() !== 'GET') erros.push('escrita: ' + u) })
    if (op.ls) await p.addInitScript(([k, v]) => localStorage.getItem(k) ?? localStorage.setItem(k, v), [CH, JSON.stringify(op.ls)])
    await p.goto(base + '#' + hash); await p.locator('#topo').waitFor(); return p
  }
  const ok = (t) => console.log('✓', t), foto = (p, n) => capt && p.screenshot({ path: path.join(capt, n + '.png') }), guardado = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), CH)
  const estreito = async (p, n) => { const r = await p.evaluate(() => { const w = innerWidth; return { larg: document.documentElement.scrollWidth - w, miudos: [...document.querySelectorAll('button,a')].filter((b) => b.offsetWidth && (b.offsetHeight < 40 || b.offsetWidth < 40)).map((b) => b.className + b.textContent.trim()), fora: [...document.querySelectorAll('.folha-sala *,.placa *,#salas *,#cesta *,#topo *')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > w + 1 || b.left < -1) }).length } }); assert(r.larg <= 0 && !r.miudos.length && !r.fora, n + ' ' + JSON.stringify(r)) }

  const regras = async () => {
    const p = await abrir(''); { const c = await p.locator('.porta').evaluateAll((l) => l.map((a) => { const b = a.getBoundingClientRect(); return [a.dataset.sala, b.left, b.right, b.top] })); assert.deepEqual(c.map((x) => x[0]), ['gamedesign', 'personagens', 'cenarios']); assert(c[0][2] <= c[1][1] + 1 && c[1][2] <= c[2][1] + 1 && c[0][3] === c[2][3]) } await p.waitForTimeout(700); await foto(p, '1-inicio'); await estreito(p, 'início')
    await p.locator('.porta[data-sala=gamedesign]').tap(); await p.locator('#partida').waitFor()
    await p.locator('[data-id=meta][data-passo="-1"]').tap(); await p.locator('[data-id=meta][data-passo="-1"]').tap(); await p.locator('[data-id=meta][data-passo="-1"]').tap(); await p.locator('[data-id=meta][data-passo="-1"]').tap()
    assert(await p.locator('[data-id=meta][data-passo="-1"]').isDisabled()); await p.locator('[data-id=meta][data-passo="1"]').tap(); await p.locator('[data-id=velocidade][data-passo="-1"]').tap(); for (let i = 0; i < 9; i++) await p.locator('[data-id=mira][data-passo="1"]').tap()
    assert.match(await p.locator('.placar').innerText(), /Pegue 2 em 30 s/); assert.deepEqual((await guardado(p)).ajustes, { meta: 2, velocidade: 90, mira: 68.4 })
    // Joga de verdade na partida leve: acha a mosquinha pela mesma conta do jogo.
    for (let i = 0; i < 40 && !(await p.locator('#fim').isVisible()); i++) { const b = await p.locator('#partida').boundingBox(), [x, y] = await p.evaluate(() => document.querySelector('#partida').alvo()); await p.touchscreen.tap(b.x + x, b.y + y); await p.waitForTimeout(500) }
    await p.getByText('Pegou todas!').waitFor();  await p.locator('#fim').tap(); assert(await p.locator('#fim').isVisible()); await p.waitForTimeout(800); await p.locator('#fim').tap(); await p.getByText('Pegue 2 em 30 s').waitFor()
    { const v = await p.locator('.vista').boundingBox(); await p.mouse.wheel(0, 400); await p.waitForTimeout(200); assert.deepEqual(await p.locator('.vista').boundingBox(), v) }
    await p.locator('[data-volta=meta]').tap(); assert.equal((await guardado(p)).ajustes.meta, undefined); await estreito(p, 'Game Design')
    ok('regras: mexer, sentir na partida, ganhar e voltar ao valor de hoje')
  }
  const comentarios = async () => {
    const p = await abrir('personagens'); await p.context().route('https://github.com/**', (r) => r.fulfill({ body: 'issue', contentType: 'text/html' })); await p.waitForFunction(() => !document.querySelector('.carregando')); assert.equal(await p.locator('.reserva').count(), 0)
    await p.locator('[data-op=cara_erro][data-v=curioso]').tap(); await p.waitForTimeout(900); await foto(p, '3-curioso')
    await p.locator('#comentar').tap(); const b = await p.locator('#modelo').boundingBox(); await p.touchscreen.tap(b.x + 120, b.y + 150); await p.locator('#nota').fill('Olho <b>maior</b> e\nmais aberto'); await p.locator('[data-a=anotar]').tap()
    await p.locator('.pino').waitFor(); assert.match(await p.locator('.notas').innerText(), /olhos/); const pino = await p.locator('.pino').boundingBox(); assert(Math.abs(pino.x + 22 - b.x - 120) < 3 && Math.abs(pino.y + 22 - b.y - 150) < 3); await p.waitForTimeout(300); await foto(p, '4-comentario')
    // Girar esconde a marca, para ela não apontar para o lugar errado.
    await p.mouse.move(200, b.y + 200); await p.mouse.down(); await p.mouse.move(90, b.y + 200, { steps: 5 }); await p.mouse.up(); assert(!(await p.locator('.pino').isVisible()))
    await p.locator('[data-quem=mosquinha]').tap(); await p.locator('[data-op=cor][data-v=azul]').tap(); await p.locator('[data-id=tamanho][data-passo="1"]').tap(); await estreito(p, 'Personagens'); await foto(p, '5-mosquinha')
    await p.reload(); await p.locator('#cesta').tap(); assert.match(await p.locator('.folha').innerText(), /Tamanho\s+100% → 110%/); await p.waitForTimeout(300); await foto(p, '6-pedido')
    await p.locator('[data-a=copiar]').tap(); await p.getByText('Pedido copiado.').waitFor(); const t = await p.evaluate(() => navigator.clipboard.readText())
    assert(t.startsWith('Feedback\n') && /Quando erra: de Desconfiado para \*\*Curioso\*\*/.test(t) && t.includes('1. Personagens · Pasqualin · olhos: Olho <b>maior</b> e mais aberto') && t.includes('4d6d5b3')); console.log(t.replace(/^/gm, '    '))
    const [aba] = await Promise.all([p.context().waitForEvent('page'), p.locator('[data-a=enviar]').tap()]); await aba.waitForURL('https://github.com/talesjacob-gif/projetos/issues/150#new_comment_field'); await aba.close()
    await p.bringToFront(); await p.locator('[data-a=limpar]').tap(); assert.deepEqual(await guardado(p), { ajustes: {}, notas: [] }); await p.getByText('Desfazer').tap(); assert.equal((await guardado(p)).notas.length, 1)
    ok('comentário no ponto tocado, pedido pronto para a issue, limpar e desfazer')
  }
  const cenario = async () => {
    const p = await abrir('cenarios'); await p.locator('[data-op=hora][data-v=noite]').tap(); await p.locator('[data-liga=folhas_chao]').tap(); assert.equal(await p.locator('[data-liga=folhas_chao]').getAttribute('aria-checked'), 'false'); await foto(p, '7-noite')
    await p.locator('#separar').tap(); await p.waitForTimeout(800); await foto(p, '8-camadas'); await p.locator('#comentar').tap(); assert.equal(await p.locator('.separado').count(), 0); await p.waitForTimeout(700); const b = await p.locator('.pilha').boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + 60); await p.locator('#nota').fill('Mais estrelas'); await p.locator('[data-a=anotar]').tap(); assert.match(await p.locator('.notas').innerText(), /luz e fundo/); await estreito(p, 'Cenários')
    ok('cenário: hora do dia, tirar peça, separar camadas e comentar')
  }
  const jogo = async () => {
    const ls = { ajustes: { meta: 1, tempo: 20, hora: 'noite', cor: 'azul', lixo: 3, velocidade: 9999 }, notas: [] }, p = await abrir('gamedesign', { ls }); assert.equal(await p.locator('#cesta').getAttribute('aria-label'), 'Ver pedido: 4 mudanças')
    await p.locator('.jogar').tap(); await p.locator('iframe').waitFor(); const q = p.frames()[1]; await q.waitForFunction(() => !document.getElementById('abrindo'), null, { timeout: 50000 }); assert.deepEqual(await q.evaluate(() => window.AJUSTES), { meta: 1, tempo: 20, hora: 'noite', cor: 'azul' })
    await p.waitForTimeout(1500); await foto(p, '9-jogo'); await p.locator('[data-versao="0"]').tap(); await p.waitForTimeout(300); assert.match(await p.locator('iframe').getAttribute('src'), /a=%7B%7D$/); await p.locator('[data-a=voltar]').tap(); await p.locator('#partida').waitFor()
    ok('o jogo de verdade abre com as mudanças, compara com o de hoje e volta à mesma sala')
  }
  const telas = async () => {
    const cheio = { ajustes: { tempo: 45, cor: 'azul', hora: 'tarde' }, notas: [{ id: 'a', peca: 'pasqualin', parte: 'olhos', x: 0.3, y: 0.3, texto: 'a' }] }
    await Promise.all([['pequeno', { viewport: { width: 320, height: 568 } }], ['pc', { viewport: { width: 1360, height: 820 }, isMobile: false, hasTouch: false }], ['deitado', { viewport: { width: 750, height: 342 } }]].map(async ([n, tela]) => { const p = await abrir('', { tela, ls: cheio }); for (const h of ['', 'gamedesign', 'personagens', 'cenarios']) { await p.evaluate((h) => { location.hash = h }, h); await p.waitForTimeout(500); await estreito(p, n + ' ' + h); await foto(p, `t-${n}-${h || 'inicio'}`) } }))
    ok('iPhone pequeno, deitado e computador sem nada cortado')
  }
  const r = await Promise.allSettled([regras(), comentarios(), cenario(), jogo(), telas()])
  for (const x of r) if (x.status === 'rejected') console.error('✗', String(x.reason.stack).slice(0, 900))
  assert.deepEqual(erros, []); if (r.some((x) => x.status === 'rejected')) process.exit(1); ok('sem erro no console, sem envio e sem pedido a outro site')
  await nav.close(); srv.close()
})().catch((e) => { console.error('✗', e.message.slice(0, 900)); process.exit(1) })
