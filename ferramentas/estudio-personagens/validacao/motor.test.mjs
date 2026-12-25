import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validar, inicial, transformar, interpolar, neutra, transferir } from '../motor.js'
import { parte, projeto } from '../modelos.js'

const abrir = () =>
  JSON.parse(readFileSync(new URL('../exemplos/pasqualin.json', import.meta.url), 'utf8'))

test('formato 1 e pintura autocontida', () => {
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
  assert.throws(() => validar({ ...abrir(), versao: 2 }))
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
