// As três salas da Criação, prontas para receber as peças do jogo aberto.
// Reaproveita os móveis e a luz de ../../receita/escritorio.
import * as T from 'three'
import * as E from './escritorio/cena.js'
const { GENTE, M, cor, quadros } = E
// Marca um retângulo no ar, sem desenhar nada: é onde o aplicativo põe a peça.
const vaga = (s, id, l, a, x, y, z, ry = 0, rx = 0) => {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; g.rotation.set(rx, ry, 0); s.g.add(g)
  quadros.push({ sala: s.nome, id, g, l, a }); return g
}
// ---------- As três lado a lado: esquerda, centro e direita ----------
const LARG = 3.05, FUN = 5.7, ALT = 3.25, PASSO = LARG + 0.14
export const medida = (nome) => (nome === 'trio' ? [1560, 1330] : null)
export const centro = (i) => (i < 0 ? [0, 0] : E.centro(i))
export function camera(nome, prop) {
  if (nome !== 'trio') return E.camera(nome, prop)
  const c = new T.PerspectiveCamera(13, prop, 1, 200), e = 0.74, d = 37, alvo = new T.Vector3(0, 0.72, 0.12)
  c.position.set(0, alvo.y + Math.sin(e) * d, alvo.z + Math.cos(e) * d); c.lookAt(alvo); return c
}
const TRIO = {
  gamedesign(s, t) {
    s.caixa(1.9, 0.14, 1.0, M.verde, 0, 0, -1.85, 0.05); s.caixa(1.76, 0.05, 0.88, M.ouro, 0, 0.12, -1.85, 0.02)
    s.tela('jogo', 1.36, 2.72, 0, 1.6, -1.85, 0, -0.1, 0.07, M.preto, 0.14)
    s.mesa(2.1, 0.8, 0, 0.6)
    s.caixa(0.44, 0.012, 0.32, M.branco, -0.68, 0.745, 0.6, 0.003, 0.1); s.caixa(0.3, 0.012, 0.22, cor('#fff2c9'), 0.7, 0.745, 0.55, 0.003, -0.2)
    s.pessoa({ ...GENTE.gamedesign, x: 0, z: 1.42, ry: 0, gesto: 'controle', t })
  },
  personagens(s, t) {
    const r = 1.16; s.tubo(r * 1.09, r * 1.14, 0.18, M.verde, 0, 0, -1.4, undefined, 72); s.tubo(r, r, 0.05, M.ouro, 0, 0.18, -1.4, undefined, 72); s.tubo(r * 0.93, r * 0.93, 0.05, M.branco, 0, 0.2, -1.4, undefined, 72)
    vaga(s, 'principal', 2.9, 2.9, 0.06, 1.52, -1.2, 0, -0.3)
    s.mesa(1.6, 0.8, -0.4, 0.85); s.caixa(0.5, 0.02, 0.36, M.preto, -0.4, 0.745, 0.78, 0.01)
    ;[0, 1].forEach((i) => { const x = -1.0 + i * 0.2; s.tubo(0.07, 0.08, 0.03, M.movel, x, 0.745, 0.6); s.bola(0.055, M.branco, x, 0.83, 0.6); s.bola(0.034, M.branco, x, 0.905, 0.6) })
    s.tubo(0.2, 0.24, 0.7, M.verde, 1.06, 0, 0.95, undefined, 48); s.tubo(0.23, 0.23, 0.05, M.ouro, 1.06, 0.7, 0.95, undefined, 48)
    vaga(s, 'segundo', 0.78, 0.78, 1.06, 1.18, 0.95, 0, -0.3)
    s.pessoa({ ...GENTE.personagens, x: -0.4, z: 1.62, ry: 0, gesto: 'desenhar', t })
  },
  cenarios(s, t) {
    s.caixa(2.75, 0.14, 2.3, M.verde, 0, 0, -1.5, 0.05); s.caixa(2.65, 0.05, 2.2, M.movel, 0, 0.13, -1.5, 0.02)
    ;[['luz', -0.62, -2.15], ['tras', 0, -1.55], ['chao', 0.62, -0.95]].forEach(([id, x, z]) => { vaga(s, id, 1.2, 2.4, x, 1.42, z, 0, -0.06); for (const k of [-1, 1]) s.caixa(0.1, 0.07, 0.24, M.ouro, x + k * 0.46, 0.18, z, 0.02) })
    s.mesa(1.7, 0.75, 0, 0.9); s.caixa(0.5, 0.02, 0.36, M.preto, 0, 0.745, 0.82, 0.01)
    s.pessoa({ ...GENTE.cenarios, x: 0, z: 1.66, ry: 0, gesto: 'desenhar', t })
  },
}
export function montar(op) {
  const m = E.montar(op.so === 'trio' ? { t: op.t, so: 'mesa' } : op)
  if (op.so !== 'trio') return m
  quadros.length = 0
  const cena = new T.Scene(), base = new E.Sala(cena, 'base')
  base.caixa(PASSO * 3 + 0.5, 0.5, FUN + 0.7, cor('#0d3a2d', 0.7), 0, -0.62, 0, 0.2); base.caixa(PASSO * 3 + 0.3, 0.14, FUN + 0.5, M.corredor, 0, -0.145, 0, 0.05)
  ;['gamedesign', 'personagens', 'cenarios'].forEach((nome, i) => {
    const g = new T.Group(); g.position.set((i - 1) * PASSO, 0, 0); cena.add(g); const s = new E.Sala(g, nome), z = -FUN / 2
    s.caixa(LARG, 0.03, FUN, M.piso, 0, 0, 0, 0.01); s.caixa(LARG - 0.5, 0.012, 1.0, cor('#a9c6b4', 0.9), 0, 0.03, FUN / 2 - 0.62, 0.005)
    s.caixa(LARG + 0.14, ALT, 0.12, i === 1 ? cor('#dbe8df', 0.95) : M.parede, 0, 0, z + 0.02, 0.01); s.caixa(LARG + 0.14, 0.09, 0.18, M.movel, 0, ALT, z + 0.02, 0.02)
    TRIO[nome](s, op.t)
  })
  for (const x of [-1.5, -0.5, 0.5, 1.5]) { const X = x * PASSO; base.caixa(0.09, 0.34, FUN * 0.7, M.movel, X, 0, -FUN * 0.15, 0.02); base.por(new T.BoxGeometry(0.03, 0.72, FUN * 0.68), M.vidro, X, 0.7, -FUN * 0.15); base.caixa(0.05, 0.035, FUN * 0.7, M.ouro, X, 1.06, -FUN * 0.15, 0.012); base.tubo(0.025, 0.025, 1.09, M.ouro, X, 0, FUN * 0.2) }
  cena.updateMatrixWorld(true)
  return { cena, quadros: quadros.slice(), gente: [] }
}
