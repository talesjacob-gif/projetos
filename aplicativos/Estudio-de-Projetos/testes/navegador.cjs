// Percurso completo no tamanho do iPhone, com toque. Lê o repositório público de verdade.
// node testes/navegador.cjs [PASTA_DAS_CAPTURAS]
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert')
const raiz = path.resolve(__dirname, '../../..'), capt = process.argv[2]
const tipos = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
;(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end(); r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) })
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok))
  const nav = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1' } : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const { defaultBrowserType, ...fone } = devices['iPhone 13'], ctx = await nav.newContext({ ...fone, deviceScaleFactor: 2 }), pg = await ctx.newPage(), erros = []; pg.setDefaultTimeout(8000)
  pg.on('pageerror', (e) => erros.push(e.message)); pg.on('console', (m) => m.type() === 'error' && !/Failed to load/.test(m.text()) && erros.push(m.text()))
  const escritas = []; pg.on('request', (r) => r.method() !== 'GET' && r.method() !== 'OPTIONS' && escritas.push(r.method() + ' ' + r.url()))
  const base = `http://127.0.0.1:${srv.address().port}/aplicativos/Estudio-de-Projetos/index.html`
  const foto = (n) => capt && pg.screenshot({ path: path.join(capt, n + '.png') }), ok = (t) => console.log('✓', t), tem = (t) => pg.getByText(t, { exact: false }).first().waitFor({ timeout: 8000 })
  await pg.goto(base); await tem('Bem-vindo ao Estúdio'); await foto('1-boas-vindas')

  // Treino: travar, ajustar, ver o efeito colateral, avisar os setores e chegar.
  await pg.locator('#camada [data-a=treinar]').tap(); await tem('Jogue e ache o problema'); await foto('2-treino')
  const jogar = (robo) => pg.evaluate((robo) => { clearInterval(window._r); if (robo) window._r = setInterval(async () => { const j = (await import('/aplicativos/Estudio-de-Projetos/src/treino.js')).treino.partida(); if (!j || j.fim || !j.chao) return
    const alvo = j.m.solidos.find((s) => s.tipo !== 'chao' && j.x + 0.34 <= s.x + 0.05 && s.x - j.x < (s.y > 1.5 ? 1.7 : 1.2) && s.y > j.y - 0.3), borda = j.y > 0.9 && (() => { const s = j.m.solidos.find((s) => j.x > s.x && j.x < s.x + s.l && Math.abs(j.y - 0.34 - s.y) < 0.05); return s && s.tipo === 'plataforma' && s.x + s.l - j.x < 0.5 })(), estrela = j.v.pulo > 2 && j.x > 20.7 && j.x < 21.1
    if (alvo || borda || estrela) document.querySelector('.treino canvas').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })) }, 16) }, robo)
  await pg.locator('[data-a=jogar]').first().tap(); await jogar(true); await pg.getByText('A plataforma está alta demais').waitFor({ timeout: 20000 }); await foto('3-problema'); ok('o trecho original é impossível e o motivo aparece')
  await pg.getByText('Aumentar o pulo').tap(); await pg.getByText('O pulo novo bate no teto').waitFor({ timeout: 40000 }); await foto('4-efeito'); ok('só aumentar o pulo quebra outro ponto')
  await pg.getByText('Avisar os setores').tap(); await tem('Os setores responderam'); await foto('5-respostas')
  await pg.locator('.treino').getByText('Jogar o resultado').tap(); await pg.getByText('Você chegou').waitFor({ timeout: 40000 }); await foto('6-chegou'); const fim1 = await pg.locator('.treino .pe').innerText(); assert(/Pegou|estrela/.test(fim1)); ok('com as respostas dos setores, chega: ' + fim1.split('\n')[0])
  await pg.getByText('Experimentar: aproximar a plataforma').tap(); await pg.locator('.treino').getByText('Leve a bola').waitFor(); await pg.getByText('Você chegou').waitFor({ timeout: 40000 }); const fim2 = await pg.locator('.treino .pe').innerText(); assert(/fora do alcance/.test(fim2)); await foto('7-outra'); ok('a outra saída chega, sem a estrela')
  await jogar(false); await pg.locator('.treino').getByText('Avisar os setores').tap(); await pg.locator('.treino').getByText('Usar o degrau').tap(); await pg.locator('.tela-cheia [data-a=fechar]').tap(); await foto('8-planta-treino')

  // Molho de Chaves: publicado, issue fechada, revisão aberta.
  await pg.locator('[data-a=projetos]').first().tap(); await pg.locator('#busca').fill('molho'); await foto('9-lista'); await pg.locator('[data-projeto=molho-de-chaves]').tap()
  await tem('Em trabalho'); await tem('Publicada'); await pg.waitForTimeout(1500); await foto('10-molho'); ok('Molho de Chaves abre na versão em trabalho e mostra a publicada')
  const antes = await pg.locator('.placa.revisar').count(); assert(antes > 0)
  await pg.locator('.sala-b[data-sala=interface]').tap(); await tem('Precisa revisar'); await foto('11-sala'); await pg.getByText('Ver o que mudou').tap(); await tem('Quem recebe o aviso'); await foto('12-mudancas')
  await pg.goBack(); await tem('Precisa revisar'); await pg.getByText('Já conferi').tap(); await pg.locator('.topo, #topo').locator('[data-a=planta]').tap(); assert.equal(await pg.locator('.placa.revisar').count(), antes - 1); ok('conferir baixa a pendência, e voltar mantém o lugar')
  await pg.goto(base + '#molho-de-chaves/personagens'); await pg.getByText('chave.glb').tap(); await pg.locator('.exame canvas').waitFor({ timeout: 20000 }); await pg.waitForTimeout(2500); await foto('13-modelo'); await pg.keyboard.press('Escape'); ok('modelo 3D abre e fecha')
  await pg.goto(base + '#molho-de-chaves/audio'); await pg.locator('[data-som]').first().tap(); await pg.locator('.tocando').waitFor({ timeout: 8000 }); ok('som do projeto toca')
  await pg.getByRole('tab', { name: 'Evoluir' }).tap(); await pg.locator('#ev').fill('O som da chave precisa ser mais grave.'); await pg.getByText('Preparar o texto').tap(); await tem('Confira antes de enviar'); assert(/Molho de Chaves/.test(await pg.locator('#pronto').inputValue())); await foto('14-evolucao'); await pg.getByText('Já enviei').tap(); await tem('Anotado'); ok('evolução vira texto para conferir')
  await pg.getByRole('tab', { name: 'Caderno' }).tap(); await pg.getByText('Áudio, animação e efeitos').tap(); await pg.locator('.leitura .md h4').first().waitFor(); await pg.keyboard.press('Escape'); ok('caderno abre da Biblioteca')
  await pg.goto(base + '#molho-de-chaves/arte'); const caixa = await pg.locator('.vista').boundingBox(); await pg.mouse.move(300, caixa.y + 260); await pg.mouse.down(); await pg.mouse.move(120, caixa.y + 262, { steps: 6 }); await pg.mouse.up(); assert(pg.url().endsWith('/personagens')); ok('deslizar leva à sala vizinha')

  // Setor que não se aplica: apagado na planta, com o motivo da ficha, e escolha que dá para desfazer.
  await pg.goto(base + '#pinguim'); await pg.locator('.sala-b.nao[data-sala=narrativa]').waitFor(); assert.equal(await pg.locator('.sala-b.nao').count(), 1); await tem('Não se aplica: Narrativa'); await foto('15-nao-se-aplica')
  await pg.goto(base + '#pinguim/narrativa'); await tem('não faz parte deste projeto'); await tem('A ficha diz'); assert.equal(await pg.locator('.ponto').count(), 0); await foto('16-sala-apagada')
  await pg.goto(base + '#damas/audio'); await pg.getByText('Não se aplica a este projeto').tap(); await tem('Você marcou neste aparelho'); await pg.goto(base + '#damas'); await pg.locator('.sala-b.nao[data-sala=audio]').waitFor(); await pg.goto(base + '#damas/audio'); await pg.getByText('Voltar a usar este setor').tap(); await tem('Não há arquivo separado'); ok('setor que não se aplica fica apagado, explica o motivo e pode voltar')

  // Painel: tudo, categoria, setor e atalho para a sala.
  await pg.goto(base + '#pinguim'); await pg.locator('[data-realce=arte-e-som]').tap(); assert.equal(await pg.locator('.sala-b.realce').count(), 4); await pg.locator('.troca [data-painel=geral]').tap(); await tem('projetos precisam de revisão'); await foto('17-painel')
  const linhas = await pg.locator('.mapa tbody tr').count(), revisa = await pg.locator('.mapa tbody tr').evaluateAll((l) => l.map((t) => !!t.querySelector('.selo.revisar'))); assert(linhas >= 23 && revisa[0] && revisa.lastIndexOf(true) < revisa.indexOf(false))
  await pg.locator('.filtros [data-painel=construcao]').first().tap(); assert.equal(await pg.locator('.mapa thead th').count(), 2); await foto('18-categoria'); await pg.locator('.filtros.sub [data-painel=interface]').tap(); await tem('Precisam revisar'); await foto('19-setor')
  assert.equal(await pg.locator('.bloco li').count(), linhas); await pg.locator('.bloco [data-abre="metalepsis/interface"]').tap(); await tem('Precisa revisar'); await pg.locator('#topo [data-a=planta]').tap(); assert(pg.url().endsWith('#painel/interface')); ok(`painel mostra os ${linhas} projetos por categoria e por setor, abre a sala e volta`)

  // Todos os projetos abrem, em todas as salas, sem erro.
  await pg.emulateMedia({ reducedMotion: 'reduce' }); await pg.goto(base + '#treino/mesa'); const ids = await pg.locator('[data-projeto]').evaluateAll((l) => l.map((b) => b.dataset.projeto))
  let salas = 0; for (const id of ids) for (const s of ['', 'planejamento', 'gamedesign', 'programacao', 'arte', 'personagens', 'cenarios', 'narrativa', 'mesa', 'audio', 'interface', 'testes', 'distribuicao']) { await pg.evaluate((h) => { location.hash = h }, `${id}${s ? '/' + s : ''}`); await pg.waitForTimeout(12); const t = await pg.evaluate(() => ({ larg: document.documentElement.scrollWidth, h: document.querySelector('h1,h2')?.textContent })); assert(t.larg <= 390 && t.h, id + '/' + s + ' ' + JSON.stringify(t)); salas++ }
  for (const q of ['', '/ideia-e-regras', '/arte-e-som', '/construcao', '/teste-e-entrega', '/planejamento', '/arte', '/audio', '/testes']) { await pg.evaluate((h) => { location.hash = h }, 'painel' + q); await pg.waitForTimeout(30); assert(await pg.evaluate(() => document.documentElement.scrollWidth <= 390 && !!document.querySelector('.resumo h1')), q); salas++ }
  ok(`${ids.length} projetos na lista, ${salas} telas abertas, nada vaza da largura`)
  assert.deepEqual(erros, []); assert.deepEqual(escritas, []); ok('sem erro no console e sem nenhuma escrita na rede')
  await nav.close(); srv.close()
})().catch((e) => { console.error('✗', e.message.slice(0, 700)); process.exit(1) })
