// Servir somente a saída de publicar.py em servidor separado da Central.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
async function testar() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    for (const url of process.argv.slice(2)) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
      const falhas = [],
        arquivos = new Set()
      page.on('pageerror', (e) => falhas.push(e.message))
      page.on('response', (r) => {
        if (!r.ok() && !r.url().endsWith('/favicon.ico')) falhas.push(r.status() + ' ' + r.url())
        if (r.ok()) arquivos.add(r.url().split('/').at(-1))
      })
      await page.goto(url)
      await page.waitForFunction(
        () => performance.getEntriesByType('resource').some((r) => r.name.endsWith('index.pck')),
        null,
        { timeout: 30000 },
      )
      await page.waitForTimeout(2000)
      assert(arquivos.has('index.pck') && arquivos.has('index.wasm'))
      assert(await page.locator('canvas').first().isVisible())
      assert.deepEqual(falhas, [])
      console.log(await page.title(), arquivos.size, 'recursos')
      if (process.env.CAPTURAS)
        await page.screenshot({
          path:
            process.env.CAPTURAS +
            '/' +
            new URL(url).pathname.split('/').filter(Boolean).at(-1) +
            '.png',
        })
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
testar().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
