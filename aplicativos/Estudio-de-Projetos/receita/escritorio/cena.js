// Escritório do Estúdio de Projetos, montado em código. Gera as imagens prontas da planta e das salas.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export const LARGURA = 4.7, FUNDO = 4.1, VAO_X = 0.36, VAO_Z = 2.6
export const SALAS = [
  'planejamento', 'gamedesign', 'narrativa',
  'arte', 'personagens', 'cenarios',
  'audio', 'mesa', 'programacao',
  'testes', 'distribuicao', 'interface',
]
// Tapete e friso de cada categoria. As cores são as mesmas de src/setores.js, mais claras no chão.
const ZONAS = [
  [['planejamento', 'gamedesign', 'narrativa'], '#9d90bf', '#6b5aa0'],
  [['arte', 'personagens', 'cenarios', 'audio'], '#d59a88', '#b35a41'],
  [['programacao', 'interface'], '#92b1c8', '#3b6f96'],
  [['testes', 'distribuicao'], '#a9b67e', '#667a35'],
]
const zona = (nome) => ZONAS.find(([s]) => s.includes(nome))
export const centro = (i) => [
  ((i % 3) - 1) * (LARGURA + VAO_X),
  (Math.floor(i / 3) - 1.5) * (FUNDO + VAO_Z),
]

let semente = 7
const acaso = () => ((semente = (semente * 16807) % 2147483647) / 2147483647)

// ---------- materiais ----------
const materiais = {}
export const cor = (c, aspereza = 0.8, metal = 0, extra = {}) => {
  const k = [c, aspereza, metal, JSON.stringify(extra)].join()
  return (materiais[k] ||= new T.MeshStandardMaterial({ color: c, roughness: aspereza, metalness: metal, ...extra }))
}
function madeira(base, veio, tabuas, rep = [1, 1]) {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const x = c.getContext('2d')
  const n = tabuas
  for (let i = 0; i < n; i++) {
    const h = 1024 / n
    const cores = new T.Color(base).offsetHSL((acaso() - 0.5) * 0.012, (acaso() - 0.5) * 0.06, (acaso() - 0.5) * 0.05)
    x.fillStyle = '#' + cores.getHexString()
    x.fillRect(0, i * h, 1024, h)
    x.strokeStyle = veio
    for (let j = 0; j < 9; j++) {
      x.globalAlpha = 0.05 + acaso() * 0.09
      x.lineWidth = 1 + acaso() * 2
      const y = i * h + acaso() * h
      x.beginPath()
      x.moveTo(0, y)
      x.bezierCurveTo(300, y + (acaso() - 0.5) * 16, 700, y + (acaso() - 0.5) * 16, 1024, y)
      x.stroke()
    }
    x.globalAlpha = 0.3
    x.fillStyle = veio
    x.fillRect(0, i * h, 1024, 1.6)
    x.fillRect(acaso() * 1024, i * h, 1.6, h)
    x.globalAlpha = 1
  }
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.set(...rep)
  t.anisotropy = 8
  return new T.MeshStandardMaterial({ map: t, roughness: 0.62 })
}
export const M = {}
function prepararMateriais() {
  M.piso = madeira('#dfc29a', '#946c42', 14)
  M.corredor = madeira('#c39f73', '#7c5834', 18, [3, 5])
  M.movel = madeira('#cc9c66', '#80532b', 5)
  M.nogueira = madeira('#8d6240', '#4a2e18', 6)
  M.ripa = madeira('#c99a63', '#7a5026', 3)
  M.parede = cor('#f8f4ec', 0.95)
  M.verde = cor('#14493a', 0.85)
  M.verdeClaro = cor('#7fa48f', 0.9)
  M.branco = cor('#fbf8f2', 0.55)
  M.ouro = cor('#dfb566', 0.36, 0.7)
  M.preto = cor('#17201d', 0.5)
  M.grafite = cor('#2b3532', 0.6)
  M.vidro = new T.MeshStandardMaterial({ color: '#cfe9e0', roughness: 0.08, transparent: true, opacity: 0.2, depthWrite: false })
  M.tela = cor('#0a1613', 0.3, 0, { emissive: '#0d2a22', emissiveIntensity: 0.6 })
  M.luz = cor('#fff2d0', 0.5, 0, { emissive: '#ffdf9e', emissiveIntensity: 2.4 })
  M.menta = cor('#3ee6a8', 0.4, 0, { emissive: '#3ee6a8', emissiveIntensity: 0.9 })
}

// ---------- formas ----------
export const quadros = [], gente = []
export class Sala {
  constructor(grupo, nome) { this.g = grupo; this.nome = nome }
  por(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, pai = this.g) {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.rotation.set(rx, ry, rz)
    m.castShadow = mat !== M.vidro
    m.receiveShadow = true
    pai.add(m)
    return m
  }
  caixa(l, a, f, mat, x, y, z, raio = 0.03, ry = 0, rx = 0, rz = 0, pai) {
    const r = Math.min(raio, l / 2.01, a / 2.01, f / 2.01)
    const geo = r > 0.004 ? new RoundedBoxGeometry(l, a, f, 4, r) : new T.BoxGeometry(l, a, f)
    return this.por(geo, mat, x, y + a / 2, z, rx, ry, rz, pai)
  }
  tubo(r1, r2, a, mat, x, y, z, pai, lados = 40) {
    return this.por(new T.CylinderGeometry(r1, r2, a, lados), mat, x, y + a / 2, z, 0, 0, 0, pai)
  }
  bola(r, mat, x, y, z, pai) { return this.por(new T.SphereGeometry(r, 32, 24), mat, x, y, z, 0, 0, 0, pai) }
  ligar(a, b, r, mat, pai = this.g) {
    const de = new T.Vector3(...a), ate = new T.Vector3(...b)
    const d = ate.clone().sub(de)
    const m = this.por(new T.CapsuleGeometry(r, d.length(), 8, 16), mat, 0, 0, 0, 0, 0, 0, pai)
    m.position.copy(de).addScaledVector(d, 0.5)
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
    return m
  }
  // Tela onde o aplicativo projeta o material do projeto. x, y, z é o centro da tela.
  tela(id, l, a, x, y, z, ry = 0, rx = 0, moldura = 0.045, matMoldura = M.preto, raio = 0.05) {
    const g = new T.Group()
    g.position.set(x, y, z)
    g.rotation.order = 'YXZ'
    g.rotation.set(rx, ry, 0)
    this.g.add(g)
    this.caixa(l + moldura * 2, a + moldura * 2, 0.06, matMoldura, 0, -(a / 2 + moldura), -0.035, raio, 0, 0, 0, g)
    this.por(new T.PlaneGeometry(l, a), M.tela, 0, 0, 0.0005, 0, 0, 0, g)
    quadros.push({ sala: this.nome, id, g, l, a })
    return g
  }
  mesa(l, f, x, z, a = 0.74, ry = 0, tampo = M.movel) {
    const g = new T.Group()
    g.position.set(x, 0, z)
    g.rotation.y = ry
    this.g.add(g)
    this.caixa(l, 0.07, f, tampo, 0, a - 0.07, 0, 0.034, 0, 0, 0, g)
    for (const sx of [-1, 1]) {
      this.caixa(0.06, a - 0.07, f * 0.78, M.verde, sx * (l / 2 - 0.16), 0, 0, 0.02, 0, 0, 0, g)
    }
    this.caixa(l - 0.36, 0.3, 0.03, M.verde, 0, a - 0.42, -f * 0.3, 0.01, 0, 0, 0, g)
    return g
  }
  planta(x, z, t = 1, tipo = 0, y = 0) {
    this.tubo(0.2 * t, 0.15 * t, 0.36 * t, tipo % 2 ? M.ouro : M.branco, x, y, z)
    this.tubo(0.18 * t, 0.18 * t, 0.02, cor('#4b3524'), x, y + 0.345 * t, z)
    const folha = new T.SphereGeometry(1, 14, 8)
    const n = tipo > 1 ? 34 : 20
    for (let i = 0; i < n; i++) {
      const ang = i * 2.399, alto = tipo > 1 ? 0.35 + (i / n) * 1.15 : 0.12 + (i / n) * 0.62
      const abre = (tipo > 1 ? 0.3 : 0.34) * (1 - (i / n) * 0.55)
      const verdes = ['#3f7a4a', '#5a9a58', '#2f6a45', '#76ad62']
      const m = this.por(folha, cor(verdes[i % 4], 0.7), x + Math.cos(ang) * abre * t, y + (0.36 + alto) * t, z + Math.sin(ang) * abre * t)
      m.scale.set(0.055 * t, 0.17 * t, 0.018 * t)
      m.rotation.set(Math.sin(ang) * 0.95, -ang, -Math.cos(ang) * 0.95)
    }
    if (tipo > 1) this.ligar([x, y + 0.3 * t, z], [x, y + 1.35 * t, z], 0.02 * t, cor('#7a5a3a'))
  }
  livros(x, y, z, l, ry = 0) {
    const cores = ['#0f5a43', '#d9b36c', '#f1eadf', '#8d3f33', '#2b3532', '#7fa48f', '#b98a58']
    let p = -l / 2
    const g = new T.Group()
    g.position.set(x, y, z)
    g.rotation.y = ry
    this.g.add(g)
    while (p < l / 2 - 0.05) {
      const e = 0.035 + acaso() * 0.035, a = 0.2 + acaso() * 0.1
      this.caixa(e, a, 0.17, cor(cores[Math.floor(acaso() * 7)], 0.75), p + e / 2, 0, 0, 0.006, 0, 0, 0, g)
      p += e + 0.003
    }
  }
  luminaria(x, z, a = 1.9) {
    this.tubo(0.008, 0.008, 2.6 - a, M.ouro, x, a + 0.1, z)
    this.por(new T.CylinderGeometry(0.05, 0.19, 0.16, 32, 1, true), cor('#dfb566', 0.36, 0.7, { side: T.DoubleSide }), x, a + 0.05, z)
    this.bola(0.06, M.luz, x, a, z)
  }
  // Especialista. olhar é a direção do corpo; t vai de 0 a 1 e move cabeça e mãos.
  pessoa(op) {
    gente.push({ sala: this.nome, x: op.x, z: op.z, pai: this.g })
    const { x, z, ry = 0, pele, roupa, cabelo, corte = 0, mesa = 0.74, sentada = true, alcance = 0.5, t = 0, gesto = 'digitar', cadeira = true } = op
    const g = new T.Group()
    g.position.set(x, 0, z)
    g.rotation.y = ry
    this.g.add(g)
    const P = cor(pele, 0.75), R = cor(roupa, 0.92), C = cor(cabelo, 0.85), calca = cor('#2f3b46', 0.9)
    const q = sentada ? 0.5 : 0.84
    const onda = Math.sin(t * Math.PI * 2), onda2 = Math.sin(t * Math.PI * 2 + 1.9)
    if (sentada && cadeira) {
      this.caixa(0.5, 0.08, 0.48, M.verde, 0, 0.42, 0.02, 0.04, 0, 0, 0, g)
      this.caixa(0.46, 0.44, 0.07, M.verde, 0, 0.56, 0.27, 0.035, 0, -0.1, 0, g)
      this.tubo(0.03, 0.03, 0.34, M.ouro, 0, 0.08, 0.02, g)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        this.ligar([0, 0.09, 0.02], [Math.cos(a) * 0.25, 0.05, 0.02 + Math.sin(a) * 0.25], 0.018, M.ouro, g)
      }
    }
    // pernas
    for (const s of [-1, 1]) {
      if (sentada) {
        this.ligar([s * 0.1, q + 0.04, 0], [s * 0.11, q + 0.02, -0.4], 0.075, calca, g)
        this.ligar([s * 0.11, q, -0.42], [s * 0.11, 0.1, -0.4], 0.058, calca, g)
        this.caixa(0.1, 0.08, 0.24, cor('#f4efe6', 0.7), s * 0.11, 0, -0.46, 0.035, 0, 0, 0, g)
      } else {
        this.ligar([s * 0.09, q, 0], [s * 0.1, 0.1, 0], 0.072, calca, g)
        this.caixa(0.1, 0.08, 0.25, cor('#f4efe6', 0.7), s * 0.1, 0, -0.05, 0.035, 0, 0, 0, g)
      }
    }
    // tronco
    const tr = new T.Group()
    tr.position.set(0, q, 0)
    tr.rotation.x = (sentada ? -0.1 : 0) - onda2 * 0.008
    g.add(tr)
    const torso = this.por(new T.CapsuleGeometry(0.165, 0.27, 10, 24), R, 0, 0.27, 0, 0, 0, 0, tr)
    torso.scale.set(1.12, 1, 0.8)
    this.por(new T.TorusGeometry(0.085, 0.028, 10, 24), R, 0, 0.55, 0, Math.PI / 2, 0, 0, tr)
    this.tubo(0.055, 0.06, 0.12, P, 0, 0.52, 0, tr)
    // cabeça
    const cab = new T.Group()
    cab.position.set(0, 0.64, -0.01)
    cab.rotation.set(-0.16 + onda * 0.045, (op.vira || 0) + onda2 * 0.13, 0)
    tr.add(cab)
    const cr = this.bola(0.15, P, 0, 0.12, 0, cab)
    cr.scale.set(0.93, 1.08, 0.98)
    for (const s of [-1, 1]) this.bola(0.032, P, s * 0.138, 0.11, 0.01, cab)
    this.bola(0.022, P, 0, 0.1, -0.148, cab)
    // cabelo: calota inclinada para trás, deixando o rosto livre
    const calota = this.por(new T.SphereGeometry(0.166, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56), C, 0, 0.135, 0.018, 0.52, 0, 0, cab)
    calota.scale.set(0.97, 1.08, 1.02)
    if (corte === 1) { this.bola(0.085, C, 0, 0.33, 0.06, cab) }
    if (corte === 2) for (let i = 0; i < 26; i++) {
      const a = i * 2.399, h = 0.02 + (i / 26) * 0.24, r = 0.155 * Math.sin(Math.acos(Math.min(1, (h - 0.08) / 0.18)) || 1)
      const zz = Math.sin(a) * r
      if (zz > -0.085 || h > 0.17) this.bola(0.062, C, Math.cos(a) * r, h + 0.03, zz + 0.025, cab)
    }
    if (corte === 3) { const c = this.por(new T.CapsuleGeometry(0.115, 0.17, 8, 20), C, 0, 0.0, 0.075, 0.1, 0, 0, cab); c.scale.set(1.22, 1, 0.72) }
    if (corte === 4) { const b = this.por(new T.SphereGeometry(0.128, 24, 16, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), C, 0, 0.09, -0.028, 0, 0, 0, cab); b.scale.set(1, 1.1, 1.02) }
    if (op.fones) {
      this.por(new T.TorusGeometry(0.172, 0.014, 10, 32, Math.PI), M.preto, 0, 0.13, 0.01, 0, 0, 0, cab)
      for (const s of [-1, 1]) this.por(new T.CylinderGeometry(0.052, 0.052, 0.045, 24), M.preto, s * 0.166, 0.11, 0.01, 0, 0, Math.PI / 2, cab)
    }
    // braços
    for (const s of [-1, 1]) {
      const ombro = [s * 0.2, 0.45, -0.01]
      const m = s > 0 ? onda : onda2
      let mao = [s * 0.16, mesa - q + 0.07 + (gesto === 'digitar' ? Math.max(0, m) * 0.035 : 0), -alcance]
      if (gesto === 'desenhar' && s > 0) mao = [0.1 + onda * 0.05, mesa - q + 0.08, -alcance + onda2 * 0.03]
      if (gesto === 'controle') mao = [s * 0.075, 0.17 + m * 0.008, -0.33]
      if (gesto === 'apontar' && s > 0) mao = [0.3, 0.62 + onda * 0.05, -0.42]
      if (gesto === 'apontar' && s < 0) mao = [-0.2, 0.06, -0.12]
      if (gesto === 'mixar') mao = [s * 0.24, mesa - q + 0.09, -alcance + m * 0.05]
      const cot = [s * (0.27), (ombro[1] + mao[1]) / 2 - 0.09, mao[2] * 0.35 + 0.02]
      this.ligar(ombro, cot, 0.052, R, tr)
      this.ligar(cot, mao, 0.043, R, tr)
      this.bola(0.047, P, mao[0], mao[1], mao[2] - 0.03, tr)
    }
    return tr
  }
}

export const GENTE = {
  planejamento: { pele: '#e3b594', roupa: '#f0e2c8', cabelo: '#4b2f20', corte: 1 },
  gamedesign: { pele: '#a86f4a', roupa: '#0a7a55', cabelo: '#1e1713', corte: 4 },
  programacao: { pele: '#e8bd9e', roupa: '#b1563b', cabelo: '#2a211c', corte: 0, fones: true },
  arte: { pele: '#f0c8ab', roupa: '#5e7f9c', cabelo: '#a5482a', corte: 1 },
  personagens: { pele: '#c58a63', roupa: '#33413c', cabelo: '#4d3a78', corte: 2 },
  cenarios: { pele: '#8a5a3c', roupa: '#e3d3b5', cabelo: '#17120f', corte: 4 },
  narrativa: { pele: '#7a4b31', roupa: '#d29b3a', cabelo: '#1b1411', corte: 2 },
  audio: { pele: '#d9a47e', roupa: '#3f5f7f', cabelo: '#5a3b26', corte: 0, fones: true },
  interface: { pele: '#efc9ae', roupa: '#8fb3a0', cabelo: '#17130f', corte: 3 },
  testes: { pele: '#b57d57', roupa: '#0f5a43', cabelo: '#2a1d16', corte: 2 },
  distribuicao: { pele: '#e0ac86', roupa: '#eadfcb', cabelo: '#33221a', corte: 1 },
}

// ---------- salas ----------
const L2 = LARGURA / 2, F2 = FUNDO / 2
export const FAZER = {
  planejamento(s, t) {
    s.caixa(3.3, 1.55, 0.05, M.movel, -0.35, 0.72, -F2 + 0.13, 0.03)
    s.caixa(3.16, 1.41, 0.03, cor('#c79a68', 0.98), -0.35, 0.79, -F2 + 0.155, 0.01)
    const notas = ['#f3d27a', '#8fd0b2', '#f2efe6', '#e9a58a', '#a9c6dd']
    for (let i = 0; i < 17; i++) {
      const c = i % 6, l = Math.floor(i / 6)
      const px = -1.76 + c * 0.28 + (c > 2 ? 0 : 0), py = 1.88 - l * 0.4
      if (i % 6 < 5) s.caixa(0.21, 0.21, 0.012, cor(notas[(i * 3) % 5], 0.9), px, py, -F2 + 0.185, 0.003, 0, 0, (acaso() - 0.5) * 0.16)
    }
    s.tela('principal', 1.36, 0.95, 0.42, 1.52, -F2 + 0.21, 0, 0, 0.03, M.branco, 0.02)
    s.mesa(2.3, 0.85, -0.3, 0.05)
    s.caixa(0.4, 0.012, 0.52, M.branco, -0.15, 0.745, 0.05, 0.003, 0.15)
    s.caixa(0.36, 0.012, 0.48, cor('#f3d27a'), 0.42, 0.745, 0, 0.003, -0.2)
    s.caixa(0.34, 0.03, 0.44, M.verde, -1.05, 0.745, 0.05, 0.01, 0.1)
    s.tubo(0.05, 0.045, 0.11, M.branco, 0.72, 0.745, 0.16)
    s.pessoa({ ...GENTE.planejamento, x: -0.3, z: 0.86, ry: 0.12, gesto: 'desenhar', t })
    s.caixa(0.9, 0.95, 0.4, M.movel, 1.78, 0, -1.75, 0.03)
    s.livros(1.78, 0.95, -1.75, 0.7)
    s.planta(1.85, 0.4, 1.05, 2)
    s.luminaria(-0.3, -0.1, 2.0)
  },
  gamedesign(s, t) {
    s.tela('principal', 1.9, 1.08, -0.95, 1.52, -F2 + 0.17)
    // bancada com o salto
    s.mesa(2.2, 0.95, 0.95, -1.15, 0.62)
    const bl = (x, a, c) => { s.caixa(0.34, a, 0.42, cor('#e9ddc6', 0.8), x, 0.62, -1.15, 0.03); s.caixa(0.36, 0.06, 0.44, cor(c, 0.7), x, 0.62 + a, -1.15, 0.025) }
    bl(0.18, 0.16, '#0a7a55'); bl(0.68, 0.1, '#0a7a55'); bl(1.3, 0.34, '#0a7a55'); bl(1.76, 0.56, '#d9b36c')
    for (let i = 0; i <= 10; i++) {
      const u = i / 10
      s.bola(i === 6 ? 0.1 : 0.028, i === 6 ? cor('#e2603f', 0.35) : M.ouro, 0.18 + u * 1.12, 0.92 + u * 0.16 + Math.sin(u * Math.PI) * 0.62, -1.15)
    }
    s.tubo(0.012, 0.012, 0.42, M.ouro, 1.8, 1.24, -1.15)
    s.caixa(0.2, 0.13, 0.012, cor('#e2603f'), 1.905, 1.52, -1.15, 0.004)
    s.mesa(2.0, 0.8, -0.8, 0.35)
    // controle de jogo
    const c = new T.Group(); c.position.set(-0.32, 0.8, 0.3); c.rotation.y = -0.2; s.g.add(c)
    s.caixa(0.42, 0.09, 0.22, M.branco, 0, 0, 0, 0.044, 0, 0, 0, c)
    for (const k of [-1, 1]) { const p = s.por(new T.CapsuleGeometry(0.055, 0.13, 8, 16), M.branco, k * 0.18, 0.03, 0.12, 1.15, 0, k * 0.25, c); s.tubo(0.035, 0.03, 0.05, M.preto, k * 0.085, 0.08, 0.05, c) }
    ;['#e2603f', '#3ee6a8', '#f3d27a', '#5e9ad0'].forEach((k, i) => s.bola(0.018, cor(k, 0.4), 0.155 + [0, 0.035, 0, -0.035][i], 0.092, -0.02 + [-0.035, 0, 0.035, 0][i], c))
    s.caixa(0.44, 0.012, 0.32, M.branco, -1.0, 0.745, 0.32, 0.003, 0.1)
    s.pessoa({ ...GENTE.gamedesign, x: -0.95, z: 1.12, ry: -0.18, gesto: 'desenhar', t })
    s.planta(1.9, 1.2, 0.95, 1)
  },
  programacao(s, t) {
    for (let i = 0; i < 30; i++) s.caixa(0.07, 2.0, 0.05, M.nogueira, -2.17 + i * 0.1497, 0.05, -F2 + 0.13, 0.012)
    s.mesa(3.5, 0.9, 0, -0.75, 0.74, 0, M.nogueira)
    s.tela('principal', 1.3, 0.8, 0, 1.5, -1.02, 0, -0.05)
    const lado = (id, x, ry) => s.tela(id, 0.98, 0.74, x, 1.47, -0.84, ry, -0.05)
    lado('esquerda', -1.2, 0.42); lado('direita', 1.2, -0.42)
    for (const x of [-1.2, 0, 1.2]) { s.tubo(0.03, 0.03, 0.42, M.preto, x, 0.74, -1.02); s.caixa(0.36, 0.02, 0.22, M.preto, x, 0.74, -1.0, 0.009) }
    s.caixa(0.62, 0.028, 0.2, M.branco, 0, 0.745, -0.52, 0.012)
    s.caixa(0.09, 0.03, 0.14, M.branco, 0.48, 0.745, -0.5, 0.014)
    s.tubo(0.045, 0.04, 0.1, M.verde, -0.62, 0.745, -0.52)
    s.caixa(0.26, 0.56, 0.56, M.preto, 1.5, 0.0, 0.1, 0.03)
    s.caixa(0.012, 0.4, 0.03, M.menta, 1.365, 0.08, 0.25, 0.004)
    s.pessoa({ ...GENTE.programacao, x: 0, z: 0.22, ry: 0, alcance: 0.62, t })
    s.planta(-1.85, 0.7, 1.0, 3)
  },
  arte(s, t) {
    // cavalete com a arte do projeto
    s.tela('principal', 1.5, 1.12, -0.75, 1.42, -1.55, 0.14, -0.14, 0.05, M.movel, 0.02)
    for (const k of [-0.6, 0.6]) s.ligar([-0.75 + k, 0.02, -1.2 - k * 0.14], [-0.75 + k * 0.35, 2.05, -1.72], 0.028, M.movel)
    s.ligar([-0.75, 0.02, -2.0], [-0.72, 1.9, -1.76], 0.028, M.movel)
    s.caixa(1.5, 0.05, 0.14, M.movel, -0.76, 0.74, -1.33, 0.02, 0.14)
    // roda de cores e amostras na parede
    const cores = ['#d9503f', '#e58a3c', '#edc14d', '#8dbb52', '#2f9a6e', '#2f8ea3', '#4668b0', '#8a55a3']
    cores.forEach((c, i) => {
      const m = s.por(new T.CylinderGeometry(0.44, 0.44, 0.04, 14, 1, false, (i / 8) * Math.PI * 2, Math.PI / 4), cor(c, 0.7), 1.1, 1.72, -F2 + 0.14, Math.PI / 2)
    })
    s.por(new T.CylinderGeometry(0.17, 0.17, 0.05, 32), M.parede, 1.1, 1.72, -F2 + 0.145, Math.PI / 2)
    for (let i = 0; i < 10; i++) s.caixa(0.17, 0.2, 0.02, cor(['#06231c', '#0a7a55', '#3ee6a8', '#d9b36c', '#f1eadf', '#e2603f', '#5e7f9c', '#f3d27a', '#8d6240', '#a9c6dd'][i], 0.8), 0.72 + (i % 5) * 0.195, 0.98 - Math.floor(i / 5) * 0.23, -F2 + 0.13, 0.008)
    s.mesa(2.1, 0.85, 0.55, 0.2)
    s.tela('tablet', 0.62, 0.42, 0.55, 0.86, 0.06, 0, -1.05, 0.03, M.preto, 0.02)
    s.tubo(0.07, 0.06, 0.15, M.branco, 1.28, 0.745, 0.05)
    for (let i = 0; i < 6; i++) s.ligar([1.28, 0.8, 0.05], [1.28 + Math.cos(i) * 0.08, 1.06 + acaso() * 0.06, 0.05 + Math.sin(i) * 0.08], 0.009, cor(cores[i], 0.6))
    for (let i = 0; i < 4; i++) s.tubo(0.045, 0.045, 0.09, cor(cores[i * 2], 0.4), -0.2 + i * 0.12, 0.745, 0.45 - (i % 2) * 0.1)
    s.pessoa({ ...GENTE.arte, x: 0.55, z: 1.02, ry: 0.08, gesto: 'desenhar', t })
    s.planta(-1.85, 0.7, 1.0, 0)
    s.luminaria(1.75, 0.2, 1.75)
  },
  personagens(s, t) {
    s.tela('principal', 1.7, 1.0, -1.0, 1.55, -F2 + 0.17)
    // plataforma com manequim neutro
    s.tubo(0.78, 0.82, 0.16, M.verde, 0.95, 0, -0.95, undefined, 72)
    s.tubo(0.7, 0.7, 0.05, M.ouro, 0.95, 0.16, -0.95, undefined, 72)
    s.tubo(0.64, 0.64, 0.05, M.branco, 0.95, 0.18, -0.95, undefined, 72)
    const md = cor('#e2c295', 0.55), g = new T.Group()
    g.position.set(0.95, 0.23, -0.95); g.rotation.y = -0.35 + Math.sin(t * Math.PI * 2) * 0.1; s.g.add(g)
    const j = (p, r = 0.05) => s.bola(r, M.ouro, ...p, g)
    const o = (a, b, r) => { s.ligar(a, b, r, md, g) }
    const cabeca = s.bola(0.15, md, 0, 1.52, 0.02, g); cabeca.scale.set(0.86, 1.12, 0.92)
    j([0, 1.33, 0], 0.04); o([0, 1.14, 0], [0, 1.02, 0], 0.17); j([0, 0.87, 0], 0.07); o([-0.05, 0.76, 0], [0.05, 0.76, 0], 0.12)
    j([-0.23, 1.2, 0]); j([0.23, 1.2, 0])
    o([-0.27, 1.17, 0], [-0.42, 0.98, 0.04], 0.045); j([-0.45, 0.94, 0.05], 0.04); o([-0.46, 0.96, 0.08], [-0.4, 1.12, 0.26], 0.038); j([-0.39, 1.16, 0.31], 0.045)
    o([0.27, 1.23, 0], [0.42, 1.4, 0.03], 0.045); j([0.45, 1.44, 0.04], 0.04); o([0.46, 1.48, 0.04], [0.42, 1.68, 0.06], 0.038); j([0.41, 1.74, 0.07], 0.045)
    j([-0.1, 0.65, 0], 0.055); j([0.1, 0.65, 0], 0.055)
    o([-0.11, 0.6, 0], [-0.16, 0.38, 0.02], 0.06); j([-0.17, 0.33, 0.02], 0.048); o([-0.17, 0.28, 0.02], [-0.17, 0.09, 0], 0.046)
    o([0.11, 0.6, 0], [0.2, 0.42, 0.12], 0.06); j([0.21, 0.37, 0.14], 0.048); o([0.22, 0.32, 0.12], [0.26, 0.1, 0.02], 0.046)
    s.caixa(0.1, 0.06, 0.24, md, -0.17, 0, 0.05, 0.028, 0, 0, 0, g); s.caixa(0.1, 0.06, 0.24, md, 0.27, 0, 0.07, 0.028, 0, 0, 0, g)
    s.mesa(1.9, 0.8, -0.95, 0.15)
    s.tela('tablet', 0.62, 0.42, -0.72, 0.86, 0.02, 0, -1.05, 0.03, M.preto, 0.02)
    ;[0, 1, 2].forEach((i) => { s.tubo(0.07, 0.08, 0.03, M.movel, -1.72 + i * 0.2, 0.745, -0.05); s.bola(0.055, M.branco, -1.72 + i * 0.2, 0.83, -0.05); s.bola(0.034, M.branco, -1.72 + i * 0.2, 0.905, -0.05) })
    s.pessoa({ ...GENTE.personagens, x: -0.72, z: 0.96, ry: -0.1, gesto: 'desenhar', t })
    s.planta(1.95, 1.0, 0.9, 1)
    s.luminaria(0.95, -0.95, 2.35)
  },
  cenarios(s, t) {
    s.tela('principal', 1.7, 1.0, -1.05, 1.55, -F2 + 0.17)
    // maquete
    s.caixa(2.35, 0.62, 1.7, M.movel, 0.95, 0, -0.95, 0.05)
    s.caixa(2.25, 0.05, 1.6, cor('#b9cfa4', 0.95), 0.95, 0.62, -0.95, 0.02)
    const rel = (x, z, l, f, a, c) => s.caixa(l, a, f, cor(c, 0.9), 0.95 + x, 0.67, -0.95 + z, 0.05)
    rel(-0.72, -0.45, 0.72, 0.6, 0.42, '#d8c7a4'); rel(-0.72, -0.45, 0.74, 0.62, 0.0001, '#7fae6e')
    s.caixa(0.76, 0.05, 0.64, cor('#7fae6e', 0.95), 0.23, 1.09, -1.4, 0.024)
    rel(-0.1, -0.52, 0.55, 0.45, 0.24, '#d8c7a4'); s.caixa(0.58, 0.05, 0.48, cor('#8fbd79', 0.95), 0.85, 0.91, -1.47, 0.024)
    rel(0.72, -0.42, 0.66, 0.66, 0.62, '#cdb98f'); s.caixa(0.7, 0.05, 0.7, cor('#6fa162', 0.95), 1.67, 1.29, -1.37, 0.024)
    s.caixa(0.34, 0.016, 1.58, cor('#6fb7c4', 0.15), 1.12, 0.666, -0.94, 0.006, 0.22)
    s.caixa(0.62, 0.035, 0.2, M.movel, 1.1, 0.74, -0.65, 0.01, 0.12)
    const arv = (x, y, z, e) => { s.tubo(0.016 * e, 0.02 * e, 0.14 * e, cor('#7a5a3a'), x, y, z); s.por(new T.ConeGeometry(0.1 * e, 0.24 * e, 20), cor('#2f7a52', 0.9), x, y + 0.24 * e, z); s.por(new T.ConeGeometry(0.075 * e, 0.18 * e, 20), cor('#3f8d60', 0.9), x, y + 0.34 * e, z) }
    arv(0.05, 1.14, -1.5, 1); arv(0.35, 1.14, -1.3, 0.8); arv(1.75, 1.34, -1.5, 1.1); arv(1.5, 1.34, -1.2, 0.8); arv(0.3, 0.67, -0.5, 1.1); arv(0.62, 0.67, -0.35, 0.8); arv(1.75, 0.67, -0.4, 1); arv(1.95, 0.67, -0.7, 0.8)
    s.caixa(0.24, 0.34, 0.24, M.branco, 1.82, 1.34, -1.2, 0.02); s.por(new T.ConeGeometry(0.2, 0.18, 4), cor('#b1563b'), 1.82, 1.77, -1.2, 0, Math.PI / 4)
    s.mesa(1.8, 0.8, -1.05, 0.5)
    s.tela('tablet', 0.62, 0.42, -1.05, 0.86, 0.36, 0, -1.05, 0.03, M.preto, 0.02)
    s.pessoa({ ...GENTE.cenarios, x: -1.05, z: 1.3, ry: -0.15, gesto: 'desenhar', t })
    s.planta(1.95, 1.15, 0.9, 0)
  },
  narrativa(s, t) {
    // estante
    s.caixa(1.9, 1.95, 0.32, M.nogueira, 1.15, 0, -F2 + 0.27, 0.02)
    for (let i = 0; i < 4; i++) { s.caixa(1.78, 0.4, 0.05, cor('#5a3d27', 0.9), 1.15, 0.09 + i * 0.46, -F2 + 0.42, 0.004); s.livros(1.15, 0.1 + i * 0.46, -F2 + 0.5, 1.68) }
    s.tela('principal', 1.6, 1.0, -1.05, 1.52, -F2 + 0.17, 0, 0, 0.035, M.movel, 0.02)
    // árvore de escolhas em cartões
    s.mesa(2.4, 0.9, -0.35, -0.05)
    const pg = (x, k) => { const p = s.caixa(0.32, 0.022, 0.44, cor('#fbf5e6', 0.9), x, 0.75, -0.1, 0.008, 0.1, 0, k * 0.09); }
    s.caixa(0.7, 0.03, 0.48, cor('#7a2f28'), -0.35, 0.742, -0.1, 0.01, 0.1); pg(-0.52, -1); pg(-0.19, 1)
    for (let i = 0; i < 3; i++) s.caixa(0.3, 0.06, 0.4, cor(['#0f5a43', '#d9b36c', '#2b3532'][i]), 0.5, 0.745 + i * 0.06, -0.12, 0.01, 0.2 * i)
    s.tubo(0.05, 0.045, 0.1, M.branco, -1.15, 0.745, 0.1)
    s.tubo(0.09, 0.1, 0.02, M.ouro, -1.3, 0.745, -0.2); s.ligar([-1.3, 0.76, -0.2], [-1.22, 1.16, -0.2], 0.012, M.ouro)
    s.por(new T.CylinderGeometry(0.05, 0.12, 0.12, 24, 1, true), cor('#0f5a43', 0.5, 0, { side: T.DoubleSide }), -1.17, 1.18, -0.18, 0.2, 0, -0.5); s.bola(0.04, M.luz, -1.15, 1.13, -0.17)
    s.pessoa({ ...GENTE.narrativa, x: -0.35, z: 0.78, ry: 0.15, gesto: 'desenhar', t })
    // poltrona de leitura
    s.caixa(0.85, 0.4, 0.8, M.verde, 1.5, 0.06, 0.75, 0.12, -0.5); s.caixa(0.85, 0.7, 0.2, M.verde, 1.65, 0.3, 0.45, 0.09, -0.5)
    s.planta(-1.95, 0.95, 0.9, 1)
  },
  mesa(s, t) {
    // Biblioteca curva ao fundo
    for (let k = 0; k < 9; k++) {
      const a = -0.98 + k * 0.245, r = 2.9, x = Math.sin(a) * r * 0.78, z = 0.95 - Math.cos(a) * r
      s.caixa(0.6, 1.5, 0.28, M.nogueira, x, 0, z, 0.015, -a)
      for (let i = 0; i < 3; i++) s.livros(x - Math.sin(a) * -0.0 + Math.sin(-a) * 0.14 * -1 * -1, 0.12 + i * 0.47, z + Math.cos(a) * 0.14, 0.5, -a)
    }
    const tp = [0, 0.35]
    s.tubo(1.32, 1.32, 0.02, cor('#174f3f', 0.95), tp[0], 0.001, tp[1], undefined, 96)
    s.tubo(1.02, 1.02, 0.07, M.movel, tp[0], 0.7, tp[1], undefined, 96)
    s.tubo(1.035, 1.035, 0.02, M.ouro, tp[0], 0.715, tp[1], undefined, 96)
    s.tubo(0.36, 0.5, 0.7, M.verde, tp[0], 0, tp[1], undefined, 64)
    s.tela('principal', 1.3, 0.8, 0, 1.13, 0.2, 0, -0.42, 0.05, M.preto, 0.04)
    s.tubo(0.05, 0.12, 0.12, M.ouro, 0, 0.77, 0.12)
    for (const a of [-2.55, -1.95, 1.95, 2.55, -1.25, 1.25]) {
      const x = Math.sin(a) * 1.42, z = tp[1] - Math.cos(a) * 1.42
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI - a; s.g.add(g)
      s.caixa(0.46, 0.08, 0.44, M.verde, 0, 0.42, 0, 0.038, 0, 0, 0, g); s.caixa(0.46, 0.4, 0.07, M.verde, 0, 0.5, -0.22, 0.034, 0, 0, 0, g); s.tubo(0.03, 0.2, 0.42, M.ouro, 0, 0, 0, g)
    }
    s.caixa(0.3, 0.012, 0.22, M.branco, -0.72, 0.775, 0.55, 0.004, 0.4); s.tubo(0.045, 0.04, 0.1, M.branco, 0.78, 0.775, 0.5); s.caixa(0.22, 0.03, 0.3, cor('#0f5a43'), 0.62, 0.775, 0.8, 0.008, -0.4)
    s.planta(-2.0, 1.35, 0.95, 3); s.planta(2.0, 1.35, 0.95, 2)
  },
  audio(s, t) {
    for (let i = 0; i < 30; i++) s.caixa(0.08, 2.0, 0.03 + 0.05 * (i % 2), M.ripa, -2.17 + i * 0.1497, 0.05, -F2 + 0.13, 0.012)
    s.mesa(3.3, 0.95, 0, -0.85, 0.74, 0, M.nogueira)
    s.tela('principal', 1.36, 0.78, 0, 1.5, -1.2, 0, -0.05)
    s.tubo(0.03, 0.03, 0.4, M.preto, 0, 0.74, -1.12)
    for (const x of [-1.22, 1.22]) {
      s.caixa(0.46, 0.76, 0.4, M.preto, x, 0.78, -1.08, 0.04, -x * 0.2)
      const g = new T.Group(); g.position.set(x, 0.78, -1.08); g.rotation.y = -x * 0.2; s.g.add(g)
      for (const [y, r] of [[0.26, 0.155], [0.57, 0.08]]) { s.por(new T.CylinderGeometry(r, r, 0.03, 36), M.ouro, 0, y, 0.2, Math.PI / 2, 0, 0, g); s.por(new T.CylinderGeometry(r * 0.82, r * 0.5, 0.034, 36), M.grafite, 0, y, 0.205, Math.PI / 2, 0, 0, g) }
    }
    s.caixa(1.5, 0.07, 0.5, M.grafite, 0, 0.74, -0.68, 0.02, 0, 0.1)
    for (let i = 0; i < 16; i++) { s.caixa(0.012, 0.012, 0.3, M.preto, -0.66 + i * 0.088, 0.815, -0.62, 0.002, 0, 0.1); s.caixa(0.04, 0.03, 0.055, i % 5 ? M.branco : M.menta, -0.66 + i * 0.088, 0.8, -0.56 - (0.5 + 0.5 * Math.sin(i * 1.7)) * 0.17, 0.008); s.bola(0.016, M.ouro, -0.66 + i * 0.088, 0.85, -0.86) }
    s.caixa(0.8, 0.07, 0.26, M.branco, -1.22, 0.745, -0.55, 0.02, 0.25)
    for (let i = 0; i < 12; i++) if (![2, 6, 9].includes(i)) s.caixa(0.026, 0.02, 0.13, M.preto, -1.55 + i * 0.06, 0.815, -0.51 - i * 0.015, 0.004, 0.25)
    s.pessoa({ ...GENTE.audio, x: 0, z: 0.1, ry: 0, gesto: 'mixar', alcance: 0.6, t })
    // microfone
    s.tubo(0.17, 0.18, 0.03, M.preto, 1.55, 0, 0.75); s.ligar([1.55, 0.02, 0.75], [1.55, 1.42, 0.75], 0.014, M.ouro)
    s.por(new T.CapsuleGeometry(0.06, 0.12, 10, 20), M.grafite, 1.55, 1.56, 0.75); s.por(new T.TorusGeometry(0.12, 0.01, 8, 32), M.ouro, 1.55, 1.56, 0.75)
    s.planta(-1.9, 0.95, 0.9, 1)
  },
  interface(s, t) {
    s.caixa(2.9, 0.16, 0.75, M.movel, -0.5, 0, -1.6, 0.05)
    s.tela('principal', 0.84, 1.6, -1.12, 1.03, -1.62, 0.12, -0.03, 0.05, M.preto, 0.11)
    s.tela('segunda', 0.84, 1.6, 0.06, 1.03, -1.62, -0.06, -0.03, 0.05, M.preto, 0.11)
    // componentes na parede
    const pc = (x, y, l, a, c) => s.caixa(l, a, 0.045, cor(c, 0.6), x, y, -F2 + 0.14, Math.min(a / 2.05, 0.08))
    pc(1.4, 1.8, 0.95, 0.22, '#0a7a55'); pc(1.15, 1.44, 0.42, 0.24, '#3ee6a8'); pc(1.65, 1.44, 0.42, 0.24, '#f1d9a8'); pc(1.4, 1.2, 0.95, 0.1, '#cfd9d2'); pc(1.4, 1.02, 0.95, 0.1, '#cfd9d2')
    s.bola(0.07, cor('#d9b36c', 0.4), 1.2, 1.25, -F2 + 0.19)
    s.mesa(2.1, 0.85, 0.55, 0.2)
    s.tela('tablet', 0.66, 0.44, 0.5, 0.87, 0.06, 0, -1.05, 0.03, M.preto, 0.02)
    for (let i = 0; i < 4; i++) s.caixa(0.15, 0.01, 0.27, i % 2 ? M.branco : cor('#cfe6da'), 1.02 + i * 0.15 - (i > 1 ? 0.3 : 0), 0.745 + i * 0.004, 0.02 + (i > 1 ? 0.3 : 0), 0.003, 0.06)
    s.pessoa({ ...GENTE.interface, x: 0.5, z: 1.02, ry: 0.05, gesto: 'desenhar', t })
    s.planta(1.95, -0.7, 0.85, 1); s.planta(-1.9, 0.8, 1.0, 2)
  },
  testes(s, t) {
    s.tela('principal', 2.7, 1.5, 0, 1.36, -F2 + 0.2, 0, 0, 0.05)
    s.caixa(3.0, 0.36, 0.42, M.movel, 0, 0.05, -F2 + 0.36, 0.03); s.caixa(0.44, 0.07, 0.28, M.preto, 0.55, 0.41, -F2 + 0.36, 0.02); s.caixa(0.02, 0.02, 0.02, M.menta, 0.7, 0.43, -F2 + 0.505, 0.004)
    s.caixa(3.0, 0.02, 2.1, cor('#174f3f', 0.98), 0, 0.001, 0.1, 0.009)
    // sofá de lado para a câmera ver quem joga
    s.caixa(2.3, 0.36, 0.85, cor('#1f6b55', 0.95), -0.25, 0.08, 0.95, 0.1); s.caixa(2.3, 0.62, 0.24, cor('#1f6b55', 0.95), -0.25, 0.2, 1.4, 0.1)
    for (const x of [-1.38, 0.88]) s.caixa(0.24, 0.52, 0.9, cor('#1f6b55', 0.95), x, 0.08, 0.95, 0.1)
    s.caixa(0.4, 0.32, 0.12, cor('#d9b36c', 0.95), 0.5, 0.42, 1.18, 0.055, -0.2, -0.25)
    s.pessoa({ ...GENTE.testes, x: -0.55, z: 0.92, ry: 0, gesto: 'controle', cadeira: false, t })
    const c = new T.Group(); c.position.set(-0.55, 0.69, 0.5); s.g.add(c)
    s.caixa(0.24, 0.05, 0.12, M.branco, 0, 0, 0, 0.024, 0, 0, 0, c)
    s.tubo(0.26, 0.26, 0.04, M.movel, 1.45, 0.46, 0.8); s.tubo(0.03, 0.16, 0.46, M.ouro, 1.45, 0, 0.8); s.tubo(0.045, 0.04, 0.1, M.branco, 1.5, 0.5, 0.78)
    s.planta(-1.95, -0.6, 1.0, 3); s.planta(1.95, -0.7, 0.95, 2)
  },
  distribuicao(s, t) {
    // vitrine com três pedestais
    s.caixa(3.3, 0.5, 0.7, M.movel, -0.35, 0, -1.7, 0.04)
    s.tela('principal', 0.8, 0.8, -1.36, 1.0, -1.72, 0.08, -0.06, 0.05, M.branco, 0.18)
    s.tela('segunda', 0.8, 0.8, -0.35, 1.0, -1.72, 0, -0.06, 0.05, M.branco, 0.18)
    s.tela('terceira', 0.8, 0.8, 0.66, 1.0, -1.72, -0.08, -0.06, 0.05, M.branco, 0.18)
    s.caixa(3.4, 0.06, 0.3, M.ouro, -0.35, 1.98, -1.95, 0.02)
    for (const x of [-1.36, -0.35, 0.66]) { s.por(new T.CylinderGeometry(0.05, 0.1, 0.15, 24, 1, true), cor('#dfb566', 0.36, 0.7, { side: T.DoubleSide }), x, 1.88, -1.72); s.bola(0.045, M.luz, x, 1.83, -1.72) }
    s.mesa(1.9, 0.8, 0.75, 0.15)
    s.tela('tablet', 0.7, 0.44, 0.62, 1.02, -0.05, 0, -0.15, 0.03, M.preto, 0.02); s.caixa(0.7, 0.02, 0.42, M.grafite, 0.62, 0.742, 0.16, 0.009)
    s.caixa(0.34, 0.24, 0.28, cor('#d3a873', 0.95), 1.42, 0.745, 0.05, 0.012, 0.2); s.caixa(0.345, 0.012, 0.06, M.verde, 1.42, 0.98, 0.05, 0.004, 0.2)
    s.pessoa({ ...GENTE.distribuicao, x: 0.62, z: 0.98, ry: 0.05, t })
    s.caixa(0.6, 0.42, 0.5, cor('#d3a873', 0.95), -1.6, 0, 0.75, 0.015, 0.2); s.caixa(0.46, 0.32, 0.4, cor('#c99a63', 0.95), -1.55, 0.42, 0.75, 0.015, -0.1)
    s.planta(1.95, 1.1, 0.9, 0)
  },
}

export function montar({ t = 0, so = null } = {}) {
  semente = 7
  quadros.length = 0
  gente.length = 0
  if (!M.piso) prepararMateriais()
  const cena = new T.Scene()
  const grupos = {}
  const base = new Sala(cena, 'base')
  const tl = 3 * LARGURA + 2 * VAO_X + 0.9, tf = 4 * FUNDO + 3 * VAO_Z + 1.5
  if (so) {
    const [x, z] = centro(SALAS.indexOf(so))
    base.caixa(LARGURA + 1.5, 0.5, FUNDO + 1.5, cor('#0d3a2d', 0.7), x, -0.62, z + 0.68, 0.2)
    base.caixa(LARGURA + 1.3, 0.14, FUNDO + 1.3, M.corredor, x, -0.145, z + 0.64, 0.05)
  } else {
    base.caixa(tl + 0.35, 0.5, tf + 0.35, cor('#0d3a2d', 0.7), 0, -0.62, 0.1, 0.22)
    base.caixa(tl, 0.14, tf, M.corredor, 0, -0.145, 0.1, 0.05)
  }
  if (!so) base.caixa(400, 0.1, 400, cor('#06231c', 1), 0, -0.9, 0, 0)
  if (!so) SALAS.forEach((nome, i) => {
    const z = zona(nome), [x, y] = centro(i)
    if (!z) return
    // Cada tapete avança até a sala vizinha da mesma categoria, para a área ficar contínua.
    const dir = i % 3 < 2 && z[0].includes(SALAS[i + 1]) ? VAO_X : 0, baixo = z[0].includes(SALAS[i + 3]) ? VAO_Z - 1.62 : 0
    const f = FUNDO + (i > 8 ? 0.86 : 1.72) + baixo
    base.caixa(LARGURA + 0.16 + dir, 0.012, f, cor(z[1], 0.9), x + dir / 2, 0, y - FUNDO / 2 - 0.1 + f / 2, 0.005)
  })
  SALAS.forEach((nome, i) => {
    const g = new T.Group()
    const [x, z] = centro(i)
    g.position.set(x, 0, z)
    cena.add(g)
    grupos[nome] = g
    const s = new Sala(g, nome)
    const lin = Math.floor(i / 3)
    s.caixa(LARGURA, 0.03, FUNDO, M.piso, 0, 0, 0, 0.01)
    if (nome !== 'mesa') {
      const verde = ['personagens', 'cenarios', 'testes', 'planejamento'].includes(nome)
      s.caixa(LARGURA, 2.1, 0.12, M.parede, 0, 0, -F2 + 0.02, 0.03)
      s.caixa(LARGURA - 0.1, 2.02, 0.02, nome === 'testes' ? M.verde : verde ? cor('#dbe8df', 0.95) : M.parede, 0, 0.03, -F2 + 0.085, 0.006)
      s.caixa(LARGURA + 0.02, so ? 0.05 : 0.13, 0.16, so ? M.movel : cor(zona(nome)[2], 0.6), 0, 2.1, -F2 + 0.02, 0.02)
      for (const k of [-1, 1]) {
        s.caixa(0.09, 0.34, FUNDO * 0.62, M.movel, k * (L2 - 0.045), 0, -F2 * 0.36, 0.02)
        s.por(new T.BoxGeometry(0.03, 0.72, FUNDO * 0.6), M.vidro, k * (L2 - 0.045), 0.7, -F2 * 0.36)
        s.caixa(0.05, 0.035, FUNDO * 0.62, M.ouro, k * (L2 - 0.045), 1.06, -F2 * 0.36, 0.012)
        s.tubo(0.025, 0.025, 1.09, M.ouro, k * (L2 - 0.045), 0, F2 * 0.26)
      }
    } else {
      s.caixa(0.01, 0.01, 0.01, M.piso, 0, 0, 0, 0)
    }
    FAZER[nome](s, t)
    if (so && so !== nome) g.visible = false
  })
  // plantas do corredor
  if (!so) for (let l = 0; l < 3; l++) for (const x of [-1, 1]) {
    const z = (l - 1) * (FUNDO + VAO_Z)
    base.planta(x * (LARGURA / 2 + VAO_X / 2), z + 0.1, 0.82, (l + (x > 0)) % 2)
  }
  cena.updateMatrixWorld(true)
  return { cena, grupos, quadros: quadros.slice(), gente: gente.slice() }
}

// Câmeras: a planta inteira ou o enquadramento próprio de uma sala.
export function camera(nome, prop) {
  if (!nome) {
    const c = new T.PerspectiveCamera(9.75, prop, 1, 400)
    const e = (57 * Math.PI) / 180, d = 139
    const alvo = new T.Vector3(0, 0.45, 0.35)
    c.position.set(0, alvo.y + Math.sin(e) * d, alvo.z + Math.cos(e) * d)
    c.lookAt(alvo)
    return c
  }
  const i = SALAS.indexOf(nome)
  const [x, z] = centro(i)
  const lado = { mesa: 0, testes: -0.34, interface: -0.2, arte: -0.2, planejamento: 0.26, narrativa: 0.22, gamedesign: -0.24, personagens: 0.24, cenarios: -0.24, distribuicao: 0.22 }[nome] ?? 0.24
  const e = nome === 'mesa' ? 0.5 : 0.4, d = nome === 'mesa' ? 11.6 : 10.9
  const c = new T.PerspectiveCamera(22, prop, 0.5, 100)
  const alvo = new T.Vector3(x, 0.98, z - 0.55)
  c.position.set(alvo.x + Math.sin(lado) * Math.cos(e) * d, alvo.y + Math.sin(e) * d, alvo.z + Math.cos(lado) * Math.cos(e) * d)
  c.lookAt(alvo)
  return c
}

// Renderiza somando muitas luzes do céu e do sol: sombras suaves sem motor externo.
export function criarRevelador() {
  const r = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
  r.shadowMap.enabled = true
  r.shadowMap.type = T.BasicShadowMap
  r.toneMapping = T.NoToneMapping
  const pm = new T.PMREMGenerator(r)
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture
  // Quanto de cada tela está visível, sem ninguém na frente.
  function mascara({ cena, cam, l, a, quadros }) {
    const soma = new Float32Array(l * a), buf = new Uint8Array(l * a * 4)
    const rt = new T.WebGLRenderTarget(l, a), claro = new T.MeshBasicMaterial({ color: '#fff' }), escuro = new T.MeshBasicMaterial({ color: '#000' })
    const antes = new Map(), some = []
    cena.traverse((o) => { if (!o.isMesh) return; antes.set(o, o.material); if (o.material === M.vidro) { some.push(o); o.visible = false } o.material = o.material === M.tela ? claro : escuro })
    const f = cena.background; cena.background = new T.Color('#000')
    for (let n = 0; n < 16; n++) {
      cam.setViewOffset(l, a, (n % 4) / 4 - 0.375, Math.floor(n / 4) / 4 - 0.375, l, a)
      r.setRenderTarget(rt); r.render(cena, cam); r.readRenderTargetPixels(rt, 0, 0, l, a, buf)
      for (let i = 0; i < soma.length; i++) soma[i] += buf[i * 4] / 255 / 16
    }
    antes.forEach((m, o) => (o.material = m)); some.forEach((o) => (o.visible = true)); cena.background = f; cam.clearViewOffset(); rt.dispose()
    return soma
  }
  return { mascara, revelar }
  async function revelar({ cena, cam, l, a, passes = 64, recorte = null, alcance = 13, alvo = [0, 0, 0], sol = [-0.55, 1, 0.62], fundo = '#06231c' }) {
    const [rx, ry, rl, ra] = recorte || [0, 0, l, a]
    r.setSize(16, 16)
    const rt = new T.WebGLRenderTarget(rl, ra, { type: T.FloatType, samples: 0 })
    cena.background = new T.Color(fundo)
    cena.environment = ambiente
    cena.environmentIntensity = 0.32
    const luz = new T.DirectionalLight('#fff', 1)
    luz.castShadow = true
    luz.shadow.mapSize.set(2048, 2048)
    Object.assign(luz.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 1, far: 120 })
    luz.shadow.normalBias = 0.02
    luz.shadow.bias = -0.0006
    const amb = new T.HemisphereLight('#fffaf2', '#dcc3a2', 0.95)
    luz.target.position.set(...alvo)
    cena.add(luz, luz.target, amb)
    const soma = new Float32Array(rl * ra * 4), buf = new Float32Array(rl * ra * 4)
    const h = (i, b) => { let f = 1, x = 0; while (i > 0) { f /= b; x += f * (i % b); i = Math.floor(i / b) } return x }
    const S = new T.Vector3(...sol).normalize()
    for (let n = 0; n < passes; n++) {
      const u = h(n + 1, 2), v = h(n + 1, 3), w = h(n + 1, 5), k = h(n + 1, 7)
      const doSol = n % 3 === 0
      const d = new T.Vector3()
      if (doSol) { d.copy(S).add(new T.Vector3(u - 0.5, v - 0.5, w - 0.5).multiplyScalar(0.16)); luz.color.set('#fff0d4'); luz.intensity = 6.6 }
      else { const f = u * Math.PI * 2, c = Math.sqrt(1 - v * 0.93), s = Math.sqrt(1 - c * c); d.set(Math.cos(f) * s, c, Math.sin(f) * s); luz.color.set(d.z > 0 ? '#f1f5f8' : '#fff5e8'); luz.intensity = 2.5 }
      luz.position.copy(luz.target.position).addScaledVector(d.normalize(), 48)
      cam.setViewOffset(l, a, rx + (k - 0.5), ry + (h(n + 1, 11) - 0.5), rl, ra)
      r.setRenderTarget(rt)
      r.render(cena, cam)
      r.readRenderTargetPixels(rt, 0, 0, rl, ra, buf)
      for (let i = 0; i < buf.length; i++) soma[i] += Math.min(buf[i], 6)
      if (n % 8 === 7) await new Promise((ok) => setTimeout(ok))
    }
    cena.remove(luz, luz.target, amb)
    rt.dispose(); luz.shadow.map?.dispose(); luz.dispose()
    cam.clearViewOffset()
    const tela = document.createElement('canvas')
    tela.width = rl; tela.height = ra
    const ctx = tela.getContext('2d'), img = ctx.createImageData(rl, ra)
    const tom = (x) => { x *= 0.8; const y = (x * (2.35 * x + 0.05)) / (x * (2.18 * x + 0.62) + 0.13); return y }
    const srgb = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)
    for (let y = 0; y < ra; y++) for (let x = 0; x < rl; x++) {
      const de = ((ra - 1 - y) * rl + x) * 4, pa = (y * rl + x) * 4
      for (let c = 0; c < 3; c++) img.data[pa + c] = Math.max(0, Math.min(255, srgb(Math.min(1, tom(soma[de + c] / passes))) * 255 + (acaso() - 0.5)))
      img.data[pa + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
    return tela
  }
}

export function projetar(q, cam, l, a) {
  return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => {
    const p = new T.Vector3((sx * q.l) / 2, (sy * q.a) / 2, 0.002).applyMatrix4(q.g.matrixWorld).project(cam)
    return [+((p.x * 0.5 + 0.5) * l).toFixed(2), +((0.5 - p.y * 0.5) * a).toFixed(2)]
  })
}

// Retângulo da imagem que contém o especialista e o espaço do gesto.
export function recorte(p, cam, l, a) {
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0
  for (const dx of [-0.42, 0.42]) for (const dy of [0.3, 1.62]) for (const dz of [-0.85, 0.42]) {
    const v = new T.Vector3(p.x + dx, dy, p.z + dz).applyMatrix4(p.pai.matrixWorld).project(cam)
    const x = (v.x * 0.5 + 0.5) * l, y = (0.5 - v.y * 0.5) * a
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
  }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0))
  return [x0, y0, Math.min(l, Math.ceil(x1)) - x0, Math.min(a, Math.ceil(y1)) - y0]
}
