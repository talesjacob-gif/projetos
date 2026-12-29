// Rodar apenas com banco descartável e cópia dos pedidos dos dois pilotos.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
async function teste() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
    p.setDefaultTimeout(10000)
    const erros = []
    p.on('pageerror', (e) => erros.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 200))
    })
    const base = 'http://127.0.0.1:3402/'
    const painel = await (await p.request.get(base + 'api/painel')).json()
    const { previas, ...semCatalogo } = painel
    const destino = (n) =>
      'https://talesjacob-gif.github.io/projetos/testes/' + previas[n].codigo + '/'
    const remoto = structuredClone(previas)
    let online = true,
      cache = false
    await p.route('**/*', (r) => {
      const url = r.request().url()
      if (url === base + 'api/painel') return r.fulfill({ json: cache ? painel : semCatalogo })
      if (url === 'https://talesjacob-gif.github.io/projetos/previas.json')
        return r.fulfill({
          status: online ? 200 : 503,
          json: online ? remoto : {},
          headers: { 'Access-Control-Allow-Origin': '*' },
        })
      if (url.startsWith('https://api.github.com/repos/talesjacob-gif/projetos/issues?'))
        return r.fulfill({
          json: painel.issues.map((i) => ({ ...i, pull_request: i.pr, comments: 0 })),
          headers: { 'Access-Control-Allow-Origin': '*' },
        })
      // Entregas vazias: este percurso confere as prévias e os pedidos.
      const api = 'https://api.github.com/repos/talesjacob-gif/projetos/'
      if (url === api + 'commits/main' || url.startsWith(api + 'git/trees/') || url.startsWith(api + 'pulls?'))
        return r.fulfill({
          json: url.includes('pulls?') ? [] : { sha: 'a'.repeat(40), tree: [], truncated: false },
          headers: { 'Access-Control-Allow-Origin': '*' },
        })
      return url.startsWith(base) ? r.continue() : r.abort()
    })
    for (const rota of [
      '.git/config',
      'central.sqlite',
      'pedidos.json',
      'central/servidor.py',
      'jogos/',
    ]) {
      assert.equal((await p.request.get(base + rota)).status(), 404)
    }
    assert.equal((await p.request.post(base + 'api/projeto/112', { data: {} })).status(), 403)
    await p.goto(base)
    const clicar = (t) => p.getByText(t, { exact: true }).first().click()
    const largura = async () =>
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await p.locator('.hero img').evaluate((img) => img.decode())
    await p.getByText('Testar agora').waitFor()
    for (const n of [112, 115]) assert.equal(await p.locator('a[href="' + destino(n) + '"]').count(), 1)
    await largura()
    if (process.env.CAPTURAS) await p.screenshot({ path: process.env.CAPTURAS + '/home.png' })
    await p.locator('.hero').click()
    const jogar = p.getByText('Jogar prévia', { exact: false })
    assert.equal(await jogar.getAttribute('href'), destino(115))
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await clicar('Copiar link')
    await p.getByText('Copiado.').waitFor()
    assert.equal(await p.evaluate(() => navigator.clipboard.readText()), destino(115))
    await p.locator('#modal button').click()
    remoto[115].codigo = 'd'.repeat(24)
    await p.locator('#refresh').click()
    await p.getByText(/atualizado nesta sessão/).waitFor()
    assert.equal(
      await jogar.getAttribute('href'),
      destino(115).replace(previas[115].codigo, remoto[115].codigo),
    )
    remoto[115].codigo = previas[115].codigo
    online = false
    await p.reload()
    assert((await jogar.getAttribute('href')).startsWith('https://raw.githack.com/'))
    cache = true
    await p.reload()
    await p.getByText(/Estúdio Play em cache/).waitFor()
    assert.equal(await jogar.getAttribute('href'), destino(115))
    online = true
    await p.reload()
    await clicar('Artes')
    await p.locator('#operacao').selectOption('2')
    assert.match(await p.locator('#custo').innerText(), /Sem gasto/)
    await p.locator('#texto').fill('céu azul')
    assert.match(await p.locator('#custo').innerText(), /Usa crédito/)
    await clicar('Equipe')
    await clicar('Claude')
    await p.getByRole('heading', { name: 'Revisão independente' }).waitFor()
    await p.locator('#texto').fill('Ensaio local <svg onload=alert(1)>')
    await clicar('Guardar rascunho')
    await p.getByText(/Ensaio local/).waitFor()
    await clicar('Muse')
    await p.locator('h2').filter({ hasText: 'criativa' }).waitFor()
    assert.equal(await p.getByText(/Ensaio local/).count(), 0)
    await p.setViewportSize({ width: 320, height: 620 })
    await largura()
    await clicar('Projetos')
    await p.locator('a[href="#projeto/112"]').click()
    await p.locator('a[href$="/pull/114"]').waitFor()
    assert.equal(await jogar.getAttribute('href'), destino(112))
    if (process.env.CAPTURAS) await p.screenshot({ path: process.env.CAPTURAS + '/projeto.png' })
    await largura()
    await clicar('Ver em 3D')
    const endereco = await p.locator('video').getAttribute('src')
    const bytes = await p.request.get(new URL(endereco, base).href, { headers: { Range: 'bytes=0-1' } })
    assert.equal(bytes.status(), 206)
    assert.equal((await bytes.body()).length, 2)
    await p.locator('#modal button').click()
    await clicar('Revisar no editor')
    await p.getByText('pinguim.projeto.json', { exact: true }).click()
    await p
      .locator('#nome')
      .filter({ hasText: /pinguim/i })
      .waitFor()
    await p.locator('#projeto').click()
    await clicar('Guardar versão na Central')
    await p.getByText(/Versão guardada na Central/).waitFor()
    await p.locator('#projeto').click()
    await clicar('Voltar à Oficina')
    await p.locator('a[href*="versao="]').first().click()
    await p
      .locator('#nome')
      .filter({ hasText: /pinguim/i })
      .waitFor()
    assert.deepEqual(erros, [])
    console.log('Navegação, prévia, arte, rascunho isolado e versão editável restaurada.')
  } finally {
    await browser.close()
  }
}
teste().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
