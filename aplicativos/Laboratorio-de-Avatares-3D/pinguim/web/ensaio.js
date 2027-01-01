// Dois roteiros a 60 Hz, cada um disponível nos dois níveis de penugem.
import { Filhote, clamp } from './movimento.js'

export const etapas = ['Passos', 'Ombros', 'Olhar']
export const duracao = 30_000
// Hipótese para a passagem B. Quatro pousos aparentes da mesma pata, a 25 fps.
// Sem evidência suficiente para alterar a fração de apoio ou a marcha livre.
const pousos = [5039, 5056, 5072, 5088]
export const periodoB = 60 / cadenciaContatos(pousos.map((q) => q / 25))

function compararPassos(m, quadro) {
  const local = quadro % 900
  const t = local / 60
  if (local === 24) {
    // Reiniciar a sequência de variações só depois de reunir as duas patas.
    m.gait.count = 0
    if (quadro >= 900) m.gait.periodo = periodoB
    m.action('andar')
  }
  if (local === 750) m.action('andar')
  m.baseAngle = 90 * (transicao(t, 4.9, 6.5) - transicao(t, 13.5, 14.7))
}

const comandos = new Map([
  [0, 'andar'],
  [8 * 60, 'andar'],
  [10 * 60, 'asas'],
  [14 * 60, 'asas'],
  [18 * 60, 'asas'],
  [24 * 60, 'andar'],
  [28 * 60, 'andar'],
])

function transicao(t, inicio, fim) {
  const u = clamp((t - inicio) / (fim - inicio))
  return u * u * (3 - 2 * u)
}

export class Ensaio {
  constructor(ossos, passos = false) {
    this.passos = passos
    this.etapas = passos ? ['A · Atual', 'B · Rápida'] : etapas
    this.modelo = new Filhote(ossos)
    this.modelo.orbit = true
    this.modelo.update(0)
    this.quadro = 0
    this.tempo = 0
    this.intervalos = this.etapas.map(() => [])
  }

  get etapa() {
    const n = this.etapas.length
    return Math.min(n - 1, Math.floor((this.tempo * n) / duracao))
  }

  avancar(ms) {
    if (ms <= 0 || this.tempo >= duracao) return
    // Cada intervalo entra inteiro na etapa em que começou, inclusive um engasgo.
    this.intervalos[this.etapa].push(ms)
    this.tempo = Math.min(duracao, this.tempo + ms)
    const alvo = Math.floor((this.tempo * 60) / 1000)
    const m = this.modelo
    while (this.quadro < alvo) {
      if (this.passos) compararPassos(m, this.quadro)
      else {
        const t = this.quadro / 60
        if (comandos.has(this.quadro)) m.action(comandos.get(this.quadro))
        m.baseAngle =
          90 * (transicao(t, 2.6, 4.1) - transicao(t, 8.2, 9.8)) +
          180 * (transicao(t, 12.2, 13.8) - transicao(t, 16.2, 17.8))
        if (t >= 20 && t < 28) {
          const x = 0.83 * Math.sin(((t - 20) * Math.PI) / 2)
          m.touch = { x, y: 0.32 * Math.sin((t - 20) * Math.PI) }
        } else m.touch = null
      }
      m.update(1 / 60)
      this.quadro++
    }
  }
}

export function resumo(intervalos) {
  if (!intervalos.length) return null
  const ordem = [...intervalos].sort((a, b) => a - b)
  return {
    fps: (1000 * ordem.length) / ordem.reduce((s, x) => s + x, 0),
    p95: ordem[Math.ceil(ordem.length * 0.95) - 1],
    lentos: ordem.filter((x) => x > 50).length,
  }
}

// C, S, R, S, R... O retorno de uma pata também inicia o ciclo seguinte.
export function apoios(marcas) {
  const ciclos = []
  for (let i = 2; i < marcas.length; i += 2) {
    const [c, s, r] = marcas.slice(i - 2, i + 1)
    if (!(c < s && s < r)) throw new RangeError('Marque os eventos em ordem crescente.')
    ciclos.push((100 * (s - c)) / (r - c))
  }
  return ciclos
}

// Tempos na escala original do vídeo. Dois passos por ciclo da mesma pata.
// Uma saída ainda sem retorno fica de fora da duração e da contagem.
export function cadencia(marcas) {
  return cadenciaContatos(marcas.filter((_, i) => i % 2 === 0))
}

export function cadenciaContatos(contatos) {
  if (contatos.length < 2) return null
  for (let i = 1; i < contatos.length; i++) {
    if (!(contatos[i] > contatos[i - 1]))
      throw new RangeError('Marque os pousos em ordem crescente.')
  }
  return (120 * (contatos.length - 1)) / (contatos.at(-1) - contatos[0])
}
