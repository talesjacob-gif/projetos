// Abre o atlas num navegador real, em tamanho de iPhone, e confere os usos principais.
// Uso: node testes/tela.cjs [pasta para as capturas]
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '..'), saida = process.argv[2];
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' };
const falhas = [];
const ok = (c, t) => { console.log(`${c ? 'ok   ' : 'FALHA'} ${t}`); if (!c) falhas.push(t); };

const srv = http.createServer((q, s) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
  s.setHeader('content-type', TIPOS[path.extname(f)] || 'text/plain'); fs.createReadStream(f).pipe(s);
}).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const { defaultBrowserType, ...iphone } = devices['iPhone 14'];
  const ctx = await b.newContext({ ...iphone, reducedMotion: 'reduce' }), p = await ctx.newPage(), erros = [];
  p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  const foto = async (n) => saida && p.screenshot({ path: path.join(saida, `${n}.png`) });
  const quadro = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const triangulos = () => p.evaluate(() => atlas.render.info.render.triangles);
  const lugar = () => p.evaluate(() => atlas.camera.position.toArray().map((x) => x.toFixed(3)).join());
  try {
    await p.goto(`http://localhost:${srv.address().port}/`);
    await p.waitForFunction(() => window.atlas?.modo === 'feminino'); await quadro();
    await foto('01-feminino');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nada passa da largura da tela');
    const alvos = await p.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.offsetParent && (x.offsetHeight < 44 || x.offsetWidth < 44)).map((x) => x.textContent || x.ariaLabel));
    ok(!alvos.length, `botões com 44 px ou mais ${alvos.join(', ')}`);

    for (const m of ['feminino', 'masculino']) {
      await p.click(`nav [data-modo=${m}]`); await p.waitForFunction((x) => atlas.modo === x && atlas.atual, m); await quadro();
      const r = await p.evaluate(() => {
        const ruins = [];
        for (const x of atlas.atual.pecas) {
          atlas.escolher(x.userData.chave);
          if (document.querySelector('#ficha h2').textContent !== atlas.dados.estruturas[x.userData.id].nome || document.querySelectorAll('#ficha .texto p').length < 2) ruins.push(x.userData.chave);
        }
        document.querySelector('#fechar-ficha').click();
        return [atlas.atual.pecas.length, ruins];
      });
      ok(!r[1].length, `${m}: ${r[0]} peças abrem a ficha ${r[1].join(', ')}`);
      const trocados = await p.evaluate(() => {
        const meio = (x) => { x.geometry.computeBoundingBox(); return x.geometry.boundingBox.min.x + x.geometry.boundingBox.max.x; };
        return atlas.atual.pecas.filter((x) => x.userData.lado === 'E' && meio(x) <= meio(atlas.atual.pecas.find((y) => y.userData.id === x.userData.id && y !== x))).map((x) => x.userData.id);
      });
      ok(!trocados.length, `${m}: esquerdo e direito do lado certo ${trocados.join(', ')}`);
      await p.evaluate((x) => document.querySelector(`nav [data-modo=${x}]`).click(), m); await quadro();
      ok(await triangulos() > 1000, `${m}: ${await triangulos()} triângulos na tela, com as camadas da ficha aberta`);
      if (m === 'masculino') await foto('02-masculino');
    }

    await p.reload(); await p.waitForFunction(() => window.atlas?.modo === 'feminino'); await quadro();
    console.log(`      feminino ao abrir: ${await triangulos()} triângulos`);
    const c = await p.locator('#palco').boundingBox();
    const alvo = await p.evaluate(() => {
      const m = atlas.atual.pecas.find((x) => x.userData.id === 'fundo_utero'); m.geometry.computeBoundingSphere();
      const v = m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld).project(atlas.camera), r = document.querySelector('#palco').getBoundingClientRect();
      return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height];
    });
    const antes = await lugar();
    await p.touchscreen.tap(...alvo); await quadro();
    ok(await p.evaluate(() => atlas.escolha?.id) === 'fundo_utero', `tocar no fundo do útero abre a ficha dele (${await p.evaluate(() => atlas.escolha?.id)})`);
    await foto('03-ficha');
    ok(await p.evaluate(() => { const e = document.querySelector('#etiqueta i').getBoundingClientRect(), f = document.querySelector('#ficha').getBoundingClientRect(); return e.bottom <= f.top && e.top > 0; }), 'a estrutura tocada fica visível acima da ficha');
    await p.click('#isolar'); await quadro(); await foto('04-isolar');
    await p.click('#aproximar'); await p.waitForTimeout(200); await foto('05-aproximar');
    ok(await lugar() !== antes, 'aproximar muda a câmera');
    await p.click('#fechar-ficha'); await p.waitForTimeout(200);
    ok(await lugar() === antes, 'fechar a ficha volta ao mesmo ponto de vista');
    await p.touchscreen.tap(c.x + 20, c.y + c.height - 8); await quadro();
    ok(await p.evaluate(() => !atlas.escolha), 'tocar fora não faz nada');

    await p.mouse.move(c.x + 190, c.y + 200); await p.mouse.down(); await p.mouse.move(c.x + 280, c.y + 210, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(400);
    const az = await p.evaluate(() => atlas.giro.getAzimuthalAngle());
    ok(Math.abs(az) > 0.2 && await p.evaluate(() => !atlas.escolha), 'arrastar gira e não abre ficha');
    const saiu = await p.evaluate(() => { const a = atlas.giro.getAzimuthalAngle(); document.querySelector('nav [data-modo=masculino]').click(); return a; });
    await p.waitForFunction(() => atlas.modo === 'masculino' && atlas.atual); await quadro();
    ok(Math.abs(await p.evaluate(() => atlas.giro.getAzimuthalAngle()) - saiu) < 0.01, 'trocar de modelo mantém o ponto de vista');
    await p.click('[data-vista=lado]'); await quadro(); await foto('02-masculino-lado');
    console.log(`      masculino ao abrir: ${await triangulos()} triângulos`);

    await p.click('nav [data-modo=feminino]'); await quadro(); await p.click('[data-vista=frente]'); await quadro();
    await p.click('#camadas button:has-text("Ossos")'); await quadro(); await foto('06-ossos');
    ok(await p.evaluate(() => atlas.atual.pecas.filter((x) => x.userData.id.startsWith('osso')).every((x) => x.visible)), `a camada de ossos aparece, ${await triangulos()} triângulos`);
    await p.click('#camadas button:has-text("Ossos")');
    await p.evaluate(() => atlas.escolher('bexiga_f')); await p.click('#ocultar'); await quadro();
    const bexiga = () => p.evaluate(() => atlas.atual.pecas.find((x) => x.userData.id === 'bexiga_f').visible);
    ok(!await bexiga(), 'ocultar esconde a estrutura');
    await p.click('#mostrar-tudo'); ok(await bexiga(), 'mostrar traz de volta');

    await p.click('#abrir-busca'); await p.fill('#termo', 'epididimo'); await foto('07-busca'); await p.click('#achados button');
    await p.waitForFunction(() => atlas.modo === 'masculino' && atlas.escolha);
    ok(await p.evaluate(() => atlas.escolha.id) === 'epididimo', 'a busca acha “epididimo” sem acento e abre no modelo masculino');
    await quadro(); await foto('08-epididimo'); await p.click('#fechar-ficha');

    await p.click('nav [data-modo=celulas]');
    const n = await p.evaluate(() => atlas.dados.cenas.length);
    for (let i = 0; i < n; i++) {
      const cena = await p.evaluate((x) => atlas.dados.cenas[x], i);
      await p.waitForFunction((t) => document.querySelector('#titulo-cena strong').textContent === t, cena.nome); await quadro();
      await foto(`1${i}-${cena.id}`);
      const dif = await p.evaluate((partes) => { const tem = new Set(atlas.atual.pecas.map((x) => x.userData.id)); return [...partes.filter((x) => !tem.has(x)), ...[...tem].filter((x) => !partes.includes(x)).map((x) => `sobra ${x}`)]; }, cena.partes);
      ok(!dif.length, `${cena.nome}: partes e modelo batem, ${await triangulos()} triângulos ${dif.join(', ')}`);
      const tortas = await p.evaluate(() => atlas.atual.pecas.filter((x) => { const n = x.geometry.attributes.normal, usados = x.geometry.index?.array ?? n.array.keys().take(n.count); for (const k of usados) if (!(Math.hypot(n.getX(k), n.getY(k), n.getZ(k)) > 0.9)) return true; return false; }).map((x) => x.userData.id));
      ok(!tortas.length, `${cena.nome}: superfície sem ponto preto ${[...new Set(tortas)].join(', ')}`);
      const q = await p.locator('#partes button').first(); await q.click(); await quadro();
      ok(await p.evaluate((x) => atlas.escolha?.id === x, cena.partes[0]), `${cena.nome}: tocar no nome da parte abre a ficha`);
      if (i === 1) await foto('19-ficha-celula');
      await p.click('#fechar-ficha');
      if (i < n - 1) await p.click('#proxima');
    }
    // níveis menores: entrar pelo botão, pela roda e pela pinça; sair afastando e pelo caminho
    const nivel = () => p.evaluate(() => atlas.nivel);
    const esperar = (x) => p.waitForFunction((y) => atlas.nivel === y, x).then(quadro);
    const naTela = (id) => p.evaluate((x) => {
      const r = document.querySelector('#palco').getBoundingClientRect();
      for (let y = r.top + 6; y < r.bottom; y += 4) for (let k = r.left + 6; k < r.right; k += 4) { const f = [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].every(([a, b]) => atlas.tocado(k + a, y + b)?.object.userData.id === x); if (f) return [k, y]; }
      return null;
    }, id);
    const cdp = await ctx.newCDPSession(p);
    const pinca = async ([x, y], de, ate) => {
      const dedos = (d) => [{ x, y: y - d, id: 1 }, { x, y: y + d, id: 2 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: dedos(de) });
      for (let i = 1; i <= 14; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: dedos(de + (ate - de) * i / 14) }); await quadro(); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await quadro();
    };
    await p.click('#trilha button:has-text("Espermatozoide")'); await quadro();
    for (const [id, c] of Object.entries(await p.evaluate(() => atlas.dados.niveis))) {
      await p.evaluate((x) => atlas.abrirModo('celulas', { etapaNova: 0, nivelNovo: x }), id); await quadro();
      await foto(`30-${id}`);
      const r = await p.evaluate((partes) => {
        const tem = new Set(atlas.atual.pecas.map((x) => x.userData.id)), ruins = [];
        for (const x of atlas.atual.pecas) { const n = x.geometry.attributes.normal; for (const k of x.geometry.index?.array ?? n.array.keys().take(n.count)) if (!(Math.hypot(n.getX(k), n.getY(k), n.getZ(k)) > 0.9)) { ruins.push(x.userData.id); break; } }
        const semFicha = partes.filter((x) => { atlas.escolher(x); return document.querySelector('#ficha h2').textContent !== atlas.dados.estruturas[x].nome; });
        document.querySelector('#fechar-ficha').click();
        return { dif: [...partes.filter((x) => !tem.has(x)), ...[...tem].filter((x) => !partes.includes(x))], ruins: [...new Set(ruins)], semFicha };
      }, c.partes);
      ok(!r.dif.length && !r.ruins.length && !r.semFicha.length, `${c.nome}: partes, superfície e fichas, ${await triangulos()} triângulos ${JSON.stringify(r)}`);
      const escondidas = [];
      for (const x of c.partes) if (!await p.evaluate((y) => { const q = document.querySelector('#palco').getBoundingClientRect(); for (let v = q.top + 2; v < q.bottom; v += 3) for (let k = q.left + 2; k < q.right; k += 3) if (atlas.tocado(k, v)?.object.userData.id === y) return true; return false; }, x)) escondidas.push(x);
      ok(!escondidas.length, `${c.nome}: todas as partes podem ser tocadas ${escondidas.join(', ')}`);
    }
    await p.click('#trilha button:has-text("Espermatozoide")'); await esperar(null);
    await p.evaluate(() => atlas.escolher('sp_cauda')); await p.click('#entrar'); await esperar('sp_principal');
    ok(await p.evaluate(() => !atlas.escolha), 'o botão Ver por dentro entra na cauda e fecha a ficha');
    await p.click('#caminho button'); await esperar(null);
    ok(await p.isHidden('#caminho'), 'o caminho no alto volta ao espermatozoide');
    const meio = await naTela('sp_intermediaria');
    await pinca(meio, 30, 190);
    ok(await nivel() === 'sp_meio', `a pinça na peça intermediária entra nela, um nível por gesto (${await nivel()})`);
    await pinca(await naTela('mp_mitocondrias'), 30, 190);
    ok(await nivel() === 'mitocondria', `a pinça numa mitocôndria chega ao interior dela (${await nivel()})`);
    await foto('31-mitocondria');
    const palco = await p.locator('#palco').boundingBox(), centro = [palco.x + palco.width / 2, palco.y + palco.height / 2];
    await pinca(centro, 150, 40);
    ok(await nivel() === 'sp_meio', `afastar volta um nível (${await nivel()})`);
    await p.waitForTimeout(350); await p.mouse.move(...centro);
    for (let i = 0; i < 20 && await nivel(); i++) { await p.mouse.wheel(0, 200); await quadro(); }
    ok(await nivel() === null, 'a roda do mouse também volta');
    await p.waitForTimeout(350); await pinca(await naTela('sp_cabeca'), 30, 190);
    ok(await nivel() === null, 'aproximar numa parte sem interior não troca de nível');
    await p.click('#abrir-busca'); await p.fill('#termo', 'cristas'); await p.click('#achados button'); await esperar('mitocondria');
    ok(await p.evaluate(() => atlas.escolha?.id) === 'mi_cristas', 'a busca abre uma parte de dentro da mitocôndria');
    await foto('32-cristas'); await p.click('#fechar-ficha');
    await p.click('#proxima'); await quadro();
    ok(await p.evaluate(() => atlas.nivel === null && document.querySelector('#titulo-cena strong').textContent === atlas.dados.cenas[1].nome), 'próxima etapa sai do nível e vai ao ovócito');
    await p.click('#abrir-sobre'); await foto('20-sobre');
    ok((await p.textContent('#sobre')).includes('BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International'), 'a citação exigida pela licença aparece');
    ok(!erros.length, `sem erro no console ${erros.join(' | ')}`);
  } catch (e) { falhas.push(e.message); console.log('FALHA', e.message, erros.join(' | ')); await foto('erro').catch(() => {}); }
  await b.close(); srv.close();
  console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo passou'); process.exit(falhas.length ? 1 : 0);
});
