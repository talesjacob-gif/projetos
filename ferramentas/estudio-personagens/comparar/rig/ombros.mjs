// Seções da superfície em coordenadas da arte (mm). Os três percursos passam
// pelos mesmos pontos da cadeia, desde a inserção no peito até a extremidade.
import { Quaternion, Vector3 } from 'three'

const repouso = [
  [121, 414, 73],
  [137, 443, 76],
  [151, 477, 72],
  [166, 514, 66],
  [175, 552, 60],
  [182, 589, 56],
  [189, 620, 51],
]
const cobrir = [
  [127, 401, 89],
  [133, 383, 125],
  [115, 351, 155],
  [93, 319, 169],
  [75, 289, 172],
  [57, 260, 166],
  [46, 235, 155],
]
const abrir = [
  [135, 408, 75],
  [168, 402, 93],
  [201, 395, 108],
  [236, 390, 118],
  [269, 395, 122],
  [301, 407, 119],
  [328, 422, 112],
]
const zAxis = new Vector3(0, 0, 1)
const yAxis = new Vector3(0, 1, 0)
const xAxis = new Vector3(1, 0, 0)
const secoes = [0, 0.17, 0.34, 0.51, 0.68, 0.85, 1]
function guia(m, i) {
  const { lado, abrir: a = 0, cobrir: f = 0, espiar = 0, pendulo = 0 } = m
  const s = secoes[i]
  const frente = Math.sin(Math.PI * f)
  let [x, y, z] = repouso[i].map((p, j) => p + (cobrir[i][j] - p) * f + (abrir[i][j] - p) * a)
  // A ponta vem em direção ao observador antes de subir. O úmero tem
  // excursão bem menor que o punho e a abertura se dá a partir da escápula.
  x += pendulo * s - frente * [0, -2, 4, 23, 49, 75, 88][i]
  y += frente * [4, 16, 24, 25, 23, 12, 0][i]
  z -= f * 12 * s
  z += frente * [7, 23, 48, 78, 106, 129, 145][i]
  if (lado > 0) {
    x += s * (-7 + 18 * f - 8 * espiar)
    y += s * f * 16
  }
  if (lado < 0) x -= 21 * f * s

  const centro = new Vector3(lado * x, 756 - y, z).multiplyScalar(0.001)
  if (i > 0) return { centro }
  const angulo = 0.91 + 0.87 * f + 0.54 * a
  const pitch = 0.27 + 0.49 * f + 0.06 * a + 0.33 * frente
  const giro = new Quaternion()
    .setFromAxisAngle(zAxis, lado * angulo)
    .multiply(new Quaternion().setFromAxisAngle(xAxis, -pitch))
  return { centro, giro }
}

// Janela na superfície torácica. O perímetro retangular da grade é
// redistribuído numa elipse. Os pontos externos relaxam até a malha original.
export function aberturas(n, linhas) {
  const nivel = linhas.findIndex((l) => l.y >= 405)
  return [-1, 1].map((lado) => ({
    lado,
    col: lado < 0 ? 12 : n / 2 - 12,
    nivel,
    meia: 7,
    altura: 11,
  }))
}
export function ajustarGrade(aberturas, i, j) {
  for (const a of aberturas) {
    const h = (i - a.col) / a.meia,
      v = (j - a.nivel) / a.altura
    const d = Math.max(Math.abs(h), Math.abs(v))
    if (d === 0 || d >= 1.85) continue
    const fator = 1 + (d / Math.hypot(h, v) - 1) * Math.min(1, (1.85 - d) / 0.85)
    return [a.col + h * fator * a.meia, a.nivel + v * fator * a.altura]
  }
  return [i, j]
}
export function noOmbro(aberturas, i, j) {
  return aberturas.some(
    (a) => Math.abs(i + 0.5 - a.col) < a.meia && Math.abs(j + 0.5 - a.nivel) < a.altura,
  )
}

export function contorno(a, n) {
  const pontos = []
  for (let y = -a.altura; y <= a.altura; y++) {
    for (let x = -a.meia; x <= a.meia; x++) {
      if (Math.abs(x) !== a.meia && Math.abs(y) !== a.altura) continue
      const angulo = x === 0 && y > 0 ? -Math.PI : Math.atan2((-a.lado * x) / a.meia, -y / a.altura)
      pontos.push({ id: (a.nivel + y) * n + a.col + x, angulo })
    }
  }
  return pontos.sort((a, b) => a.angulo - b.angulo)
}

const raios = [
  [32, 29],
  [32, 25],
  [36, 22],
  [38, 21],
  [35, 21],
  [26, 17],
  [2, 2],
]
const passo = (x) => x * x * (3 - 2 * x)
export function costurar({ p, uv, juntas, pesos, cores, tri }, borda, asa, lado, uvAsa) {
  const largura = borda.length + 1
  const inicio = p.length / 3
  const soldar = []
  const perfil = cadeia({ lado })
  // A UV abre no lado de baixo do braço. A malha usa a mesma posição e
  // as mesmas influências, copiadas ponto a ponto da margem torácica.
  for (let j = 0; j <= 44; j++) {
    const t = j / 44
    const s = Math.max(0, (t - 0.14) / 0.86)
    const a = Math.min(
      5,
      secoes.findLastIndex((f) => f <= s),
    )
    const k = (s - secoes[a]) / (secoes[a + 1] - secoes[a])
    const ang = perfil[a].giro.clone().slerp(perfil[a + 1].giro, k)
    const centro = perfil[a].centro.clone().lerp(perfil[a + 1].centro, k)
    const raio = (d) => {
      const v = raios[a][d],
        proximo = raios[a + 1][d]
      const f = a === 5 ? 1 - Math.sqrt(Math.max(0, 1 - k * k)) : k
      return (v + (proximo - v) * f) / 1000
    }
    for (let i = 0; i < largura; i++) {
      const { id, angulo } = borda[i % borda.length]
      const lateral = lado * Math.cos(angulo)
      const frente = Math.sin(angulo)
      const ponto = new Vector3(lateral * raio(0), 0, frente * raio(1)).applyQuaternion(ang).add(centro)
      const base = new Vector3().fromArray(p, 3 * id)
      const f = Math.min(1, t / 0.14)
      if (f < 1) ponto.lerp(base, 1 - f)
      const b = p.length / 3
      if (j === 0) soldar.push([b, id])
      if (i === largura - 1) soldar.push([b, b - i])
      p.push(...ponto.toArray())
      uv.push(...uvAsa(lado, i === largura - 1 ? Math.PI : angulo, t))
      if (f === 0) {
        juntas.push(...juntas.slice(4 * id, 4 * id + 4))
        pesos.push(...pesos.slice(4 * id, 4 * id + 4))
      } else if (f < 1) {
        const lista = []
        for (let l = 0; l < 4; l++)
          if (pesos[id * 4 + l] > 0.0001) lista.push([juntas[id * 4 + l], pesos[id * 4 + l]])
        lista.sort((a, b) => b[1] - a[1])
        const soma = lista.slice(0, 3).reduce((x, v) => x + v[1], 0)
        juntas.push(asa[0].osso.indice)
        pesos.push(passo(f))
        for (let l = 0; l < 3; l++) {
          juntas.push(lista[l]?.[0] ?? 0)
          pesos.push(((1 - passo(f)) * (lista[l]?.[1] ?? 0)) / soma)
        }
      } else {
        juntas.push(asa[a].osso.indice, asa[a + 1].osso.indice, 0, 0)
        pesos.push(1 - k, k, 0, 0)
      }
      const tom = cores[id * 4] * (1 - f) + f * (0.965 + 0.035 * frente)
      cores.push(tom, tom, tom, 1)
      if (i > 0 && j > 0) {
        const l = b - largura - 1
        if (lado > 0) tri.push(l, l + 1, b, l, b, b - 1)
        else tri.push(l, b, l + 1, l, b - 1, b)
      }
    }
  }
  const ponta = inicio + 44 * largura
  for (let i = 1; i < largura - 2; i++) {
    if (lado > 0) tri.push(ponta, ponta + i, ponta + i + 1)
    else tri.push(ponta, ponta + i + 1, ponta + i)
  }
  return soldar
}

// Propagar a seção perpendicular à linha dos ossos evita que a nadadeira
// vire de lado ou se dobre sobre si ao passar na frente da barriga.
export function cadeia(m) {
  const elos = secoes.map((_, i) => guia(m, i))
  const eixo = new Vector3(0, -1, 0).applyQuaternion(elos[0].giro)
  for (let i = 1; i < elos.length; i++) {
    const fim = elos[Math.min(i + 1, elos.length - 1)].centro
    const prox = fim
      .clone()
      .sub(elos[i - 1].centro)
      .normalize()
    const alinhar = new Quaternion().setFromUnitVectors(eixo, prox)
    elos[i].giro = alinhar.multiply(elos[i - 1].giro)
    eixo.copy(prox)
  }
  // Rotação longitudinal. A face larga encosta na bochecha no fim do gesto.
  const cobrir = passo(Math.max(0, ((m.cobrir || 0) - 0.64) / 0.36))
  for (const [i, o] of elos.entries()) {
    const torcao = 1.51 * cobrir * m.lado * passo(Math.min(1, i / 3))
    o.giro.multiply(new Quaternion().setFromAxisAngle(yAxis, torcao))
  }
  return elos
}

// Relaxamento da superfície ao redor das inserções. As cópias na abertura
// da UV partilham exatamente a mesma posição e os pesos das juntas.
export function arredondar({ p, juntas, pesos, tri }, soldas) {
  const raiz = Array.from({ length: p.length / 3 }, (_, i) => i)
  for (const [copia, id] of soldas) raiz[copia] = raiz[id]
  const vizinhos = new Map()
  for (let i = 0; i < tri.length; i++) {
    const a = raiz[tri[i]],
      b = raiz[tri[i % 3 === 2 ? i - 2 : i + 1]]
    if (!vizinhos.has(a)) vizinhos.set(a, new Set())
    vizinhos.get(a).add(b)
  }
  const regiao = []
  for (const [i, v] of vizinhos) {
    const x = Math.abs(p[3 * i]),
      y = p[3 * i + 1],
      z = p[3 * i + 2]
    const d = Math.hypot((x - 0.124) / 0.077, (y - 0.346) / 0.08, (z - 0.064) / 0.083)
    if (d < 1) regiao.push([i, Array.from(v), 0.58 * passo(Math.min(1, (1 - d) * 2.6))])
  }
  for (let iter = 0; iter < 24; iter++) {
    const anterior = p.slice(),
      j0 = juntas.slice(),
      p0 = pesos.slice()
    for (const [i, v, f] of regiao) {
      for (let k = 0; k < 3; k++) {
        const media = v.reduce((s, b) => s + anterior[b * 3 + k], 0) / v.length
        p[i * 3 + k] += (media - p[i * 3 + k]) * f
      }
      const mistura = new Map()
      for (const viz of [i, ...v]) {
        for (let l = viz * 4; l < viz * 4 + 4; l++)
          if (p0[l] > 0) {
            const peso = (viz === i ? 1 - f : f / v.length) * p0[l]
            mistura.set(j0[l], (mistura.get(j0[l]) || 0) + peso)
          }
      }
      const lista = Array.from(mistura)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
      const soma = lista.reduce((x, v) => x + v[1], 0)
      for (let l = 0; l < 4; l++) {
        juntas[i * 4 + l] = lista[l]?.[0] ?? 0
        pesos[i * 4 + l] = (lista[l]?.[1] ?? 0) / soma
      }
    }
  }
  for (const [copia, id] of soldas) {
    for (const [dados, d] of [
      [p, 3],
      [juntas, 4],
      [pesos, 4],
    ])
      dados.copyWithin(copia * d, id * d, id * d + d)
  }
}
