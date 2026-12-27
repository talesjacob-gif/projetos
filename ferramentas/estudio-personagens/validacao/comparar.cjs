const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function verificar(browser) {
  const pagina = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const erros = []
  pagina.on('pageerror', (e) => erros.push(e.message))
  pagina.on('console', (m) => {
    if (m.type() === 'error') erros.push(m.text())
  })
  const abrir = (seletor) => pagina.locator(seletor).tap()
  await pagina.goto(new URL('comparar/', process.env.ESTUDIO_URL || 'http://127.0.0.1:8731/').href)
  await pagina.locator('#estado').waitFor({ state: 'hidden' })
  const visiveis = () =>
    pagina.locator('section:visible').evaluateAll((lista) => lista.map((el) => el.dataset.id))
  assert.deepEqual(await visiveis(), ['C'])
  const mover = (seletor, valor) =>
    pagina.locator(seletor).evaluate((el, v) => {
      el.value = v
      el.dispatchEvent(new Event('input'))
    }, valor)
  const verTempo = () => pagina.locator('#tempo').inputValue()
  await abrir('#foto')
  assert(await pagina.locator('dialog img').isVisible())
  await abrir('#fechar')
  await abrir('#velocidade')
  assert.equal(await pagina.locator('#velocidade').textContent(), '0,5×')
  await abrir('[data-gesto="vergonha"]')
  await mover('#tempo', 4100)
  for (const id of ['A', 'B', 'C']) {
    await abrir('[data-versao="' + id + '"]')
    assert.deepEqual(await visiveis(), [id])
    assert.equal(await verTempo(), '4100')
  }
  await mover('#giro', 18)
  assert.equal(await pagina.locator('#centro').textContent(), '18°')
  await abrir('#centro')
  assert.equal(await pagina.locator('#giro').inputValue(), '0')
  await abrir('section[data-id="C"] button')
  assert.deepEqual(await visiveis(), ['A', 'B', 'C'])
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1280, 720],
  ]) {
    await pagina.setViewportSize({ width, height })
    await pagina.waitForFunction(() => document.body.scrollWidth <= innerWidth)
    if (width > height) assert.deepEqual(await visiveis(), ['A', 'B', 'C'])
  }
  // Copiar no mesmo quadro que renderizou, pois o WebGL descarta o buffer depois.
  for (const nome of ['olhar', 'vergonha', 'pulo']) {
    await abrir('[data-gesto="' + nome + '"]')
    const medidas = await pagina.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = 150
      c.height = 160
      const ctx = c.getContext('2d', { willReadFrequently: true })
      const tempo = document.querySelector('#tempo')
      return [0, 4050, 6700, 9000].map((valor) => {
        tempo.value = valor
        tempo.dispatchEvent(new Event('input'))
        return [...document.querySelectorAll('canvas')].map((tela) => {
          ctx.clearRect(0, 0, 150, 160)
          ctx.drawImage(tela, 0, 0, 150, 160)
          const px = ctx.getImageData(0, 0, 150, 160).data
          let total = 0,
            base = 0,
            soma = 0
          for (let i = 3; i < px.length; i += 4)
            if (px[i] > 127) {
              total++
              base = Math.floor(i / 600)
              soma += (i % 197) * px[i - 3]
            }
          return { total, base, soma }
        })
      })
    })
    for (const linha of medidas)
      for (const m of linha) assert(m.total > 3400 && m.base < 159, JSON.stringify(m))
    for (let i = 0; i < 3; i++) {
      assert(new Set(medidas.map((l) => l[i].soma)).size >= 3)
      if (nome === 'pulo') assert(medidas[1][i].base < medidas[0][i].base - 10)
    }
  }
  await abrir('#inicio')
  assert.equal(await verTempo(), '0')
  await abrir('#play')
  await pagina.waitForFunction(() => document.querySelector('#tempo').valueAsNumber > 200)
  await abrir('#play')
  await abrir('[data-gesto="olhar"]')
  await mover('#tempo', 0)
  await pagina.touchscreen.tap(1060, 365)
  // O link enviado para revisão conserva o 3D nas duas orientações.
  await pagina.goto(new URL('?versao=C', pagina.url()).href)
  await pagina.locator('#estado').waitFor({ state: 'hidden' })
  assert.deepEqual(await visiveis(), ['C'])
  assert.match(await pagina.locator('#estado a').getAttribute('href'), /pinguim-3d\.mp4$/)
  for (const [width, height] of [
    [390, 844],
    [844, 390],
  ]) {
    await pagina.setViewportSize({ width, height })
    await pagina.evaluate(() => new Promise(requestAnimationFrame))
    assert.deepEqual(await visiveis(), ['C'])
    await mover('#giro', width > height ? -20 : 20)
    for (const [gesto, instante] of [
      ['vergonha', 4100],
      ['pulo', 4200],
    ]) {
      await abrir('[data-gesto="' + gesto + '"]')
      await mover('#tempo', instante)
      assert.equal(await verTempo(), String(instante))
    }
  }
  assert.deepEqual(erros, [])
  console.log(
    'Comparador OK. Três técnicas, três gestos, toque, pausa, busca, giro e troca de orientação.',
  )
}
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    await verificar(browser)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
