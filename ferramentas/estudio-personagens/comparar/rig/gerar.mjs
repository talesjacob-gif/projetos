// Constrói a malha em metros, com Y para cima e a câmera frontal em +Z.
import { readFile, writeFile } from 'node:fs/promises'
import { Document, NodeIO } from '@gltf-transform/core'
import { BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Euler, Vector3 } from 'three'
import sharp from 'sharp'
import validador from 'gltf-validator'
import { movimento, eixo } from '../movimento.js'

const projeto = JSON.parse(
  await readFile(new URL('../../personagens/pinguim.projeto.json', import.meta.url), 'utf8'),
)
const doc = new Document()
const cena = doc.createScene('Filhote')
doc.getRoot().setDefaultScene(cena)
const buffer = doc.createBuffer()
const skin = doc.createSkin('Esqueleto')
const corpo = doc.createMesh('Filhote')
const malha = doc.createNode('Pinguim').setMesh(corpo).setSkin(skin)
cena.addChild(malha)
const atributos = (tipo, dados, Tipo = Float32Array) =>
  doc.createAccessor().setBuffer(buffer).setType(tipo).setArray(new Tipo(dados))
const pos = (x, y, z) => new Vector3((x - 375) / 1000, (756 - y) / 1000, z / 1000)
const limitar = (x) => Math.min(1, Math.max(0, x))
function suave(a, b, x) {
  const t = limitar((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const ossos = []
function osso(nome, pai, ponto) {
  const origem = pos(...ponto)
  const local = origem.clone()
  if (pai) local.sub(pai.origem)
  const no = doc.createNode(nome).setTranslation(local.toArray())
  const o = { no, indice: ossos.length, origem, pai, local }
  ;(pai?.no ?? cena).addChild(no)
  skin.addJoint(no)
  ossos.push(o)
  return o
}
const raiz = osso('Raiz', null, [375, 756, 0])
skin.setSkeleton(raiz.no)
const peito = osso('Peito', raiz, [375, 706, 0])
const pescoco = osso('Pescoco', peito, [378, 392, 0])
const cabeca = osso('Cabeca', pescoco, [385, 315, 30])
const tufo = osso('Topete', cabeca, [403, 175, 56])
const bico = osso('Bico', cabeca, [394, 294, 132])
const lados = [-1, 1].map((lado) => {
  const esq = lado < 0
  const id = esq ? 'E' : 'D'
  const olho = osso('Olho_' + id, cabeca, esq ? [341, 258, 99] : [450, 280, 96])
  const pe = osso('Pe_' + id, raiz, esq ? [296, 720, 25] : [432, 720, 25])
  const amostras = [0, 0.17, 0.34, 0.51, 0.68, 0.85, 1]
  let pai = peito
  const asa = amostras.map((s, i) => {
    const ponto = eixo({ lado, cobrir: 0, abrir: 0, espiar: 0, pendulo: 0 }, s, true)
    pai = osso('Asa_' + id + '_' + i, pai, ponto)
    return { s, osso: pai }
  })
  return { esq, olho, pe, asa, lado }
})
skin.setInverseBindMatrices(
  atributos(
    'MAT4',
    ossos.flatMap((o) => new Matrix4().makeTranslation(o.origem).invert().toArray()),
  ),
)

const origem = (id) => Buffer.from(projeto.imagens[id].split(',')[1], 'base64')
async function textura(ids, nome) {
  const png = await sharp(origem(ids[0]))
    .composite(ids.slice(1).map((id) => ({ input: origem(id) })))
    .png()
    .toBuffer()
  const pixels = await sharp(png).ensureAlpha().raw().toBuffer()
  const mapa = doc.createTexture(nome).setImage(png).setMimeType('image/png')
  const material = doc
    .createMaterial(nome)
    .setBaseColorTexture(mapa)
    .setAlphaMode('BLEND')
    .setRoughnessFactor(0.94)
    .setMetallicFactor(0)
  const perfil = []
  for (let y = 0; y < 800; y++) {
    let a = 750,
      b = 0
    for (let x = 0; x < 750; x++)
      if (pixels[(y * 750 + x) * 4 + 3] > 70) {
        a = Math.min(x, a)
        b = x
      }
    if (b > a) perfil.push({ y, c: (a + b + 1) / 2, r: (b - a + 1) / 2 })
  }
  return { perfil, material }
}
const gauss = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))
function relevo(x, y) {
  return (
    39 * gauss(x, y, 393, 290, 30, 21) +
    12 * gauss(x, y, 350, 301, 57, 38) +
    12 * gauss(x, y, 451, 312, 47, 36)
  )
}
function pesosTronco(x, y) {
  const alto = 1 - suave(296, 413, y)
  const meio = (1 - alto) * (1 - suave(345, 468, y))
  const base = suave(615, 739, y)
  const mandibula = gauss(x, y, 395, 304, 26, 13) * alto
  return [
    [bico, mandibula],
    [cabeca, alto - mandibula],
    [pescoco, meio],
    [peito, 1 - alto - meio - base],
    [raiz, base],
  ]
}
function pesosAsa(asa, y) {
  const t = limitar((y - 400) / 221)
  const indice = asa.findLastIndex((o) => o.s <= t)
  const a = asa[indice],
    b = asa[indice + 1]

  const f = b ? (t - a.s) / (b.s - a.s) : 0
  return [
    [a.osso, 1 - f],
    [b?.osso, f],
  ]
}

// Anéis elípticos seguem o contorno da pintura. A textura frontal usa
// projeção ortográfica e o verso usa somente faixas de plumagem.
async function superficie(ids, nome, passo, n, amostra) {
  const { perfil, material } = await textura(ids, nome)
  const p = [],
    uv = [],
    juntas = [],
    pesos = [],
    cores = [],
    tri = []
  const linhas = perfil.filter((l, i) => i % passo === 0 || i === perfil.length - 1)
  for (const [j, linha] of linhas.entries()) {
    const raio = nome === 'Tronco' ? (linha.y > 365 && linha.y < 690 ? 17 : 4) : 1
    const indice = Math.min(perfil.length - 1, j * passo)
    const vizinhas = perfil.slice(Math.max(0, indice - raio), indice + raio + 1)
    const r = vizinhas.reduce((s, l) => s + l.r, 0) / vizinhas.length
    const c = vizinhas.reduce((s, l) => s + l.c, 0) / vizinhas.length
    const y = linha.y
    for (let i = 0; i < n; i++) {
      const ang = ((i / n) * 2 - 0.5) * Math.PI
      const u = Math.sin(ang),
        w = Math.cos(ang)
      const x = c + r * u
      const v = amostra({ x, y, r, c, u, w })
      const frente = w >= -1e-5
      // Separar o mapeamento de trás sem duplicar a máscara branca.
      const tx =
        (v.tx ?? x) -
        (nome === 'Tronco'
          ? Math.sign(u) *
            Math.min(44, Math.max(0, 0.22 - w) * r * (y < 360 ? 0.23 : 0.79)) *
            suave(0.5, 0.83, Math.abs(u))
          : 0)
      const ty = frente ? y : y + suave(0.54, 0.9, -w) * ((v.ty ?? y) - y)
      p.push(...pos(x, y, v.z).toArray())
      uv.push(tx / 750, ty / 800)
      const lista = v.pesos.filter(([o, f]) => o && f > 1e-7)
      if (lista.length > 4 || Math.abs(lista.reduce((s, [, f]) => s + f, 0) - 1) > 0.00001)
        throw Error('Influências inválidas em ' + nome)
      for (let k = 0; k < 4; k++) {
        juntas.push(lista[k]?.[0].indice ?? 0)
        pesos.push(lista[k]?.[1] ?? 0)
      }
      const tom = (v.luz ?? 1) * (frente ? 1 : 1 - 0.4 * w * w)
      cores.push(tom, tom, tom, v.alfa ?? 1)
      if (j > 0) {
        const a = (j - 1) * n + i,
          b = (j - 1) * n + ((i + 1) % n)
        tri.push(a, a + n, b, b, a + n, b + n)
      }
    }
  }
  const fim = (linhas.length - 1) * n
  for (let k = 1; k < n - 1; k++) tri.push(0, k + 1, k, fim, fim + k, fim + k + 1)

  // Fios da silhueta nascem na superfície e herdam os ossos do ponto de origem.
  // A coordenada UV de cada fio vem da própria penugem, inclusive nas laterais.
  if (nome === 'Tronco' || nome.startsWith('Nadadeira')) {
    let seed = 739
    const sorte = () => (seed = Math.imul(48271, seed) >>> 0) / 4294967296
    const asa = nome !== 'Tronco'
    for (let j = 1; j < linhas.length - 1; j++) {
      for (const lado of [-1, 1]) {
        for (let h = 0; h < (asa ? 9 : 28); h++) {
          const k = Math.round((sorte() - 0.5) * n * 0.175)
          const a = j * n + ((k + (lado < 0 ? 0 : n / 2) + n) % n)
          const y = linhas[j].y
          const dx = ((2.8 + 4.6 * sorte()) * lado * (asa ? 0.71 : 1)) / 1000
          const dy = (sorte() - 0.78) * 0.008 + (y < 260 ? 0.004 : 0)
          const py = p[a * 3 + 1] + (sorte() - 0.5) * 0.0046
          const t = p.length / 3
          for (let l = 0; l < 3; l++) {
            p.push(
              p[a * 3] + (l === 2 ? dx : -0.0017 * lado),
              py + (l === 2 ? dy : (l - 0.5) * 0.00168),
              p[a * 3 + 2] + 0.0007,
            )
            uv.push(uv[2 * a], uv[2 * a + 1])
            juntas.push(...juntas.slice(a * 4, a * 4 + 4))
            pesos.push(...pesos.slice(a * 4, a * 4 + 4))
            cores.push(1, 1, 1, l === 2 ? 0 : cores[a * 4 + 3] * 0.62)
          }
          if (lado < 0) tri.push(t, t + 1, t + 2)
          else tri.push(t, t + 2, t + 1)
        }
      }
    }
  }
  if (p.length / 3 > 65535) throw Error('Excedeu o limite de índices de 16 bits')
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(p, 3))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  const prim = doc
    .createPrimitive()
    .setMaterial(material)
    .setIndices(atributos('SCALAR', tri, Uint16Array))
  for (const [chave, tipo, valores, t] of [
    ['POSITION', 'VEC3', p],
    ['NORMAL', 'VEC3', geo.attributes.normal.array],
    ['TEXCOORD_0', 'VEC2', uv],
    ['JOINTS_0', 'VEC4', juntas, Uint16Array],
    ['WEIGHTS_0', 'VEC4', pesos],
    ['COLOR_0', 'VEC4', cores],
  ])
    prim.setAttribute(chave, atributos(tipo, valores, t))
  corpo.addPrimitive(prim)
  console.log(nome, p.length / 3, 'vértices', tri.length / 3, 'triângulos')
}

await superficie(['corpo', 'cabeca'], 'Tronco', 4, 100, ({ x, y, r, w, c, u }) => {
  const flanco = suave(366, 451, y) * (1 - suave(564, 649, y)) * suave(0.43, 0.97, Math.abs(u))
  return {
    z: r * 0.892 * w + Math.min(1, Math.max(0, w * 3)) * relevo(x, y),
    tx: x - 3 * suave(0.81, 1, Math.abs(u)) * Math.sign(u) - 16 * flanco * Math.sign(u),
    ty: y < 355 ? 176 + Math.abs(y - 213) * 0.12 : y,
    luz: 1 - 0.035 * flanco,
    pesos: pesosTronco(x, y),
  }
})
await superficie(['tufo'], 'Topete', 2, 24, ({ y, r, w }) => ({
  z: 43 + 18 * suave(142, 181, y) + 0.44 * r * w,
  pesos: [[tufo, 1]],
}))
for (const { esq, olho, pe, asa, lado } of lados) {
  await superficie([esq ? 'pe' : 'pd'], pe.no.getName(), 2, 32, ({ w, r }) => ({
    z: 26 + r * w * 0.65,
    pesos: [[pe, 1]],
  }))
  await superficie([esq ? 'olhoe' : 'olhod'], olho.no.getName(), 1, 40, ({ x, y, r, w }) => {
    const dx = x - (esq ? 341 : 450)
    const centro = esq ? 256 : 278
    return {
      z:
        (esq ? 91 : 85) +
        r * w * 0.48 -
        lado * dx * (esq ? 0.43 : 0.666) +
        (y - centro) * (esq ? 0.17 : 0.02),
      pesos: [[olho, 1]],
    }
  })
  await superficie([esq ? 'esq' : 'dir'], esq ? 'Nadadeira_E' : 'Nadadeira_D', 4, 36, ({ y, w, r }) => ({
    z: 96 - 34 * ((y - 400) / 221) + w * r * 0.59,
    alfa: suave(350, 419, y),
    pesos: pesosAsa(asa, y),
  }))
}

// Os eixos das nadadeiras são calculados em espaço do peito. A conversão para
// o espaço de cada elo preserva uma cadeia editável de ombro, cotovelo e ponta.
const rot = (x = 0, y = 0, z = 0) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
function aplicar(m) {
  for (const o of ossos) {
    o.t = o.local.clone()
    o.q = rot()
    o.s = new Vector3(1, 1, 1)
  }
  const [inclinar, girar, baixar, altura] = m.cabeca
  raiz.t.y += m.altura / 1000
  raiz.q = rot(
    0,
    0.09 * m.olhar[0] - 0.106 * m.esconder + 0.165 * m.espiar + 0.183 * m.recolher,
    0.029 * m.recolher,
  )
  const compressao = m.agachar * 0.83
  peito.s.set(
    1 + m.ar * 0.017 + compressao * 0.59,
    1 - compressao + m.ar * 0.012,
    1 + m.ar * 0.028 + compressao * 0.48,
  )
  pescoco.t.y -= altura * 0.00056
  pescoco.q = rot(baixar * 0.28, girar * 0.27, -inclinar * 0.23)
  cabeca.t.y -= altura * 0.00044
  cabeca.t.x += girar * 0.023
  cabeca.q = rot(baixar * 0.84, girar * 0.74, -inclinar * 0.91)
  cabeca.s.set(1 / peito.s.x, 1 / peito.s.y, 1 / peito.s.z)
  tufo.q = rot(0, 0, -m.tufo)
  bico.t.y -= 0.011 * m.bico
  bico.q = rot(0.19 * m.bico)
  for (const [indice, { asa, pe, olho, lado }] of lados.entries()) {
    const mov = m.asas[indice]
    olho.s.y = 1 - 0.98 * m.piscar
    olho.t.x += m.olhar[0] * 0.0037
    olho.t.y -= m.olhar[1] * 0.0024
    pe.q = rot(0.27 * m.recolher, -0.21 * lado * m.recolher, 0.19 * lado * m.recolher)
    pe.t.x += 0.01 * lado * m.recolher
    pe.t.y += 0.008 * m.recolher
    let anterior, base
    for (const { s, osso: o } of asa) {
      const [x, y, z] = eixo(mov, s, true)
      const [xx, yy, zz] = eixo(mov, s + 0.001, true)
      const peso = Math.min(1, mov.cobrir * 2.8 + Math.abs(mov.abrir))
      const azimute = Math.atan2(xx - x, yy - y) * peso
      const mergulho = -Math.atan2(zz - z, Math.hypot(xx - x, yy - y)) * peso * 0.58
      const ori = rot(0, 0, azimute).multiply(rot(mergulho))
      const ponto = pos(
        x +
          lado *
            ((lado < 0 ? -15 : 2) * mov.cobrir * s -
              13 * (1 - suave(0, 0.46, s)) * (1 - 0.43 * mov.cobrir)),
        y,
        z - 39 * (1 - s) * (1 - 0.73 * mov.cobrir),
      )
      if (anterior) {
        const inv = anterior.clone().invert()
        o.q = inv.clone().multiply(ori)
        o.t = ponto.clone().sub(base).applyQuaternion(inv)
      } else {
        o.t = ponto.clone().sub(peito.origem)
        o.q = ori
      }
      base = ponto
      anterior = ori
    }
  }
}

for (const [nome, gesto] of [
  ['Repouso', 'olhar'],
  ['vergonha', 'vergonha'],
  ['pulo', 'pulo'],
]) {
  const duracao = projeto.ciclos.find((c) => c.nome === nome).duracao
  const animacao = doc.createAnimation(gesto === 'olhar' ? 'Respirar_e_olhar' : gesto)
  const total = Math.round(duracao * 30)
  const tempos = Array.from({ length: total + 1 }, (_, i) => (duracao * i) / total)
  const entrada = atributos('SCALAR', tempos)
  const canais = ossos.map(() => ({ translation: [], rotation: [], scale: [] }))
  for (const t of tempos) {
    const f = t / duracao
    const a = gesto === 'olhar' ? f * 2 * Math.PI : 0
    const olhar = [0.88 * Math.sin(a) * Math.sin(a / 2), -0.62 * Math.sin(2 * a) * Math.sin(a / 2)]
    aplicar(movimento(gesto === 'olhar' ? t : Math.sin(f * Math.PI) ** 2 * 0.43, gesto, f, olhar))
    for (const [i, o] of ossos.entries()) {
      const canal = canais[i]
      if (o.ultima && o.q.dot(o.ultima) < 0) o.q.set(-o.q.x, -o.q.y, -o.q.z, -o.q.w)
      o.ultima = o.q
      canal.translation.push(...o.t.toArray())
      canal.rotation.push(...o.q.toArray())
      canal.scale.push(...o.s.toArray())
    }
  }
  for (const [i, o] of ossos.entries()) {
    for (const [tipo, valores] of Object.entries(canais[i])) {
      const n = tipo === 'rotation' ? 4 : 3
      if (valores.every((v, k) => Math.abs(v - valores[k % n]) < 1e-7)) continue
      const saida = atributos(n === 4 ? 'VEC4' : 'VEC3', valores)
      const sampler = doc
        .createAnimationSampler()
        .setInput(entrada)
        .setOutput(saida)
        .setInterpolation('LINEAR')
      const canal = doc
        .createAnimationChannel()
        .setTargetNode(o.no)
        .setTargetPath(tipo)
        .setSampler(sampler)
      animacao.addSampler(sampler).addChannel(canal)
    }
  }
}

const glb = await new NodeIO().writeBinary(doc)
const { issues } = await validador.validateBytes(glb)
console.log(
  'Juntas',
  ossos.length,
  'bytes',
  glb.length,
  'erros',
  issues.numErrors,
  'avisos',
  issues.numWarnings,
)
if (issues.numErrors || issues.numWarnings)
  console.log(issues.messages.filter((m) => m.severity < 2).slice(0, 3))
if (issues.numErrors) throw Error('Falha na validação glTF')
await writeFile(new URL('../pinguim.glb', import.meta.url), glb)
