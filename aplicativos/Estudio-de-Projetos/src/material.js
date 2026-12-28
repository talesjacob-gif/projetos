// O que cada sala mostra: material de verdade do projeto, na versão em análise.
import { SETORES, ORDEM } from './setores.js'
import { cru, usa, trechos } from './estado.js'
import { esc, plano, imagensDe, ic } from './texto.js'

const PEQUENA = 1.6e6
const ordem = (a, b) => (b.st ? 1 : 0) - (a.st ? 1 : 0) || a.rel.localeCompare(b.rel)
const imagens = (v, s) => v.setores[s].filter((a) => a.tipo === 'imagem' && a.tam < PEQUENA).sort(ordem)
const url = (a) => cru(a.sha, a.p)
export const capturas = (v) => imagens(v, 'testes').filter((a) => !/folha|planta|icone|comparat/i.test(a.rel))

const foto = (u, modo = 'cobre', leg) => ({ html: `<img class="${modo}" src="${esc(u)}" alt="" loading="lazy">${leg ? `<span class="leg">${leg}</span>` : ''}`, ok: true })
const cartaz = (tit, corpo) => ({ html: `<div class="cartaz"><b>${esc(tit)}</b><p>${esc(corpo)}</p></div>`, ok: true })
const falta = (s, pub) => pub ? { html: `<div class="cartaz vazio">${ic('texto')}<b>Sem arquivo à parte</b><p>Pode estar dentro do código.</p></div>` } : ({ html: `<div class="cartaz vazio">${ic('mais')}<b>Falta material</b><p>${esc(SETORES[s].nome)} ainda não tem arquivo próprio neste projeto.</p></div>` })
const nao = () => ({ html: `<div class="cartaz vazio">${ic('menos')}<b>Não se aplica</b><p>Este projeto não usa este setor.</p></div>` })

const PREFERE = { personagens: /(folha|personagem|pasqualin|pinguim|cabeca|corpo|modelo)/i, cenarios: /(cena|sala|fundo|mapa|torre)/i, arte: /(referencia|icone-512|icone-1024|capa)/i }
export function telas(p, v) {
  const T = Object.fromEntries([...ORDEM, 'mesa'].map((s) => [s, {}]))
  const cap = capturas(v), capa = p.capa
  const legenda = 'captura do teste'
  for (const s of ORDEM) {
    const u = usa(p, v, s), tr = trechos(p, s)
    const ims = imagens(v, s).sort((a, b) => (PREFERE[s]?.test(b.rel) ? 1 : 0) - (PREFERE[s]?.test(a.rel) ? 1 : 0))
    const texto = tr[0] ? cartaz(SETORES[s].nome, plano(tr[0][1]).slice(0, 420)) : null
    const modelos = v.setores[s].filter((a) => a.tipo === 'modelo').length
    let t
    if (u === 'nao') t = nao()
    else if (s === 'planejamento') t = p.frase ? { html: `<div class="cartaz meta"><b>Meta</b><p>${esc(p.frase)}</p></div>`, ok: true } : texto || falta(s, p.publicado)
    else if (ims.length) t = foto(url(ims[0]), s === 'arte' || s === 'personagens' ? 'inteira' : 'cobre')
    else if (modelos) t = { html: `<div class="cartaz modelo">${ic('cubo')}<b>${modelos} ${modelos === 1 ? 'modelo 3D' : 'modelos 3D'}</b></div>`, ok: true }
    else if (texto) t = texto
    else if (v.setores[s].length) t = { html: `<div class="cartaz lista"><b>${v.setores[s].length} ${v.setores[s].length === 1 ? 'arquivo' : 'arquivos'}</b><p>${v.setores[s].slice(0, 7).map((a) => esc(a.rel.split('/').pop())).join('<br>')}</p></div>`, ok: true }
    else t = falta(s, p.publicado)
    T[s].principal = t
    if (['arte', 'personagens', 'cenarios', 'interface', 'distribuicao'].includes(s)) T[s].tablet = ims[1] ? foto(url(ims[1]), 'inteira') : { html: `<div class="cartaz ferr">${ic('ferramenta')}</div>` }
  }
  const imgArte = imagensDe(trechos(p, 'arte').map(([, t]) => t).join('\n'))
  if (!imagens(v, 'arte').length && imgArte.length) { T.arte.principal = foto(imgArte[0].url, 'inteira', 'da ficha') }
  const jogo = cap[0] ? foto(url(cap[0]), 'inteira') : capa ? foto(capa, 'cobre') : null
  // Programação: o jogo no centro, o código à esquerda e a lista do que mudou à direita.
  if (usa(p, v, 'programacao') !== 'nao') {
    const cod = v.setores.programacao.filter((a) => /\.(gd|js|py|gdshader)$/.test(a.rel)).sort((a, b) => (b.st ? 1 : 0) - (a.st ? 1 : 0) || b.tam - a.tam)
    if (jogo) T.programacao.principal = jogo
    T.programacao.esquerda = cod[0] ? { html: '<pre class="codigo"></pre>', codigo: cod[0], ok: true } : falta('programacao', p.publicado)
    const mud = v.mudou.programacao.length ? v.mudou.programacao : cod
    T.programacao.direita = { html: `<div class="cartaz lista escuro"><b>${v.mudou.programacao.length ? 'Mudou' : 'Arquivos'}</b><p>${mud.slice(0, 9).map((a) => esc(a.rel.split('/').pop())).join('<br>') || '—'}</p></div>`, ok: true }
  }
  const semImagem = (s) => !T[s].principal.html.includes('<img') && usa(p, v, s) !== 'nao'
  if (cap.length && semImagem('interface')) T.interface.principal = foto(url(cap[0]), 'cobre', legenda)
  if (usa(p, v, 'interface') !== 'nao') T.interface.segunda = cap[1] ? foto(url(cap[1]), 'cobre', legenda) : trechos(p, 'interface')[0] ? cartaz('Comandos', plano(trechos(p, 'interface')[0][1]).slice(0, 300)) : falta('interface', p.publicado)
  if (cap.length > 1 && semImagem('cenarios') && v.setores.cenarios.length) T.cenarios.principal = foto(url(cap[cap.length - 1]), 'cobre', legenda)
  if (jogo) T.testes.principal = cap[0] ? foto(url(cap[0]), 'inteira', legenda) : foto(capa, 'cobre', 'capa')
  const sons = v.setores.audio.filter((a) => a.tipo === 'som')
  if (sons.length) T.audio.principal = { html: `<div class="ondas">${barras(sons[0].rel)}</div>`, ok: true, som: sons[0] }
  const etapa = (nome, x) => ({ html: `<div class="cartaz etapa ${x ? 'tem' : ''}">${capa && x ? `<img class="cobre" src="${esc(capa)}" alt="">` : ''}<b>${nome}</b><span>${x || '—'}</span></div>`, ok: !!x })
  const w = p.versoes.find((x) => x.pr)
  T.distribuicao.principal = etapa('Publicada', p.publicado ? 'no ar' : '')
  T.distribuicao.segunda = etapa('Em trabalho', w ? 'PR ' + w.pr : p.fase === 'Protótipo' ? 'protótipo' : '')
  T.distribuicao.terceira = etapa('Pedido', p.issue ? '#' + p.issue.n : '')
  T.mesa.principal = capa ? foto(capa, 'cobre') : cartaz(p.nome, p.frase || p.fase)
  return T
}
// Desenho provisório enquanto o som de verdade não foi lido.
function barras(nome) { let h = 0; return Array.from({ length: 34 }, (_, i) => { h = (h * 31 + nome.charCodeAt(i % nome.length)) % 997; return `<i style="height:${18 + (h % 70)}%"></i>` }).join('') }
export async function desenharOnda(caixa, arq) {
  const ctx = new OfflineAudioContext(1, 1, 44100)
  const b = await ctx.decodeAudioData(await (await fetch(url(arq))).arrayBuffer()), d = b.getChannelData(0), n = 34, k = Math.floor(d.length / n)
  const pico = Array.from({ length: n }, (_, i) => { let m = 0; for (let j = 0; j < k; j += 8) m = Math.max(m, Math.abs(d[i * k + j])); return m }), mx = Math.max(...pico, 0.01)
  caixa.innerHTML = pico.map((x) => `<i style="height:${Math.max(4, (x / mx) * 92)}%"></i>`).join('')
}

export const ESTADOS = {
  revisar: ['alerta', 'precisa revisar'], mudou: ['girar', 'mudou'], ok: ['certo', 'em dia'],
  ficha: ['texto', 'só na ficha'], falta: ['mais', 'falta material'], junto: ['texto', 'sem arquivo à parte'], nao: ['menos', 'não se aplica'],
}
export { url }
