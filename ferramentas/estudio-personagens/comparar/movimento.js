// As durações e os acentos principais seguem os ciclos do projeto do Estúdio.
import { piscada } from '../motor.js'

const { sin, cos, PI } = Math
const suave = (x) => x * x * (3 - 2 * x)
const limitar = (x) => Math.max(0, Math.min(1, x))
function curva(t, ...pontos) {
  for (let i = 2; i < pontos.length; i += 2) {
    if (t <= pontos[i])
      return (
        pontos[i - 1] +
        (pontos[i + 1] - pontos[i - 1]) *
          suave(limitar((t - pontos[i - 2]) / (pontos[i] - pontos[i - 2])))
      )
  }
  return pontos.at(-1)
}

export function movimento(tempo, gesto, fase, olhar) {
  const t = gesto === 'pulo' ? fase : 0
  const v = gesto === 'vergonha' ? fase : 0
  const onda = (tempo * PI * 2) / 3.175
  const ar = sin(onda) * 0.82 + 0.18 * sin(2 * onda - 0.4)
  const esconder = curva(v, 0, 0, 0.115, 0, 0.36, 1, 0.54, 1, 0.68, 0.78, 0.81, 1, 1, 0)
  const espiar = curva(v, 0, 0, 0.54, 0, 0.675, 1, 0.81, 0)
  const fechar = curva(v, 0, 0, 0.22, 0, 0.32, 1, 0.57, 1, 0.63, 0, 0.73, 0, 0.8, 1, 0.89, 0)
  const preparacao = curva(t, 0, 0, 0.135, 1, 0.22, 0)
  const impacto = curva(t, 0, 0, 0.63, 0, 0.695, 1, 0.79, -0.24, 0.9, 0.1, 1, 0)
  const voo = limitar((t - 0.185) / 0.465)
  const altura = 101 * 4 * voo * (1 - voo)
  const recolher = curva(t, 0, 0, 0.215, 0, 0.39, 1, 0.5, 0.92, 0.64, 0)
  const agachar = preparacao * 0.08 + impacto * 0.126 - 0.033 * sin(PI * voo)
  const pique = curva(
    t,
    0,
    0,
    0.15,
    1,
    0.28,
    -0.8,
    0.48,
    -0.18,
    0.61,
    0.2,
    0.715,
    1.2,
    0.82,
    -0.38,
    1,
    0,
  )
  const [x, y] = olhar
  return {
    ar,
    altura,
    agachar,
    recolher,
    esconder,
    espiar,
    olhar: [x * (1 - esconder) + 0.35 * espiar, y * (1 - esconder) + 0.37 * esconder - 0.55 * recolher],
    piscar: Math.max(piscada(tempo), fechar, curva(t, 0, 0, 0.61, 0, 0.68, 0.97, 0.75, 0)),
    bico: curva(t, 0, 0, 0.18, 0, 0.35, 0.49, 0.49, 0.4, 0.64, 0),
    cabeca: [
      0.078 * x + 0.023 * sin(onda * 0.5) - 0.115 * espiar - 0.08 * esconder + 0.075 * sin(voo * 2 * PI),
      0.193 * x + 0.09 * espiar - 0.045 * esconder,
      0.11 * y + 0.105 * esconder + 0.079 * pique,
      18 * esconder + 8 * pique - 3.2 * sin(onda - 0.36),
    ],
    tufo:
      0.12 * sin(onda - 0.6) +
      0.33 * curva(t, 0, 0, 0.17, -0.5, 0.25, 1, 0.54, -0.3, 0.71, -1, 0.8, 0.62, 0.89, -0.26, 1, 0),
    asas: [-1, 1].map((lado) => {
      const atraso = lado > 0 ? 0.024 * sin(v * PI) : 0
      const cobrir = curva(
        v - atraso,
        0,
        0,
        0.105,
        0,
        0.372,
        1,
        0.537,
        1,
        0.68,
        lado < 0 ? 0.637 : 0.996,
        0.807,
        1,
        1,
        0,
      )
      const abrir = curva(
        t,
        0,
        0,
        0.125,
        -0.065,
        0.35,
        0.97,
        0.47,
        1,
        0.61,
        0.61,
        0.722,
        -0.09,
        0.82,
        0.17,
        0.925,
        -0.035,
        1,
        0,
      )
      return {
        lado,
        cobrir,
        abrir,
        espiar,
        pendulo: (sin(onda - 0.45 + lado * 0.14) * 4 - 6 * preparacao) * (1 - cobrir),
      }
    }),
  }
}

// Curva da articulação ao punho. O arco avança em profundidade para passar
// pela frente do peito sem recolher a ponta para dentro do ombro.
export function eixo(asa, s, volume) {
  const { lado, cobrir: f, abrir: a, pendulo } = asa
  const repouso = lado < 0 ? 99 * s - 21 * s * s : 85 * s - 17 * s * s
  const frente = sin(PI * f)
  const lateral =
    repouso * (1 - f) +
    f * ((-23 * s - 78 * s * s + 22 * s * s * s) * (lado < 0 ? 1.03 : 0.71)) -
    (volume ? 105 : 119) * frente * s +
    pendulo * s +
    (volume ? 21 * frente * sin(PI * s) : 0)
  const vertical =
    (volume ? 13 * frente * sin(s * PI) : 0) +
    221 * s * (1 - f) -
    f * ((lado < 0 ? 166 : 147) * s - 38 * s * s + 36 * s * s * s)
  const giro = (1.27 - 0.18 * s) * a + (volume ? 0.175 * a * (1 - s) : 0)
  const u =
    (lado > 0 ? (volume ? 5 : 15) * asa.espiar * s : 0) +
    (lateral * cos(giro) + vertical * sin(giro)) * (1 - (volume ? 0.18 : 0.115) * a)
  const v = vertical * cos(giro) - lateral * sin(giro)
  return [
    (lado < 0 ? 263 : 486) + lado * u,
    400 + v,
    96 +
      f * 19 +
      (97 * f + 153 * frente + 87 * a - 34 * (1 - f)) * s +
      (31 * f + 27 * frente) * sin(PI * s),
  ]
}
