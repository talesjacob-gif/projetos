import test from 'node:test'
import assert from 'node:assert/strict'
import { agrupar, repo } from '../site/projetos.mjs'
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
  assert.equal(p.jogo, 'https://talesjacob-gif.github.io/estudio-play/testes/' + entrega.codigo + '/')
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
  assert.equal(consultar(comentario).jogo, 'https://talesjacob-gif.github.io/estudio-play/testes/' + codigo + '/')
  assert.equal(consultar({ ...comentario, login: 'visitante' }).jogo, undefined)
  assert.equal(consultar({ ...comentario, body: comentario.body.replace('pr=113', 'pr=114') }).jogo, undefined)
  assert.equal(consultar({ ...comentario, body: 'https://github.com/' + repo + '/blob/' + sha + '/1.jpg' }).capa, sha + '/1.jpg')
})
