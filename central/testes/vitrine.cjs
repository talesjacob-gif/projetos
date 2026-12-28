// Rodar com a saída de vitrine.py servida em um endereço separado da Central.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function testar(base) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
    const falhas = []
    p.on('pageerror', e => falhas.push(e.message))
    p.on('response', r => {
      if (!r.ok() && !r.url().endsWith('/favicon.ico')) falhas.push(r.status() + ' ' + r.url())
    })
    await p.route('https://api.github.com/**', r => {
      falhas.push(r.request().url())
      return r.abort()
    })
    const catalogo = await (await p.request.get(base + 'catalogo.json')).json()
    await p.goto(base)
    await p.getByRole('button',{name:'Aplicativos',exact:true}).click()
    await p.locator('#sections a.play').first().waitFor()
    for(const link of await p.locator('#sections a.play').all()){
      assert.equal(await link.textContent(),'ABRIR')
      assert.equal((await p.request.get(new URL(await link.getAttribute('href'),base).href)).status(),200)
    }
    await p.getByRole('button',{name:'Jogos',exact:true}).click()
    const links = p.locator('#sections a.play')
    await p.waitForFunction(n => document.querySelectorAll('#sections a.play').length === n, catalogo.length)
    const caminhos = await links.evaluateAll(itens => itens.map(a => a.href))
    assert.deepEqual(caminhos.sort(), catalogo.map(([cat, nome]) =>
      new URL('jogos/' + cat + '/' + nome + '/', base).href).sort())
    for (const url of caminhos) {
      const ficha = await (await p.request.get(url + 'vitrine.json')).json()
      assert.equal((await p.request.get(url + ficha.capa)).status(), 200)
      assert.equal((await p.goto(url)).status(), 200)
      if (await p.locator('script[src*="index.js"]').count()) {
        await p.waitForFunction(() => ['index.wasm', 'index.pck'].every(
          nome => performance.getEntriesByType('resource').some(r => r.name.endsWith(nome))))
        assert(await p.locator('canvas').first().isVisible())
      }
      console.log(ficha.nome)
    }
    assert.deepEqual(falhas, [])
  } finally {
    await browser.close()
  }
}
testar(process.argv[2]).catch(e => { console.error(e); process.exitCode = 1 })
