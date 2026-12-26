import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validar, inicial, transformar, interpolar, neutra, transferir } from '../motor.js'
import { parte, projeto } from '../modelos.js'

const abrir = () =>
  JSON.parse(readFileSync(new URL('../exemplos/pasqualin.json', import.meta.url), 'utf8'))

test('formato 2 e pintura autocontida', () => {
  const p = validar(abrir())
  assert.equal(p.referencia, undefined)
  assert.ok(p.imagens.base.startsWith('data:image/png;base64,'))
  assert.equal(p.partes.length, 5)
})
test('vínculos circulares, imagens externas e versões desconhecidas são recusados', () => {
  const p = abrir()
  p.partes[0].pai = 'fim'
  assert.throws(() => validar(p))
  assert.throws(() => validar({ ...abrir(), imagens: { base: 'https://example.org' } }))
  assert.throws(() => validar({ ...abrir(), versao: 99 }))
})
test('a reação começa e termina no mesmo repouso sem saltos', () => {
  const p = abrir()
  for (const b of p.partes) {
    const e = { ...inicial(), tempo: 0.65 }
    for (const toque of [0, p.ciclos[1].duracao]) {
      const delta = transformar(p, b, e)
        .flat()
        .map((x, i) => Math.abs(x - transformar(p, b, { ...e, toque }).flat()[i]))
      assert.ok(Math.max(...delta) < 1e-6)
    }
    for (let i = 0; i <= 120; i++) {
      const dados = transformar(p, b, { ...inicial(), tempo: i / 60, toque: i / 60 })
      assert.ok(dados.flat().every(Number.isFinite))
    }
  }
})
test('a transferência obedece às funções sem exigir cauda nem copiar pintura', () => {
  const p = abrir()
  const q = projeto('Outro')
  q.partes = [parte('a', 'Tronco', 'corpo', 0, 0), parte('b', 'Face', 'cabeca', 1, 1, 'a')]
  for (const i of [0, 1]) {
    const { ciclo, partes } = transferir(p, q, i)
    assert.equal(partes, 2)
    assert.ok(ciclo.poses.every((k) => !k.ajustes.fim))
    assert.deepEqual(ciclo.poses[1].ajustes.b, p.ciclos[i].poses[1].ajustes.topo)
    assert.deepEqual(interpolar(ciclo, 'ausente', 0.3, 25), neutra)
  }
  assert.deepEqual(q.imagens, {})
})

import { trilha, intervalo, inserirChave, moverChave, removerChave } from '../poses.js'
import { amostra, disparar, piscada } from '../motor.js'

test('limites de 29% e 7% não produzem poses duplicadas', () => {
  const p = abrir(),
    c = p.ciclos[0]
  for (const t of [0.04, 0.07, 0.29, 0.31]) inserirChave(c, 'fim', t, [...neutra])
  const chaves = trilha(c, 'fim')
  assert.deepEqual(intervalo(c, 'fim', chaves[1]), [1, 6])
  assert.deepEqual(intervalo(c, 'fim', chaves[4]), [30, 99])
  moverChave(c, 'fim', chaves[4], 29)
  assert.equal(chaves[4].t, 0.31)
  moverChave(c, 'fim', chaves[4], 30)
  assert.doesNotThrow(() => validar(JSON.parse(JSON.stringify(p))))
  c.poses[2].t = c.poses[1].t
  assert.throws(() => validar(p))
})
test('editar, mover e excluir uma chave não freia as outras partes', () => {
  const c = abrir().ciclos[0]
  const curva = () => Array.from({ length: 101 }, (_, i) => interpolar(c, 'topo', i / 100, 32))
  const antes = curva()
  let k = inserirChave(c, 'fim', 0.25, [0, 0, 14, 100, 0])
  assert.deepEqual(curva(), antes)
  k = moverChave(c, 'fim', k, 38)
  assert.deepEqual(curva(), antes)
  k = moverChave(c, 'fim', k, 50)
  removerChave(c, 'fim', k)
  assert.deepEqual(curva(), antes)
})
test('migra uma trilha antiga preservando chaves neutras implícitas', () => {
  const p = abrir()
  p.versao = 1
  delete p.movimentos.balancar
  delete p.ciclos[0].poses[2].ajustes.topo
  validar(p)
  assert.equal(p.versao, 2)
  assert.deepEqual(p.ciclos[0].poses[2].ajustes.topo, neutra)
})
test('uma reação interrompida parte da expressão e posição exatas do quadro anterior', () => {
  const p = abrir(),
    e = inicial()
  p.ciclos.push({
    ...structuredClone(p.ciclos[1]),
    nome: 'Segunda',
    duracao: 0.9,
    expressoes: undefined,
  })
  disparar(p, e)
  e.toque = 0.18
  const primeira = amostra(p, e)
  assert.ok(primeira.face[5] > 0.3)
  disparar(p, e, 2)
  assert.deepEqual(amostra(p, e), primeira)
  e.toque = 0.07
  const mistura = amostra(p, e)
  disparar(p, e)
  assert.deepEqual(amostra(p, e), mistura)
  e.toque = 1.82
  assert.ok(amostra(p, e).face.every((v) => Math.abs(v) < 1e-7))
})
test('balanço pode ser desligado e piscadas variam entre voltas', () => {
  const p = abrir(),
    b = p.partes.find((x) => x.papel === 'cauda')
  const angulo = () => transformar(p, b, { ...inicial(), tempo: 1 })[1][1]
  assert.ok(angulo() > 0)
  p.movimentos.balancar = false
  assert.equal(angulo(), 0)
  assert.ok(piscada(2.68) > 0.99 && piscada(6.68) < 0.001)
})
test('mudanças de tempo em todas as posições inteiras passam ao reabrir', () => {
  const p = projeto()
  p.partes = [parte('a', 'Pintura', 'livre', 0, 0)]
  p.imagens.a = 'data:image/png;base64,AA=='
  const c = p.ciclos[0]
  for (let i = 1; i < 100; i++) inserirChave(c, 'a', i / 100, [...neutra])
  for (let i = 1; i < 100; i++) assert.deepEqual(intervalo(c, 'a', c.poses[i]), [i, i])
  validar(JSON.parse(JSON.stringify(p)))
})

test('os dois projetos de trabalho são editáveis e o pacote de Pasqualin conserva a montagem', () => {
  const arquivo = (nome) =>
    JSON.parse(
      readFileSync(new URL('../personagens/' + nome + '.projeto.json', import.meta.url), 'utf8'),
    )
  const { referencia, ...pasqualin } = validar(arquivo('pasqualin'))
  assert(referencia)
  assert.deepEqual(pasqualin, abrir())
  assert.equal(validar(arquivo('pipa')).partes.length, 6)
})

test('a montagem do pinguim esconde os efeitos dos olhos até a reação correspondente', () => {
  const p = validar(
    JSON.parse(readFileSync(new URL('../personagens/pinguim.projeto.json', import.meta.url), 'utf8')),
  )
  assert.ok(p.referencia.startsWith('data:image/png;base64,'))
  assert.equal(Object.keys(p.imagens).length, 15)
  assert.equal(p.partes.filter((b) => b.area).length, 5)
  assert.equal(p.ciclos.length, 20)
  const escala = (id, estado) =>
    transformar(
      p,
      p.partes.find((b) => b.id === id),
      { ...inicial(), ...estado },
    )[1][2]
  assert.equal(escala('olhoe', { estatico: true }), 1)
  for (const [prefixo, nome] of [
    ['amor', 'presente'],
    ['giro', 'brincar'],
    ['pena', 'bravo'],
  ]) {
    const indice = p.ciclos.findIndex((c) => c.nome === nome)
    const ciclo = p.ciclos[indice]
    for (const lado of ['e', 'd']) {
      const id = prefixo + lado
      assert.equal(escala(id, { estatico: true }), 0)
      assert.equal(escala(id, { tempo: 2 }), 0)
      assert.ok(ciclo.poses.some(({ t }) => escala(id, { indice, toque: t * ciclo.duracao }) > 0.5))
      assert.equal(escala(id, { indice, toque: ciclo.duracao }), 0)
    }
  }
})
