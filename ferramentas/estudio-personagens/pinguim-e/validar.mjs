import { Filhote } from './web/movimento.js'
import { periodoB } from './web/ensaio.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const names = JSON.parse(fs.readFileSync('web/ossos.json'))
const raw = fs.readFileSync('web/malha.bin'),
  nv = raw.readUInt32LE(0)
const ni = raw.readUInt32LE(4)
assert.equal(names.length, 25)
assert.equal(new Set(names).size, names.length)
assert.equal(raw.length, 8 + 28 * nv + 2 * ni)
assert(nv > 0 && ni > 0 && ni % 3 === 0)
for (let i = 0; i < ni; i++) assert(raw.readUInt16LE(8 + 28 * nv + 2 * i) < nv)
console.log(nv, 'vértices,', ni / 3, 'triângulos,', names.length, 'ossos')
const probe = []
for (let i = 0; i < nv; i++) {
  const o = i * 28 + 8,
    tag = raw[o + 15],
    x = raw.readFloatLE(o),
    y = raw.readFloatLE(o + 4),
    z = raw.readFloatLE(o + 8)
  assert(Number.isFinite(x + y + z))
  assert.equal(raw[o + 24] + raw[o + 25] + raw[o + 26] + raw[o + 27], 255)
  for (let k = 0; k < 4; k++) assert(raw[o + 20 + k] < names.length)
  if (tag !== 0 && tag !== 6 && tag !== 8 && tag !== 3) continue
  if (tag === 0 && (Math.abs(x) < 1.41 || i % 3)) continue
  if (tag === 6 && (z > 0.11 || i % 4)) continue
  if (tag === 3 && i % 21) continue
  const id = [],
    w = []
  for (let j = 0; j < 4; j++)
    if (raw[o + 24 + j]) {
      id.push(16 * raw[o + 20 + j])
      w.push(raw[o + 24 + j] / 255)
    }
  probe.push({ x, y, z, id, w, tag })
}
function run(name, events, periodo) {
  let px = 100,
    pz = 100,
    hp = 100,
    low = 100,
    time = 0,
    slip = 0
  const bird = new Filhote(names),
    last = [null, null]
  if (periodo) bird.gait.periodo = periodo
  for (let i = 0; i < 650; i++) {
    const action = events[i]
    if (action === 'toque') bird.touch = { x: 1, y: -1 }
    else if (action) bird.action(action)
    bird.update(1 / 60)
    const m = bird.mats,
      g = bird.g
    assert(m.every(Number.isFinite))
    for (let j = 0; j < 2; j++) {
      const s = j * 2 - 1
      if ((g.s !== s || g.lift === 0) && bird.jump === 0) {
        const ground = bird.feet[j][1] - g.dist
        if (last[j] !== null) slip = Math.max(slip, Math.abs(ground - last[j]))
        last[j] = ground
      } else last[j] = null
    }
    const range = bird.largura
    const height = bird.altura
    for (const { x, y, z, id, w, tag } of probe) {
      let a = 0,
        b = 0,
        c = 0
      for (let k = 0; k < w.length; k++) {
        const j = id[k]
        a += w[k] * (m[j] * x + m[j + 4] * y + m[j + 8] * z + m[j + 12])
        b += w[k] * (m[j + 1] * x + m[j + 5] * y + m[j + 9] * z + m[j + 13])
        c += w[k] * (m[j + 2] * x + m[j + 6] * y + m[j + 10] * z + m[j + 14])
      }
      const ax = range / 2 - Math.hypot(a, b)
      if (ax < px) {
        px = ax
        time = i
      }
      low = Math.min(low, c)
      const hz = 2.684 + height * 0.5 - c * 0.99 - Math.hypot(a, b) * 0.144
      if (hz < pz) {
        pz = hz
        hp = i
      }
    }
  }
  console.log(
    name,
    'folga horizontal e vertical',
    px.toFixed(3),
    time,
    pz.toFixed(3),
    hp,
    'menor altura',
    low.toFixed(4),
    'deslize máximo',
    slip,
  )
  assert(slip < 0.00001)
  assert(px > 0.11 && pz > 0.075 && low >= 0)
}
run('andar', { 0: 'andar', 487: 'andar' })
run('marcha B', { 0: 'andar', 487: 'andar' }, periodoB)
run('asas e salto', { 2: 'asas', 151: 'pulo', 239: 'carinho', 363: 'oi' })
run('toques durante a marcha', {
  0: 'andar',
  23: 'oi',
  54: 'toque',
  121: 'carinho',
  231: 'pulo',
  245: 'asas',
  276: 'andar',
  489: 'andar',
})
