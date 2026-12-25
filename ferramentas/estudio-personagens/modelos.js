import { imagem } from './motor.js'

// Máscara na pintura aprovada, com origem em (250,700). Os furos deixam
// o cenário de cada jogo aparecer entre as pernas e no miolo da cauda.
const contorno = `M60 351 Q66 241 88 196 Q97 157 119 129 L118 112 128 108 130 89 139 85
141 77 150 76 152 68 159 71 166 60 171 65 178 55 184 61 190 52 199 58 205 52
217 62 224 59 235 71 243 69 256 83 266 87 280 96
Q358 131 377 128 Q390 128 417 117 L430 112 Q455 122 459 161
Q483 173 506 211 L500 215 Q509 237 508 255 L514 262 511 287
Q525 286 524 312 Q534 309 533 331 L542 347 550 385
C579 277 704 291 681 455 Q665 577 572 609 L578 683
C585 702 628 705 625 727 Q609 730 575 724 Q578 744 535 727
L478 726 Q472 705 517 686 L520 628 511 613 480 625 457 715
Q469 732 485 739 Q505 771 428 753 Q396 773 381 752 L329 754
Q331 735 397 703 L418 636 355 639 360 675 Q377 697 356 699
L313 705 302 701 250 699 Q248 687 301 671 L297 626 231 585
Q228 601 231 627 L227 691 Q234 705 255 715 Q288 747 207 729
Q160 754 158 730 L106 734 Q100 717 143 708 L169 691
Q171 635 181 599 L179 543 Q46 500 60 351Z
M567 456 Q596 490 633 455 Q606 519 577 500Z
M600 379 Q613 344 630 375 Q615 363 600 379Z
M596 427 Q613 448 627 412 Q621 445 598 437Z
M608 410 Q618 394 614 417Z`

export function projeto(nome = 'Sem título') {
  return {
    versao: 2,
    nome,
    partes: [],
    imagens: {},
    referencia: '',
    movimentos: { balancar: true, respirar: true, piscar: true, olhar: true, toque: true },
    intensidade: 55,
    elasticidade: 32,
    alcance: 80,
    ciclos: [
      {
        nome: 'Repouso',
        duracao: 4,
        poses: [
          { t: 0, ajustes: {} },
          { t: 1, ajustes: {} },
        ],
      },
      {
        nome: 'Toque',
        duracao: 1.2,
        poses: [
          { t: 0, ajustes: {} },
          { t: 1, ajustes: {} },
        ],
      },
    ],
  }
}

export function parte(id, nome, papel, x, y, pai = '', area = null, atraso = 0) {
  return {
    id,
    nome,
    papel,
    x,
    y,
    pai,
    area,
    atraso,
    balanco: 0,
    ativa: true,
    dx: 0,
    dy: 0,
    escala: 100,
    angulo: 0,
    dobra: 0,
  }
}

export function tela() {
  const c = document.createElement('canvas')
  c.width = 750
  c.height = 800
  return c.getContext('2d')
}

// Amostra da pintura de reação da #86. Empacotar apenas o interior
// da boca permite abrir a mandíbula sobre a mesma malha, sem trocar a pose.
async function bocaPasqualin() {
  const arte = await imagem(new URL('./arte/reacao.png', import.meta.url))
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  const cima = [277, 279, 273, 263, 248, 235, 224, 213, 204, 194, 176]
  const baixo = [279, 296, 303, 305, 302, 295, 286, 274, 257, 236, 202]
  for (let x = 0; x < 320; x++) {
    const u = x / 32,
      i = Math.floor(u)
    const altura = (valores) => valores[i] + (valores[i + 1] - valores[i]) * (u - i)
    const y = altura(cima)
    ctx.drawImage(arte, 380 + (318 * x) / 320, 805 + y, 1, altura(baixo) - y, x, 0, 1, 64)
  }
  return {
    imagem: canvas.toDataURL(),
    area: [110, 380, 65, 0.21],
    perfil: [
      634, 630, 629, 629, 625, 620, 614, 608, 601, 595, 589, 583, 577, 572, 567, 563, 559, 557, 555, 550,
    ].map((y) => y - 190),
  }
}
export async function exemplo(tipo) {
  const p = projeto(tipo === 'pipa' ? 'Pipa' : 'Pasqualin')
  const ctx = tela()
  if (tipo === 'pipa') {
    ctx.drawImage(await imagem(new URL('./arte/pipa.svg', import.meta.url)), 0, 0)
    p.partes = [
      parte('base', 'Corpo', 'corpo', 375, 709),
      parte('topo', 'Cabeça', 'cabeca', 375, 456, 'base', [375, 232, 395, 350], 90),
      parte('e1', 'Olho esquerdo', 'olho', 236, 353, 'topo', [236, 353, 119, 119]),
      parte('e2', 'Olho direito', 'olho', 514, 353, 'topo', [514, 353, 119, 119]),
      parte('a1', 'Asa esquerda', 'livre', 170, 435, 'base', [62, 541, 103, 177], 80),
      parte('a2', 'Asa direita', 'livre', 580, 435, 'base', [688, 541, 103, 177], 80),
    ]
    p.intensidade = 75
    // As duas pálpebras usam o mesmo trecho da plumagem.
    p.partes[2].pele = [236, 202]
    p.partes[3].pele = [236, 202]
    p.ciclos[1].poses.splice(1, 0, {
      t: 0.32,
      ajustes: { a1: [0, 0, 9, 100, 0], a2: [0, 0, -9, 100, 0] },
    })
  } else {
    const img = await imagem(new URL('./arte/pasqualin.png', import.meta.url))
    ctx.drawImage(img, -250, -700)
    p.referencia = ctx.canvas.toDataURL()
    ctx.globalCompositeOperation = 'destination-in'
    ctx.fill(new Path2D(contorno), 'evenodd')
    p.partes = [
      parte('base', 'Corpo', 'corpo', 354, 727),
      parte('topo', 'Cabeça', 'cabeca', 300, 415, 'base', [272, 261, 308, 375], 65),
      parte('e1', 'Olho esquerdo', 'olho', 187, 325, 'topo', [187, 325, 88, 65]),
      parte('e2', 'Olho direito', 'olho', 461, 255, 'topo', [461, 255, 52, 42]),
      parte('fim', 'Cauda', 'cauda', 553, 514, 'base', [646, 441, 120, 199], 160),
    ]
    p.partes[0].boca = await bocaPasqualin()
    p.partes[4].balanco = 4
    p.partes[2].inclinacao = 0.16
    p.partes[3].inclinacao = 0.5
    // Curva editável da reação à cauda da versão publicada (casa.gd).
    p.ciclos[1] = {
      nome: 'Toque na cauda',
      duracao: 1.82,
      // Tempos e intensidades de casa.gd, incluindo o olhar e o franzir dos olhos.
      expressoes: [
        [0, 0, 0, 0, 0, 0, 0],
        [0.1, 1.13, 0.64, 1, 0.69, 0, 0.31],
        [0.19, 1.13, 0.64, 1, 1.03, 0, 0.12],
        [0.3, 1.13, 0.64, 1, 0.6, 0, 0],
        [0.46, 1.13, 0.64, 1, 0, 0.24, 0],
        [0.63, 1.13, 0.64, 1, 0, 0.66, 0],
        [0.84, 1.13, 0.64, 0.94, 0, 0.15, 0],
        [1, 0, 0, 0, 0, 0, 0],
      ],
      poses: [
        { t: 0, ajustes: {} },
        { t: 0.19, ajustes: { fim: [-3, -15, -14, 100, -9], topo: [1, -5, 2, 100, 0] } },
        { t: 0.4, ajustes: { fim: [2, 10, 8, 100, 7], topo: [2, -8, 5, 100, 0] } },
        { t: 0.65, ajustes: { fim: [0, 0, -2, 100, 0], topo: [0, -2, 1, 100, 0] } },
        { t: 1, ajustes: {} },
      ],
    }
  }
  p.imagens.base = ctx.canvas.toDataURL()
  p.referencia ||= p.imagens.base
  p.ciclos[0].poses.splice(
    1,
    0,
    { t: 0.25, ajustes: { topo: [2, -4, 1, 100, 0] } },
    { t: 0.5, ajustes: { topo: [0, 0, 0, 100, 0] } },
    { t: 0.75, ajustes: { topo: [-2, 3, -1, 100, 0] } },
  )
  return p
}
