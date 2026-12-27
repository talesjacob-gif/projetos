import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Ensaio, resumo, apoios, cadencia, duracao } from './web/ensaio.js'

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
