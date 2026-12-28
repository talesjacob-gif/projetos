// Trecho de treino: um exemplo SIMULADO para experimentar uma decisão e a troca entre setores.
// As medidas são em blocos. A física roda igual no aplicativo e no teste em Node.
export const PADRAO = { pulo: 1.7, plataforma: 2.6, teto: 2.75, degrau: false, som: 'padrao', gesto: 'padrao', estrela: 3.35 }
export const LIMITES = { pulo: [1.7, 3.2], plataforma: [1.2, 2.6] }
const G = 26, VEL = 3.5, R = 0.34
export const FIM = 25, ESTRELA = 22.4, LARGO = 27

export function mundo(v) {
  const s = [
    { x: -2, l: 11.4, y: 0, tipo: 'chao' },
    { x: 4.6, l: 1, y: 0.8, tipo: 'bloco' },
    { x: 9.4, l: 3.6, y: v.plataforma, tipo: 'plataforma' },
    { x: 14.8, l: 14, y: 0, tipo: 'chao' },
    { x: 18.2, l: 0.9, y: 0.8, tipo: 'bloco' },
  ]
  if (v.degrau) s.push({ x: 7.5, l: 1.2, y: v.plataforma / 2, tipo: 'degrau' })
  return { solidos: s, teto: { x: 16.6, l: 3.6, y: v.teto } }
}

export function criar(v) {
  return { v: { ...v }, m: mundo(v), x: 0.6, y: R, vy: 0, chao: true, t: 0, pulos: 0, quedas: 0, choques: 0, presa: 0, estrela: false, fim: false, volta: 0.6, eventos: [], topo: 0, apertado: 0 }
}
export function pular(j) { j.apertado = 0.13 }

export function passo(j, dt) {
  j.eventos.length = 0
  if (j.fim) return
  j.t += dt
  if (j.apertado > 0) {
    if (j.chao) { j.vy = Math.sqrt(2 * G * j.v.pulo); j.chao = false; j.pulos++; j.topo = j.y; j.apertado = 0; j.eventos.push('pulo') } else j.apertado -= dt
  }
  // Horizontal: anda sozinha e para quando encontra uma parede.
  const nx = j.x + VEL * dt
  const bate = j.m.solidos.some((s) => nx + R > s.x && j.x + R <= s.x + 0.02 && j.y - R < s.y - 0.03)
  if (!bate) { j.x = nx; j.presa = 0 } else { j.x = Math.max(j.x, Math.min(...j.m.solidos.filter((s) => nx + R > s.x && j.x + R <= s.x + 0.02 && j.y - R < s.y - 0.03).map((s) => s.x - R))); j.presa += dt }
  // Vertical
  const antes = j.y
  j.vy -= G * dt
  j.y += j.vy * dt
  let chao = false
  for (const s of j.m.solidos) if (j.x + R * 0.6 > s.x && j.x - R * 0.6 < s.x + s.l && antes - R >= s.y - 0.06 && j.y - R <= s.y && j.vy <= 0) {
    if (!j.chao && j.vy < -2) j.eventos.push('pouso')
    j.y = s.y + R; j.vy = 0; chao = true
  }
  j.chao = chao
  j.topo = Math.max(j.topo, j.y)
  const c = j.m.teto
  if (j.x + R * 0.7 > c.x && j.x - R * 0.7 < c.x + c.l && j.y + R > c.y) { j.choques++; j.eventos.push('choque'); voltar(j) }
  if (j.y < -3) { j.quedas++; j.eventos.push('queda'); voltar(j) }
  if (j.chao && j.x > 15.2 && j.volta < 15) j.volta = 15.3
  if (!j.estrela && Math.hypot(j.x - ESTRELA, j.y - j.v.estrela) < R + 0.42) { j.estrela = true; j.eventos.push('estrela') }
  if (j.x >= FIM) { j.fim = true; j.eventos.push('fim') }
}
function voltar(j) { j.x = j.volta; j.y = R + 0.4; j.vy = 0; j.chao = false }

// As duas saídas e o que cada setor responde. "muda" é aplicado de verdade ao trecho.
export const SAIDAS = {
  pulo: {
    titulo: 'Aumentar o pulo', setor: 'gamedesign', campo: 'pulo', rotulo: 'Altura do pulo', sugerido: 2.9, passo: 0.1,
    alcance: 'Muda o jogo inteiro',
    porque: 'A bola passa a alcançar a plataforma. Todos os outros pulos do trecho também ficam mais altos.',
  },
  plataforma: {
    titulo: 'Aproximar a plataforma', setor: 'cenarios', campo: 'plataforma', rotulo: 'Altura da plataforma', sugerido: 1.4, passo: 0.1,
    alcance: 'Muda só este ponto',
    porque: 'A plataforma desce até o pulo atual alcançar. O resto do trecho continua igual.',
  },
}
export function respostas(saida, v) {
  if (saida === 'pulo') {
    const teto = Math.round((v.pulo + 1.85) * 10) / 10
    return [
      { setor: 'cenarios', tipo: 'ajustei', texto: `Com pulo de ${n(v.pulo)}, a bola bateria no teto do corredor. Subi o teto de ${n(PADRAO.teto)} para ${n(teto)}.`, muda: { teto } },
      { setor: 'personagens', tipo: 'ajustei', texto: 'O pulo ficou mais longo. A bola agora estica na subida e amassa na chegada.', muda: { gesto: 'longo' } },
      { setor: 'audio', tipo: 'ajustei', texto: 'Alonguei o som do pulo e deixei a chegada mais grave.', muda: { som: 'longo' } },
      { setor: 'interface', tipo: 'nao', texto: 'O toque continua o mesmo, e a tela não muda.' },
      { setor: 'narrativa', tipo: 'nao', texto: 'Nenhum texto fala da altura do pulo.' },
    ]
  }
  return [
    { setor: 'gamedesign', tipo: 'ideia', texto: 'Um degrau resolve com a plataforma alta, sem perder a sensação de subida. Quer testar assim?', opcao: { rotulo: 'Usar o degrau', muda: { degrau: true, plataforma: PADRAO.plataforma } } },
    { setor: 'personagens', tipo: 'nao', texto: 'O pulo é o mesmo, então a animação continua valendo.' },
    { setor: 'audio', tipo: 'nao', texto: 'Os sons do pulo e da chegada continuam valendo.' },
    { setor: 'interface', tipo: 'nao', texto: 'O toque continua o mesmo.' },
    { setor: 'testes', tipo: 'ajustei', texto: 'Anotei que a estrela no alto continua fora do alcance com o pulo atual.' },
  ]
}
const n = (x) => x.toFixed(1).replace('.', ',')
