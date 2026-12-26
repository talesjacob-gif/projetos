// Atlas de UV do corpo e das duas nadadeiras. As faixas à direita recebem
// a pintura original em coordenadas da superfície, de uma axila à outra.
import sharp from 'sharp'
const W = 1024,
  H = 800
const limitar = (x) => Math.max(0, Math.min(1, x))
const curva = (x) => limitar(x) ** 2 * (3 - 2 * limitar(x))
export const uvAsa = (lado, a, t) => [
  (762 + 248 * (a / (2 * Math.PI) + 0.5)) / W,
  ((lado < 0 ? 8 : 408) + 384 * t) / H,
]
const pixel = (x, y) => (Math.round(y) * 750 + Math.round(x)) * 4

export async function criarAtlas(tronco, nadadeiras) {
  const atlas = Buffer.alloc(4 * W * H)
  for (let y = 0; y < H; y++) tronco.copy(atlas, 4 * y * W, 4 * y * 750, 4 * (y + 1) * 750)
  // Na área da junta a silhueta vem da malha, sem a antiga borda de alfa.
  for (let y = 332; y < 480; y++) {
    for (let x = 198; x < 542; x++) atlas[4 * (y * W + x) + 3] = 255
  }
  return {
    pintar(lado, borda, uv) {
      const { pixels, perfil } = nadadeiras[lado < 0 ? 0 : 1]
      const altura = lado < 0 ? 8 : 408
      for (let j = -7; j < 392; j++) {
        const t = limitar(j / 384)
        const linha = perfil[Math.round((perfil.length - 1) * (0.074 + 0.898 * t))]
        for (let i = -8; i < 257; i++) {
          const a = (limitar(i / 248) - 0.5) * 2 * Math.PI
          const u = Math.cos(a),
            w = Math.sin(a)
          let k = borda.findIndex((v) => v.angulo >= a)
          if (k < 0) k = borda.length - 1
          const r = borda[k],
            l = borda[Math.max(0, k - 1)]
          const f = limitar((a - l.angulo) / (r.angulo - l.angulo || 1))
          const p = (dim) => uv[l.id * 2 + dim] * (1 - f) + uv[r.id * 2 + dim] * f
          const raiz = pixel(p(0) * W, p(1) * H)
          const base = pixel(linha.c + lado * u * linha.r * 0.76, linha.y)
          const ponta = curva((t - 0.02) / 0.38)
          // A variação fina da penugem vem da barriga. A iluminação larga
          // do recorte antigo não deve girar junto com a axila.
          const detalhe = pixel(367 + 61 * u + 19 * w, 420 + 218 * t)
          const vizinho = pixel(367 + 61 * u + 19 * w + 1, 422 + 218 * t)
          const fibra = (tronco[detalhe] - tronco[vizinho]) * 0.62
          const dest = 4 * ((altura + j) * W + 762 + i)
          for (let ch = 0; ch < 3; ch++) {
            const penugem = tronco[detalhe + ch]
            const tom = pixels[base + 3] > 160 ? pixels[base + ch] : penugem
            const medio = [207, 197, 190][ch] + (lado > 0 ? 9 : 0)
            const cor =
              (0.66 * tom + 0.34 * medio + fibra * 1.24) * (1 - 0.036 * curva(-w) - 0.075 * curva(-u))
            const inicio = tronco[raiz + ch] || penugem
            const entre = (1 - ponta) * inicio + ponta * cor
            atlas[dest + ch] = Math.round(
              Math.max(0, Math.min(255, entre + curva(t * 13) * (1 - ponta) * (penugem - 167) * 0.6)),
            )
          }
          atlas[dest + 3] = 255
        }
      }
    },
    png: () =>
      sharp(atlas, { raw: { width: W, height: H, channels: 4 } })
        .png()
        .toBuffer(),
  }
}

// Cada fio nasce numa face. A posição e os pesos acompanham a raiz mesmo
// quando a nadadeira dobra. Um gerador fixo conserva a mesma pelagem nos clipes.
export function penugem({ p, uv, juntas, pesos, cores, tri }, facesCorpo) {
  let seed = 3191
  const sorte = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const quantidade = 12200
  const total = tri.length
  const faces = []
  let soma = 0
  for (let i = 0; i < total; i += 3) {
    const a = tri[i],
      b = tri[i + 1],
      c = tri[i + 2]
    const y = 756 - 1000 * p[3 * a + 1]
    const asa = i >= facesCorpo
    if (!asa && (y < 172 || y > 725 || p[3 * a + 2] < -0.078)) continue
    const ab = [0, 1, 2].map((k) => p[3 * b + k] - p[3 * a + k])
    const ac = [0, 1, 2].map((k) => p[3 * c + k] - p[3 * a + k])
    const nx = ab[1] * ac[2] - ab[2] * ac[1],
      ny = ab[2] * ac[0] - ab[0] * ac[2],
      nz = ab[0] * ac[1] - ab[1] * ac[0]
    const area = Math.hypot(nx, ny, nz)
    if (area < 1e-10) continue
    const perfil = (1 - Math.abs(nz / area)) ** 2
    if (!asa && y < 355 && perfil < 0.26) continue
    soma += area * (0.03 + perfil * 2.5 + (asa ? 0.49 : y < 470 ? 0.09 : 0))
    faces.push({ a, b, c, nx: nx / area, ny: ny / area, nz: nz / area, soma, asa, y })
  }
  let r = 0
  for (let i = 0; i < quantidade; i++) {
    const alvo = ((i + sorte()) * soma) / quantidade
    while (faces[r].soma < alvo) r++
    const { a, b, c, nx, ny, nz, asa, y } = faces[r]
    const u = Math.sqrt(sorte()),
      v = sorte()
    const bary = [1 - u, u * (1 - v), u * v]
    const ids = [a, b, c]
    const interp = (arr, d, k) => ids.reduce((s, id, t) => s + arr[id * d + k] * bary[t], 0)
    const pesosFio = new Map()
    for (const [t, id] of ids.entries()) {
      for (let k = 0; k < 4; k++) {
        const f = pesos[id * 4 + k] * bary[t]
        if (f > 0) {
          const osso = juntas[id * 4 + k]
          pesosFio.set(osso, (pesosFio.get(osso) || 0) + f)
        }
      }
    }
    const lista = Array.from(pesosFio)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
    const somaPeso = lista.reduce((v, [, w]) => v + w, 0)
    const x = interp(p, 3, 0),
      h = interp(p, 3, 1),
      z = interp(p, 3, 2)
    const tu = interp(uv, 2, 0),
      tv = interp(uv, 2, 1)
    const tam = (0.0031 + 0.0055 * sorte()) * (asa ? 1.0 : y < 340 ? 0.7 : 1.1)
    const dx = tam * (nx * 0.76 + (sorte() - 0.5) * 0.54)
    const dy = tam * (ny * 0.46 - 0.5 + (sorte() - 0.5) * 0.88)
    const dz = tam * (nz * 0.73 + 0.13)
    const largura = 0.00042 + sorte() * 0.00072
    const escala = largura / Math.max(0.0001, Math.hypot(dx, dy))
    const tint = 0.82 + 0.18 * sorte()
    const t = p.length / 3
    for (let k = 0; k < 3; k++) {
      const l = k === 2 ? 0 : k === 0 ? -escala : escala
      const d = k === 2 ? 1 : -0.12
      p.push(x + dx * d - dy * l, h + dy * d + dx * l, z + dz * d + 0.0004)
      uv.push(tu, tv)
      cores.push(tint, tint, tint, k === 2 ? 0 : 0.74)
      for (let j = 0; j < 4; j++) {
        juntas.push(lista[j]?.[0] ?? 0)
        pesos.push((lista[j]?.[1] ?? 0) / somaPeso)
      }
    }
    tri.push(t, t + 2, t + 1)
  }
}
