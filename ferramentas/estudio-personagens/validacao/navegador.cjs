// Rode com o servidor da pasta do editor já ativo. Veja README.md.
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const { resolve } = require('node:path')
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
  // O toque no controle visível precisa realmente pedir o seletor do sistema.
  const escolher = async (s, arquivo) => {
    const [seletor] = await Promise.all([
      pagina.waitForEvent('filechooser', { timeout: 5000 }),
      clicar(s),
    ])
    await seletor.setFiles(arquivo)
  }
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
  await clicar('button[data-painel=esquerda]')
  await pagina.locator('#camadas').getByText('Cauda').tap()
  await clicar('button[data-painel=direita]')
  await mudar('Atraso', 210)
  await mudar('Respiração', 79)
  // A aba é recarregada sem Salvar. O rascunho deve manter a edição.
  await pagina.waitForTimeout(650)
  await pagina.reload()
  await clicar('#recuperar')
  await pagina.waitForSelector('#janela', { state: 'hidden' })
  await clicar('button[data-painel=direita]')
  assert.equal(await pagina.locator('input[aria-label="Respiração"]').inputValue(), '79')
  await clicar('button[data-painel=esquerda]')
  await pagina.locator('#camadas').getByText('Cauda').tap()
  await clicar('button[data-painel=direita]')
  assert.equal(await pagina.locator('input[aria-label="Atraso"]').inputValue(), '210')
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
  await escolher('#ler', arquivo)
  await pagina.waitForFunction(() => document.querySelector('#nome').textContent === 'Pasqualin')
  assert.equal(await pagina.locator('input[aria-label="Respiração"]').inputValue(), '79')
  await clicar('button[data-painel=tempo]')
  await pagina.selectOption('#clipe', '1')
  await clicar('#play')
  const chave = pagina.locator('.faixa[data-id="fim"] button[data-t="0.4"]')
  await chave.scrollIntoViewIfNeeded()
  const r = await chave.boundingBox()
  assert.ok(r.width >= 44 && r.height >= 44)
  // Fora do desenho de 9 px, ainda dentro da área de toque.
  await pagina.touchscreen.tap(r.x + 35, r.y + 22)
  await mudar('Instante', 47)
  await clicar('#fimPose')
  assert.equal(await pagina.locator('.faixa[data-id="fim"] [data-t="0.47"]').count(), 1)
  assert.equal(await pagina.locator('.faixa[data-id="topo"] [data-t="0.4"]').count(), 1)
  await pagina.selectOption('#clipe', 'nova')
  await pagina.fill('#nomeReacao', 'Aceno')
  await clicar('#confirmarReacao')
  await clicar('#novaPose')
  await mudar('Rotação', 15)
  await clicar('#fimPose')
  const varios = JSON.parse(await fs.readFile(await baixar('#salvar')))
  assert.equal(varios.ciclos[2].nome, 'Aceno')
  assert.equal(Object.keys(varios.ciclos[2].poses[1].ajustes).length, 1)
  await pagina.selectOption('#clipe', '0')
  await clicar('#testar')
  await pagina.waitForFunction(() => document.querySelector('#clipe').value === '1')
  await clicar('#testar')
  await pagina.waitForFunction(() => document.querySelector('#clipe').value === '0')
  // Abrir um arquivo v1 com uma única pintura, depois importar uma peça 16 × 12.
  await clicar('#projeto')
  const antiga = JSON.parse(await fs.readFile(arquivo))
  antiga.versao = 1
  delete antiga.movimentos.balancar
  await escolher('#ler', {
    name: 'antigo.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(antiga)),
  })
  await pagina.waitForFunction(() => document.querySelector('#clipe').options.length === 3)
  await clicar('button[data-painel=esquerda]')
  await clicar('#adicionar')
  await escolher('#img', [])
  assert(await pagina.locator('#janela').isVisible())
  const pequena = await pagina.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 16
    canvas.height = 12
    canvas.getContext('2d').fillRect(0, 0, 16, 12)
    return canvas.toDataURL().split(',')[1]
  })
  const png = {
    name: 'peca.png',
    mimeType: 'image/png',
    buffer: Buffer.from(pequena, 'base64'),
  }
  await escolher('#img', png)
  await pagina.waitForFunction(() => document.querySelectorAll('#camadas .item').length === 6)
  const pecas = JSON.parse(await fs.readFile(await baixar('#salvar')))
  assert.equal(pecas.versao, 2)
  const area = await pagina.evaluate(async (src) => {
    const img = new Image()
    img.src = src
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 750
    canvas.height = 800
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const bytes = ctx.getImageData(0, 0, 750, 800).data
    let n = 0
    for (let i = 3; i < bytes.length; i += 4) if (bytes[i]) n++
    return n
  }, pecas.imagens[pecas.partes.at(-1).id])
  assert.equal(area, 16 * 12)
  await clicar('#comparar')
  await escolher('#trocar', png)
  await pagina.getByText('Referência importada.', { exact: true }).waitFor()
  await clicar('#fecharRef')
  await clicar('#projeto')
  await clicar('#novo')
  await escolher('#primeira', png)
  await pagina.waitForFunction(() => document.querySelectorAll('#camadas .item').length === 1)
  await pagina.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await pagina.evaluate(async () => {
    const blob = await (await fetch('arte/icone-180.png')).blob()
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
  })
  await clicar('button[data-painel=esquerda]')
  await clicar('#adicionar')
  await clicar('#colar')
  await pagina.waitForFunction(() => document.querySelectorAll('#camadas .item').length === 2)
  await baixar('#salvar')
  // O editor é independente da rede e dos jogos. Use uma árvore simulada e arquivos locais.
  const sha = 'a'.repeat(40)
  const repo = 'talesjacob-gif/projetos'
  const pasta = 'jogos/Casual/Meu jogo/arte/'
  const caminhos = [
    pasta + 'Cauda #1.png',
    pasta + 'animação.projeto.json',
    'fora/cauda.png',
    pasta + 'teste.js',
  ]
  const arq = (nome) => resolve(__dirname, '..', nome)
  await pagina.route('https://api.github.com/repos/' + repo + '/git/trees/main?recursive=1', (route) =>
    route.fulfill({ json: { sha, tree: caminhos.map((path) => ({ type: 'blob', path, size: 500 })) } }),
  )
  await pagina.route('https://raw.githubusercontent.com/**', async (route) => {
    const url = route.request().url()
    assert(url.startsWith('https://raw.githubusercontent.com/' + repo + '/' + sha + '/'))
    const i = caminhos.findIndex((path) =>
      url.endsWith('/' + path.split('/').map(encodeURIComponent).join('/')),
    )
    assert(i === 0 || i === 1)
    await route.fulfill({
      contentType: i ? 'application/json' : 'image/png',
      body: await fs.readFile(arq(i ? 'personagens/pipa.projeto.json' : 'arte/icone-180.png')),
    })
  })
  await clicar('#adicionar')
  await clicar('#buscarCamada')
  await pagina.waitForSelector('#arquivosGitHub button')
  assert.equal(await pagina.locator('#arquivosGitHub button').count(), 1)
  await clicar('#arquivosGitHub button')
  await pagina.waitForFunction(() => document.querySelectorAll('#camadas .item').length === 3)
  const salvoGitHub = JSON.parse(await fs.readFile(await baixar('#salvar')))
  assert.equal(salvoGitHub.partes.at(-1).nome, 'Cauda #1')
  await clicar('#projeto')
  await clicar('#buscarProjeto')
  await pagina.fill('#buscar', 'animacao meu jogo')
  await clicar('#arquivosGitHub button')
  await pagina.waitForFunction(() => document.querySelector('#nome').textContent === 'Pipa')
  const pipa = JSON.parse(await fs.readFile(await baixar('#salvar')))
  assert.deepEqual(pipa, JSON.parse(await fs.readFile(arq('personagens/pipa.projeto.json'))))
  // A revisão só oferece projetos na versão indicada pelo PR do próprio repositório.
  const api = 'https://api.github.com/repos/' + repo
  await pagina.route(api + '/pulls/111', (route) =>
    route.fulfill({ json: { head: { sha, repo: { full_name: repo } } } }),
  )
  await pagina.route(api + '/git/trees/' + sha + '?recursive=1', (route) =>
    route.fulfill({ json: { sha, tree: caminhos.map((path) => ({ type: 'blob', path, size: 500 })) } }),
  )
  await clicar('#projeto')
  await clicar('#revisarPR')
  await pagina.fill('#numeroPR', '111')
  await clicar('#verPR')
  await clicar('#arquivosGitHub button')
  await pagina.getByText('Projeto aberto · PR #111 · aaaaaaa', { exact: true }).waitFor()
  await pagina.goto(base + '?pr=111')
  await pagina.waitForSelector('#arquivosGitHub button')
  assert.equal(await pagina.locator('#arquivosGitHub button').count(), 1)
  assert.match(await pagina.locator('#situacaoBusca').innerText(), /PR #111/)
  await clicar('#fechar')
  await clicar('#projeto')
  await clicar('#pinguim')
  await pagina.waitForFunction(() => document.querySelector('#nome').textContent === 'Pinguim')
  assert.equal(await pagina.locator('#camadas .item').count(), 20)
  const pinguim = JSON.parse(await fs.readFile(await baixar('#salvar')))
  assert.deepEqual(pinguim, JSON.parse(await fs.readFile(arq('personagens/pinguim.projeto.json'))))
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
