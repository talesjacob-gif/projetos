// Refaz o material que o Tales vê no Painel: telas, página com todas elas e vídeo. Uso: node painel/capturar.cjs [telas|video]
// Precisa de playwright e, para o vídeo, de ffmpeg.
const { chromium, devices } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), http = require('http'), os = require('os'), path = require('path');
const RAIZ = path.join(__dirname, '..'), TIPOS = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' }, { defaultBrowserType, ...IPHONE } = devices['iPhone 14'];
const servidor = http.createServer((q, r) => { const f = path.join(RAIZ, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPOS[f.split('.').pop()] ?? 'application/octet-stream' }); r.end(d); }); });
let nav, url; const erros = [];
const abrir = async (x = {}, antes) => {
  const p = await (await nav.newContext({ ...IPHONE, deviceScaleFactor: 2, serviceWorkers: 'block', reducedMotion: 'reduce', ...x })).newPage(); p.setDefaultTimeout(90000); p.on('pageerror', (e) => { if (!antes) erros.push(e.message); });
  await antes?.(p); await p.goto(url); if (!antes) { await p.waitForFunction(() => window.atlas?.modo === 'inicio' && atlas.atual); await p.waitForTimeout(800); } return p;
};
const ir = async (p, modo, op) => { await p.evaluate(([m, o]) => atlas.abrirModo(m, o), [modo, op]); await p.waitForFunction((m) => atlas.modo === m && atlas.atual && !atlas.voando, modo); await p.waitForTimeout(2000); };
const cena = (p, id) => p.evaluate((x) => atlas.dados.cenas.findIndex((c) => c.id === x), id).then((i) => ir(p, 'celulas', { etapaNova: i }));

// ----- telas -----
const grupos = { 'Entrada e ajuda': [], 'Corpo': [], 'Mergulho: feminino': [], 'Mergulho: masculino': [], 'Linhas do tempo e nave': [], 'Espera, erro e tela deitada': [] };
const foto = async (p, grupo, ordem, arquivo, nome, deitada = false) => { await p.screenshot({ path: `${__dirname}/visual/${arquivo}.jpg`, type: 'jpeg', quality: 72 }); grupos[grupo].push({ ordem, arquivo, nome, deitada }); };
const mergulhos = (grupo, lista) => async () => { const p = await abrir(); for (const [i, [id, nome]] of lista.entries()) { await cena(p, id); await foto(p, grupo, i, `mergulho-${id}`, nome); } };
const TELAS = [
  async () => {
    const g = 'Entrada e ajuda', p = await abrir(); await foto(p, g, 0, 'inicio', 'Início');
    for (const [i, [b, a, n]] of [['#abrir-ajuda', 'como-usar', 'Como usar'], ['#abrir-sobre', 'sobre', 'Sobre e fontes']].entries()) { await p.click(b); await p.waitForTimeout(400); await foto(p, g, i + 1, a, n); await p.keyboard.press('Escape'); }
    await p.click('#inicio .abre-busca'); await p.fill('#termo', 'útero'); await p.waitForTimeout(300); await foto(p, g, 3, 'busca', 'Busca'); await p.fill('#termo', 'xyz'); await p.waitForTimeout(300); await foto(p, g, 4, 'busca-sem-resultado', 'Busca sem resultado');
  },
  async () => {
    const g = 'Corpo', p = await abrir(); await ir(p, 'masculino'); await foto(p, g, 1, 'corpo-masculino', 'Masculino'); await ir(p, 'feminino'); await foto(p, g, 0, 'corpo-feminino', 'Feminino');
    await p.evaluate(() => atlas.escolher(atlas.atual.pecas.find((m) => m.userData.id.startsWith('ovario')).userData.chave)); await p.waitForTimeout(1500); await foto(p, g, 2, 'ficha', 'Ficha');
    await p.click('#isolar'); await p.waitForTimeout(1200); await foto(p, g, 3, 'isolar', 'Isolar'); await p.click('#isolar'); await p.click('#ocultar'); await p.waitForTimeout(1000); await foto(p, g, 4, 'ocultar', 'Parte oculta');
  },
  ...[['feminino', 5], ['masculino', 7]].map(([m, o]) => async () => {
    const g = 'Corpo', p = await abrir(); await ir(p, m); await p.click('#cortes [data-campo=cortes]');
    for (const [i, c] of ['lado', 'frente'].entries()) { await p.click(`#fundo [data-corte=${c}]`); await p.waitForTimeout(3000); await foto(p, g, o + i, `corte-${m}-${c}`, `Corte de ${c}, ${m}`); }
    if (m === 'masculino') { await p.click('#ocultar-nomes'); await p.waitForTimeout(600); await foto(p, g, 9, 'corte-sem-nomes', 'Corte sem os nomes'); }
  }),
  mergulhos('Mergulho: feminino', [['ovario', 'Ovário'], ['foliculo', 'Folículo maduro'], ['ovocito', 'Ovócito'], ['tuba', 'Tuba uterina'], ['tuba_parede', 'Parede da tuba'], ['tuba_celulas', 'Células da tuba'], ['utero', 'Útero'], ['endometrio', 'Endométrio'], ['endometrio_celulas', 'Células do endométrio']]),
  mergulhos('Mergulho: masculino', [['testiculo', 'Testículo'], ['tubulo', 'Túbulo seminífero'], ['espermatozoide', 'Espermatozoide']]),
  async () => {
    const g = 'Linhas do tempo e nave', p = await abrir(); await ir(p, 'feminino'); await p.click('#ver-dias'); await p.waitForFunction(() => atlas.modo === 'celulas' && atlas.atual?.dias !== undefined || atlas.semana !== undefined); await p.waitForTimeout(2500); await p.evaluate(() => { if (atlas.tocando) document.querySelector('#tocar').click(); });
    for (const [i, [t, n]] of [[-0.6, 'Primeiros dias: ovulação'], [0.2, 'Primeiros dias: fecundação'], [5.4, 'Primeiros dias: blastocisto'], [7, 'Primeiros dias: implantação']].entries()) { await p.evaluate((x) => atlas.porSemana(x), t); await p.waitForTimeout(900); await foto(p, g, i, `dias-${i + 1}`, n); }
    await cena(p, 'formacao_f'); await foto(p, g, 4, 'formacao', 'Formação no embrião'); await cena(p, 'ovocito'); await p.click('#entrar-nave'); await p.waitForTimeout(2500); await foto(p, g, 5, 'nave', 'Nave');
  },
  ...[['espera', 'Enquanto abre', (p) => p.route('**/*.glb', () => {}), 5000], ['erro-fichas', 'Erro: sem as fichas', (p) => p.route('**/fichas.json', (r) => r.abort()), 2500], ['erro-3d', 'Erro: sem 3D', (p) => p.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; }), 2500]].map(([a, n, antes, t], i) => async () => { const p = await abrir({}, antes); await p.waitForTimeout(t); await foto(p, 'Espera, erro e tela deitada', i, a, n); }),
  async () => { const p = await abrir(); await p.route('**/*.glb', (r) => r.abort()); await p.click('.portas [data-aba=masculino]'); await p.waitForTimeout(3000); await foto(p, 'Espera, erro e tela deitada', 3, 'erro-modelo', 'Erro: sem o modelo'); },
  async () => { const p = await abrir({ viewport: { width: 844, height: 390 } }); await foto(p, 'Espera, erro e tela deitada', 4, 'deitado', 'Deitado', true); await ir(p, 'feminino'); await foto(p, 'Espera, erro e tela deitada', 5, 'deitado-corpo', 'Deitado, corpo', true); },
];
async function telas() {
  fs.rmSync(`${__dirname}/visual`, { recursive: true, force: true }); fs.mkdirSync(`${__dirname}/visual`);
  const fila = [...TELAS]; await Promise.all([0, 1, 2, 3].map(async () => { while (fila.length) await fila.shift()(); }));
  const figura = (x) => `<figure${x.deitada ? ' class="d"' : ''}><a href="visual/${x.arquivo}.jpg"><img src="visual/${x.arquivo}.jpg" alt="${x.nome}" loading="lazy"></a><figcaption>${x.nome}</figcaption></figure>`;
  const corpo = Object.entries(grupos).map(([n, l]) => `<h2>${n}</h2>\n<div>${l.sort((a, b) => a.ordem - b.ordem).map(figura).join('')}</div>`).join('\n');
  const pagina = `${__dirname}/visual.html`, t = fs.readFileSync(pagina, 'utf8'), [a, b] = ['<!-- telas -->', '<!-- fim das telas -->'];
  if (!t.includes(a) || !t.includes(b)) throw new Error('visual.html sem as marcas das telas');
  fs.writeFileSync(pagina, t.slice(0, t.indexOf(a) + a.length) + `\n${corpo}\n` + t.slice(t.indexOf(b)));
}

// ----- vídeo: o relógio da página anda quadro a quadro, então sai liso mesmo num computador lento -----
const QPS = 25;
async function roteiro(p, quadro) {
  const passa = async (s) => { for (let i = 0; i < Math.round(s * QPS); i++) await quadro(); };
  const ate = async (f, x) => { for (let i = 0; i < 1500 && !(await p.evaluate(f, x)); i++) { await p.clock.runFor(1000 / QPS); await p.waitForTimeout(15); } };
  const dedo = (x, y) => p.evaluate(([x, y]) => { let d = document.querySelector('#dedo'); if (!d) { d = document.createElement('i'); d.id = 'dedo'; d.style.cssText = 'position:fixed;width:44px;height:44px;margin:-22px;border-radius:50%;background:#9c2f2855;border:2px solid #fff;z-index:99;pointer-events:none'; document.body.append(d); } d.hidden = x === null; if (x !== null) { d.style.left = `${x}px`; d.style.top = `${y}px`; } }, [x, y]);
  const toca = async (seletor) => { const c = await p.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.offsetParent), r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, seletor); await dedo(...c); await passa(0.45); await dedo(null); await p.evaluate((s) => [...document.querySelectorAll(s)].find((x) => x.offsetParent).click(), seletor); };
  const desce = async (id, seletor) => { await toca(seletor); for (let i = 0; i < 4 * QPS; i++) { await quadro(); if (await p.evaluate((x) => atlas.modo === 'celulas' && atlas.dados.cenas.find((c) => c.id === x).nome === document.querySelector('#titulo-cena strong').textContent && !atlas.voando, id)) break; } await ate((x) => document.querySelector('#titulo-cena strong').textContent === atlas.dados.cenas.find((c) => c.id === x).nome && !atlas.voando, id); };
  await ate(() => window.atlas?.modo === 'inicio' && atlas.atual);
  await p.evaluate(() => { const r = atlas.render, desenha = r.render.bind(r); r.render = (c, k) => { c.updateMatrixWorld(); k.updateMatrixWorld(); window.desenhar = () => desenha(c, k); }; }); // só desenha o quadro que vai ser fotografado, uma vez
  await passa(1.6);
  await toca('.portas [data-aba=feminino]'); await ate(() => atlas.modo === 'feminino' && atlas.atual && !atlas.voando); await passa(1);
  await p.mouse.move(110, 420); await p.mouse.down(); for (let k = 1; k <= 36; k++) { await p.mouse.move(110 + 90 * Math.sin(k / 36 * Math.PI), 420); await passa(1 / QPS); } await p.mouse.up(); await passa(1);
  await desce('tuba', '#marcas [data-mergulho=tuba]'); await passa(2);
  await desce('tuba_parede', '#marcas button'); await passa(2);
  await desce('tuba_celulas', '#marcas button'); await passa(3.5);
  const onde = await p.evaluate(() => { const l = []; for (let y = 200; y < 420; y += 8) for (let x = 60; x < 330; x += 8) if (atlas.tocado(x, y)?.object.userData.id === 'te_ciliada') l.push([x, y]); return l[l.length >> 1]; });
  await dedo(...onde); await passa(0.45); await dedo(null); await p.touchscreen.tap(...onde); await ate(() => atlas.escolha); await passa(3.5);
}
async function video() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-')), p = await (await nav.newContext({ ...IPHONE, deviceScaleFactor: 1.5, serviceWorkers: 'block' })).newPage(); p.setDefaultTimeout(90000); p.on('pageerror', (e) => erros.push(e.message));
  await p.clock.install({ time: 0 }); await p.clock.pauseAt(1000); await p.goto(url); let n = 0; // parado: só anda quando o roteiro manda
  await roteiro(p, async () => {
    await p.clock.runFor(1000 / QPS);
    await p.evaluate((ms) => { for (const a of document.getAnimations()) { a.pause(); a.t = (a.t ?? 0) + ms; const fim = a.effect.getComputedTiming().endTime; if (a.t >= fim) a.finish(); else a.currentTime = a.t; } window.desenhar?.(); }, 1000 / QPS); // as animações da tela seguem o mesmo relógio
    await p.screenshot({ path: `${d}/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 });
  });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(QPS), '-i', `${d}/%05d.jpg`, '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-crf', '25', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${__dirname}/fluxo.mp4`]);
  console.log(`vídeo: ${n} quadros, ${(n / QPS).toFixed(1)} s`); fs.rmSync(d, { recursive: true });
}
(async () => {
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r)); url = `http://127.0.0.1:${servidor.address().port}/`;
  nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const quer = process.argv[2]; if (quer !== 'video') { await telas(); console.log(`telas: ${Object.values(grupos).flat().length}`); } if (quer !== 'telas') await video();
  await nav.close(); servidor.close(); if (erros.length) { console.log('erros na página:', [...new Set(erros)]); process.exitCode = 1; }
})().catch((e) => { console.error(e); process.exit(1); });
