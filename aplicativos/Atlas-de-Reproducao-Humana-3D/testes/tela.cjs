// Abre o atlas num navegador real, em tamanho de iPhone, e confere os usos principais.
// Uso: node testes/tela.cjs [pasta para as capturas]. Roda doze partes ao mesmo tempo: sem internet, corpo, corte masculino, corte feminino, mergulho, isolamento do espermatozoide, formação, filme, células, zoom do espermatozoide, zoom do ovócito e nave.
// Uma parte só: PARTE=zoom node testes/tela.cjs
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
if (!process.env.PARTE) {
  const PARTES = ['sem-internet', 'corpo', 'corte-m', 'corte-f', 'mergulho', 'isolar', 'formacao', 'filme', 'celulas', 'zoom', 'ovocito', 'nave'];
  return Promise.all(PARTES.map((PARTE) => new Promise((r) => {
    let t = ''; const f = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, PARTE } });
    f.stdout.on('data', (d) => { t += d; }); f.stderr.on('data', (d) => { t += d; });
    f.on('close', (c) => { console.log(`== ${PARTE}\n${t}`); r(c); });
  }))).then((c) => { console.log(c.some(Boolean) ? 'Há falhas' : 'As doze partes passaram'); process.exit(c.some(Boolean) ? 1 : 0); });
}
const parte = (x) => process.env.PARTE === x;
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '..'), saida = process.argv[2];
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const falhas = [];
const ok = (c, t) => { console.log(`${c ? 'ok   ' : 'FALHA'} ${t}`); if (!c) falhas.push(t); };

const srv = http.createServer((q, s) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
  s.setHeader('content-type', TIPOS[path.extname(f)] || 'text/plain'); fs.createReadStream(f).pipe(s);
}).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const { defaultBrowserType, ...iphone } = devices['iPhone 14'];
  const ctx = await b.newContext({ ...iphone, reducedMotion: 'reduce', serviceWorkers: parte('sem-internet') ? 'allow' : 'block' }), p = await ctx.newPage(), erros = [];
  p.setDefaultTimeout(60000); // folga para máquina lenta: o desenho aqui é por software
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  const foto = async (n) => saida && p.screenshot({ path: path.join(saida, `${n}.png`) });
  const quadro = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const triangulos = () => p.evaluate(() => atlas.render.info.render.triangles);
  const lugar = () => p.evaluate(() => atlas.camera.position.toArray().map((x) => x.toFixed(3)).join());
  try {
    if (parte('sem-internet')) {
      const url = `http://localhost:${srv.address().port}/`;
      const abriu = () => p.waitForFunction(() => window.atlas?.modo === 'inicio' && atlas.atual);
      // Tudo o que o aplicativo tem tem de estar na lista guardada.
      const lista = [...fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8').match(/ARQUIVOS = \[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      const devem = ['src', 'dados', 'modelos', 'bibliotecas'].flatMap((d) => fs.readdirSync(path.join(raiz, d), { recursive: true }).map((f) => `${d}/${f}`)).filter((f) => /\.(js|css|json|glb)$/.test(f));
      const falta = devem.filter((f) => !lista.includes(f)), sobra = lista.filter((f) => !fs.existsSync(path.join(raiz, f)));
      ok(!falta.length && !sobra.length, `a lista guardada está completa ${[...falta, ...sobra].join(', ')}`);
      await p.goto(url); await abriu();
      await p.evaluate(() => navigator.serviceWorker.ready);
      srv.close(); srv.closeAllConnections(); // sem servidor é sem rede, inclusive para o que guarda os arquivos
      await p.reload(); await abriu();
      ok(true, 'sem rede, o atlas abre de novo');
      for (const a of ['feminino', 'masculino']) {
        await p.evaluate((x) => [...document.querySelectorAll(`[data-aba=${x}]`)].find((b) => b.offsetParent).click(), a);
        await p.waitForFunction((x) => atlas.modo === x && atlas.atual, a);
        ok(true, `sem rede, abre o ${a}`);
      }
      await p.click('#ver-formacao');
      await p.waitForFunction(() => !document.querySelector('#aviso').textContent);
      ok(await p.evaluate(() => !!atlas.atual), 'sem rede, abre a formação no embrião');
      ok(!erros.length, `sem erro no console ${erros.join(' | ')}`);
      // Aparelho sem 3D e fichas que não chegam: a tela diz o que houve.
      const srv2 = http.createServer((q, s) => {
        const f = path.join(raiz, q.url.split('?')[0].replace(/\/$/, '/index.html'));
        if (!f.startsWith(raiz) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
        s.setHeader('content-type', TIPOS[path.extname(f)] || 'text/plain'); fs.createReadStream(f).pipe(s);
      });
      await new Promise((r) => srv2.listen(0, r));
      for (const [nome, preparar, texto] of [
        ['sem 3D', (q) => q.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; }), 'não abriu o 3D'],
        ['sem as fichas', (q) => q.route('**/fichas.json', (r) => r.abort()), 'As fichas não carregaram'],
      ]) {
        const c = await b.newContext({ ...iphone, serviceWorkers: 'block' }), q = await c.newPage();
        await preparar(q); await q.goto(`http://localhost:${srv2.address().port}/`);
        await q.waitForFunction((t) => document.querySelector('#aviso').textContent.includes(t), texto);
        ok(await q.isVisible('#aviso'), `${nome}: ${await q.textContent('#aviso')}`);
        await c.close();
      }
      srv2.close();
    } else {
    await p.goto(`http://localhost:${srv.address().port}/`);
    await p.waitForFunction(() => window.atlas?.modo === 'inicio' && atlas.atual); await quadro();
    const aba = (a) => p.evaluate((x) => [...document.querySelectorAll(`[data-aba=${x}]`)].find((b) => b.offsetParent).click(), a);
    const I = await p.evaluate(() => Object.fromEntries(atlas.dados.cenas.map((c, i) => [c.id, i]))); // posição de cada cena
    // tudo à vista na barra de baixo: nada rola para o lado, nenhum nome cortado
    const barra = () => p.evaluate(() => {
      const ruins = [], f = document.querySelector('footer').getBoundingClientRect();
      for (const x of document.querySelectorAll('#camadas, #partes, #etapas')) if (x.offsetParent && x.scrollWidth > x.clientWidth) ruins.push(`${x.id} rola`);
      for (const b of document.querySelectorAll('footer button')) {
        if (!b.offsetParent) continue;
        const r = b.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(b);
        const c = t.getBoundingClientRect(), so = b.closest('#etapas:not(.nomes)'); // só o desenho: o nome da etapa aberta fica no título
        if (r.left < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight || r.height < (b.parentNode.id === 'partes' ? 40 : 44) || r.width < (b.dataset.etapa ? 34 : 44) || (!so && (c.width > r.width + 0.5 || c.height > r.height + 0.5))) ruins.push(`${b.textContent} ${r.width | 0}x${r.height | 0}`);
      }
      return { ruins, parte: f.height / innerHeight };
    });
    if (parte('corpo')) {
    await foto('00-inicio');
    ok(await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme.includes('light') && getComputedStyle(document.body).backgroundColor === 'rgb(247, 228, 221)' && !atlas.atual.grupo.parent.background), 'o fundo é o claro da identidade, e o 3D é transparente');
    ok(await p.evaluate(() => [...document.querySelectorAll('.portas button')].map((x) => x.textContent).join()) === 'Feminino,Masculino', 'a tela inicial tem duas entradas: Feminino e Masculino');
    ok(!/Células e embrião/.test(await p.evaluate(() => [...document.querySelectorAll('button, h2, h3')].map((x) => x.textContent).join())), 'o nome Células e embrião saiu dos botões e títulos');
    { // a abertura: a imagem cabe entre o nome e as entradas, de pé e deitado
      const medir = () => p.evaluate(async () => {
        await document.fonts.ready;
        const i = document.querySelector('#inicio img'); await i.decode();
        const r = i.getBoundingClientRect(), l = document.querySelector('.lema').getBoundingClientRect(), pt = document.querySelector('.portas').getBoundingClientRect();
        return { ok: r.width > 120 && r.height > 120 && (r.left >= pt.right - 1 || (r.top >= l.bottom - 1 && r.bottom <= pt.top + 1)), letras: document.fonts.check('600 20px Fraunces') && document.fonts.check('400 15px Sora') };
      });
      const de_pe = p.viewportSize(), m = await medir();
      ok(m.ok && m.letras, 'na tela inicial, a imagem fica entre o nome e as entradas, com as letras da identidade');
      await p.setViewportSize({ width: 750, height: 340 }); await p.waitForTimeout(400);
      ok((await medir()).ok, 'deitado, a imagem fica ao lado do nome e das entradas');
      await p.setViewportSize(de_pe); await p.waitForTimeout(400);
    }
    await p.click('#abrir-ajuda'); ok((await p.textContent('#ajuda')).includes('Frear'), 'Como usar explica os gestos e a nave'); await foto('00-ajuda'); await p.click('#ajuda .icone');
    ok(await p.evaluate(() => [...document.querySelectorAll('#inicio button')].every((x) => x.offsetHeight >= 44 && x.offsetWidth >= 44)), 'botões da tela inicial com 44 px ou mais');
    await aba('feminino'); await p.waitForFunction(() => atlas.modo === 'feminino' && atlas.atual); await quadro();
    ok(await p.isHidden('#entrar-nave') && await p.isHidden('#nave'), 'a nave não aparece no macroscópico');
    ok(await p.evaluate(() => document.querySelector('#faixa').offsetHeight) <= 46 && await p.evaluate(() => !document.querySelector('#vistas') && ![...document.querySelectorAll('button')].some((x) => /^(Frente|Lado|Trás)$/.test(x.textContent))), 'uma faixa só no alto, sem cabeçalho e sem Frente, Lado e Trás');
    { const r = await barra(); ok(!r.ruins.length, `as camadas aparecem todas de uma vez, em ${(r.parte * 100).toFixed(0)}% da altura ${r.ruins.join('; ')}`); }
    await foto('01-feminino');
    ok(await p.evaluate(async () => { const i = document.querySelector('link[rel=icon]'); return Boolean(i) && (await fetch(i.href)).ok; }), 'o ícone da página está declarado e existe');
    const faltam = await p.evaluate(() => Object.values(atlas.dados.estruturas).filter((e) => e.camada !== 'celulas' && ['Função', 'Vascularização', 'Inervação', 'Correlação clínica'].some((s) => !e.campos.some((c) => c.titulo === s && c.texto && (c.fontes.length || c.estado)))).map((e) => e.nome));
    ok(!faltam.length, `toda ficha do corpo tem as quatro seções, com fonte ou com o estado declarado ${faltam.join(', ')}`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nada passa da largura da tela');
    const alvos = await p.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.offsetParent && (x.offsetHeight < 44 || x.offsetWidth < 44)).map((x) => x.textContent || x.ariaLabel));
    ok(!alvos.length, `botões com 44 px ou mais ${alvos.join(', ')}`);

    for (const m of ['feminino', 'masculino']) {
      await aba(m); await p.waitForFunction((x) => atlas.modo === x && atlas.atual, m); await quadro();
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
      await aba(m); await quadro();
      ok(await triangulos() > 1000, `${m}: ${await triangulos()} triângulos na tela, com as camadas da ficha aberta`);
      if (m === 'masculino') await foto('02-masculino');
    }

    await p.reload(); await p.waitForFunction(() => window.atlas?.modo === 'inicio' && atlas.atual); await aba('feminino'); await p.waitForFunction(() => atlas.modo === 'feminino' && atlas.atual); await quadro();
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
      await aba('feminino'); await p.waitForTimeout(200);
      const v0 = await vista();
      await p.click('#abrir-busca'); await p.fill('#termo', 'fundo do utero'); await p.click('#achados button'); await p.waitForFunction(() => atlas.escolha?.id === 'fundo_utero'); await quadro();
      for (const g of lista) await gesto(g);
      const v1 = await vista(), aberta = await p.evaluate(() => atlas.escolha?.id === 'fundo_utero');
      if (como === 'X') await p.click('#fechar-ficha'); else await p.keyboard.press('Escape');
      await p.waitForTimeout(500);
      const v2 = await vista(), longe = (a, b) => Math.max(Math.hypot(...[0, 1, 2].map((i) => a[i] - b[i])), Math.hypot(...[3, 4, 5].map((i) => a[i] - b[i])));
      ok(aberta && longe(v0, v1) > 0.2 && longe(v0, v2) < 0.002, `${nome} com a ficha aberta, fechar no ${como}: a câmera andou ${longe(v0, v1).toFixed(2)} e voltou a ${longe(v0, v2).toFixed(4)} do início`);
    }
    await p.touchscreen.tap(c.x + 8, c.y + c.height / 2); await quadro(); // canto vazio: embaixo agora fica o botão Partes
    ok(await p.evaluate(() => !atlas.escolha), 'tocar fora não faz nada');

    await p.mouse.move(c.x + 190, c.y + 200); await p.mouse.down(); await p.mouse.move(c.x + 280, c.y + 210, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(400);
    const az = await p.evaluate(() => atlas.giro.getAzimuthalAngle());
    ok(Math.abs(az) > 0.2 && await p.evaluate(() => !atlas.escolha), 'arrastar gira e não abre ficha');
    const saiu = await p.evaluate(() => { const a = atlas.giro.getAzimuthalAngle(); document.querySelector('nav [data-aba=masculino]').click(); return a; });
    await p.waitForFunction(() => atlas.modo === 'masculino' && atlas.atual); await quadro();
    ok(Math.abs(await p.evaluate(() => atlas.giro.getAzimuthalAngle()) - saiu) < 0.01, 'trocar de modelo mantém o ponto de vista');
    await p.evaluate(() => { const d = atlas.camera.position.length(); atlas.camera.position.set(d, 0.08 * d, 0); }); await quadro(); await foto('02-masculino-lado');
    await aba('masculino'); await p.waitForTimeout(200);
    ok(Math.abs(await p.evaluate(() => atlas.giro.getAzimuthalAngle())) < 0.01, 'tocar de novo na aba aberta volta ao enquadramento de frente');
    console.log(`      masculino ao abrir: ${await triangulos()} triângulos`);

    await aba('feminino'); await quadro();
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
    if (parte('corte-m') || parte('corte-f')) {
      const pronto = () => p.waitForFunction(() => atlas.nomes.length && !document.querySelector('#nomes').hidden && !atlas.voando).then(quadro);
      // o que não pode faltar em cada corte
      const ESPERA = {
        'masculino lado': ['bexiga_m', 'prostata', 'reto_m', 'pele_penis', 'corpo_esponjoso', 'corpo_cavernoso', 'testiculo', 'epididimo', 'uretra', 'ducto_deferente', 'esfincter_anal_m'],
        'masculino frente': ['testiculo', 'epididimo', 'escroto', 'bexiga_m', 'ducto_deferente', 'corpo_cavernoso'],
        'feminino lado': ['corpo_utero', 'fundo_utero', 'colo_utero', 'vagina', 'bexiga_f', 'uretra_f', 'reto_f', 'canal_anal_f'],
        'feminino frente': ['corpo_utero', 'bexiga_f', 'ovario', 'vagina'],
      };
      for (const m of [parte('corte-m') ? 'masculino' : 'feminino']) {
        await p.evaluate((x) => atlas.abrirModo(x), m); await p.waitForFunction((x) => atlas.modo === x && atlas.atual && !atlas.voando, m); await quadro();
        const camadas = () => p.evaluate(() => [...document.querySelectorAll('#camadas [aria-pressed=true]')].map((x) => x.textContent).join()), antes = await camadas();
        ok(await p.isVisible('#cortes') && await p.isHidden('#nomes') && await p.isHidden('#fundo'), `${m}: abre inteiro, com a barra Inteiro, Cortes e Formação`);
        // pele transparente: o toque passa por ela e chega ao órgão
        await p.click('#camadas button:has-text("Pele")'); await quadro(); await foto(`70-${m}-pele`);
        ok(await p.evaluate(() => { const x = atlas.atual.pecas.find((y) => ['prostata', 'corpo_utero'].includes(y.userData.id)), r = document.querySelector('#palco').getBoundingClientRect(); x.geometry.computeBoundingBox(); const v = x.geometry.boundingBox.getCenter(x.position.clone()).applyMatrix4(x.matrixWorld).project(atlas.camera); const t = atlas.tocado(r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height); return t && !t.object.userData.id.startsWith('pele'); }), `${m}: com a pele ligada, o toque chega ao órgão de dentro`);
        await p.click('#camadas button:has-text("Pele")');
        for (const tela of [iphone.viewport, { width: 750, height: 340 }, { width: 1280, height: 800 }]) {
          await p.setViewportSize(tela);
          for (const c of ['lado', 'frente']) {
            await p.evaluate(() => atlas.cortar(null)); await p.click('[data-campo=cortes]'); await pronto(); await p.click(`[data-corte=${c}]`); await pronto(); await p.waitForTimeout(350); await foto(`71-${m}-${c}-${tela.width}`);
            const r = await p.evaluate(() => {
              const t = document.querySelector('#palco').getBoundingClientRect(), ruins = [], cruza = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
              const b = [...document.querySelectorAll('#nomes button')].map((x) => ({ id: x.dataset.nome, r: x.getBoundingClientRect(), s: x.firstChild.getBoundingClientRect() })), fixos = ['#cortes', '#ocultar-nomes', '#fundo', 'footer'].map((x) => document.querySelector(x).getBoundingClientRect());
              for (const x of b) {
                if (x.r.height < 43.9 || x.r.left < t.left || x.r.right > t.right || x.s.top < t.top || x.s.bottom > t.bottom || x.s.width > x.r.width + 1) ruins.push(`${x.id} fora`);
                for (const y of b) if (x !== y && cruza(x.r, y.r)) ruins.push(`${x.id} sobre ${y.id}`);
                if (fixos.some((f) => cruza(x.s, f))) ruins.push(`${x.id} sobre um botão`);
              }
              for (const n of atlas.nomes.filter((x) => !/^(pele_penis|escroto)$/.test(x.id))) { // a linha termina mesmo na estrutura que o nome diz
                const v = n.ponto.clone().project(atlas.camera), h = atlas.tocado(t.left + (v.x + 1) / 2 * t.width, t.top + (1 - v.y) / 2 * t.height);
                if (h?.object.userData.id !== n.id) ruins.push(`${n.id} aponta para ${h?.object.userData.id}`);
              }
              return { ids: b.map((x) => x.id), ruins, tri: atlas.render.info.render.triangles };
            });
            const falta = tela === iphone.viewport ? ESPERA[`${m} ${c}`].filter((x) => !r.ids.includes(x)) : [];
            ok(!falta.length && !r.ruins.length && r.ids.length >= 8 && r.tri < 130000, `${m}, corte de ${c}, ${tela.width}x${tela.height}: ${r.ids.length} nomes, ${r.tri} triângulos ${falta.length ? `falta ${falta}; ` : ''}${r.ruins.join('; ')}`);
          }
        }
        await p.setViewportSize(iphone.viewport);
        await p.click('[data-campo=cortes]'); await p.click('[data-corte=lado]'); await pronto();
        { const r = await barra(); ok(!r.ruins.length, `${m}: camadas inteiras na barra ${r.ruins.join('; ')}`); }
        const v0 = await lugar(), um = m === 'masculino' ? 'prostata' : 'corpo_utero';
        await p.click(`[data-nome=${um}]`); await quadro(); await foto(`72-${m}-ficha`);
        ok(await p.evaluate((x) => atlas.escolha?.id === x && document.querySelector('#nomes').hidden, um), `${m}: tocar no nome abre a ficha`);
        { // isolar desbota também a face cortada: em volta quase some, a parte isolada continua inteira
          const conta = () => p.evaluate(() => { const c = atlas.atual.fatia.face.material.map.image, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let cheios = 0, fracos = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) cheios++; else if (d[i] > 5 && d[i] < 40) fracos++; return { cheios, fracos }; });
          const a = await conta(); await p.click('#isolar'); await quadro(); await quadro(); await foto(`72-${m}-isolada`);
          const b = await conta(); await p.click('#isolar'); await quadro(); await quadro(); const c = await conta();
          ok(b.cheios > 500 && b.cheios < a.cheios * 0.5 && b.fracos > a.cheios * 0.3, `${m}: isolar no corte desbota as outras partes da face (${a.cheios} pontos cheios, depois ${b.cheios}, com ${b.fracos} desbotados)`);
          ok(Math.abs(c.cheios - a.cheios) < a.cheios * 0.02 && c.fracos < a.cheios * 0.02, /* a folga é da suavização das bordas, que muda depois da primeira leitura */ `${m}: desligar Isolar devolve a face inteira (${a.cheios} e ${c.cheios}; ${a.fracos} e ${c.fracos})`);
        }
        await p.click('#fechar-ficha'); await pronto(); ok(await lugar() === v0, `${m}: fechar a ficha volta ao corte`);
        const x0 = await p.evaluate(() => atlas.atual.fatia.valor), n0 = await p.evaluate(() => atlas.nomes.map((x) => x.id).join());
        await p.fill('#fundo input', '250'); await p.waitForTimeout(500); await foto(`73-${m}-mover`);
        ok(await p.evaluate(() => atlas.atual.fatia.valor) < x0 && await p.evaluate(() => atlas.nomes.length > 0) && await p.evaluate(() => atlas.nomes.map((x) => x.id).join()) !== n0, `${m}: a barra move o corte e os nomes acompanham`);
        // a face cortada é desenhada, e a pele fica transparente
        { const r = await p.evaluate(() => ({ face: atlas.atual.fatia.face.visible, pele: atlas.atual.pecas.filter((x) => x.userData.id.startsWith('pele')).every((x) => x.material === x.userData.vidro) })); ok(r.face && r.pele, `${m}: o corte desenha a face cortada e a pele fica transparente`); }
        { await p.click('#ocultar-nomes'); await p.waitForTimeout(400); const some = await p.isHidden('#nomes'); await foto(`75-${m}-sem-nomes`); await p.click('#ocultar-nomes'); await pronto(); ok(some && await p.isVisible('#nomes'), `${m}: Ocultar nomes limpa a imagem e Mostrar nomes traz de volta`); }
        const outro = m === 'masculino' ? 'feminino' : 'masculino';
        await p.click(`nav [data-aba=${outro}]`); await p.waitForFunction((x) => atlas.modo === x && atlas.atual, outro); await pronto();
        ok(await p.evaluate(() => atlas.corte === 'lado' && atlas.atual.corte === 'lado'), `${m}: trocar de aba mantém o corte`);
        await p.click(`nav [data-aba=${m}]`); await p.waitForFunction((x) => atlas.modo === x && atlas.atual, m); await pronto();
        await p.evaluate(() => atlas.escolher(atlas.atual.pecas.find((x) => /^(testiculo|ovario)-E$/.test(x.userData.chave)).userData.chave)); await quadro();
        ok(await p.evaluate(() => atlas.corte === null && Boolean(atlas.escolha)), `${m}: escolher uma peça que o corte tirou volta ao corpo inteiro`);
        await p.click('#fechar-ficha'); await quadro();
        ok(await camadas() === antes && await p.isHidden('#nomes') && await p.evaluate(() => atlas.atual.pecas.every((x) => !x.material.clippingPlanes)), `${m}: voltar ao inteiro devolve as camadas de antes`);
      }
    }
    if (parte('mergulho')) {
      // cada órgão com cena própria tem uma marca, que entra no microscópio e volta pelo nome do órgão
      const lugares = await p.evaluate(() => Object.entries(atlas.dados.lugares)), chegou = (m) => p.waitForFunction((x) => atlas.modo === x && atlas.atual && !atlas.voando, m).then(quadro);
      for (const tela of [p.viewportSize(), { width: 750, height: 340 }, { width: 1280, height: 800 }]) {
        await p.setViewportSize(tela);
        for (const m of ['feminino', 'masculino']) {
          await p.evaluate((x) => atlas.abrirModo(x), m); await chegou(m);
          const r = await p.evaluate(() => {
            const t = document.querySelector('#palco').getBoundingClientRect(), b = [...document.querySelectorAll('#marcas button')].map((x) => ({ id: x.dataset.mergulho, r: x.getBoundingClientRect(), n: x.querySelector('span').getBoundingClientRect() }));
            const cruza = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom, ruins = [];
            for (const x of b) {
              if (x.r.width < 43.9 || x.r.height < 43.9 || Math.min(x.r.left, x.n.left) < t.left || Math.max(x.r.right, x.n.right) > t.right || x.r.top < t.top || Math.max(x.r.bottom, x.n.bottom) > t.bottom) ruins.push(`${x.id} fora ${[x.r.left, x.r.top, x.n.right, x.n.bottom, t.right, t.bottom].map(Math.round)}`);
              for (const y of b) if (x !== y && (cruza(x.r, y.r) || cruza(x.n, y.r) || cruza(x.n, y.n))) ruins.push(`${x.id} sobre ${y.id}`);
              { for (const q of ['#ver-dias', '#cortes']) { const v = document.querySelector(q).getBoundingClientRect(); if ((v.width && v.height < 43.9) || cruza(x.r, v) || cruza(x.n, v)) ruins.push(`${x.id} sobre ${q}`); } }
              if (document.elementFromPoint(x.r.left + 22, x.r.top + 22)?.closest('button')?.dataset.mergulho !== x.id) ruins.push(`${x.id} coberto`);
            }
            return { n: b.length, ruins };
          });
          ok(r.n === lugares.filter(([, l]) => l.corpo === m && l.cena).length && !r.ruins.length && await p.isVisible('#ver-dias') === (m === 'feminino'), `${m} em ${tela.width}x${tela.height}: ${r.n} marcas à vista, sem uma cobrir a outra ${r.ruins.join('; ')}`);
          await foto(`60-${m}-${tela.width}`);
        }
      }
      await p.setViewportSize(iphone.viewport);
      for (const [id, l] of lugares.filter(([, x]) => x.cena)) {
        await p.evaluate((x) => atlas.abrirModo(x), l.corpo); await chegou(l.corpo);
        await p.click(`[data-mergulho=${l.cena}]`); await chegou('celulas');
        const r = await p.evaluate(() => ({ t: document.querySelector('#titulo-cena strong').textContent, c: document.querySelector('#caminho').textContent, a: document.querySelector('nav [aria-pressed=true]').dataset.aba, d: atlas.giro.maxDistance }));
        ok(r.t === await p.evaluate((i) => atlas.dados.cenas[i].nome, I[l.cena]) && r.c === 'Corpo' && r.a === l.corpo && Number.isFinite(r.d), `${l.nome}: a marca mergulha em ${r.t}`);
        await p.click('#caminho .subir'); await chegou(l.corpo);
        ok(await p.isVisible('#marcas button') && await p.isHidden('#mergulho'), `${l.nome}: subir volta ao corpo, com as marcas`);
        await p.evaluate(([i, lado]) => atlas.escolher(atlas.atual.pecas.find((m) => m.userData.id === i && (!lado || m.userData.lado === lado)).userData.chave), [id, l.lado]);
        ok(await p.isHidden('#marcas') && await p.textContent('#entrar') === 'Mergulhar', `${l.nome}: a ficha oferece o mergulho e guarda as marcas`);
        await p.click('#entrar'); await chegou('celulas'); ok(await p.evaluate(() => document.querySelector('#titulo-cena strong').textContent) === r.t, `${l.nome}: o botão da ficha leva à mesma cena`);
      }
      // do túbulo ao espermatozoide e de volta, um degrau por vez
      await p.evaluate((e) => atlas.abrirModo('celulas', { etapaNova: e }), I.tubulo); await chegou('celulas');
      ok(await triangulos() < 60000, `túbulo seminífero: ${await triangulos()} triângulos`);
      await p.evaluate(() => atlas.escolher('ts_espermatozoides')); await p.click('#entrar'); await chegou('celulas');
      ok(await p.textContent('#titulo-cena strong') === 'Espermatozoide' && await p.textContent('#caminho') === 'CorpoTestículoTúbulo', 'o espermatozoide do túbulo abre o espermatozoide inteiro, e o caminho lembra de onde veio');
      ok(await p.isHidden('#etapas'), 'o espermatozoide não tem entrada própria embaixo');
      await p.click('#caminho .subir:last-child'); await chegou('celulas');
      ok(await p.evaluate(() => atlas.atual.pecas.every((m) => m.visible && !m.userData.fora && m.material.opacity === 1)), 'o túbulo volta inteiro depois do isolamento');
      await p.click('#marcas [data-mergulho=espermatozoide]'); await chegou('celulas'); ok(await p.textContent('#titulo-cena strong') === 'Espermatozoide' && await p.isHidden('#marcas'), 'a marca Isolar, no túbulo, abre só o espermatozoide');
      await p.click('#caminho .subir:last-child'); await chegou('celulas'); ok(await p.textContent('#titulo-cena strong') === 'Túbulo seminífero' && await p.textContent('#caminho') === 'CorpoTestículo', 'subir volta ao túbulo');
      await p.click('#caminho .subir:last-child'); await chegou('celulas'); ok(await p.textContent('#titulo-cena strong') === 'Testículo' && await p.textContent('#caminho') === 'Corpo', 'do túbulo se sobe para o órgão aberto'); await p.click('#marcas [data-mergulho=tubulo]'); await chegou('celulas'); await p.click('#caminho .subir:first-child'); await chegou('masculino'); ok(await p.locator('#marcas button').count() === 1, 'e subir de novo volta ao corpo, com uma só entrada para o microscópio');
      for (const [orgao, trilha] of [['tuba', [['Tuba uterina', 'Corpo'], ['Parede da tuba', 'CorpoTuba'], ['Células da tuba', 'CorpoTubaParede']]], ['utero', [['Útero', 'Corpo'], ['Endométrio', 'CorpoÚtero'], ['Células do endométrio', 'CorpoÚteroEndométrio']]]]) { // do órgão à célula, e de volta
        await p.evaluate(() => atlas.abrirModo('feminino')); await chegou('feminino'); await p.click(`#marcas [data-mergulho=${orgao}]`); await chegou('celulas');
        for (const [i, [nome, acima]] of trilha.entries()) {
          ok(await p.textContent('#titulo-cena strong') === nome && await p.textContent('#caminho') === acima, `${nome}: chega pela camada de cima (${acima})`);
          if (i < 2) { await p.click('#marcas button'); await chegou('celulas'); }
        }
        ok(await p.isHidden('#marcas') && await p.isHidden('#etapas') && await p.evaluate(() => Boolean(atlas.atual.animar)), `${trilha[2][0]}: é a última camada, e os cílios se movem`);
        await p.click('#caminho .subir:nth-child(2)'); await chegou('celulas'); ok(await p.textContent('#titulo-cena strong') === trilha[0][0], `${trilha[2][0]}: um toque na trilha volta ao órgão`);
        await p.click('#caminho .subir:first-child'); await chegou('feminino'); ok(await p.locator('#marcas button').count() === 3, `${trilha[0][0]}: volta ao corpo, com ovário, tuba e útero`);
      }
      // com movimento: a viagem termina no lugar certo e o toque duplo não quebra
      const c2 = await b.newContext({ ...iphone, reducedMotion: 'no-preference' }), q = await c2.newPage(); q.setDefaultTimeout(60000); q.on('pageerror', (e) => erros.push(e.message)); q.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      const la = (m) => q.waitForFunction((x) => atlas.modo === x && atlas.atual && !atlas.voando, m), onde = () => q.evaluate(() => [atlas.camera.position.distanceTo(atlas.giro.target), atlas.giro.target.length()]);
      await q.goto(p.url()); await q.waitForFunction(() => window.atlas?.modo === 'inicio' && atlas.atual); await q.evaluate(() => atlas.abrirModo('masculino')); await la('masculino'); const d0 = await onde();
      await q.evaluate(() => { const x = document.querySelector('[data-mergulho=testiculo]'); x.click(); x.click(); document.querySelector('nav [data-aba=feminino]').click(); });
      await q.waitForTimeout(500); ok(await q.isVisible('#mergulho') && await q.isHidden('#marcas'), 'durante o mergulho, o véu aparece e as marcas somem'); await la('celulas'); await q.waitForTimeout(300);
      const d1 = await onde(); ok(await q.evaluate(() => document.querySelector('#titulo-cena strong').textContent) === 'Testículo' && d1[0] > 1 && d1[0] < 12 && d1[1] < 0.05 && await q.isHidden('#mergulho'), `com movimento, a chegada enquadra o testículo inteiro ${d1.map((x) => x.toFixed(2))}`);
      await q.click('#caminho .subir'); await la('masculino'); await q.waitForTimeout(300); const d2 = await onde();
      ok(Math.abs(d0[0] - d2[0]) < 0.02 && d2[1] < 0.02 && await q.isVisible('#marcas button'), `subir termina no corpo inteiro, no enquadramento inicial ${d2.map((x) => x.toFixed(2))}`);
      await c2.close();
    }
    if (parte('isolar')) {
      // mexer na tela durante o isolamento não prende a navegação: toque e arrasto em cada fase, e um botão acionado sem o dedo
      const c2 = await b.newContext({ ...iphone, reducedMotion: 'no-preference' }), q = await c2.newPage(); q.setDefaultTimeout(60000); q.on('pageerror', (e) => erros.push(e.message)); q.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      const la = (m) => q.waitForFunction((x) => atlas.modo === x && atlas.atual && !atlas.voando, m), onde = () => q.evaluate(() => [atlas.camera.position.distanceTo(atlas.giro.target), atlas.giro.target.length()]);
      await q.goto(p.url()); await q.waitForFunction(() => window.atlas?.modo === 'inicio' && atlas.atual);
      const tubulo = async () => { await q.evaluate((e) => atlas.abrirModo('celulas', { etapaNova: e }), I.tubulo); await la('celulas'); await q.waitForTimeout(200); };
      const chegando = () => q.waitForFunction(() => atlas.voando && document.querySelector('#titulo-cena strong').textContent === 'Espermatozoide' && document.querySelector('#palco').style.opacity !== '0');
      const meio = await q.evaluate(() => { const r = document.querySelector('#palco').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await tubulo(); await q.click('#marcas [data-mergulho=espermatozoide]'); await la('celulas'); await q.waitForTimeout(300); const inteiro = await onde();
      for (const [nome, espera, gesto] of [
        ['tocar enquanto o resto some', () => q.waitForTimeout(200), () => q.touchscreen.tap(...meio)],
        ['tocar na aproximação', chegando, () => q.touchscreen.tap(...meio)],
        ['arrastar na aproximação', chegando, async () => { await q.mouse.move(...meio); await q.mouse.down(); await q.mouse.move(meio[0] + 60, meio[1] + 20, { steps: 3 }); await q.mouse.up(); }],
        ['acionar uma parte na aproximação', chegando, () => q.evaluate(() => document.querySelector('#partes button').click())],
      ]) {
        await tubulo(); await q.click('#marcas [data-mergulho=espermatozoide]'); await espera(); const durante = await q.evaluate(() => atlas.voando); await gesto();
        const livre = await q.waitForFunction(() => !atlas.voando && document.querySelector('#titulo-cena strong').textContent === 'Espermatozoide', null, { timeout: 15000 }).then(() => true, () => false);
        ok(durante && livre, `isolar: ${nome} não prende a navegação`);
        if (!livre) { await q.reload(); await q.waitForFunction(() => window.atlas?.modo === 'inicio' && atlas.atual); continue; }
        await q.waitForTimeout(300); const d = await onde();
        if (!nome.startsWith('acionar')) ok(Math.abs(d[0] - inteiro[0]) < 0.05 && d[1] < 0.05 && await q.evaluate(() => !atlas.escolha) && await q.isHidden('#mergulho'), `isolar: ${nome} ainda termina no espermatozoide inteiro ${d.map((x) => x.toFixed(2))}`);
        else await q.evaluate(() => document.querySelector('#fechar')?.click());
        await q.evaluate(() => document.querySelector('#caminho .subir:last-child').click()); await q.waitForTimeout(100); await la('celulas');
        ok(await q.textContent('#titulo-cena strong') === 'Túbulo seminífero', `isolar: depois de ${nome}, a trilha volta ao túbulo`);
        await q.click('nav [data-aba=feminino]'); await la('feminino'); ok(true, `isolar: depois de ${nome}, a aba Feminino abre`);
      }
      await c2.close();
    }
    if (parte('formacao')) {
      const chegou = (m) => p.waitForFunction((x) => atlas.modo === x && atlas.atual && !atlas.voando, m).then(quadro);
      const titulo = () => p.evaluate(() => ({ t: document.querySelector('#titulo-cena strong').textContent, s: document.querySelector('#titulo-cena span').textContent, em: document.querySelector('#titulo-cena em').textContent, semana: atlas.semana, alto: document.querySelector('#titulo-cena').offsetHeight }));
      const vivas = () => p.evaluate(() => [...new Set(atlas.atual.pecas.filter((m) => m.visible).map((m) => m.userData.id))].sort());
      const forma = {}; const altos = new Set();
      for (const m of ['feminino', 'masculino']) {
        await p.evaluate((x) => atlas.abrirModo(x), m); await chegou(m); await p.click('#ver-formacao'); await chegou('celulas');
        ok((await titulo()).t === `Formação ${m === 'feminino' ? 'feminina' : 'masculina'}` && await p.isHidden('#etapas') && await p.isHidden('#entrar-nave') && await p.isVisible('#semana'), `${m}: o botão do corpo abre a linha do tempo`);
        ok(await p.isVisible('#cortes') && await p.getAttribute('#ver-formacao', 'aria-pressed') === 'true' && await p.evaluate(() => { const a = document.querySelector('#cortes').getBoundingClientRect(), t = document.querySelector('#titulo-cena strong').getBoundingClientRect(); return a.bottom <= t.top || a.right <= t.left || a.left >= t.right; }), `${m}: a barra do alto continua à vista, com Formação marcada, sem cobrir o título`);
        for (const [campo, tem] of [['cortes', true], ['inteiro', false]]) { await p.click(`[data-campo=${campo}]`); await chegou(m); ok(await p.isVisible('#fundo') === tem && await p.getAttribute(`[data-campo=${campo}]`, 'aria-pressed') === 'true', `${m}: da formação se vai direto a ${campo}`); await p.click('#ver-formacao'); await chegou('celulas'); }
        { // abertura: do embrião inteiro aos órgãos, na mesma imagem
          const olhar = () => p.evaluate(() => ({ v: [...new Set(atlas.atual.pecas.filter((x) => x.visible).map((x) => x.userData.id))], b: [...document.querySelectorAll('#partes button')].map((x) => x.dataset.chave), c: atlas.camera.position.toArray().map((n) => n.toFixed(3)).join() }));
          const em = async (t) => { await p.evaluate((x) => atlas.porSemana(x), t); await quadro(); await foto(`69-${m}-${t.toFixed(2)}`); altos.add((await titulo()).alto); return { ...await olhar(), ...await titulo() }; };
          const a = await titulo(), pele = await em(4), dentro = await em(4.8), atras = await em(5.45), seis = await em(6);
          ok(a.semana === 4 && pele.s === 'Onde fica' && pele.b.join() === dentro.b.join() && pele.b.includes('em_corpo') && !seis.b.includes('em_corpo'), `${m}: abre no embrião inteiro, com as camadas na lista`);
          ok(['em_coracao', 'em_figado', 'em_intestino'].every((x) => dentro.v.includes(x) && !atras.v.includes(x)) && atras.v.includes('em_coluna') && atras.v.includes('em_corpo') && !seis.v.some((x) => ['em_corpo', 'em_coluna', 'em_figado'].includes(x)) && new Set([pele.c, dentro.c, atras.c, seis.c]).size === 1, `${m}: as camadas saem da frente uma a uma e sobram os órgãos`);
          const fora = await p.evaluate(async () => { // tudo o que é de dentro cabe dentro do embrião
            const T = await import('three'), g = atlas.atual.pecas, corpo = new T.Mesh(g.find((x) => x.userData.id === 'em_corpo').geometry, new T.MeshBasicMaterial({ side: T.DoubleSide })), r = new T.Raycaster(), v = new T.Vector3(), ruins = {};
            for (const x of g) { if (x.userData.id === 'em_corpo' || x.isInstancedMesh || (x.userData.fora && !['em_coracao', 'em_figado', 'em_intestino', 'em_coluna'].includes(x.userData.id))) continue; const q = x.geometry.attributes.position, ix = x.geometry.index.array; let n = 0, k = 0; for (let i = 0; i < ix.length; i += Math.max(3, Math.floor(ix.length / 60))) { v.fromBufferAttribute(q, ix[i]); if (x.position.lengthSq() || x.scale.x !== 1) { x.updateMatrix(); v.applyMatrix4(x.matrix); } r.set(v, new T.Vector3(0.31, 0.17, 0.93).normalize()); n++; if (r.intersectObject(corpo).length % 2 === 0) k++; } if (k / n > 0.04) ruins[x.userData.id] = `${k} de ${n}`; }
            return ruins; });
          ok(!Object.keys(fora).length, `${m}: órgãos e ductos cabem dentro do embrião ${JSON.stringify(fora)}`);
          for (const id of pele.b) { await p.evaluate(() => atlas.porSemana(4)); await p.click(`#partes button[data-chave=${id}]`); await quadro(); const q = await p.evaluate(() => ({ id: atlas.escolha?.id, vivo: atlas.escolha?.pecas.some((x) => x.visible), s: atlas.semana })); ok(q.id === id && q.vivo && (['em_gonada', 'em_wolff'].includes(id) ? q.s >= 6 : q.s < 6), `${m}: ${id} abre a ficha na camada em que aparece (${q.s})`); await p.click('#fechar-ficha'); await quadro(); }
        }
        for (let t = 6; t <= 12; t += 0.5) {
          await p.evaluate((x) => atlas.porSemana(x), t); await quadro(); altos.add((await titulo()).alto);
          const v = await p.evaluate(async () => (await import('/testes/volumes.js')).conferir(atlas.atual.pecas));
          ok(!v.ruins.length, `${m}, semana ${t}: nenhuma estrutura atravessa outra, ${v.pares} pares ${v.ruins.join('; ')}`);
          if (t === 6) forma[m] = await p.evaluate(() => atlas.atual.pecas.filter((x) => x.visible && x.userData.id !== 'em_wolff').flatMap((x) => { x.geometry.computeBoundingBox(); const c = x.geometry.boundingBox.clone().applyMatrix4(x.matrixWorld); return [...c.min.toArray(), ...c.max.toArray()].map((n) => n.toFixed(3)); }).join());
          if (Number.isInteger(t)) await foto(`70-${m}-${String(t).padStart(2, '0')}`);
        }
        const fim = await vivas();
        ok(m === 'feminino' ? fim.includes('em_canal') && fim.includes('em_muller') && !fim.includes('em_wolff') && !fim.includes('em_mesonefro') : fim.includes('em_wolff') && fim.includes('em_vesicula') && fim.includes('em_prostata') && !fim.includes('em_canal'), `${m}, semana 12: ficam as estruturas certas ${fim}`);
        const r = await barra(); ok(!r.ruins.length && r.parte < 0.27, `${m}: partes e linha do tempo à vista, em ${(r.parte * 100).toFixed(0)}% da altura ${r.ruins.join('; ')}`);
        // cada estrutura abre a ficha, mesmo a que não existe na semana aberta, e leva ao órgão adulto
        const partes = await p.evaluate(() => document.querySelectorAll('#partes button').length);
        for (let i = 0; i < partes; i++) {
          const id = await p.evaluate((i) => document.querySelectorAll('#partes button')[i].dataset.chave, i);
          await p.click(`#partes button[data-chave=${id}]`); await quadro();
          const q = await p.evaluate(() => ({ id: atlas.escolha?.id, vivo: atlas.escolha?.pecas.length && atlas.escolha.pecas.every((x) => x.visible && !x.userData.fora), adulto: atlas.dados.estruturas[atlas.escolha.id].adulto?.[atlas.dados.cenas.find((c) => c.nome === document.querySelector('#titulo-cena strong').textContent).corpo] }));
          ok(q.id === id && q.vivo && await p.isVisible('#entrar') === Boolean(q.adulto), `${m}: ${id} aparece e abre a ficha${q.adulto ? `, com caminho para ${q.adulto}` : ''}`);
          if (q.adulto) {
            await p.click('#entrar'); await chegou(m); ok(await p.evaluate(() => atlas.escolha?.id) === q.adulto, `${m}: ${id} leva a ${q.adulto}`);
            await p.click('#ficha .ir'); await chegou('celulas'); ok(await p.evaluate(() => Boolean(atlas.escolha) && atlas.escolha.id === atlas.dados.estruturas[atlas.escolha.id].id || Boolean(atlas.escolha)), `${m}: ${q.adulto} volta à sua origem, na semana ${(await titulo()).semana}`);
          }
          await p.click('#fechar-ficha'); await quadro();
        }
      }
      ok(forma.feminino === forma.masculino, 'na semana 6 os dois sexos têm a mesma forma');
      ok(altos.size === 1, `o título não muda de altura com a semana ${[...altos]}`);
      const origens = await p.evaluate(() => Object.entries(atlas.dados.estruturas).filter(([, e]) => e.origem).map(([id, e]) => [id, e.origem.id, atlas.dados.modelos.feminino.includes(id) ? 'feminino' : 'masculino'])), erradas = [];
      for (const [id, de, m] of origens) { await p.evaluate((x) => atlas.abrirModo(x), m); await chegou(m); await p.evaluate((x) => atlas.escolher(atlas.atual.pecas.find((y) => y.userData.id === x).userData.chave), id); await p.click('#ficha .ir'); await chegou('celulas'); if (await p.evaluate(() => atlas.escolha?.id) !== de) erradas.push(id); }
      ok(origens.length === 18 && !erradas.length, `${origens.length} órgãos levam à estrutura de origem ${erradas}`);
      // trocar de aba abre o outro sexo no começo da linha do tempo; tocar de novo sobe ao corpo
      await p.evaluate(() => { document.querySelector('#fechar-ficha').click(); atlas.abrirModo('celulas', { etapaNova: atlas.dados.cenas.findIndex((c) => c.id === 'formacao_f') }); }); await chegou('celulas'); await p.evaluate(() => atlas.porSemana(9)); await aba('masculino'); await chegou('celulas');
      { const t = await titulo(); ok(t.t === 'Formação masculina' && t.semana === 4 && t.s === 'Onde fica', 'a aba Masculino mostra o outro sexo desde o começo'); }
      const cx = await p.locator('#semana').boundingBox(); await p.touchscreen.tap(cx.x + cx.width - 14, cx.y + cx.height / 2); await quadro(); ok((await titulo()).semana > 11.8, 'tocar no fim da linha do tempo vai à semana 12');
      await p.click('#tocar'); ok((await titulo()).semana === 4, 'com movimento reduzido, o botão anda uma etapa por toque');
      await aba('masculino'); await chegou('masculino'); ok(await p.isVisible('#ver-formacao'), 'tocar na aba aberta sobe ao corpo');
      await p.click('#abrir-busca'); await p.fill('#termo', 'paramesonefrico'); await p.click('#achados button'); await chegou('celulas'); ok(await p.evaluate(() => atlas.escolha?.id) === 'em_muller', 'a busca acha o ducto paramesonéfrico'); await foto('71-ficha'); await p.click('#fechar-ficha');
      const c2 = await b.newContext({ ...iphone, reducedMotion: 'no-preference' }), q = await c2.newPage(); q.setDefaultTimeout(60000); q.on('pageerror', (e) => erros.push(e.message));
      await q.goto(p.url()); await q.waitForFunction(() => window.atlas?.modo === 'inicio' && atlas.atual); await q.evaluate(() => atlas.abrirModo('celulas', { etapaNova: atlas.dados.cenas.findIndex((c) => c.id === 'formacao_m') })); await q.waitForFunction(() => atlas.atual.semana);
      await q.click('#tocar'); const ss = []; for (let i = 0; i < 90 && (ss.at(-1) ?? 0) < 12; i++) { await q.waitForTimeout(500); ss.push(await q.evaluate(() => atlas.semana)); }
      ok(ss.at(-1) === 12 && ss.every((x, i) => !i || x >= ss[i - 1]) && ss.some((x) => x > 7 && x < 11) && await q.getAttribute('#tocar', 'aria-pressed') === 'false', `o botão vai do embrião inteiro à semana 12 e para no fim ${ss.length}`); await c2.close();
    }
    if (parte('filme')) {
      const chegou = (m) => p.waitForFunction((x) => atlas.modo === x && atlas.atual && !atlas.voando, m).then(quadro);
      const ver = () => p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), t = r('#titulo-cena'), m = r('#mapa'), c = r('#palco'); return { nome: document.querySelector('#titulo-cena strong').textContent, quando: document.querySelector('#titulo-cena span').textContent, em: document.querySelector('#titulo-cena em').textContent, alto: t.height, palco: c.height, partes: [...document.querySelectorAll('#partes button')].map((b) => b.dataset.chave), mapa: m.width > 80 && m.right <= c.right + 1 && m.bottom <= c.bottom + 1 && m.top > t.bottom, dia: atlas.dia, tri: atlas.render.info.render.triangles }; });
      await p.evaluate(() => atlas.abrirModo('feminino')); await chegou('feminino'); await p.click('[data-mergulho=ovario]'); await chegou('celulas'); await p.click('#marcas [data-mergulho=foliculo]'); await chegou('celulas'); await p.click('#marcas [data-mergulho=ovocito]'); await chegou('celulas');
      ok((await ver()).nome.startsWith('Ovócito') && await p.isHidden('#semanas') && await p.isHidden('#etapas'), 'no mergulho, o ovócito não tem linha do tempo'); await foto('79-ovocito');
      await p.click('#caminho .subir:first-child'); await chegou('feminino'); await p.click('#ver-dias'); await chegou('celulas'); await p.waitForFunction(() => atlas.atual?.semana); await quadro();
      { const v = await ver(); ok(v.nome === 'Os primeiros dias' && v.quando === 'Antes da fecundação' && v.dia === -1 && v.mapa && await p.isVisible('#semana') && await p.isVisible('#etapas') && await p.isHidden('#entrar-nave'), 'o botão do corpo abre o filme no começo, com a barra, as etapas e o mapa'); }
      const devia = [[-1, 'Antes', 'jo_primordiais'], [-0.6, 'Antes', 'jo_foliculo'], [-0.3, 'Antes', 'ov_corona'], [0.2, 'Dia 0', 'fe_penetra'], [0.6, 'Dia 0', 'zi_pronucleos'], [1.7, 'Dia 1', 'cl_blastomeros'], [2.5, 'Dia 2', 'cl_blastomeros'], [3.5, 'Dia 3', 'cl_blastomeros'], [4.5, 'Dia 4', 'mo_celulas'], [5.5, 'Dia 5', 'bl_embrioblasto'], [6.05, 'Dia 6', 'bl_trofoblasto'], [7, 'Dia 7', 'im_sincicio']], alturas = new Set(), titulos = new Set(), textos = new Set(); let tri = 0;
      for (const [t, q, id] of devia) {
        await p.evaluate((x) => atlas.porSemana(x), t); await quadro(); await quadro(); const v = await ver(); alturas.add(v.palco); titulos.add(v.alto); textos.add(v.em); tri = Math.max(tri, v.tri);
        ok(v.quando.startsWith(q) && v.partes.includes(id) && v.partes.length <= 4, `${t}: ${v.quando}, ${v.em}. Em cena: ${v.partes}`); await foto(`80-filme-${String(devia.findIndex((x) => x[0] === t)).padStart(2, '0')}`);
      }
      { const r = await p.evaluate((ts) => { const ruins = new Set(), tem = new Set(); for (const t of ts) { atlas.porSemana(t); for (const x of atlas.atual.pecas) { if (x.userData.fora) continue; tem.add(x.userData.id); const n = x.geometry.attributes.normal; for (const k of x.geometry.index?.array ?? n.array.keys().take(n.count)) if (!(Math.hypot(n.getX(k), n.getY(k), n.getZ(k)) > 0.5)) { ruins.add(`${x.userData.id} em ${t}`); break; } } } const l = atlas.dados.cenas.find((c) => c.dias).partes; return [...ruins, ...l.filter((x) => !tem.has(x)).map((x) => `falta ${x}`), ...[...tem].filter((x) => !l.includes(x)).map((x) => `sobra ${x}`)]; }, devia.map((x) => x[0])); ok(!r.length, `partes e modelo batem, superfície sem ponto preto ${r.join(', ')}`); }
      ok(textos.size >= 10 && alturas.size === 1 && titulos.size === 1, `a imagem e o título não mudam de tamanho durante o filme ${[...alturas]} ${[...titulos]}`);
      ok(tri < 130000, `no máximo ${tri} triângulos`);
      { // o desenho da etapa acende conforme o filme anda; tocar nele abre a etapa, e a barra volta ao filme
        const acesas = await p.evaluate(() => [-0.8, 0.2, 1, 1.7, 2.5, 3.5, 4.5, 5.5, 6.8].map((t) => { atlas.porSemana(t); return [...document.querySelectorAll('#etapas [aria-current]')].map((b) => atlas.dados.cenas[b.dataset.etapa].id).join('+'); }).join());
        ok(acesas === 'ovocito,fecundacao,zigoto,c2,c4,c8,morula,blastocisto,implantacao', `etapa acesa no filme: ${acesas}`);
        const etapas = await p.locator('#etapas button').count();
        for (let i = 0; i < etapas; i++) {
          await p.locator('#etapas button').nth(i).click(); await quadro(); const v = await ver(), r = await barra();
          ok(await p.evaluate(() => !atlas.atual.semana) && await p.isVisible('#semana') && !r.ruins.length, `${v.nome}: a linha do tempo está na etapa, no dia ${v.dia} ${r.ruins.join('; ')}`);
          const c = await p.locator('#semana').boundingBox(); await p.touchscreen.tap(c.x + c.width * 0.6, c.y + c.height / 2); await p.waitForFunction(() => atlas.atual?.semana && atlas.dia > 3 && atlas.dia < 4.5); await quadro();
          if (i === etapas - 1) ok(true, 'tocar na barra, em cada etapa, abre o filme naquele dia');
        }
      }
      // número de células em cada fase
      const celulas = await p.evaluate(() => [1.9, 2.9, 3.9].map((t) => { atlas.porSemana(t); return atlas.atual.pecas.filter((m) => m.visible && m.userData.id === 'cl_blastomeros').length / 2; }));
      ok(celulas.join() === '2,4,8', `divisões: ${celulas} células`);
      // toda parte da lista abre a ficha, no instante em que ela existe
      const lista = await p.evaluate(() => atlas.dados.cenas.find((c) => c.dias).partes);
      for (const id of lista) { await p.evaluate((x) => { atlas.porSemana(-1); atlas.escolher(x); }, id); await quadro(); ok(await p.evaluate((x) => atlas.escolha?.id === x && atlas.escolha.pecas.length > 0 && atlas.escolha.pecas.every((m) => m.visible), id), `${id} aparece e abre a ficha, no dia ${(await ver()).dia}`); await p.click('#fechar-ficha'); await quadro(); }
      for (const [nome, w, h] of [['deitado', 750, 340], ['largo', 1280, 800], ['pequeno', 360, 640]]) { await p.setViewportSize({ width: w, height: h }); await quadro(); await p.evaluate(() => atlas.porSemana(6.6)); await quadro(); const v = await ver(); ok(v.mapa, `${nome}: o mapa não encosta no título`); await foto(`81-filme-${nome}`); }
      await p.setViewportSize(iphone.viewport); await quadro();
      await aba('masculino'); await chegou('masculino'); ok(true, 'a aba Masculino leva ao corpo masculino');
      await p.click('#abrir-busca'); await p.fill('#termo', 'foliculos primordiais'); await p.click('#achados button'); await chegou('celulas'); ok(await p.evaluate(() => atlas.escolha?.id) === 'jo_primordiais', 'a busca acha os folículos primordiais no filme'); await p.click('#fechar-ficha');
      await aba('feminino'); await chegou('feminino'); ok(await p.isVisible('#ver-formacao'), 'a aba Feminino sobe ao corpo');
      const c2 = await b.newContext({ ...iphone, reducedMotion: 'no-preference' }), q = await c2.newPage(); q.setDefaultTimeout(60000); q.on('pageerror', (e) => erros.push(e.message));
      await q.goto(p.url()); await q.waitForFunction(() => window.atlas?.modo === 'inicio' && atlas.atual); await q.evaluate(() => atlas.abrirModo('celulas', { etapaNova: atlas.dados.cenas.findIndex((c) => c.id === 'ovocito'), naLinha: true })); await q.click('#tocar'); await q.waitForFunction(() => atlas.atual?.semana && atlas.tocando);
      const d0 = await q.evaluate(() => atlas.dia); await q.waitForFunction((x) => atlas.dia > x + 0.15, d0); ok(true, 'o filme começa sozinho');
      await q.evaluate(() => atlas.escolher('jo_foliculo')); const d1 = await q.evaluate(() => atlas.dia); await q.waitForTimeout(600); ok(await q.evaluate(() => atlas.dia) === d1, 'tocar numa estrutura pausa o filme'); await q.click('#fechar-ficha');
      await q.evaluate(() => atlas.porSemana(6.7)); await q.click('#tocar'); await q.waitForFunction(() => atlas.dia === 7 && !atlas.tocando); ok(true, 'o filme para no dia 7');
      await q.click('#tocar'); await q.waitForFunction(() => atlas.tocando && atlas.dia < 0); ok(true, 'tocar de novo recomeça'); await c2.close();
    }
    if (parte('celulas')) {
    await p.evaluate(() => atlas.abrirModo('celulas', { etapaNova: 0 }));
    const n = await p.evaluate(() => atlas.dados.cenas.length);
    for (let i = 0; i < n; i++) {
      const cena = await p.evaluate((x) => atlas.dados.cenas[x], i);
      if (cena.dias) continue; // o filme tem a sua parte de teste
      await p.waitForFunction((t) => document.querySelector('#titulo-cena strong').textContent === t, cena.nome); await quadro();
      await foto(`1${i}-${cena.id}`);
      const dif = await p.evaluate((partes) => { const tem = new Set(atlas.atual.pecas.map((x) => x.userData.grupo ?? x.userData.id)); return [...partes.filter((x) => !tem.has(x)), ...[...tem].filter((x) => !partes.includes(x)).map((x) => `sobra ${x}`)]; }, [...new Set([...cena.partes, ...(cena.antes ?? [])])]);
      ok(!dif.length, `${cena.nome}: partes e modelo batem, ${await triangulos()} triângulos ${dif.join(', ')}`);
      const tortas = await p.evaluate(() => atlas.atual.pecas.filter((x) => { const n = x.geometry.attributes.normal, usados = x.geometry.index?.array ?? n.array.keys().take(n.count); for (const k of usados) if (!(Math.hypot(n.getX(k), n.getY(k), n.getZ(k)) > 0.9)) return true; return false; }).map((x) => x.userData.id));
      ok(!tortas.length, `${cena.nome}: superfície sem ponto preto ${[...new Set(tortas)].join(', ')}`);
      if (cena.id !== 'espermatozoide') { // o espermatozoide é um corpo só, com as peças encaixadas
        const v = await p.evaluate(async () => (await import('/testes/volumes.js')).conferir(atlas.atual.pecas));
        ok(v.pares > 5 && !v.ruins.length, `${cena.nome}: nenhum volume atravessa outro, ${v.pares} pares${v.corpusculos ? `, corpúsculos polares de ${v.corpusculos.map((x) => x.join(' a ')).join(' e de ')} (zona a partir de 0,88)` : ''} ${v.ruins.join('; ')}`);
      }
      ok((await p.textContent('#titulo-cena strong')).includes(cena.nome), `${cena.nome}: o nome está no título`);
      const r = await barra(); ok(!r.ruins.length && r.parte < (cena.dias || cena.id === 'tubulo' || cena.pai ? 0.27 : 0.31), `${cena.nome}: partes e etapas à vista, em ${(r.parte * 100).toFixed(0)}% da altura ${r.ruins.join('; ')}`);
      const q = await p.locator('#partes button').first(); await q.click(); await quadro();
      ok(await p.evaluate((x) => atlas.escolha?.id === x, (cena.antes ?? cena.partes)[0]), `${cena.nome}: tocar no nome da parte abre a ficha`);
      if (cena.id === 'ovocito') await foto('19-ficha-celula');
      await p.click('#fechar-ficha');
      if (i < n - 1) { if (await p.isVisible(`#etapas [data-etapa="${i + 1}"]`)) await p.click(`#etapas [data-etapa="${i + 1}"]`); else await p.evaluate((x) => atlas.abrirModo('celulas', { etapaNova: x }), i + 1); }
    }
    }
    if (parte('zoom') || parte('ovocito')) {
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
    const niveis = [], alturas = new Set();
    const pinca = async ([x, y], de, ate) => {
      const dedos = (d) => [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }], passos = [];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: dedos(de) });
      for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: dedos(de * (ate / de) ** (i / 12)) }); await quadro(); passos.push(await dist()); niveis.push(await nivel()); alturas.add(await p.evaluate(() => document.querySelector('#palco').clientHeight)); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await quadro(); return passos;
    };
    const ET = parte('zoom') ? I.espermatozoide : I.ovocito, raiz = await p.evaluate((i) => atlas.dados.cenas[i].id, ET);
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
      const rb = await barra(); ok(!rb.ruins.length && rb.parte < (raiz === 'ovocito' ? 0.31 : 0.21), `${c.nome}: partes à vista, em ${(rb.parte * 100).toFixed(0)}% da altura ${rb.ruins.join('; ')}`);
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
    ok(await p.textContent('#caminho') === 'CorpoTestículoTúbulo', 'o caminho no alto volta ao espermatozoide inteiro e passa a apontar para o túbulo');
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
    ok(alturas.size === 1, `a imagem não muda de tamanho durante a pinça ${[...alturas]}`);
    ok(passos.every((x, i) => !i || (x <= passos[i - 1] * 1.03 && x >= passos[i - 1] * 0.55)), 'a distância diminui aos poucos, sem salto');
    ok(await naTela(['mi_cristas']) !== null, 'o interior da mitocôndria aparece na tela');
    ok(await p.evaluate(() => !atlas.atual.pecas.some((m) => m.userData.id === 'mi_dna') && !atlas.dados.niveis.mitocondria.partes.includes('mi_dna') && atlas.dados.niveis.ov_mito.partes.includes('mi_dna')), 'a mitocôndria do espermatozoide não mostra DNA mitocondrial; a do ovócito mostra');
    const palco = await p.locator('#palco').boundingBox(), centro = [palco.x + palco.width / 2, palco.y + palco.height / 2];
    for (let i = 0; i < 6 && await nivel(); i++) await pinca(centro, 170, 40);
    await pinca(centro, 170, 40);
    ok(await nivel() === null && await p.evaluate(() => atlas.giro.target.length()) < 0.05, 'afastar fecha tudo e devolve o espermatozoide ao centro');
    await p.evaluate((e) => atlas.abrirModo('celulas', { etapaNova: e }), ET); await quadro(); await quadro();
    ok(Math.abs(await dist() - longe) < 0.05, 'tocar em Espermatozoide volta ao enquadramento inicial');
    await p.waitForTimeout(300); const alvoCauda = await naTela(['sp_cauda']); await p.mouse.move(...alvoCauda);
    for (let i = 0; i < 60 && await nivel() !== 'sp_principal'; i++) { await p.mouse.wheel(0, -160); await quadro(); }
    ok(await nivel() === 'sp_principal' && await naTela(['ax_pares', 'ax_dineina']) !== null, 'a roda do mouse na cauda mostra os microtúbulos');
    await foto('32-cauda-roda');
    await p.click('#abrir-busca'); await p.fill('#termo', 'cristas'); await p.click('#achados button'); await p.waitForFunction(() => atlas.escolha); await quadro(); await quadro();
    ok(await p.evaluate(() => atlas.escolha.id) === 'mi_cristas' && await nivel() === 'mitocondria', 'a busca viaja até as cristas da mitocôndria');
    await foto('32-cristas'); await p.click('#fechar-ficha');
    const caixas = () => p.evaluate(() => [...document.querySelectorAll('#etapas button')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); }).join(' ')), antes = await caixas();
    ok(await p.isHidden('#etapas'), 'no espermatozoide não há fileira de etapas'); await p.click('#caminho button:last-child'); await p.waitForFunction(() => !atlas.voando); await quadro();
    { const t = async (i) => { await p.evaluate((e) => atlas.abrirModo('celulas', { etapaNova: e }), i); await quadro(); return caixas(); }, a = await t(I.fecundacao), c = await t(I.morula);
    ok(a === c && new Set(a.split(' ').map((x) => x.split(',')[2])).size === 1, `trocar de etapa não muda o tamanho dos botões ${a}`); await p.evaluate((e) => atlas.abrirModo('celulas', { etapaNova: e }), I.tubulo); await quadro(); }
    ok(await p.evaluate((i) => atlas.nivel === null && document.querySelector('#titulo-cena strong').textContent === atlas.dados.cenas[i].nome, I.tubulo), 'o túbulo abre inteiro depois do espermatozoide');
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
      ok(await p.evaluate(() => atlas.atual.pecas.some((m) => m.userData.id === 'mi_dna')), 'a mitocôndria do ovócito tem DNA mitocondrial');
      for (let i = 0; i < 9 && await dist() < longe * 0.9; i++) await pinca(centro, 170, 40);
      ok(await nivel() === null && await p.evaluate(() => atlas.giro.target.length()) < 0.05 && await p.evaluate(() => atlas.atual.pecas.filter((m) => m.userData.id === 'ov_mitocondrias').every((m) => m.userData.fora)), 'afastar fecha tudo e devolve o ovócito ao centro');
      await p.click('#abrir-busca'); await p.fill('#termo', 'cristas'); await p.click('#achados button'); await p.waitForFunction(() => atlas.escolha); await quadro(); await quadro();
      ok(await p.evaluate(() => atlas.escolha.id) === 'mi_cristas' && await nivel() === 'ov_mito' && await mesma(), 'a busca acha as cristas na mitocôndria do próprio ovócito');
      await p.click('#fechar-ficha');
      await p.click('#abrir-busca'); await p.fill('#termo', 'axonema'); await p.click('#achados button'); await p.waitForFunction(() => atlas.escolha); await quadro();
      ok(await p.evaluate(() => atlas.escolha.id) === 'mp_axonema' && await nivel() === 'sp_meio', 'a busca vai do ovócito ao interior do espermatozoide');
      await p.click('#fechar-ficha'); await quadro();
      // de todos os lados, aproximar abre o corte de frente para a câmera
      await p.evaluate((e) => atlas.abrirModo('celulas', { etapaNova: e }), ET); await quadro();
      for (const [x, y, z] of [[1, 0.1, 0], [0, 0.1, -1], [-1, 0.1, 0.2]]) {
        await p.evaluate((e) => atlas.abrirModo('celulas', { etapaNova: e }), ET); await quadro();
        await p.evaluate(([x, y, z]) => atlas.camera.position.set(x, y, z).normalize().multiplyScalar(2.8), [x, y, z]); await quadro(); await quadro();
        ok(await naTela(['ov_citoplasma', 'ov_mitocondrias']) !== null && await p.evaluate(() => atlas.atual.pecas.some((m) => m.userData.id === 'ov_mitocondrias' && !m.userData.fora)), `o corte abre de frente para a câmera em ${[x, y, z]}`);
        await foto(`42-lado-${x}`);
      }
    }
    }
    if (parte('nave')) {
      const n = () => p.evaluate(() => ({ v: atlas.nave.velocidade, p: atlas.camera.position.toArray(), q: atlas.camera.quaternion.toArray(), som: atlas.nave.som?.volume ?? 0, ligada: atlas.nave.ligada, estado: atlas.nave.som?.contexto.state }));
      const longe = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])), espera = (ms) => p.waitForTimeout(ms);
      const cdp = await ctx.newCDPSession(p), toque = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
      const meio = async (s) => { const r = await p.locator(s).boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
      const segurar = async (s, ms, dx = 0, dy = 0) => { const c = await meio(s); await toque('touchStart', [{ ...c, id: 1 }]); if (dx || dy) await toque('touchMove', [{ x: c.x + dx, y: c.y + dy, id: 1 }]); await espera(ms); const r = await n(); await toque('touchEnd', []); await quadro(); return r; };
      const cena = async (e) => { await p.evaluate((x) => atlas.abrirModo('celulas', { etapaNova: x }), e); await quadro(); };
      await cena(I.fecundacao);
      ok(await p.isVisible('#entrar-nave') && await p.isHidden('#manche') && await p.isHidden('#propulsores'), 'no microscópico há o botão da nave, e os controles só existem com ela ligada');
      const inteiro = await n();
      await p.click('#entrar-nave'); await quadro(); await foto('50-nave');
      ok(await p.isVisible('#manche') && await p.isHidden('footer') && await p.isHidden('#faixa') && await p.evaluate(() => { const r = document.querySelector('#palco').getBoundingClientRect(); return r.height >= innerHeight - 1; }), 'ligar a nave mostra o manche e os propulsores e dá a tela inteira à imagem');
      ok(await p.evaluate(() => [...document.querySelectorAll('#nave button')].filter((x) => x.offsetParent).every((x) => x.offsetHeight >= 44 && x.offsetWidth >= 44)), 'controles da nave com 44 px ou mais');
      const a = await segurar('#manche', 700, 0, -45); await espera(900); const b1 = await n(); await espera(200); const c1 = await n();
      ok(a.v > 0.1 && longe(a.p, inteiro.p) > 0.01, `o manche acelera a nave para a frente (velocidade ${a.v.toFixed(2)})`);
      ok(c1.v === 0 && longe(b1.p, c1.p) < 1e-9, 'ao soltar o manche, a nave freia sozinha e para');
      ok(a.som > 0.05 && a.estado === 'running', `acelerar faz som (${a.som.toFixed(2)})`);
      await espera(900); ok((await n()).som < 0.03, 'sem acelerar, o som some');
      await segurar('#nave-freia', 1500); const d1 = await n(); await espera(200);
      ok(d1.v === 0 && longe(d1.p, (await n()).p) < 1e-9, 'Frear para a nave de vez');
      const local = (v) => p.evaluate(([x]) => { const w = atlas.camera.position.clone().set(...x).applyQuaternion(atlas.camera.quaternion.clone().invert()); return w.toArray(); }, [v]);
      for (const [s, eixo, sinal, nome] of [['#nave-sobe', 1, 1, 'Subir'], ['#nave-desce', 1, -1, 'Descer']]) { const x0 = await n(); await segurar(s, 500); const x1 = await n(), l = await local(x1.p.map((x, i) => x - x0.p[i])); ok(l[eixo] * sinal > 0.002 && Math.abs(l[0]) < Math.abs(l[1]) * 0.1, `${nome} move na vertical da nave`); await segurar('#nave-freia', 900); }
      { const x0 = await n(); await segurar('#manche', 500, 45, 0); const x1 = await n(), l = await local(x1.p.map((x, i) => x - x0.p[i])); ok(l[0] > 0.002 && Math.abs(l[2]) < l[0] * 0.2, 'manche para a direita desliza para a direita'); await segurar('#nave-freia', 900); }
      // som: desligar cala na hora, a escolha fica guardada
      await p.click('#nave-som'); const mudo = await segurar('#manche', 500, 0, -45);
      ok(mudo.som < 0.01 && mudo.v > 0.05 && await p.getAttribute('#nave-som', 'aria-pressed') === 'false', 'o botão desliga o som e a nave continua voando');
      await p.click('#nave-som'); ok((await segurar('#nave-sobe', 400)).som > 0.03, 'e liga de novo'); await segurar('#nave-freia', 1500);
      // olhar em volta, inclinar e tocar para saber o nome
      const q0 = (await n()).q; await toque('touchStart', [{ x: 200, y: 300, id: 1 }]); for (let i = 1; i <= 5; i++) { await toque('touchMove', [{ x: 200 + i * 12, y: 300, id: 1 }]); await quadro(); } await toque('touchEnd', []); await espera(400);
      ok(longe(q0, (await n()).q) > 0.05 && await p.evaluate(() => !atlas.escolha), 'arrastar a tela vira a nave, sem escolher nada');
      const q1 = (await n()).q; await toque('touchStart', [{ x: 120, y: 300, id: 1 }, { x: 260, y: 300, id: 2 }]); for (let i = 1; i <= 5; i++) { await toque('touchMove', [{ x: 120, y: 300 - i * 14, id: 1 }, { x: 260, y: 300 + i * 14, id: 2 }]); await quadro(); } await toque('touchEnd', []); await espera(400);
      ok(await p.evaluate(() => Math.abs(atlas.camera.position.clone().set(1, 0, 0).applyQuaternion(atlas.camera.quaternion).y)) > 0.2 && longe(q1, (await n()).q) > 0.1, 'girar dois dedos inclina a nave');
      { // manche e tela ao mesmo tempo
        const m = await meio('#manche'), x0 = await n(); await toque('touchStart', [{ ...m, id: 1 }]); await toque('touchMove', [{ x: m.x, y: m.y - 45, id: 1 }]); await toque('touchStart', [{ x: m.x, y: m.y - 45, id: 1 }, { x: 250, y: 250, id: 2 }]);
        for (let i = 1; i <= 5; i++) { await toque('touchMove', [{ x: m.x, y: m.y - 45, id: 1 }, { x: 250 - i * 10, y: 250, id: 2 }]); await quadro(); } await espera(200); const x1 = await n(); await toque('touchEnd', []); await segurar('#nave-freia', 1500);
        ok(x1.v > 0.05 && longe(x0.q, x1.q) > 0.03, 'dá para acelerar com um polegar e olhar com o outro');
      }
      // sair devolve o todo, endireitado
      await p.click('#nave-sair'); await p.waitForFunction(() => !atlas.voando); await espera(300);
      ok(!(await n()).ligada && longe((await n()).p, inteiro.p) < 0.02 && await p.evaluate(() => atlas.camera.up.y === 1 && atlas.camera.fov === 28) && await p.isVisible('footer') && await p.isHidden('#nave'), 'Sair da nave volta ao modelo inteiro, na posição normal e com a barra de volta');
      ok((await n()).som < 0.05, 'fora da nave não há som');

      // voo longo, passo a passo: membrana deixa passar, tecido segura, o interior abre e o rumo se acha
      const voar = (codigo, passos, dt = 1 / 60) => p.evaluate(async ([c, k, dt]) => { if (c) dispatchEvent(new KeyboardEvent('keydown', { code: c })); let menor = 1e9; for (let i = 0; i < k; i += 10) { await new Promise((r) => requestAnimationFrame(r)); for (let j = 0; j < 10; j++) { atlas.nave.passo(dt); menor = Math.min(menor, atlas.camera.position.length()); } } if (c) dispatchEvent(new KeyboardEvent('keyup', { code: c })); return menor; }, [codigo, passos, dt]);
      const mirar = (x, y, z) => p.evaluate(([x, y, z]) => { const c = atlas.camera, m = c.matrixWorld.clone().lookAt(c.position, c.position.clone().set(x, y, z), c.up); c.quaternion.setFromRotationMatrix(m); }, [x, y, z]);
      await cena(I.c8); await p.click('#entrar-nave'); const fundo = await voar('KeyW', 180);
      ok(fundo < 0.6, 'nas 8 células, a nave atravessa a membrana e entra no embrião');
      await foto('51-dentro-8-celulas');
      await p.evaluate(() => { atlas.camera.position.set(0, 0, 6); atlas.camera.quaternion.set(0, 1, 0, 0); }); await voar('KeyX', 60); await espera(200); await quadro();
      ok(await p.isVisible('#nave-norte'), 'com o modelo fora da tela, aparece a seta');
      await p.click('#nave-norte'); await voar('', 150);
      ok(await p.evaluate(() => { const c = atlas.camera; return c.position.clone().negate().normalize().dot(c.getWorldDirection(c.position.clone())); }) > 0.98 && await p.isHidden('#nave-norte'), 'a seta vira a nave para o modelo e some');
      await voar('KeyS', 700); const lim = (await n()).p; ok(Math.hypot(...lim) < 14, `a nave não se perde: o limite segura a ${Math.hypot(...lim).toFixed(1)} do centro`);
      await cena(I.implantacao); await p.click('#entrar-nave'); await p.evaluate(() => atlas.camera.position.set(-1.1, 1.6, 0.1)); await mirar(-1.1, -2, 0); await quadro(); await voar('KeyW', 120);
      const chao = await p.evaluate(() => { const m = atlas.atual.pecas.filter((x) => x.userData.id === 'im_endometrio'); let t = -9; for (const x of m) { x.geometry.computeBoundingBox(); t = Math.max(t, x.geometry.boundingBox.clone().applyMatrix4(x.matrixWorld).max.y); } return [atlas.camera.position.y, t]; });
      ok(chao[0] > chao[1] - 0.35, `o endométrio segura a nave (altura ${chao[0].toFixed(2)}, topo do tecido ${chao[1].toFixed(2)})`);
      await cena(I.ovocito); await p.click('#entrar-nave'); await voar('KeyW', 130); const dentro = await p.evaluate(() => atlas.nivel);
      await voar('KeyX', 40); await p.evaluate(() => atlas.camera.rotateX(1.05)); await quadro(); await voar('KeyW', 50);
      ok(['ov_interior', 'ov_mito'].includes(dentro) && ['ov_interior', 'ov_mito'].includes(await p.evaluate(() => atlas.nivel)), 'no ovócito, o interior abre e continua aberto voando rente, com a vista no horizonte');
      ok(await triangulos() < 160000, `voando rente no ovócito: ${await triangulos()} triângulos`); await foto('52-rente-ovocito');
      const alvo = await p.evaluate(() => { const r = document.querySelector('#palco').getBoundingClientRect(); for (let y = 130; y < 480; y += 12) for (let x = 40; x < 350; x += 12) if (document.elementFromPoint(x, y)?.id === 'palco' && atlas.tocado(x + r.left, y)) return [x, y]; });
      await p.touchscreen.tap(...alvo); await quadro(); ok(await p.evaluate(() => Boolean(atlas.escolha)) && await p.isVisible('#etiqueta span') && await p.isHidden('#ficha'), 'tocar numa estrutura voando mostra só o nome dela');
      await p.keyboard.press('Escape'); await quadro(); ok(!(await n()).ligada, 'Esc também sai da nave');
      await cena(I.espermatozoide); await p.click('#entrar-nave'); await p.evaluate(() => { const m = atlas.atual.pecas.find((x) => x.userData.id === 'sp_cabeca'), c = m.geometry.boundingBox ?? (m.geometry.computeBoundingBox(), m.geometry.boundingBox); window.cabeca = c.getCenter(m.position.clone()).applyMatrix4(m.matrixWorld); }); const cab = await p.evaluate(() => cabeca.toArray()); await mirar(...cab); await voar('KeyW', 200);
      const falta = longe((await n()).p, cab); ok(falta > 0.15 && falta < 1.2, `a cabeça do espermatozoide segura a nave, a ${falta.toFixed(2)} do centro dela`); await foto('53-cabeca');
      await p.evaluate(() => atlas.abrirModo('inicio')); await quadro(); ok(!(await n()).ligada && await p.isHidden('#nave') && await p.evaluate(() => atlas.camera.up.y === 1), 'trocar de tela com a nave ligada desliga tudo');
    }
    if (await p.isVisible('#ficha')) await p.click('#fechar-ficha');
    if (await p.isVisible('#ir-inicio')) await p.click('#ir-inicio'); await quadro();
    ok(await p.isVisible('#inicio') && await p.isHidden('#faixa'), 'o botão de casa volta à tela inicial');
    await p.click('#abrir-sobre'); await foto('20-sobre');
    ok((await p.textContent('#sobre')).includes('BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International'), 'a citação exigida pela licença aparece');
    ok(!erros.length, `sem erro no console ${erros.join(' | ')}`);
    }
  } catch (e) { falhas.push(e.message); console.log('FALHA', e.message, erros.join(' | ')); await foto('erro').catch(() => {}); }
  await b.close(); srv.close();
  console.log(falhas.length ? `\n${falhas.length} falha(s)` : '\nTudo passou'); process.exit(falhas.length ? 1 : 0);
});
