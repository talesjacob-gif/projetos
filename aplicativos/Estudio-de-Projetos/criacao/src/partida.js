// A mesma partida do jogo.gd, leve, para sentir a regra na hora. O jogo de verdade abre em "Testar".
import { lugarDaMosca, ritmo } from './pecas.js'
export const ATAQUE = 0.39, BOCA = [197, 506]
export function nova(ler) {
  const p = { estado: 'ensino', pontos: 0, tempo: 0, voo: 0, lance: 0, festa: 0, acerto: false, alvo: null, resta: ler().tempo }
  p.onde = () => lugarDaMosca(p.voo, p.tempo, p.pontos)
  p.tocar = (x, y) => {
    if (p.estado === 'vitoria' || p.estado === 'fim') return false
    if (p.lance > 0) return false
    const v = ler(), m = p.onde()
    p.acerto = Math.hypot(x - m.x, y - m.y) <= v.mira
    p.alvo = p.acerto ? { ...m } : { x, y }; p.lance = ATAQUE
    if (p.acerto) { if (p.estado === 'ensino') { p.estado = 'partida'; p.resta = v.tempo } p.pontos++; p.festa = 0.76 }
    return true
  }
  p.andar = (d) => {
    const v = ler(); p.tempo += d; p.festa = Math.max(0, p.festa - d)
    if (p.lance > 0) { p.lance = Math.max(0, p.lance - d); if (!p.lance && p.pontos >= v.meta) p.estado = 'vitoria' }
    if (p.estado === 'partida' && p.pontos < v.meta) { p.resta = Math.max(0, p.resta - d); if (!p.resta) { p.estado = 'fim'; p.lance = 0 } }
    if (!p.lance || !p.acerto) p.voo += d * ritmo(p.pontos, v)
    p.visivel = (p.estado === 'ensino' || p.estado === 'partida') && !(p.acerto && p.lance > 0 && p.lance < ATAQUE * 0.61)
  }
  p.momento = () => (p.festa > 0 || p.estado === 'vitoria' ? 'cara_acerto' : p.lance > 0 && !p.acerto ? 'cara_erro' : 'cara_caca')
  return p
}
export function lingua(c, p) {
  if (p.lance <= 0) return
  const u = 1 - p.lance / ATAQUE, k = Math.min(1, u / 0.39) * Math.min(1, (1 - u) / 0.52), pt = []
  for (let i = 0; i < 19; i++) { const t = (i / 18) * k; pt.push([BOCA[0] + (p.alvo.x - BOCA[0]) * t, BOCA[1] + (p.alvo.y - BOCA[1]) * t + 32 * Math.sin(t * Math.PI) * (1 - k)]) }
  for (const [cor, l] of [['#882c38', 9], ['#ff7c73', 6]]) { c.strokeStyle = cor; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); pt.forEach((q) => c.lineTo(...q)); c.stroke() }
  c.fillStyle = '#ff958d'; c.beginPath(); c.arc(...pt[18], 8, 0, 7); c.fill()
}
