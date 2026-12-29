import test from 'node:test'
import assert from 'node:assert/strict'
import { agrupar, organizar, repo } from '../site/projetos.mjs'
const sha = 'a'.repeat(40)
const trama = { number: 112, comments: [] }
test('Associa o PR do jogo e o do personagem sem misturar números ou referências na descrição', () => {
  const prs = ['Closes #112', 'Refs #109 e #112', 'Closes #1120', 'Outra proposta\n\nRefs #112'].map(
    (body, n) => ({ body, pr: true, number: n + 1 }),
  )
  const { projetos, outros } = agrupar([trama, ...prs])
  assert.deepEqual(
    projetos[0].associados.map((i) => i.number),
    [1, 2],
  )
  assert.equal(outros.length, 2)
})
test('Ignora recomendação de fora da equipe e mantém a arte da rodada escolhida', () => {
  const login = 'github-actions[bot]'
  const base = 'https://raw.githubusercontent.com/' + repo + '/'
  const foto = sha + '/2.jpg'
  const dados = {
    ...trama,
    comments: [
      { login, body: '<img src="' + base + foto + '">' },
      { login, body: 'Imagem 2 escolhida e guardada.' },
      { login, body: base + 'b'.repeat(40) + '/1.jpg' },
      {
        login: 'visitante',
        body: 'https://raw.githack.com/' + repo + '/' + sha + '/jogos/A/B/index.html',
      },
    ],
  }
  const p = agrupar([dados]).projetos[0]
  assert.equal(p.capa, foto)
  assert.equal(p.artes.length, 2)
  assert.equal(p.jogo, undefined)
})

const jogo = {
  ...trama,
  comments: [
    {
      login: 'github-actions[bot]',
      body: 'https://raw.githack.com/' + repo + '/' + sha + '/jogos/A/B/index.html',
      url: 'https://github.com/' + repo + '/issues/112#issuecomment-88',
    },
  ],
}
const jogoPr = { number: 113, pr: true, body: 'Closes #112\r\n\r\nDescrição' }
const editor = { number: 114, pr: true, body: 'Refs #109 e #112' }
const entrega = { codigo: 'c'.repeat(24), versao: sha, aviso: 88, pr: 113 }
const selecionar = (previas) => agrupar([jogo, jogoPr, editor], previas).projetos[0]

test('Prefere a prévia publicada, mesmo se houver link da equipe no histórico', () => {
  const p = selecionar({ 112: entrega })
  assert.equal(p.jogo, 'https://talesjacob-gif.github.io/projetos/testes/' + entrega.codigo + '/')
  assert.equal(p.previa.versao, sha)
  assert.equal(p.pendente, undefined)
})
test('Descarta caminho externo, arquivo malformado e referências ao PR do editor ou de outro jogo', () => {
  for (const catalogo of [
    null,
    {},
    { 115: entrega },
    { 112: { ...entrega, codigo: '../' + entrega.codigo } },
    { 112: { ...entrega, pr: 114 } },
    { 112: { ...entrega, versao: 'HEAD' } },
    { 112: { ...entrega, aviso: null } },
  ]) {
    assert.equal(selecionar(catalogo).jogo, jogo.comments[0].body)
    assert.equal(selecionar(catalogo).previa, undefined)
  }
})
test('Mantém a versão do Play e sinaliza exportações novas enquanto aguardam conferência', () => {
  const anterior = { ...entrega, versao: 'b'.repeat(40), aviso: 80 }
  const p = selecionar({ 112: anterior })
  assert.equal(p.previa.versao, anterior.versao)
  assert.equal(p.pendente, jogo.comments[0].body)
  assert.equal(selecionar({ 112: { ...anterior, aviso: 90 } }).pendente, undefined)
})

test('A confirmação privada do bot substitui a prévia antiga sem expor o pedido no Play', () => {
  const codigo = 'd'.repeat(24)
  const comentario = {
    login: 'github-actions[bot]',
    body: '<!-- play-ok pr=113 versao=' + sha + ' aviso=92 -->\n' +
      '[**Jogar prévia no Estúdio Play**](https://talesjacob-gif.github.io/estudio-play/testes/' + codigo + '/)',
  }
  const consultar = (c, previas = {}) =>
    agrupar([{ ...jogo, comments: [...jogo.comments, c] }, jogoPr], previas, true).projetos[0]
  assert.equal(consultar(comentario, { 112: entrega }).previa.aviso, 92)
  assert.equal(consultar(comentario).jogo, 'https://talesjacob-gif.github.io/projetos/testes/' + codigo + '/')
  assert.equal(consultar({ ...comentario, login: 'visitante' }).jogo, undefined)
  assert.equal(consultar({ ...comentario, body: comentario.body.replace('pr=113', 'pr=114') }).jogo, undefined)
  assert.equal(consultar({ ...comentario, body: 'https://github.com/' + repo + '/blob/' + sha + '/1.jpg' }).capa, sha + '/1.jpg')
})

const pr = (x) => ({ number: 1, title: 'Título', draft: false, base: 'main', linha: 'Closes #10', sha, pastas: [], entrou: [], saiu: [], ...x })
const app = 'aplicativos/App-Novo', antigo = 'jogos/Acao/Antigo'
const abrir = (prs, previas, privado, marcos = [antigo + '/index.html']) => organizar({ main: { sha: 'f'.repeat(40), marcos }, prs }, previas, privado)
test('Protótipo entra em teste sem merge e só o que está pronto na main vai para Prontos', () => {
  const r = abrir([
    pr({ pastas: [app], entrou: [app + '/index.html', app + '/PROTOTIPO.md'], draft: true }),
    pr({ number: 2, linha: 'Closes #11', pastas: [antigo], entrou: [antigo + '/index.html'] }),
  ], {}, false, [antigo + '/index.html', 'jogos/Acao/Teste/index.html', 'jogos/Acao/Teste/PROTOTIPO.md'])
  assert.deepEqual(r.teste.map((i) => [i.nome, !!i.prototipo, !!i.revisao, !!i.rascunho]), [['Antigo', false, true, false], ['App Novo', true, false, true], ['Teste', true, false, false]])
  assert.equal(r.teste[1].url, 'https://raw.githack.com/' + repo + '/' + sha + '/' + app + '/index.html')
  assert.deepEqual(r.prontos.map((i) => i.nome), ['Antigo'])
  assert.deepEqual(r.fora, [])
})
test('O que não dá para abrir aparece com o motivo', () => {
  const com = (x) => abrir([pr({ pastas: [app], entrou: [app + '/index.html'], ...x })])
  assert.match(com({ entrou: [] }).fora[0].motivo, /Ainda não há versão/)
  assert.match(com({ sha: null }).fora[0].motivo, /outro repositório/)
  assert.match(com({ base: 'outra' }).fora[0].motivo, /main/)
  assert.match(com({ pastas: ['ferramentas/editor'] }).fora[0].motivo, /ferramenta/)
  assert.match(com({ pastas: [antigo], entrou: [], saiu: [antigo + '/index.html'] }).fora[0].motivo, /Ainda não há versão/)
  // Mudança de regra ou da Central não é projeto: segue em Outras propostas.
  assert.deepEqual(com({ pastas: [], linha: 'Ajuste das regras' }), { ...abrir([]) })
  assert.equal(organizar(undefined), undefined)
})
test('A prévia do Pages só vale para a versão atual do mesmo PR', () => {
  const p = [pr({ pastas: [antigo], entrou: [antigo + '/index.html'] })], certa = { 10: { pr: 1, versao: sha, codigo: 'c'.repeat(24) } }
  assert.equal(abrir(p, certa).teste[0].url, 'https://talesjacob-gif.github.io/projetos/testes/' + 'c'.repeat(24) + '/')
  for (const troca of [{ pr: 2 }, { versao: 'b'.repeat(40) }, { codigo: '../x' }]) assert(abrir(p, { 10: { ...certa[10], ...troca } }).teste[0].url.startsWith('https://raw.githack.com/'))
  assert.equal(abrir(p, certa, true).teste.length, 1)
  assert.match(abrir(p, {}, true).fora[0].motivo, /endereço público/)
})
