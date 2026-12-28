// Testes sem autenticação ou escrita remota. Sirva a pasta por HTTP antes de executar.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const fs = require('node:fs')
const url = process.argv[2] || 'http://127.0.0.1:3843/aplicativos/Estudio-de-Projetos/'
const shots = process.env.CAPTURAS
async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    })
    const p = await context.newPage(),
      errors = [],
      methods = []
    p.on('pageerror', (err) => errors.push(err.message))
    p.on('request', (r) => methods.push(r.method()))
    p.setDefaultTimeout(4500)
    const act = (a) => p.locator('[data-a="' + a + '"]:visible').first()
    const tap = async (a) =>
      ((await p.locator('dialog[open]').count())
        ? p.locator('dialog [data-a="' + a + '"]:visible').first()
        : act(a)
      ).tap()
    const all = (q) => p.locator(q)
    const txt = (q) => all(q).first().innerText()
    const shot = async (name) => {
      if (shots) {
        await p.waitForTimeout(140)
        await p.screenshot({ path: shots + '/' + name + '.png' })
      }
    }
    const width = async () =>
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'Excedeu largura',
      )
    const open = (id) => {
      return tap('projects').then(() => tap('pick:' + id))
    }
    await p.goto(url)
    await p.waitForSelector('.door')
    await p.evaluate(() =>
      Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, r) => setTimeout(() => r(Error('cache offline')), 6500)),
      ]),
    )
    await p.reload()
    await p.waitForSelector('.door')
    await context.setOffline(true)
    await p.reload()
    await p.waitForSelector('.door')
    assert.equal(await all('.door').count(), 12)
    assert.match(await txt('header'), /#125/)
    await shot('planta')
    for (const [w, h] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [430, 932],
      [768, 1024],
      [1280, 800],
      [1480, 960],
    ]) {
      await p.setViewportSize({ width: w, height: h })
      await width()
      assert.deepEqual(
        await p
          .locator('.plate')
          .evaluateAll((nodes) =>
            nodes.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.innerText),
          ),
        [],
      )
      if (w === 1480) await shot('desktop')
    }
    await p.setViewportSize({ width: 390, height: 844 })
    await tap('trial')
    await tap('try')
    await p.waitForSelector('.miss')
    await tap('choice:1')
    await tap('try')
    await p.waitForSelector('.won')
    const first = await txt('#result')
    await shot('teste')
    await tap('trocas')
    await tap('request:mundo')
    assert.match(await txt('.request'), /25%/)
    await tap('reply:mundo:0')
    await tap('map')
    await shot('troca')
    await tap('trial')
    await tap('choice:2')
    await tap('try')
    await p.waitForSelector('.won')
    const second = await txt('#result')
    assert.notEqual(first, second)
    await tap('close')
    await tap('room:tela')
    await shot('material')
    await tap('tab:inbox')
    await tap('ack:tela')
    await tap('map')
    await tap('mesa')
    assert.equal(await p.locator('.project .stack a').count(), 2)
    await tap('versions')
    await tap('version:base')
    assert.match(await txt('header'), /Publicado/)
    assert.match(await txt('.project'), /revisão em andamento/i)
    await tap('versions')
    await tap('version:8ca12bd82b1ec05ce7d9b91695cea5b35fbba10c')
    await tap('projects')
    assert.equal(await all('dialog .pick').count(), 28)
    await shot('projetos')
    await p.locator('dialog input').fill('metalepsis')
    assert.equal(await all('dialog .pick').count(), 1)
    await tap('pick:127')
    assert.match(await txt('header'), /#136/)
    assert.match(await txt('.project'), /66ee473/)
    await tap('map')
    await tap('room:som')
    assert.ok(await act('audio:impressora').isVisible())
    await tap('audio:impressora')
    await shot('audio')
    await tap('library')
    await all('#memo').fill('Sincronizar o som com o gesto.')
    await tap('memo:som')
    await tap('close')
    await tap('draft')
    await all('#draft').fill('Teste local do Metalepsis')
    await tap('close')
    await open(145)
    await tap('library')
    assert.match(await txt('#sheet'), /Sincronizar o som/)
    await tap('close')
    await tap('draft')
    assert.ok(!(await all('#draft').inputValue()).includes('Teste local do Metalepsis'))
    await tap('close')
    await tap('map')
    await tap('trial')
    await tap('choice:1')
    await tap('try')
    assert.match(await txt('#result'), /52 px/)
    await tap('choice:2')
    await p.keyboard.press('ArrowRight')
    assert.match(await txt('#result'), /Deslize reconhecido/)
    await tap('close')
    const keys = [
      'plano',
      'regras',
      'codigo',
      'arte',
      'elenco',
      'mundo',
      'texto',
      'som',
      'tela',
      'teste',
      'entrega',
    ]
    for (const id of [99, 127, 145]) {
      await open(id)
      for (const k of keys) {
        await tap('map')
        await tap('room:' + k)
        const body = await txt('.piece')
        assert.ok(
          body.length > 76 && !body.includes('undefined') && !body.includes('Ainda falta material'),
          id + ' ' + k,
        )
        for (const other of [99, 127, 145].filter((x) => x !== id))
          assert.ok(
            !body.includes(
              ['Molho de Chaves', 'Metalepsis', 'Atlas de Reprodução Humana'][
                [99, 127, 145].indexOf(other)
              ],
            ),
          )
        await width()
        await tap('tab:tools')
        assert.ok(await all('#visit .panel').count())
        if (id === 145 && k === 'texto') await shot('atlas')
      }
    }
    await tap('map')
    await open(86)
    await tap('map')
    await tap('room:elenco')
    await shot('pasqualin')
    await tap('tab:tools')
    assert.match(await p.locator('#visit a').first().getAttribute('href'), /estudio-personagens/)
    await p.keyboard.press('ArrowLeft')
    assert.equal(await txt('h1'), 'Direção de Arte')
    const box = await all('.hero').boundingBox()
    const client = await context.newCDPSession(p)
    for (const rate of [30, 60, 120]) {
      for (let j = 0; j <= rate; j++)
        await client.send('Input.dispatchTouchEvent', {
          type: j === 0 ? 'touchStart' : 'touchMove',
          touchPoints: [{ x: box.x + box.width * 0.8 - (200 * j) / rate, y: box.y + 32 }],
        })
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await p.waitForFunction(() => document.querySelector('h1').textContent === 'Personagens')
      await p.keyboard.press('ArrowLeft')
    }
    await p.reload()
    await p.waitForSelector('.door')
    assert.match(await txt('header'), /Pasqualin/)
    await open(99)
    await tap('trial')
    assert.match(await txt('#sheet'), /Aproximar a plataforma/)
    assert.deepEqual(errors, [])
    assert.ok(methods.every((m) => m === 'GET'))
    console.log(
      'OK: 28 projetos, 33/33 salas, 7 larguras, gestos em 3 frequências, teclado, revisão, respostas, retorno offline, isolamento, cadernos, rascunhos e GET. ' +
        first +
        ' / ' +
        second,
    )
  } finally {
    await browser.close()
  }
}
main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
