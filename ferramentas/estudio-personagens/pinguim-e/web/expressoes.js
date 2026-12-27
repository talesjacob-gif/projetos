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
  pupila: 0,
  inclinarPena: 0,
  assimetriaAsas: 0,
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
      // Três gargalhadas com pausas desiguais. As bochechas ficam
      // erguidas mesmo quando ele fecha a boca para tomar fôlego.
      const pulso =
        acento(0.44, 0.72, 1.02) + acento(0.92, 1.22, 1.52) + acento(1.42, 1.77, 2.39, 1.96)
      r.fechar = 0.99 * riso + 0.01 * pulso
      r.arco = riso
      r.boca = 0.45 * riso + 0.83 * pulso
      r.bico = -1.32 * riso - 0.08 * pulso
      r.tombar = -12 * corpo + 9 * sin(4.3 * t) * riso
      r.erguer += 7 * corpo + 12 * pulso
      r.peito += 0.132 * pulso - 0.065 * riso
      r.asas = corpo * 35 + pulso * 32
      r.assimetriaAsas = 9 * riso * sin(4.3 * t)
      r.cor = 1.04 * corpo
      r.balanco = 4 * riso * sin(4.3 * t)
      r.esticar += 0.134 * pulso - 0.086 * riso
      r.topete = 23 * pulso
      r.macas = 1.11 * riso + 0.31 * pulso
      r.inflar = 0.92 * riso + 0.27 * pulso
      r.testa = 0.41 * riso + 0.43 * pulso
      r.pena = 0.55 * riso
      break
    }
    case 'Surpreso': {
      const susto = acento(0.36, 0.5, 2.57, 1.91)
      const salto = acento(0.38, 0.59, 1.02)
      r.abrir = 0.41 * susto + 0.078 * salto
      r.pupila = -0.18 * susto - 0.045 * salto
      r.fechar = acento(0.19, 0.29, 0.43) + acento(2.31, 2.4, 2.59)
      r.boca = 0.94 * susto + 0.26 * salto
      r.bico = 1.17 * susto
      r.erguer += 4 * susto + 7 * salto
      r.olharY += 0.2 * susto
      r.peito += 0.024 * susto + 0.072 * salto
      r.recuo = 0.21 * susto
      r.asas = 50 * susto + 23 * salto
      r.topete = -35 * salto
      r.esticar += 0.162 * salto - 0.043 * acento(0.79, 0.93, 1.22)
      r.pena = 0.94 * susto
      r.macas = -0.42 * susto
      r.inflar = -0.51 * susto
      r.testa = 1.16 * susto + 0.25 * salto
      break
    }
    case 'Bravo': {
      const briga = acento(0.22, 0.58, 3.05, 2.33)
      const bufo = acento(0.85, 1.05, 1.35) + acento(1.6, 1.76, 2)
      const encher = acento(0.37, 0.8, 1.03) + acento(1.12, 1.49, 1.74)
      r.franzir = 1.08 * briga
      r.pena = briga
      r.fechar = 0.23 * briga + 0.12 * encher
      r.pupila = -0.14 * briga
      r.olharY += briga * 0.42
      r.tombar = corpo * (-7 * cos(5 * t))
      r.bico = 1.4 * briga - 0.44 * bufo
      r.boca = 0.96 * bufo
      r.cor = 1.14 * briga
      r.esticar += -0.141 * briga + 0.148 * bufo
      r.virar = 10 * sin(t * 10) * bufo
      r.erguer += -11 * briga + 12 * bufo
      r.recuo = -0.09 * corpo
      r.peito += -0.049 * corpo + 0.076 * bufo
      r.asas = 13 * corpo + 33 * bufo
      r.macas = 0.44 * briga - 0.37 * bufo
      r.inflar = 1.48 * briga + 0.36 * encher - 1.31 * bufo
      r.testa = -1.09 * briga
      r.torcer = 0.22 * sin(8 * t) * bufo
      break
    }
    case 'Sono': {
      const cair = acento(0.96, 1.86, 3.44, 2.79)
      const bocejo = acento(0.3, 0.99, 1.79, 1.17)
      const fechar = acento(0.25, 0.94, 3.33, 2.73)
      r.fechar = fechar
      r.defasagem = 0.32 * acento(0.23, 0.68, 1.04) - 0.24 * acento(2.74, 2.96, 3.32)
      r.boca = bocejo * 1.28
      r.bico = bocejo * 0.89
      r.erguer += 19 * bocejo - 20 * cair + 4 * acento(1.85, 2.02, 2.37)
      r.olharY = -0.45 * corpo
      r.tombar = 31 * cair
      r.asas = 21 * bocejo
      r.inclinarPena = 0.7 * bocejo
      r.sono = acento(1.59, 2.01, 3.1, 2.93) * (0.82 + 0.18 * sin(8 * t))
      r.esticar += 0.159 * bocejo - 0.105 * cair
      r.peito += 0.027 * bocejo - 0.05 * cair
      r.topete = 27 * cair
      r.macas = -0.83 * cair - 0.49 * bocejo
      r.inflar = 0.41 * cair - 0.49 * bocejo
      r.testa = -0.6 * cair + 0.45 * bocejo
      r.torcer = -0.27 * cair
      break
    }
    case 'Vergonha': {
      r.olharX = -0.77 * acento(0, 0.11, 1.09, 0.87) + 0.64 * acento(1.65, 1.83, 2.8, 2.38)
      r.olharY = -0.49 * corpo
      r.virar = -12 * corpo + 14 * fim
      r.erguer -= 9 * corpo
      r.tombar = -9 * corpo + 6 * acento(1.44, 1.86, 2.47, 2.15)
      r.esticar -= 0.063 * fim
      r.peito -= 0.068 * corpo
      r.fechar = acento(0.36, 0.74, 2.58, 2.29)
      r.defasagem = -1.0 * acento(1.46, 1.88, 2.35, 2.11)
      r.levantar = 0.975 * acento(0.36, 1.04, 3.14, 2.26)
      r.juntar = acento(0.54, 1.09, 2.93, 2.19)
      r.cor = 1.3 * fim
      r.pupila = 0.23 * fim
      r.inclinarPena = 0.97 * fim
      r.pena = 0.54 * fim
      r.macas = 1.05 * fim
      r.inflar = 1.17 * fim
      r.testa = -0.45 * fim
      r.torcer = 0.88 * r.defasagem
      r.bico = -0.81 * fim
      r.boca = 0.28 * acento(1.61, 1.92, 2.53, 2.21)
      break
    }
    case 'Tonto': {
      const giro = acento(0.06, 0.47, 3.01, 2.09)
      const fase = 10.5 * t - 0.8 * t * t
      r.giro = giro
      r.olharX = 0.99 * sin(fase) * giro
      r.olharY = 0.92 * cos(fase) * giro
      r.virar = 12 * sin(fase - 1.1) * corpo
      r.tombar = 32 * sin(5.45 * t - 1.3) * corpo
      r.erguer = 9 * cos(fase - 1.1) * corpo
      r.abrir = 0.31 * giro
      r.defasagem = 0.49 * sin(fase - 0.8) * giro
      r.assimetriaAsas = 23 * sin(5.45 * t - 1.89) * corpo
      r.pena = 0.76 * giro
      r.pupila = -0.31 * giro
      r.fechar = acento(2.58, 2.72, 2.89) + acento(2.9, 2.99, 3.15)
      r.boca = (0.47 + 0.23 * sin(fase)) * corpo
      r.asas = 34 * corpo
      r.balanco = 7 * sin(fase * 0.65) * corpo
      r.macas = -0.29 * giro
      r.inflar = 0.28 * sin(fase) * giro
      r.testa = 0.37 * giro
      r.torcer = 1.04 * sin(fase - 0.65) * giro
      break
    }
    case 'Apaixonado': {
      const oferta = acento(0.1, 0.91, 3.22, 2.61)
      r.olharY = -0.92 * acento(0, 0.17, 1.49, 1.12) + 0.12 * acento(1.38, 1.63, 2.83, 2.55)
      r.erguer = -12 * acento(0.13, 0.74, 1.7, 1.07) + 3 * acento(1.51, 1.95, 3.07, 2.4)
      r.tombar = -18 * fim
      r.fechar = acento(1.19, 1.32, 1.54)
      r.abrir = 0.49 * fim
      r.pupila = 0.37 * fim
      r.inclinarPena = 1.12 * fim
      r.pena = 0.4 * fim
      r.boca = 0.57 * acento(1.57, 1.94, 2.94, 2.49)
      r.bico = -1.07 * fim
      r.cor = 1.28 * fim
      r.brilho = acento(1.29, 1.64, 2.97, 2.43)
      r.levantar = 0.49 * oferta
      r.juntar = 1.11 * acento(0.34, 1.03, 3.07, 2.54)
      r.pedra = acento(0.69, 1.06, 2.89, 2.57)
      r.macas = 0.81 * fim
      r.inflar = 0.96 * fim
      r.testa = 0.67 * oferta
      r.torcer = 0.21 * fim
      break
    }
    case 'Nojo': {
      const afastar = acento(0.45, 0.74, 3.06, 2.31)
      const careta = acento(0.52, 0.78, 2.94, 2.22)
      r.olharY = -0.6 * foco
      r.olharX = 0.56 * afastar
      r.fechar = 0.62 * careta
      r.defasagem = 0.46 * careta
      r.franzir = 0.78 * careta
      r.pena = 0.86 * careta
      r.recuo = 0.28 * afastar
      r.erguer += 12 * afastar
      r.virar = -16 * afastar + 9 * careta * sin(13 * t)
      r.tombar = 21 * careta
      r.lingua = acento(0.68, 0.92, 2.8, 2.13)
      r.esticar -= 0.065 * careta
      r.boca = careta * (1.03 + 0.22 * sin(8 * t))
      r.bico = 0.67 * careta
      r.asas = 38 * afastar
      r.assimetriaAsas = 18 * careta
      r.macas = 0.66 * careta
      r.inflar = 0.47 * careta
      r.testa = -0.14 * careta
      r.torcer = careta * (1.15 + 0.24 * sin(13 * t))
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
