import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { Filhote } from './web/movimento.js'
import { Ensaio, cadenciaContatos } from './web/ensaio.js'

const ossos = JSON.parse(readFileSync(new URL('./web/ossos.json', import.meta.url), 'utf8'))
const hz = 60
const patas = [
  { nome: 'D', lado: -1, noAr: false, ciclos: [] },
  { nome: 'E', lado: 1, noAr: false, ciclos: [] },
]

// A fase do controlador indica apoio. A penugem e a silhueta não entram na medição.
const marcha = new Filhote(ossos)
marcha.action('andar')
for (let quadro = 1; quadro <= 10 * hz; quadro++) {
  marcha.update(1 / hz)
  for (const pata of patas) {
    const noAr = marcha.g.s === pata.lado && marcha.g.lift > 1e-6
    if (noAr === pata.noAr) continue
    pata.noAr = noAr
    if (noAr) {
      pata.saida = quadro
      continue
    }
    // Começar no primeiro pouso observado evita contar o repouso inicial.
    const { contato, saida } = pata
    if (contato !== undefined) {
      assert(contato < saida && saida < quadro)
      const apoio = 100 * (saida - contato) / (quadro - contato)
      pata.ciclos.push({ pata: pata.nome, contato, saida, retorno: quadro, apoio: apoio.toFixed(1) + '%' })
    }
    pata.contato = quadro
  }
  if (patas.every(p => p.ciclos.length >= 4)) break
}

console.log('Marcha a 60 Hz, sem o primeiro ciclo completo de cada pata')
for (const pata of patas) {
  assert(pata.ciclos.length >= 4, 'Faltaram ciclos da pata ' + pata.nome)
  console.table(pata.ciclos.slice(1, 4))
}

const ciclos = patas.flatMap((pata) => pata.ciclos.slice(1, 4))
const quadros = ciclos.reduce((soma, ciclo) => soma + ciclo.retorno - ciclo.contato, 0)
const passosPorMinuto = (120 * hz * ciclos.length) / quadros
console.log('Cadência simulada ·', passosPorMinuto.toFixed(1), 'passos/min')

// Janela comum de marcha sustentada, sem partida ou parada, em cada metade do A/B.
const comparacao = new Ensaio(ossos, true)
const pousos = [[], []]
let anteriorNoAr = false
for (let i = 1; i <= 30 * hz; i++) {
  comparacao.avancar((1000 * i) / hz - comparacao.tempo)
  const metade = i <= 15 * hz ? 0 : 1
  const local = i - metade * 15 * hz
  const { s, lift } = comparacao.modelo.g
  const noAr = s === -1 && lift > 1e-6
  if (anteriorNoAr && !noAr && local > 2 * hz && local <= 12 * hz)
    pousos[metade].push(local)
  anteriorNoAr = noAr
}
for (const [i, quadros] of pousos.entries()) {
  const ritmo = cadenciaContatos(quadros.map((q) => q / hz))
  console.log(i ? 'B' : 'A', '· Pousos à direita entre 2 e 12 s ·', quadros.join(', '))
  console.log('Cadência no comparativo ·', ritmo.toFixed(1), 'passos/min')
}

const resposta = new Filhote(ossos)
resposta.touch = { x: 1, y: 0 }
const sinais = ['gazeX', 'neckX', 'lean']
const metade = {}
for (let quadro = 1; quadro <= hz; quadro++) {
  resposta.update(1 / hz)
  for (const sinal of sinais) {
    if (resposta[sinal] >= 0.5) metade[sinal] ??= quadro
  }
}
console.log('Primeiro quadro com resposta de pelo menos 50% ao toque em repouso')
console.table(sinais.map(sinal => {
  assert(metade[sinal], 'Resposta abaixo de 50% após um segundo em ' + sinal)
  return { sinal, quadro: metade[sinal], ms: Math.round(1000 * metade[sinal] / hz) }
}))
