// A partida leve segue as regras do jogo.gd: node testes/partida.mjs
import assert from 'node:assert'
import { AJUSTES, PADRAO, ler, somar, valido } from '../src/regras.js'
import { lugarDaMosca, ritmo } from '../src/pecas.js'
import { nova } from '../src/partida.js'
const v = { ...PADRAO }, p = nova(() => v), pegar = () => { const m = p.onde(); p.tocar(m.x + v.mira - 0.1, m.y) }, andar = (s) => { for (let i = 0; i < s * 60; i++) p.andar(1 / 60) }
assert.deepEqual([v.meta, v.tempo, v.mira], [5, 30, 36])
andar(5); assert.equal(p.resta, 30) // o relógio espera a primeira
const m = p.onde(); p.tocar(m.x + v.mira + 0.5, m.y); assert.equal(p.pontos, 0); assert.equal(p.momento(), 'cara_erro'); assert(!p.tocar(m.x, m.y)); andar(0.5)
for (let i = 1; i <= 5; i++) { pegar(); assert.equal(p.pontos, i); assert.equal(p.momento(), 'cara_acerto'); andar(0.5) }
assert.equal(p.estado, 'vitoria')
const q = nova(() => v), n = q.onde(); q.tocar(n.x, n.y); for (let i = 0; i < 31 * 60; i++) q.andar(1 / 60); assert.equal(q.estado, 'fim')
for (const a of AJUSTES) { assert(valido(a, a.padrao)); if (a.passo) { let x = a.padrao; for (let i = 0; i < 60; i++) x = somar(a, x, 1); assert.equal(x, a.max); for (let i = 0; i < 60; i++) x = somar(a, x, -1); assert.equal(x, a.min); assert(ler(a, x)) } }
if (process.argv[2] === 'voo') { let voo = 0, t = 0; const w = { velocidade: 130, acelera: true }; for (let i = 0; i < 240; i++) { const k = Math.floor(i / 40); t += 0.02; voo += 0.02 * ritmo(k, w); if (i % 40 === 39) { const l = lugarDaMosca(voo, t, k); console.log('V', l.x.toFixed(2), l.y.toFixed(2)) } } } else console.log('✓ regras da partida leve')
