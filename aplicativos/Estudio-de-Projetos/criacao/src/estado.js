import { AJUSTES, JOGO, PADRAO, ajuste, ler, pecaDe, salaDe, salaDoAjuste, valido } from './regras.js'
// Tudo fica só neste aparelho até a pessoa copiar o pedido.
const CHAVE = 'estudio.criacao.' + JOGO.issue
let dados = { ajustes: {}, notas: [] }
try {
  const g = JSON.parse(localStorage.getItem(CHAVE)) || {}
  for (const [k, v] of Object.entries(g.ajustes || {})) if (ajuste(k) && valido(ajuste(k), v) && v !== PADRAO[k]) dados.ajustes[k] = v
  dados.notas = (g.notas || []).filter((n) => n && pecaDe(n.peca) && typeof n.texto === 'string')
} catch { /* sem armazenamento, segue só em memória */ }
const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); return true } catch { return false } }
export const valores = () => ({ ...PADRAO, ...dados.ajustes })
export const valor = (id) => dados.ajustes[id] ?? PADRAO[id]
export const mudado = (id) => id in dados.ajustes
export const mudancas = () => AJUSTES.filter((a) => mudado(a.id))
export const so = () => ({ ...dados.ajustes })
export const notas = () => dados.notas
export function mudar(id, v) {
  if (v === PADRAO[id]) delete dados.ajustes[id]; else dados.ajustes[id] = v
  gravar()
}
export function anotar(n) { dados.notas.push({ id: Date.now().toString(36) + dados.notas.length, ...n }); return gravar() }
export function apagar(id) { dados.notas = dados.notas.filter((n) => n.id !== id); gravar() }
export function limpar() { const antes = dados; dados = { ajustes: {}, notas: [] }; gravar(); return () => { dados = antes; gravar() } }
export const contar = (sala) => mudancas().filter((a) => !sala || salaDoAjuste(a) === sala).length + dados.notas.filter((n) => !sala || pecaDe(n.peca).sala === sala).length

// Começa com "Feedback": na issue do jogo, isso pede sugestões e nada muda sem aprovação.
export function pedido() {
  const m = mudancas(), n = dados.notas, l = ['Feedback', '', `**${JOGO.nome}**, versão \`${JOGO.versao}\` do pull request #${JOGO.pr}. Feito nas salas do Estúdio.`]
  if (m.length) {
    l.push('', '**Mudanças que quero no jogo**', '')
    for (const a of m) { const p = pecaDe(a.peca); l.push(`- ${salaDe(p.sala).nome}${p.id === 'regras' ? '' : ' · ' + p.nome} · ${a.nome}: de ${ler(a, a.padrao)} para **${ler(a, valor(a.id))}** (\`${a.onde}\`)`) }
  }
  if (n.length) {
    l.push('', '**Comentários**', '')
    n.forEach((x, i) => { const p = pecaDe(x.peca); l.push(`${i + 1}. ${salaDe(p.sala).nome} · ${p.nome}${x.parte ? ' · ' + x.parte : ''}: ${x.texto.replace(/\s*\n\s*/g, ' ')}`) })
  }
  return l.join('\n') + '\n'
}
