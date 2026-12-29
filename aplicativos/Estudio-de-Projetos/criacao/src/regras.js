// O que dá para mexer em cada peça. O padrão é o valor que está no código do jogo hoje.
export const JOGO = {
  nome: 'Caça à Mosquinha', issue: 150, pr: 151, versao: '4d6d5b3',
  frase: 'Pegue as mosquinhas com a língua antes que o tempo acabe.',
}
export const SALAS = [
  { id: 'gamedesign', nome: 'Game Design', forma: 'Como se joga' },
  { id: 'personagens', nome: 'Personagens', forma: 'Quem aparece' },
  { id: 'cenarios', nome: 'Cenários', forma: 'Onde acontece' },
]
export const PECAS = [
  { id: 'regras', sala: 'gamedesign', nome: 'Regras' },
  { id: 'pasqualin', sala: 'personagens', nome: 'Pasqualin', frase: 'É você. Arraste para girar. No jogo, ele fica parado, segue a mosquinha com os olhos e lança a língua.' },
  { id: 'mosquinha', sala: 'personagens', nome: 'Mosquinha', frase: 'É o alvo. Voa em curvas na parte de cima da tela. O jogo tem uma por vez.' },
  { id: 'clareira', sala: 'cenarios', nome: 'Clareira', frase: 'O jogo inteiro acontece aqui.' },
]
const cara = [['desconfiado', 'Desconfiado'], ['sorriso', 'Sorriso'], ['curioso', 'Curioso']]
export const AJUSTES = [
  { id: 'meta', peca: 'regras', nome: 'Para ganhar', un: ['mosquinha', 'mosquinhas'], padrao: 5, min: 1, max: 15, passo: 1, onde: 'jogo.gd · META' },
  { id: 'tempo', peca: 'regras', nome: 'Tempo', un: ['segundo', 'segundos'], padrao: 30, min: 10, max: 90, passo: 5, onde: 'jogo.gd · DURACAO' },
  { id: 'velocidade', peca: 'regras', nome: 'Velocidade da mosquinha', un: '%', padrao: 100, min: 40, max: 200, passo: 10, onde: 'mosca.gd · RITMOS' },
  { id: 'acelera', peca: 'regras', nome: 'Fica mais rápida a cada acerto', padrao: true, onde: 'mosca.gd · RITMOS' },
  { id: 'mira', peca: 'regras', nome: 'Folga para acertar', dica: 'O círculo tracejado mostra até onde o toque vale.', escala: 36, un: '%', padrao: 36, min: 18, max: 72, passo: 3.6, onde: 'jogo.gd · ALCANCE' },
  { id: 'cara_caca', peca: 'pasqualin', nome: 'Enquanto caça', op: cara, padrao: 'desconfiado', onde: 'pasqualin.gd · expressao' },
  { id: 'cara_acerto', peca: 'pasqualin', nome: 'Quando pega', op: cara, padrao: 'sorriso', onde: 'pasqualin.gd · expressao' },
  { id: 'cara_erro', peca: 'pasqualin', nome: 'Quando erra', op: cara, padrao: 'desconfiado', onde: 'pasqualin.gd · expressao' },
  { id: 'tamanho', peca: 'mosquinha', nome: 'Tamanho', un: '%', padrao: 100, min: 60, max: 180, passo: 10, onde: 'mosca.gd · scale' },
  { id: 'cor', peca: 'mosquinha', nome: 'Cor', op: [['dourada', 'Dourada', '#ffd758'], ['azul', 'Azul', '#86c9ff'], ['vermelha', 'Vermelha', '#ff8573'], ['branca', 'Branca', '#fffaf0']], padrao: 'dourada', onde: 'mosca.gd · _draw' },
  { id: 'hora', peca: 'clareira', nome: 'Hora do dia', op: [['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite']], padrao: 'manha', onde: 'clareira.gdshader' },
  { id: 'raios', peca: 'clareira', nome: 'Raios de sol', padrao: true, onde: 'clareira.gdshader' },
  { id: 'folhas_tras', peca: 'clareira', nome: 'Folhas de trás', padrao: true, onde: 'jogo.gd · folhagem' },
  { id: 'folhas_chao', peca: 'clareira', nome: 'Folhas do chão', padrao: true, onde: 'jogo.gd · folhagem' },
]
export const ajuste = (id) => AJUSTES.find((a) => a.id === id)
export const pecaDe = (id) => PECAS.find((p) => p.id === id)
export const salaDe = (id) => SALAS.find((s) => s.id === id)
export const salaDoAjuste = (a) => pecaDe(a.peca).sala
export const PADRAO = Object.fromEntries(AJUSTES.map((a) => [a.id, a.padrao]))
// Valor do jeito que uma pessoa lê.
export function ler(a, v) {
  if (a.op) return a.op.find((o) => o[0] === v)?.[1] ?? v
  if (typeof a.padrao === 'boolean') return v ? 'Sim' : 'Não'
  if (a.un === '%') return Math.round((v / (a.escala || 100)) * 100) + '%'
  return `${v} ${a.un[v === 1 ? 0 : 1]}`
}
export function valido(a, v) {
  if (a.op) return a.op.some((o) => o[0] === v)
  if (typeof a.padrao === 'boolean') return typeof v === 'boolean'
  return Number.isFinite(v) && v >= a.min - 1e-6 && v <= a.max + 1e-6
}
export const somar = (a, v, lado) => +Math.min(a.max, Math.max(a.min, v + lado * a.passo)).toFixed(2)
