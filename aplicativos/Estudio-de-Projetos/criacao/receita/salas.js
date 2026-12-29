// As três salas da Criação, prontas para receber as peças do jogo aberto.
// Reaproveita o escritório de ../../receita/escritorio. Só muda o que cada mesa mostra.
import * as T from 'three'
import * as E from './escritorio/cena.js'
const { FAZER, GENTE, M, cor, quadros } = E
const F2 = E.FUNDO / 2
// Marca um retângulo no ar, sem desenhar nada: é onde o aplicativo põe a peça.
const vaga = (s, id, l, a, x, y, z, ry = 0, rx = 0) => {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; g.rotation.set(rx, ry, 0); s.g.add(g)
  quadros.push({ sala: s.nome, id, g, l, a }); return g
}
FAZER.gamedesign = (s, t) => {
  s.tela('regra', 1.9, 1.08, -0.98, 1.4, -F2 + 0.17)
  // O jogo rodando em um celular grande, de pé.
  s.caixa(1.5, 0.12, 0.8, M.verde, 1.0, 0, -0.75, 0.05, -0.16); s.caixa(1.36, 0.05, 0.68, M.ouro, 1.0, 0.1, -0.75, 0.02, -0.16)
  s.tela('jogo', 1.02, 2.04, 1.0, 1.24, -0.75, -0.16, -0.05, 0.06, M.preto, 0.12)
  s.mesa(1.7, 0.75, -0.95, 0.35)
  s.caixa(0.44, 0.012, 0.32, M.branco, -1.35, 0.745, 0.3, 0.003, 0.1); s.caixa(0.3, 0.012, 0.22, cor('#fff2c9'), -0.5, 0.745, 0.25, 0.003, -0.2)
  s.pessoa({ ...GENTE.gamedesign, x: -0.95, z: 1.1, ry: -0.5, gesto: 'controle', t, vira: -0.3 })
  s.planta(-2.0, -0.9, 0.85, 1)
}
FAZER.personagens = (s, t) => {
  s.tela('caras', 1.9, 0.95, -1.05, 1.5, -F2 + 0.17)
  const base = (x, z, r) => { s.tubo(r * 1.1, r * 1.16, 0.16, M.verde, x, 0, z, undefined, 72); s.tubo(r, r, 0.05, M.ouro, x, 0.16, z, undefined, 72); s.tubo(r * 0.92, r * 0.92, 0.05, M.branco, x, 0.18, z, undefined, 72) }
  base(0.95, -0.75, 0.86); vaga(s, 'principal', 2.0, 2.0, 0.95, 1.13, -0.72, 0.24)
  s.tubo(0.2, 0.24, 0.8, M.verde, 1.75, 0, 0.75, undefined, 48); s.tubo(0.23, 0.23, 0.05, M.ouro, 1.75, 0.8, 0.75, undefined, 48)
  vaga(s, 'segundo', 0.6, 0.6, 1.75, 1.17, 0.75, 0.24)
  s.mesa(1.7, 0.8, -1.05, 0.2)
  ;[0, 1, 2].forEach((i) => { s.tubo(0.07, 0.08, 0.03, M.movel, -1.7 + i * 0.2, 0.745, 0); s.bola(0.055, M.branco, -1.7 + i * 0.2, 0.83, 0); s.bola(0.034, M.branco, -1.7 + i * 0.2, 0.905, 0) })
  s.caixa(0.5, 0.02, 0.36, M.preto, -0.8, 0.745, 0.12, 0.01, 0.12)
  s.pessoa({ ...GENTE.personagens, x: -0.85, z: 1.02, ry: -0.1, gesto: 'desenhar', t })
}
FAZER.cenarios = (s, t) => {
  s.tela('lugar', 1.7, 1.0, -1.15, 1.5, -F2 + 0.17)
  // Palco com uma camada do cenário em cada suporte.
  s.caixa(2.5, 0.16, 1.95, M.verde, 0.95, 0, -0.75, 0.05); s.caixa(2.4, 0.05, 1.85, M.movel, 0.95, 0.15, -0.75, 0.02)
  const camada = (id, x, z) => {
    vaga(s, id, 0.88, 1.76, x, 1.13, z, -0.24)
    const c = Math.cos(0.24), n = Math.sin(0.24)
    for (const k of [-1, 1]) s.caixa(0.1, 0.07, 0.24, M.ouro, x + k * 0.34 * c, 0.2, z + k * 0.34 * n, 0.02, -0.24)
  }
  camada('luz', 0.32, -1.35); camada('tras', 0.98, -0.8); camada('chao', 1.64, -0.25)
  s.mesa(1.5, 0.75, -1.35, 0.5)
  s.caixa(0.5, 0.02, 0.36, M.preto, -1.4, 0.745, 0.4, 0.01, -0.1)
  s.pessoa({ ...GENTE.cenarios, x: -1.35, z: 1.3, ry: -0.15, gesto: 'desenhar', t })
}
