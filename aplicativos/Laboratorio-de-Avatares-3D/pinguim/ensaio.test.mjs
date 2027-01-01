import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Filhote } from './web/movimento.js'
import { nomes, intervalo, gesto } from './web/expressoes.js'
import {
  Ensaio,
  resumo,
  apoios,
  cadencia,
  cadenciaContatos,
  duracao,
  periodoB,
} from './web/ensaio.js'

const ossos = JSON.parse(readFileSync(new URL('./web/ossos.json', import.meta.url), 'utf8'))
test('tempo da fase de apoio pela mesma pata, inclusive com intervalos variáveis', () => {
  assert.deepEqual(apoios([0, 0.625, 1, 1.75, 2, 3]), [62.5, 75])
  assert.deepEqual(
    apoios([84, 118, 138]).map((n) => n.toFixed(1)),
    ['63.0'],
  )
  assert.throws(() => apoios([1, 1, 2]), RangeError)
})
test('cadência usa a duração total dos ciclos completos e ignora uma saída pendente', () => {
  assert.equal(cadencia([]), null)
  assert.equal(cadencia([2, 2.5]), null)
  assert.equal(cadencia([2, 2.5, 3, 3.6, 4.5, 5]), 96)
  assert.equal(cadencia([0, 0.3, 0.5]), 240)
  assert.throws(() => cadencia([2, 2.5, 2]), RangeError)
})
test('p95 e contagem de intervalos acima de 50 ms', () => {
  assert.deepEqual(resumo(Array(40).fill(25)), { fps: 40, p95: 25, lentos: 0 })
  const lento = resumo([...Array(18).fill(16), 50, 70])
  assert.equal(lento.p95, 50)
  assert.equal(lento.lentos, 1)
  assert.equal(resumo([]), null)
})
test('a cadência aparente pode ser medida sem inventar saídas da pata', () => {
  assert.equal(cadenciaContatos([201.56]), null)
  const ritmo = cadenciaContatos([201.56, 202.24, 202.88, 203.52])
  assert.equal(ritmo.toFixed(1), '183.7')
  assert(Math.abs(60 / periodoB - ritmo) < 1e-9)
  assert.throws(() => cadenciaContatos([1, 1, 3]), RangeError)
  assert.throws(() => cadenciaContatos([0, 2, 1, 3]), RangeError)
})
test('a comparação mantém a câmera, conclui os apoios e só acelera a passada B', () => {
  const teste = new Ensaio(ossos, true)
  const outro = new Ensaio(ossos, true)
  const m = teste.modelo
  const perfil = []
  const pousos = [[], []]
  let noAr = false
  for (let i = 1; i <= 1800; i++) {
    const metade = i <= 900 ? 0 : 1
    const quadro = (i - 1) % 900
    teste.avancar((1000 * i) / 60 - teste.tempo)
    assert(m.mats.every(Number.isFinite))
    if (metade === 0) perfil.push(m.angle)
    else assert(Math.abs(perfil[quadro] - m.angle) < 0.3)
    const agora = m.g.s === -1 && m.g.lift > 1e-6
    if (noAr && !agora && quadro >= 120 && quadro < 720) pousos[metade].push(i / 60)
    noAr = agora
    if (quadro === 540) assert(Math.abs(m.angle - 90) < 0.01)
    if (quadro === 899) {
      assert.equal(m.gait.step, null)
      assert.equal(m.gait.left, m.gait.right)
      assert.equal(teste.etapa, 1)
    }
  }
  for (let i = 0; i < 600; i++) outro.avancar(50)
  assert.deepEqual(outro.modelo.mats, m.mats)
  assert.deepEqual(
    outro.intervalos.map((v) => v.length),
    [300, 300],
  )
  assert(Math.abs(cadenciaContatos(pousos[0]) - 137) < 2)
  assert(Math.abs(cadenciaContatos(pousos[1]) - 184) < 2)
  assert.equal(new Ensaio(ossos).modelo.gait.periodo, 0.437)
})
test('o roteiro chega às mesmas poses em telas com ritmos diferentes', () => {
  const a = new Ensaio(ossos)
  const b = new Ensaio(ossos)
  for (let segundo = 1; segundo <= 30; segundo++) {
    a.avancar(1000)
    for (let i = 0; i < 40; i++) b.avancar(25)
    assert.deepEqual(a.modelo.mats, b.modelo.mats)
    assert(a.modelo.mats.every(Number.isFinite))
    if (segundo === 6) assert(a.modelo.gait.on && Math.abs(a.modelo.angle - 90) < 0.01)
    if (segundo === 11) assert(a.modelo.spread > 0.95 && a.modelo.angle < 0.1)
    if (segundo === 15) assert(a.modelo.spread > 0.95 && Math.abs(a.modelo.angle - 180) < 0.1)
    if (segundo === 21) assert(a.modelo.gazeX > 0.7)
    if (segundo === 27) assert(a.modelo.gait.on && a.modelo.touch)
  }
  b.avancar(3000)
  assert.equal(b.tempo, duracao)
  assert.equal(b.quadro, 1800)
  assert.equal(b.modelo.gait.step, null)
  assert.deepEqual(
    b.intervalos.map((x) => x.length),
    [400, 400, 400],
  )
})

test('oito reações distintas em 30 s com as patas apoiadas e sem adereços residuais', () => {
  const sinal = {
    Feliz: 'arco',
    Surpreso: 'abrir',
    Bravo: 'franzir',
    Sono: 'sono',
    Vergonha: 'defasagem',
    Tonto: 'giro',
    Apaixonado: 'pedra',
    Nojo: 'lingua',
  }
  assert.deepEqual(nomes, Object.keys(sinal))
  assert.equal(intervalo * nomes.length, 30)
  const m = new Filhote(ossos)
  m.update(0)
  const pes = m.feet
  for (const nome of nomes) {
    m.expressao(nome)
    let pico = 0
    for (let i = 0; i < intervalo * 60; i++) {
      m.update(1 / 60)
      assert.deepEqual(m.feet, pes)
      for (const v of [
        m.mats,
        m.look,
        m.detalhes,
        m.feicoes,
        m.efeitos,
        m.rosto,
        m.palpebras,
        m.expressaoOlhos,
      ])
        assert(v.every(Number.isFinite), nome)
      pico = Math.max(pico, Math.abs(m.atuacao.atual[sinal[nome]]))
    }
    assert(pico > 0.3, nome)
    assert.deepEqual(gesto(nome, intervalo), gesto(null, 0))
    assert(
      m.detalhes.every((v) => v === 0),
      nome,
    )
  }
  assert(Math.abs(m.time - 30) < 1e-8)
})

test('trocar a reação no meio da pose começa exatamente onde o gesto anterior parou', () => {
  const m = new Filhote(ossos)
  for (const nome of nomes) {
    for (let i = 0; i < 116; i++) m.update(1 / 60)
    const antes = m.mats.slice()
    const efeitos = m.efeitos
    const rosto = m.rosto
    const palpebras = m.palpebras
    const expressao = m.expressaoOlhos
    m.expressao(nome)
    m.update(0)
    assert.deepEqual(m.mats, antes)
    assert.deepEqual(m.efeitos, efeitos)
    assert.deepEqual(m.rosto, rosto)
    assert.deepEqual(m.palpebras, palpebras)
    assert.deepEqual(m.expressaoOlhos, expressao)
  }
})

// Medir os pontos da malha em relação à cabeça elimina a inclinação da pose.
function deslocamento(m, alvo) {
  const bin = readFileSync(new URL('./web/malha.bin', import.meta.url))
  const cabeca = m.pose['Cabeça']
  let melhor = Infinity,
    vertice
  for (let i = 0; i < bin.readUInt32LE(0); i++) {
    const o = 8 + 28 * i
    if (bin[o + 15] !== 1) continue
    const d = Math.hypot(...alvo.map((x, j) => bin.readFloatLE(o + 4 * j) - x))
    if (d < melhor) {
      melhor = d
      vertice = o
    }
  }
  assert(melhor < 0.1)
  const p = [0, 1, 2].map((j) => bin.readFloatLE(vertice + 4 * j)).concat(1)
  const delta = [0, 0, 0]
  for (let k = 0; k < 4; k++) {
    const peso = bin[vertice + 24 + k] / 255
    const osso = m.pose[ossos[bin[vertice + 20 + k]]]
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) delta[i] += peso * (osso[4 * j + i] - cabeca[4 * j + i]) * p[j]
  }
  return [0, 4, 8].map((j) => {
    const eixo = cabeca.slice(j, j + 3)
    return eixo.reduce((s, x, i) => s + x * delta[i], 0) / Math.hypot(...eixo) ** 2
  })
}

function pose(nome, t) {
  const m = new Filhote(ossos)
  m.expressao(nome)
  for (let i = 0; i < Math.round(t * 60); i++) m.update(1 / 60)
  return m
}

test('a própria máscara contrai e relaxa nos dois lados', () => {
  for (const s of [-1, 1]) {
    const maca = [s * 0.49, -1, 4.12]
    const testa = [s * 0.38, -0.82, 4.73]
    assert(deslocamento(pose('Feliz', 1.1), maca)[2] > 0.046)
    assert(deslocamento(pose('Surpreso', 0.62), testa)[2] > 0.05)
    assert(deslocamento(pose('Bravo', 1.4), testa)[2] < -0.04)
    assert(deslocamento(pose('Bravo', 1.4), maca)[1] < -0.055)
    assert(deslocamento(pose('Sono', 2.1), maca)[2] < -0.04)
    assert(Math.hypot(...deslocamento(pose('Bravo', intervalo), maca)) < 1e-7)
  }
  const nojo = pose('Nojo', 1.14)
  const esquerda = deslocamento(nojo, [0.49, -1, 4.12])
  const direita = deslocamento(nojo, [-0.49, -1, 4.12])
  assert(esquerda[2] - direita[2] > 0.05)
})

test('desligar símbolos em pausa preserva a atuação e a pedrinha', () => {
  for (const nome of ['Tonto', 'Apaixonado', 'Sono']) {
    const m = pose(nome, 2.05)
    const antes = m.mats.slice(),
      pedra = m.detalhes[0],
      rosto = m.rosto,
      olhos = m.palpebras,
      expressao = m.expressaoOlhos
    assert(m.efeitos[1] + m.detalhes[1] + m.detalhes[3] > 0.4)
    m.aderecos = false
    m.update(0)
    assert.equal(m.efeitos[1] + m.detalhes[1] + m.detalhes[3], 0)
    assert.equal(m.detalhes[0], pedra)
    assert.deepEqual(m.mats, antes)
    assert.deepEqual(m.rosto, rosto)
    assert.deepEqual(m.expressaoOlhos, expressao)
    assert.deepEqual(m.palpebras, olhos)
  }
})

// Em vista frontal, estimar o contorno externo do tronco sem contar os fios.
// No ombro anterior, em 0,2 de altura o contorno avançava até 0,43 e no
// trecho logo abaixo avançava só 0,08. O teste detecta a volta desse degrau.
test('o contorno dos dois ombros se alarga aos poucos até a nadadeira', () => {
  const m = new Filhote(ossos)
  m.update(0)
  const bin = readFileSync(new URL('./web/malha.bin', import.meta.url))
  const alturas = [3.2, 3, 2.8, 2.6]
  const lados = [alturas.map(() => 0), alturas.map(() => 0)]
  for (let i = 0; i < bin.readUInt32LE(0); i++) {
    const o = 8 + 28 * i
    if (bin[o + 15] !== 0) continue
    const p = [0, 1, 2].map((j) => bin.readFloatLE(o + 4 * j)).concat(1)
    let x = 0,
      z = 0
    for (let k = 0; k < 4; k++) {
      const osso = m.pose[ossos[bin[o + 20 + k]]]
      const peso = bin[o + 24 + k] / 255
      for (let j = 0; j < 4; j++) {
        x += peso * osso[4 * j] * p[j]
        z += peso * osso[4 * j + 2] * p[j]
      }
    }
    const perfil = lados[x < 0 ? 0 : 1]
    for (let j = 0; j < alturas.length; j++)
      if (z >= alturas[j]) perfil[j] = Math.max(perfil[j], Math.abs(x))
  }
  for (const perfil of lados) {
    for (let i = 1; i < perfil.length; i++) {
      const avanco = perfil[i] - perfil[i - 1]
      assert(avanco > 0.07 && avanco < 0.29, 'Contorno do ombro ' + perfil)
    }
  }
})

test('a risada, o susto, o carinho e os dois bufos atingem poses distintas', () => {
  const risada = pose('Feliz', 1.22)
  assert(risada.rosto[0] > 1.25 && risada.rosto[1] > 1.2)
  const susto = pose('Surpreso', 0.6)
  const carinho = pose('Apaixonado', 1.96)
  assert(susto.palpebras[1] > 0.4 && carinho.palpebras[1] > 0.4)
  assert(susto.expressaoOlhos[0] < -0.15 && carinho.expressaoOlhos[0] > 0.3)
  for (const [encher, bufar] of [
    [0.8, 1.05],
    [1.49, 1.76],
  ]) {
    const antes = pose('Bravo', encher).rosto
    const depois = pose('Bravo', bufar).rosto
    assert(antes[3] - depois[3] > 1 && depois[1] - antes[1] > 0.85)
  }
})

// Vista de comparação com a cópia original de 568 × 720, 100 px por unidade.
// A tolerância cobre a leitura manual e a espessura da penugem.
test('na pose inicial os olhos e a ponta do bico coincidem com os marcos da arte', () => {
  const m = new Filhote(ossos)
  m.update(0)
  const h = m.pose['Cabeça']
  const projetar = (x, y, z) => {
    const [a, b, c] = [0, 1, 2].map((i) => h[i] * x + h[i + 4] * y + h[i + 8] * z + h[i + 12])
    return [284 + 100 * a, 644.5 - 100 * (Math.cos(0.1) * c + Math.sin(0.1) * b)]
  }
  const vert = readFileSync(new URL('./web/pele.vert', import.meta.url), 'utf8')
  const olho = vert.match(
    /olho\s*=\s*vec2\(x-([.\d]+),pos.z-([.\d]+)\)\/\(vec2\(([.\d]+),([.\d]+)\)/,
  )
  assert(olho, 'Identifique a posição e os dois raios da córnea no shader')
  const [x, z, rx, rz] = olho.slice(1).map(Number)
  assert(rx > 0.086 && rx < 0.103 && rz > 0.095 && rz < 0.116)
  const bin = readFileSync(new URL('./web/malha.bin', import.meta.url))
  let ponta = [0, 0, 0]
  for (let i = 0; i < bin.readUInt32LE(0); i++) {
    const off = 8 + i * 28
    if (bin[off + 15] === 5 && bin.readFloatLE(off + 4) < ponta[1])
      ponta = [0, 1, 2].map((j) => bin.readFloatLE(off + 4 * j))
  }
  for (const [nome, [u, v], ox, oy] of [
    ['Olho à esquerda', projetar(-x, -0.92, z), 244, 189],
    ['Olho à direita', projetar(x, -0.92, z), 344, 210],
    ['Ponta do bico', projetar(...ponta), 295, 231],
  ])
    assert(Math.hypot(u - ox, v - oy) < 5, nome + ' fora da referência')
})
