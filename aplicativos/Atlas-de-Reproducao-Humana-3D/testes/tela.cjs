// Abre o atlas num navegador real, em tamanho de iPhone, e confere os usos principais.
// Uso: node testes/tela.cjs [pasta para as capturas]. Roda quatro partes ao mesmo tempo: corpo, células, zoom do espermatozoide e zoom do ovócito.
// Uma parte só: PARTE=zoom node testes/tela.cjs
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
if (!process.env.PARTE) {
  const PARTES = ['corpo', 'celulas', 'zoom', 'ovocito'];
  return Promise.all(PARTES.map((PARTE) => new Promise((r) => {
    let t = ''; const f = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, PARTE } });
    f.stdout.on('data', (d) => { t += d; }); f.stderr.on('data', (d) => { t += d; });
    f.on('close', (c) => { console.log(`== ${PARTE}\n${t}`); r(c); });
  }))).then((c) => { console.log(c.some(Boolean) ? 'Há falhas' : 'As quatro partes passaram'); process.exit(c.some(Boolean) ? 1 : 0); });
}
const parte = (x) => process.env.PARTE === x;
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
  p.setDefaultTimeout(60000); // folga para máquina lenta: o desenho aqui é por software
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  const foto = async (n) => saida && p.screenshot({ path: path.join(saida, `${n}.png`) });
  const quadro = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const triangulos = () => p.evaluate(() => atlas.render.info.render.triangles);
  const lugar = () => p.evaluate(() => atlas.camera.position.toArray().map((x) => x.toFixed(3)).join());
  try {
    await p.goto(`http://localhost:${srv.address().port}/`);
    await p.waitForFunction(() => window.atlas?.modo === 'feminino'); await quadro();
    if (parte('corpo')) {
    await foto('01-feminino');
    ok(await p.evaluate(async () => { const i = document.querySelector('link[rel=icon]'); return Boolean(i) && (await fetch(i.href)).ok; }), 'o ícone da página está declarado e existe');
    const faltam = await p.evaluate(() => Object.values(atlas.dados.estruturas).filter((e) => e.camada !== 'celulas' && ['Função', 'Vascularização', 'Inervação', 'Correlação clínica'].some((s) => !e.campos.some((c) => c.titulo === s && c.texto && (c.fontes.length || c.estado)))).map((e) => e.nome));
    ok(!faltam.length, `toda ficha do corpo tem as quatro seções, com fonte ou com o estado declarado ${faltam.join(', ')}`);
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
    ok(await p.evaluate(() => { const a = document.querySelector('.acoes').getBoundingClientRect(), b = document.querySelector('#aproximar').getBoundingClientRect(); return b.height >= 44 && b.bottom <= a.bottom; }), 'os botões da ficha aparecem inteiros');
    await p.click('#isolar'); await quadro(); await foto('04-isolar');
    await p.click('#aproximar'); await p.waitForTimeout(200); await foto('05-aproximar');
    ok(await lugar() !== antes, 'aproximar muda a câmera');
    await p.click('#fechar-ficha'); await p.waitForTimeout(200);
    ok(await lugar() === antes, 'fechar a ficha volta ao mesmo ponto de vista');
    // girar e aproximar com os dedos, de ficha aberta: fechar devolve posição e alvo da câmera
    const cdp = await ctx.newCDPSession(p), vista = () => p.evaluate(() => [...atlas.camera.position.toArray(), ...atlas.giro.target.toArray()]);
    const gesto = async (dedos) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: dedos(0) });
      for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: dedos(i / 8) }); await quadro(); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await quadro();
    };
    const x0 = c.x + c.width / 2, y0 = c.y + 130;
    const GESTOS = { arrasto: [(k) => [{ x: x0 - 60 + 130 * k, y: y0 + 25 * k, id: 1 }]], pinça: [(k) => [{ x: x0 - 40 - 60 * k, y: y0, id: 1 }, { x: x0 + 40 + 60 * k, y: y0 + 20 * k, id: 2 }]] };
    GESTOS['arrasto e pinça'] = [...GESTOS.arrasto, ...GESTOS.pinça];
    for (const [nome, lista] of Object.entries(GESTOS)) for (const como of ['X', 'Esc']) {
      await p.click('[data-vista=frente]'); await p.waitForTimeout(200);
      const v0 = await vista();
      await p.click('#abrir-busca'); await p.fill('#termo', 'fundo do utero'); await p.click('#achados button'); await p.waitForFunction(() => atlas.escolha?.id === 'fundo_utero'); await quadro();
      for (const g of lista) await gesto(g);
      const v1 = await vista(), aberta = await p.evaluate(() => atlas.escolha?.id === 'fundo_utero');
      if (como === 'X') await p.click('#fechar-ficha'); else await p.keyboard.press('Escape');
      await p.waitForTimeout(500);
      const v2 = await vista(), longe = (a, b) => Math.max(Math.hypot(...[0, 1, 2].map((i) => a[i] - b[i])), Math.hypot(...[3, 4, 5].map((i) => a[i] - b[i])));
      ok(aberta && longe(v0, v1) > 0.2 && longe(v0, v2) < 0.002, `${nome} com a ficha aberta, fechar no ${como}: a câmera andou ${longe(v0, v1).toFixed(2)} e voltou a ${longe(v0, v2).toFixed(4)} do início`);
    }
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

    }
    if (parte('celulas')) {
    await p.click('nav [data-modo=celulas]');
    const n = await p.evaluate(() => atlas.dados.cenas.length);
    for (let i = 0; i < n; i++) {
      const cena = await p.evaluate((x) => atlas.dados.cenas[x], i);
      await p.waitForFunction((t) => document.querySelector('#titulo-cena strong').textContent === t, cena.nome); await quadro();
      await foto(`1${i}-${cena.id}`);
      const dif = await p.evaluate((partes) => { const tem = new Set(atlas.atual.pecas.map((x) => x.userData.grupo ?? x.userData.id)); return [...partes.filter((x) => !tem.has(x)), ...[...tem].filter((x) => !partes.includes(x)).map((x) => `sobra ${x}`)]; }, cena.partes);
      ok(!dif.length, `${cena.nome}: partes e modelo batem, ${await triangulos()} triângulos ${dif.join(', ')}`);
      const tortas = await p.evaluate(() => atlas.atual.pecas.filter((x) => { const n = x.geometry.attributes.normal, usados = x.geometry.index?.array ?? n.array.keys().take(n.count); for (const k of usados) if (!(Math.hypot(n.getX(k), n.getY(k), n.getZ(k)) > 0.9)) return true; return false; }).map((x) => x.userData.id));
      ok(!tortas.length, `${cena.nome}: superfície sem ponto preto ${[...new Set(tortas)].join(', ')}`);
      if (i) { // o espermatozoide é um corpo só, com as peças encaixadas
        const v = await p.evaluate(async () => (await import('/testes/volumes.js')).conferir(atlas.atual.pecas));
        ok(v.pares > 5 && !v.ruins.length, `${cena.nome}: nenhum volume atravessa outro, ${v.pares} pares${v.corpusculos ? `, corpúsculos polares de ${v.corpusculos.map((x) => x.join(' a ')).join(' e de ')} (zona a partir de 0,88)` : ''} ${v.ruins.join('; ')}`);
      }
      const q = await p.locator('#partes button').first(); await q.click(); await quadro();
      ok(await p.evaluate((x) => atlas.escolha?.id === x, cena.partes[0]), `${cena.nome}: tocar no nome da parte abre a ficha`);
      if (i === 1) await foto('19-ficha-celula');
      await p.click('#fechar-ficha');
      if (i < n - 1) await p.click('#proxima');
    }
    }
    if (parte('zoom') || parte('ovocito')) {
    await p.click('nav [data-modo=celulas]'); await quadro();
    // zoom contínuo dentro do espermatozoide: a mesma imagem, do todo até o interior da mitocôndria
    const nivel = () => p.evaluate(() => atlas.nivel);
    const esperar = (x) => p.waitForFunction((y) => atlas.nivel === y, x).then(quadro);
    const dist = () => p.evaluate(() => atlas.camera.position.distanceTo(atlas.giro.target));
    const naTela = (ids, folga = 3) => p.evaluate(([x, folga]) => { // um ponto bem dentro da parte, o mais perto do meio do palco
      const r = document.querySelector('#palco').getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.55; let m = null, d = 1e9;
      for (let y = r.top + 6; y < r.bottom; y += 6) for (let k = r.left + 6; k < r.right; k += 6) {
        const q = Math.hypot(k - cx, y - cy); if (q >= d) continue;
        if ([[0, 0], [folga, 0], [-folga, 0]].every(([a, b]) => { const u = atlas.tocado(k + a, y + b)?.object.userData; return u && (x.includes(u.id) || x.includes(u.grupo)); })) { d = q; m = [k, y]; }
      }
      return m;
    }, [ids, folga]);
    const cdp = await ctx.newCDPSession(p);
    const niveis = [];
    const pinca = async ([x, y], de, ate) => {
      const dedos = (d) => [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }], passos = [];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: dedos(de) });
      for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: dedos(de * (ate / de) ** (i / 12)) }); await quadro(); passos.push(await dist()); niveis.push(await nivel()); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await quadro(); return passos;
    };
    const ET = parte('zoom') ? 0 : 1, raiz = await p.evaluate((i) => atlas.dados.cenas[i].id, ET);
    await p.evaluate((e) => atlas.abrirModo('celulas', { etapaNova: e }), ET); await quadro();
    const grupo = await p.evaluate(() => atlas.atual.grupo.uuid), mesma = () => p.evaluate((x) => atlas.atual.grupo.uuid === x, grupo);
    const niveisDela = (await p.evaluate((x) => { const n = atlas.dados.niveis, sobe = (k) => (n[k] ? sobe(n[k].pai) : k); return Object.entries(n).filter(([k]) => sobe(k) === x); }, raiz));
    for (const [id, c] of niveisDela) {
      await p.evaluate(([x, e]) => atlas.abrirModo('celulas', { etapaNova: e, nivelNovo: x }), [id, ET]); await esperar(id); await quadro();
      await foto(`30-${id}`);
      const r = await p.evaluate((partes) => {
        const vivas = atlas.atual.pecas.filter((x) => !x.userData.fora), tem = new Set(vivas.map((x) => x.userData.id)), ruins = [];
        for (const x of vivas) { const n = x.geometry.attributes.normal; for (const k of x.geometry.index?.array ?? n.array.keys().take(n.count)) if (!(Math.hypot(n.getX(k), n.getY(k), n.getZ(k)) > 0.5)) { ruins.push(x.userData.id); break; } }
        return { falta: partes.filter((x) => !tem.has(x)), ruins: [...new Set(ruins)] };
      }, c.partes);
      ok(!r.falta.length && !r.ruins.length, `${c.nome}: partes e superfície, ${await triangulos()} triângulos ${JSON.stringify(r)}`);
      const ruins = [];
      for (const x of c.partes) {
        await p.click(`#partes button[data-chave=${x}]`); await quadro(); await quadro();
        if (!await p.evaluate((y) => { const e = document.querySelector('#etiqueta i').getBoundingClientRect(), f = document.querySelector('#ficha').getBoundingClientRect(), t = document.querySelector('#palco').getBoundingClientRect(); return document.querySelector('#ficha h2').textContent === atlas.dados.estruturas[y].nome && e.top >= t.top && e.bottom <= f.top && e.left >= 0 && e.right <= innerWidth; }, x)) ruins.push(x);
        await p.click('#fechar-ficha'); await quadro(); await quadro();
      }
      ok(!ruins.length, `${c.nome}: cada parte abre a ficha e fica visível acima dela ${ruins.join(', ')}`);
    }
    if (parte('zoom')) {
    await p.click('#caminho button'); await esperar(null);
    ok(await p.isHidden('#caminho'), 'o caminho no alto volta ao espermatozoide inteiro');
    const longe = await dist();
    await p.evaluate(() => atlas.escolher('sp_cauda')); await p.click('#entrar'); await esperar('sp_principal');
    ok(await p.evaluate(() => !atlas.escolha) && await mesma(), 'o botão Ver por dentro leva à cauda, na mesma imagem');
    await p.click('#caminho button'); await esperar(null);
    const toque = await naTela(['sp_intermediaria']), passos = [];
    await p.touchscreen.tap(...toque); await quadro();
    ok(await p.evaluate(() => atlas.escolha?.id) === 'sp_intermediaria', 'de longe, tocar na bainha escolhe a peça intermediária inteira');
    await p.click('#fechar-ficha'); await quadro();
    const vistos = [];
    for (let i = 0; i < 6 && await nivel() !== 'mitocondria'; i++) { const a = await naTela(i ? ['mp_mitocondrias'] : ['sp_intermediaria']); passos.push(...await pinca(a, 45, 150)); await quadro(); vistos.push(await nivel()); await foto(`31-pinca-${i}`); }
    ok(niveis.includes('sp_meio') && vistos.at(-1) === 'mitocondria' && await mesma(), `a pinça vai do todo à mitocôndria na mesma imagem, em ${vistos.length} gestos`);
    ok(passos.every((x, i) => !i || (x <= passos[i - 1] * 1.03 && x >= passos[i - 1] * 0.55)), 'a distância diminui aos poucos, sem salto');
    ok(await naTela(['mi_cristas']) !== null, 'o interior da mitocôndria aparece na tela');
    const palco = await p.locator('#palco').boundingBox(), centro = [palco.x + palco.width / 2, palco.y + palco.height / 2];
    for (let i = 0; i < 6 && await nivel(); i++) await pinca(centro, 170, 40);
    await pinca(centro, 170, 40);
    ok(await nivel() === null && await p.evaluate(() => atlas.giro.target.length()) < 0.05, 'afastar fecha tudo e devolve o espermatozoide ao centro');
    await p.click('#caminho button', { timeout: 500 }).catch(() => {});
    await p.evaluate(() => atlas.abrirModo('celulas', { etapaNova: 0 })); await quadro(); await quadro();
    ok(Math.abs(await dist() - longe) < 0.05, 'tocar em Espermatozoide volta ao enquadramento inicial');
    await p.waitForTimeout(300); const alvoCauda = await naTela(['sp_cauda']); await p.mouse.move(...alvoCauda);
    for (let i = 0; i < 60 && await nivel() !== 'sp_principal'; i++) { await p.mouse.wheel(0, -160); await quadro(); }
    ok(await nivel() === 'sp_principal' && await naTela(['ax_pares', 'ax_dineina']) !== null, 'a roda do mouse na cauda mostra os microtúbulos');
    await foto('32-cauda-roda');
    await p.click('#abrir-busca'); await p.fill('#termo', 'cristas'); await p.click('#achados button'); await p.waitForFunction(() => atlas.escolha); await quadro(); await quadro();
    ok(await p.evaluate(() => atlas.escolha.id) === 'mi_cristas' && await nivel() === 'mitocondria', 'a busca viaja até as cristas da mitocôndria');
    await foto('32-cristas'); await p.click('#fechar-ficha');
    await p.click('#proxima'); await quadro();
    ok(await p.evaluate(() => atlas.nivel === null && document.querySelector('#titulo-cena strong').textContent === atlas.dados.cenas[1].nome), 'próxima etapa vai ao ovócito');
    }
    if (parte('ovocito')) {
      await p.click('#caminho button'); await esperar(null);
      const longe = await dist(), palco = await p.locator('#palco').boundingBox(), centro = [palco.x + palco.width / 2, palco.y + palco.height / 2];
      ok(await p.evaluate(() => atlas.atual.pecas.filter((m) => ['ov_mitocondrias', 'mi_cristas', 'ov_microvilos'].includes(m.userData.id)).every((m) => m.userData.fora)), 'de longe, o interior fica guardado');
      await foto('40-ovocito');
      for (const [chave, onde] of [['ov_fuso', 'ov_fuso_perto'], ['ov_citoplasma', 'ov_interior']]) {
        await p.evaluate((x) => atlas.escolher(x), chave); await p.click('#entrar'); await esperar(onde);
        ok(await p.evaluate(() => !atlas.escolha) && await mesma(), `Ver por dentro leva a ${onde}, na mesma imagem`);
        await p.click('#caminho button'); await esperar(null);
      }
      // pinça a partir do ovócito fechado; depois sempre sobre uma mitocôndria
      const passos = [], g = await p.evaluate(() => { const r = document.querySelector('#palco').getBoundingClientRect(), v = atlas.giro.target.clone().project(atlas.camera); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; });
      let gestos = 0; niveis.length = 0;
      for (; gestos < 10 && await nivel() !== 'ov_mito'; gestos++) { const a = await nivel() ? await naTela(['ov_mitocondrias'], 1) : g; passos.push(...await pinca(a ?? centro, 45, 150)); await quadro(); await foto(`41-ovocito-pinca-${gestos}`); }
      ok(niveis.includes('ov_interior') && await nivel() === 'ov_mito' && await mesma(), `a pinça vai do ovócito inteiro à mitocôndria na mesma imagem, em ${gestos} gestos`);
      ok(passos.every((x, i) => !i || x <= passos[i - 1] * 1.06), 'a distância só diminui');
      ok(await naTela(['mi_cristas', 'mi_matriz', 'mi_interna']) !== null, 'o interior da mitocôndria aparece na tela');
      for (let i = 0; i < 9 && await dist() < longe * 0.9; i++) await pinca(centro, 170, 40);
      ok(await nivel() === null && await p.evaluate(() => atlas.giro.target.length()) < 0.05 && await p.evaluate(() => atlas.atual.pecas.filter((m) => m.userData.id === 'ov_mitocondrias').every((m) => m.userData.fora)), 'afastar fecha tudo e devolve o ovócito ao centro');
      await p.click('#abrir-busca'); await p.fill('#termo', 'cristas'); await p.click('#achados button'); await p.waitForFunction(() => atlas.escolha); await quadro(); await quadro();
      ok(await p.evaluate(() => atlas.escolha.id) === 'mi_cristas' && await nivel() === 'ov_mito' && await mesma(), 'a busca acha as cristas na mitocôndria do próprio ovócito');
      await p.click('#fechar-ficha');
      await p.click('#abrir-busca'); await p.fill('#termo', 'axonema'); await p.click('#achados button'); await p.waitForFunction(() => atlas.escolha); await quadro();
      ok(await p.evaluate(() => atlas.escolha.id) === 'mp_axonema' && await nivel() === 'sp_meio', 'a busca vai do ovócito ao interior do espermatozoide');
      await p.click('#fechar-ficha'); await quadro();
      // de todos os lados, aproximar abre o corte de frente para a câmera
      await p.evaluate(() => atlas.abrirModo('celulas', { etapaNova: 1 })); await quadro();
      for (const [x, y, z] of [[1, 0.1, 0], [0, 0.1, -1], [-1, 0.1, 0.2]]) {
        await p.evaluate(() => atlas.abrirModo('celulas', { etapaNova: 1 })); await quadro();
        await p.evaluate(([x, y, z]) => atlas.camera.position.set(x, y, z).normalize().multiplyScalar(2.8), [x, y, z]); await quadro(); await quadro();
        ok(await naTela(['ov_citoplasma', 'ov_mitocondrias']) !== null && await p.evaluate(() => atlas.atual.pecas.some((m) => m.userData.id === 'ov_mitocondrias' && !m.userData.fora)), `o corte abre de frente para a câmera em ${[x, y, z]}`);
        await foto(`42-lado-${x}`);
      }
    }
    }
    await p.click('#abrir-sobre'); await foto('20-sobre');
    ok((await p.textContent('#sobre')).includes('BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International'), 'a citação exigida pela licença aparece');
    ok(!erros.length, `sem erro no console ${erros.join(' | ')}`);
  } catch (e) { falhas.push(e.message); console.log('FALHA', e.message, erros.join(' | ')); await foto('erro').catch(() => {}); }
  await b.close(); srv.close();
  console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo passou'); process.exit(falhas.length ? 1 : 0);
});
