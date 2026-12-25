// Rode com o servidor da pasta do editor já ativo. Veja README.md.
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const { chromium } = require('playwright')
const base = process.env.ESTUDIO_URL || 'http://127.0.0.1:8731/'

async function testar(browser) {
  const pagina = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const erros = []
  pagina.on('pageerror', (e) => erros.push(e.message))
  pagina.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text())
  })
  pagina.on('dialog', (d) => d.accept())
  const clicar = (s) => pagina.locator(s).tap()
  const mudar = (nome, valor) =>
    pagina.getByRole('slider', { name: nome, exact: true }).evaluate((el, n) => {
      el.value = n
      el.dispatchEvent(new Event('input'))
      el.dispatchEvent(new Event('change'))
    }, valor)
  const baixar = async (s) => {
    const [dl] = await Promise.all([pagina.waitForEvent('download'), clicar(s)])
    return dl.path()
  }
  await pagina.goto(base)
  await pagina.waitForSelector('#camadas .item', { state: 'attached' })
  await clicar('#play')
  await clicar('#proximo')
  await clicar('[data-painel=esquerda]')
  await pagina.locator('#camadas').getByText('Cauda').tap()
  await clicar('[data-painel=direita]')
  await mudar('Atraso', 210)
  await mudar('Respiração', 79)
  const arquivo = await baixar('#salvar')
  const dados = JSON.parse(await fs.readFile(arquivo))
  assert.equal(dados.partes.find((v) => v.papel === 'cauda').atraso, 210)
  assert.equal(dados.intensidade, 79)
  assert(dados.referencia)
  await clicar('#exportar')
  const pacote = JSON.parse(await fs.readFile(await baixar('#pacote')))
  delete dados.referencia
  assert.deepEqual(pacote, dados)
  await clicar('#projeto')
  await clicar('#pipa')
  await pagina.getByText('Pipa', { exact: true }).waitFor()
  assert.equal(await pagina.locator('#camadas .item').count(), 6)
  await clicar('#projeto')
  await clicar('#ler')
  await pagina.setInputFiles('#leitor', arquivo)
  await pagina.waitForFunction(() => document.querySelector('#nome').textContent === 'Pasqualin')
  assert.equal(await pagina.locator('input[aria-label="Respiração"]').inputValue(), '79')
  await clicar('#testar')
  await pagina.waitForFunction(() => document.querySelector('#clipe').value === '1')
  await pagina.waitForFunction(() => document.querySelector('#clipe').value === '0')
  for (const cena of ['Jardim', 'Luar']) {
    const pronto = pagina.waitForEvent('console', {
      predicate: (m) => m.text().includes('Personagem carregado Pasqualin'),
    })
    await pagina.goto(base + 'exemplos/index.html?cena=' + cena)
    await pronto
    await pagina.locator('canvas').tap()
    await pagina.waitForTimeout(450)
    assert(await pagina.locator('output').isHidden())
  }
  assert.deepEqual(erros, [])
  console.log('Edição, toque, arquivos e os dois exemplos passaram no Chromium.')
}
chromium
  .launch({ executablePath: process.env.CHROMIUM, args: ['--enable-unsafe-swiftshader'] })
  .then(async (browser) => {
    try {
      await testar(browser)
    } finally {
      await browser.close()
    }
  })
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
