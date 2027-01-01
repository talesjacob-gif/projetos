// Pintura feita uma vez, na posição de repouso da malha. A luz continua no shader.
const mistura = (a, b, t) => a + (b - a) * t
function faixa(a, b, v) {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Fios próximos compartilham pigmento. O ruído contínuo em 3D atravessa a
// emenda do dorso, a dobra das nadadeiras e o contorno do pescoço.
function amostra(i) {
  i = Math.imul(i ^ (i >>> 16), 0x7feb352d)
  i = Math.imul(i ^ (i >>> 15), 0x846ca68b)
  return (i ^ (i >>> 16)) / 2147483648
}
const linha = 317,
  plano = 73871
function camada(i, u, v) {
  return mistura(
    mistura(amostra(i), amostra(i + 1), u),
    mistura(amostra(i + linha), amostra(i + linha + 1), u),
    v,
  )
}
function mancha(x, y, z) {
  const a = Math.floor(x),
    b = Math.floor(y),
    c = Math.floor(z)
  const i = a + b * linha + c * plano
  const u = faixa(0, 1, x - a),
    v = faixa(0, 1, y - b)
  return mistura(camada(i, u, v), camada(i + plano, u, v), faixa(0, 1, z - c))
}

const canal = (v) => Math.max(0, Math.min(255, Math.round(v)))

// O quarto byte de cor de cada fio guarda a diferença entre raiz e ponta.
// Os quatro bytes de sorte continuam controlando a geometria original.
export function pintar(buffer, fios) {
  const dados = new Uint8Array(buffer)
  const pontos = new Float32Array(buffer)
  const passo = fios ? 32 : 28
  for (let i = 0; i < dados.length; i += passo) {
    const parte = dados[i + 15]
    if (parte >= 4) continue
    const x = pontos[i / 4],
      y = pontos[i / 4 + 1],
      z = pontos[i / 4 + 2]
    const d = Math.abs(x)
    const base = dados[i + 16]
    const nuvem = mancha(3.4 * x, 3.4 * y, 4 * z + 0.85 * x * x)
    const tufo = mancha(14 * x + nuvem, 14 * y, 18 * z + 4 * x * x + nuvem)
    const tom = fios ? amostra(i / 32 + 11779) : 0
    let cinza, frio, ponta
    if (parte === 0) {
      // Prata no peito, cinza de ardósia nos flancos e pontas claras nas nadadeiras.
      const peito = faixa(-0.12, 0.94, -y + nuvem * 0.11)
      const garganta = faixa(2.25, 3.56, z) * faixa(-0.2, 0.66, -y)
      const asa = faixa(1.03, 1.315, d) * faixa(0.7, 1.46, z) * faixa(3.48, 2.91, z)
      const barra = faixa(0.83, 0.17, z)
      const nuca = faixa(3.36, 4.55, z + 0.07 * tufo) * faixa(-0.47, -0.04, y)
      const manto = 123 + 32 * peito + 18 * garganta - 34 * barra
      cinza = mistura(manto, base * 0.59 + 98, asa)
      cinza += 9 * nuvem + 11 * tufo
      cinza = mistura(cinza, 24 + 6 * tufo, nuca)
      frio = 0 - 4 * peito - 8 * asa + 4 * nuvem
      ponta = 0.14 + 0.025 * tufo
    } else if (parte === 1) {
      // A máscara branca vem da pintura do Blender. Esfumar o preto na nuca
      // e sob o queixo conserva o desenho das bochechas sem formar uma gola.
      const bochecha = faixa(50, 222, base + 16 * tufo)
      const queixo = faixa(-0.22, -0.78, y)
      const altura = mistura(3.97, 3.55, queixo)
      const transicao = mistura(0.46, 0.055, queixo)
      const gola = faixa(altura + transicao, altura - transicao, z + 0.08 * tufo + 0.05 * nuvem)
      const capuz = mistura(0.46 * base + 1, 96 + 19 * queixo, gola)
      cinza = mistura(capuz, 224 - 0.43 * (245 - base), bochecha) + 4 * nuvem + 6 * tufo
      frio = mistura(-3 - 2 * gola * queixo, -7, bochecha)
      ponta = mistura(0.25, 0.08, bochecha)
    } else {
      cinza = base * 1.03 + 8 * tufo
      frio = -4
      ponta = 0.23
    }
    if (fios) {
      // Alguns fios guardam o grafite até a ponta. Outros terminam em prata.
      const claro = faixa(0.71, 0.97, tom)
      const escuro = faixa(-0.68, -0.98, tom)
      const contraste = parte === 1 ? 0.35 : 1
      ponta += contraste * (0.09 * claro - 0.063 * escuro)
      cinza *= 1 + contraste * (-0.069 + 0.059 * tom + 0.026 * claro - 0.036 * escuro)
      dados[i + 19] = canal(255 * ponta)
    }
    dados[i + 16] = canal(cinza - 0.38 * frio)
    dados[i + 17] = canal(cinza)
    dados[i + 18] = canal(cinza + frio)
  }
}
