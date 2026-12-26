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
    await p.route('**/*', (r) =>
      r.request().url().startsWith('http://127.0.0.1:3402/') ? r.continue() : r.abort(),
    )
    const base = 'http://127.0.0.1:3402/'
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
    if (process.env.CAPTURAS) await p.screenshot({ path: process.env.CAPTURAS + '/home.png' })
    await p.locator('.hero').click()
    assert(
      (await p.getByText('Jogar prévia', { exact: false }).getAttribute('href')).startsWith(
        'https://raw.githack.com/',
      ),
    )
    await clicar('Artes')
    await p.locator('#operacao').selectOption('2')
    assert.match(await p.locator('#custo').innerText(), /Sem gasto/)
    await p.locator('#texto').fill('céu azul')
    assert.match(await p.locator('#custo').innerText(), /Usa crédito/)
    await clicar('Equipe')
    await clicar('Claude')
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
