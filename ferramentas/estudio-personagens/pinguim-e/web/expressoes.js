// Tempos em segundos. As oito reações ocupam a mesma janela na demonstração.
export const nomes = [
  'Feliz',
  'Surpreso',
  'Bravo',
  'Sono',
  'Vergonha',
  'Tonto',
  'Apaixonado',
  'Nojo',
]
export const intervalo = 30 / nomes.length
const suave = (a, b, t) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
const { sin, cos } = Math
const repouso = Object.freeze({
  fechar: 0,
  defasagem: 0,
  abrir: 0,
  arco: 0,
  pena: 0,
  franzir: 0,
  boca: 0,
  bico: 0,
  olharX: 0,
  olharY: 0,
  foco: 0,
  virar: 0,
  erguer: 0,
  tombar: 0,
  peito: 0,
  recuo: 0,
  asas: 0,
  levantar: 0,
  juntar: 0,
  cor: 0,
  pedra: 0,
  brilho: 0,
  topete: 0,
  giro: 0,
  sono: 0,
  lingua: 0,
  esticar: 0,
  balanco: 0,
  flutuar: 0,
  // Sinais independentes para a região malar, testa e gesto assimétrico.
  macas: 0,
  inflar: 0,
  testa: 0,
  torcer: 0,
})

// As respostas rápidas dos olhos antecedem a cabeça. A ponta da asa
// termina o movimento depois do ombro. O relaxamento inclui a volta do olhar.
export function gesto(nome, t) {
  if (!nome || t < 0 || t >= intervalo) return repouso
  const acento = (a, b, c, d = b) => suave(a, b, t) * suave(c, d, t)
  const foco = acento(0, 0.12, 3.3, 2.84)
  const espera = acento(0, 0.28, 0.6, 0.4)
  const corpo = acento(0.34, 0.8, 3.2, 2.45)
  const fim = acento(0.5, 1.12, 3.28, 2.52)
  const r = {
    ...repouso,
    foco,
    olharY: 0.22 * espera,
    peito: -0.052 * espera,
    erguer: -7 * espera,
    esticar: -0.066 * espera,
  }
  switch (nome) {
    case 'Feliz': {
      const riso = acento(0.44, 0.67, 2.65, 2.08)
      const pulso = riso * (0.5 + 0.5 * sin(16 * t - 1.8))
      r.fechar = 0.99 * riso + 0.01 * pulso
      r.arco = riso
      r.boca = 0.68 * riso + 0.56 * pulso
      r.bico = -1.12 * riso
      r.tombar = -12 * corpo + 9 * sin(4.3 * t) * riso
      r.erguer += 10 * corpo + 5 * pulso
      r.peito += 0.094 * pulso - 0.044 * riso
      r.asas = corpo * 34 + pulso * 29
      r.cor = 0.89 * corpo
      r.balanco = 4 * riso * sin(4.3 * t)
      r.esticar += 0.079 * pulso - 0.04 * riso
      r.topete = 23 * pulso
      r.macas = 0.83 * riso + 0.21 * pulso
      r.inflar = 0.62 * riso + 0.19 * pulso
      r.testa = 0.37 * riso + 0.31 * pulso
      break
    }
    case 'Surpreso': {
      const susto = acento(0.38, 0.56, 2.39, 1.57)
      const salto = acento(0.38, 0.59, 1.02)
      r.abrir = 0.3 * susto + 0.09 * salto
      r.fechar = acento(0.19, 0.29, 0.43) + acento(2.22, 2.31, 2.45)
      r.boca = susto + 0.31 * salto
      r.bico = susto
      r.erguer += 4 * susto + 7 * salto
      r.olharY += 0.2 * susto
      r.peito += 0.024 * susto + 0.072 * salto
      r.recuo = 0.11 * susto
      r.asas = 49 * susto + 28 * salto
      r.topete = -35 * salto
      r.esticar += 0.08 * salto - 0.06 * acento(0.79, 0.93, 1.22)
      r.pena = 0.94 * susto
      r.macas = -0.58 * susto
      r.inflar = -0.51 * susto
      r.testa = 0.88 * susto + 0.29 * salto
      break
    }
    case 'Bravo': {
      const briga = acento(0.22, 0.58, 3.05, 2.33)
      const bufo = acento(0.85, 1.05, 1.35) + acento(1.6, 1.76, 2)
      r.franzir = briga
      r.pena = briga
      r.fechar = 0.39 * briga
      r.olharY += briga * 0.42
      r.tombar = corpo * (-5 * cos(5 * t))
      r.bico = 1.23 * corpo
      r.boca = 0.62 * bufo
      r.cor = 0.72 * briga
      r.esticar += -0.1 * briga + 0.09 * bufo
      r.virar = 10 * sin(t * 10) * bufo
      r.erguer += -8 * corpo + 7 * bufo
      r.recuo = -0.09 * corpo
      r.peito += -0.049 * corpo + 0.076 * bufo
      r.asas = 16 * corpo + 24 * bufo
      r.macas = 0.34 * briga
      r.inflar = 1.12 * briga - 0.72 * bufo
      r.testa = -0.94 * briga
      r.torcer = 0.22 * sin(8 * t) * bufo
      break
    }
    case 'Sono': {
      const cair = acento(0.96, 1.86, 3.44, 2.79)
      const bocejo = acento(0.3, 0.99, 1.79, 1.17)
      const fechar = acento(0.25, 0.94, 3.33, 2.73)
      r.fechar = fechar
      r.defasagem = 0.32 * acento(0.23, 0.68, 1.04) - 0.24 * acento(2.74, 2.96, 3.32)
      r.boca = bocejo * 1.14
      r.bico = bocejo * 0.78
      r.erguer += 14 * bocejo - 16 * cair
      r.olharY = -0.45 * corpo
      r.tombar = 24 * cair
      r.sono = acento(1.59, 2.01, 3.1, 2.93) * (0.82 + 0.18 * sin(8 * t))
      r.esticar += 0.1 * bocejo - 0.085 * cair
      r.peito += 0.027 * bocejo - 0.05 * cair
      r.topete = 27 * cair
      r.macas = -0.64 * cair - 0.24 * bocejo
      r.inflar = 0.14 * cair - 0.56 * bocejo
      r.testa = -0.6 * cair + 0.45 * bocejo
      r.torcer = -0.27 * cair
      break
    }
    case 'Vergonha': {
      r.olharX = -0.77 * acento(0, 0.11, 1.09, 0.87) + 0.64 * acento(1.65, 1.83, 2.8, 2.38)
      r.olharY = -0.49 * corpo
      r.virar = -12 * corpo + 14 * fim
      r.erguer -= 9 * corpo
      r.tombar = -9 * corpo
      r.esticar -= 0.063 * fim
      r.peito -= 0.068 * corpo
      r.fechar = acento(0.36, 0.74, 2.58, 2.29)
      r.defasagem = -1.0 * acento(1.46, 1.88, 2.35, 2.11)
      r.levantar = 0.975 * acento(0.36, 1.04, 3.14, 2.26)
      r.juntar = acento(0.54, 1.09, 2.93, 2.19)
      r.cor = fim
      r.macas = 0.68 * fim
      r.inflar = 0.91 * fim
      r.testa = -0.45 * fim
      r.torcer = 0.53 * r.defasagem
      r.bico = -0.48 * fim
      break
    }
    case 'Tonto': {
      const giro = acento(0.06, 0.47, 3.01, 2.09)
      const fase = 10.5 * t - 0.8 * t * t
      r.giro = giro
      r.olharX = 0.99 * sin(fase) * giro
      r.olharY = 0.92 * cos(fase) * giro
      r.virar = 12 * sin(fase - 1.1) * corpo
      r.tombar = 26 * sin(5.45 * t - 1.3) * corpo
      r.erguer = 9 * cos(fase - 1.1) * corpo
      r.abrir = 0.15 * giro
      r.fechar = acento(2.58, 2.72, 2.89) + acento(2.9, 2.99, 3.15)
      r.boca = (0.27 + 0.13 * sin(fase)) * corpo
      r.asas = 34 * corpo
      r.balanco = 7 * sin(fase * 0.65) * corpo
      r.macas = -0.29 * giro
      r.inflar = 0.28 * sin(fase) * giro
      r.testa = 0.37 * giro
      r.torcer = 0.79 * sin(fase - 0.65) * giro
      break
    }
    case 'Apaixonado': {
      const oferta = acento(0.1, 0.91, 3.22, 2.61)
      r.olharY = -0.92 * acento(0, 0.17, 1.49, 1.12) + 0.29 * acento(1.38, 1.63, 2.83, 2.55)
      r.erguer = -12 * acento(0.13, 0.74, 1.7, 1.07) + 10 * acento(1.51, 1.95, 3.07, 2.4)
      r.tombar = -13 * fim
      r.fechar = acento(1.19, 1.32, 1.54)
      r.abrir = 0.22 * fim
      r.boca = 0.44 * acento(1.69, 1.96, 2.43, 2.13)
      r.bico = -0.83 * fim
      r.cor = fim
      r.brilho = acento(1.29, 1.64, 2.97, 2.43)
      r.levantar = 0.49 * oferta
      r.juntar = 1.11 * acento(0.34, 1.03, 3.07, 2.54)
      r.pedra = acento(0.69, 1.06, 2.89, 2.57)
      r.macas = 0.64 * fim
      r.inflar = 0.57 * fim
      r.testa = 0.41 * oferta
      r.torcer = 0.21 * fim
      break
    }
    case 'Nojo': {
      const afastar = acento(0.45, 0.74, 3.06, 2.31)
      const careta = acento(0.52, 0.78, 2.94, 2.22)
      r.olharY = -0.6 * foco
      r.olharX = 0.56 * afastar
      r.fechar = 0.68 * careta
      r.defasagem = 0.31 * careta
      r.franzir = 0.67 * careta
      r.pena = 0.86 * careta
      r.recuo = 0.21 * afastar
      r.erguer += 16 * afastar
      r.virar = -25 * afastar + 6 * careta * sin(13 * t)
      r.tombar = 19 * careta
      r.lingua = acento(0.68, 0.92, 2.8, 2.13)
      r.esticar -= 0.065 * careta
      r.boca = careta * (0.92 + 0.18 * sin(8 * t))
      r.bico = careta
      r.asas = 30 * afastar
      r.macas = 0.46 * careta
      r.inflar = 0.47 * careta
      r.testa = -0.14 * careta
      r.torcer = careta * (0.91 + 0.09 * sin(13 * t))
      break
    }
  }
  // A órbita continua no mesmo sentido enquanto as estrelas encolhem.
  r.flutuar = t
  return r
}

// Ao mudar de intenção a pose de partida é a que já estava na tela.
export class Atuacao {
  constructor() {
    this.atual = repouso
    this.inicio = -Infinity
  }
  tocar(nome, t) {
    this.origem = this.atual
    this.nome = nome
    this.inicio = t
  }
  quadro(t) {
    const local = t - this.inicio
    const alvo = gesto(this.nome, local)
    if (local >= 0.24) {
      this.atual = alvo
      return alvo
    }
    const u = suave(0, 0.24, local)
    const pose = {}
    for (const k of Object.keys(repouso)) pose[k] = this.origem[k] * (1 - u) + alvo[k] * u
    this.atual = pose
    return pose
  }
}
