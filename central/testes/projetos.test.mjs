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
