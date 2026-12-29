import { SETORES, ORDEM, PLANTA, GRUPOS, grupoDe, GITHUB, REPO } from './setores.js'
import { montar, usa, motivo, trechos, chave, cru } from './estado.js'
import { copia, aoVivo } from './leitura.js'
import { esc, marcar, plano, quando, plural, ic, imagensDe } from './texto.js'
import { matriz, MEDIDA } from './projecao.js'
import { telas, ESTADOS, url, desenharOnda, capturas } from './material.js'
import { TREINO, treino } from './treino.js'
import { painel, valido } from './painel.js'

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const topo = $('#topo'), palco = $('#palco'), camada = $('#camada'), avisos = $('#aviso')
const ler = (k, v) => { try { return JSON.parse(localStorage.getItem('estudio-de-projetos/' + k)) ?? v } catch { return v } }
const guardar = (k, v) => { try { localStorage.setItem('estudio-de-projetos/' + k, JSON.stringify(v)) } catch {} }
const parado = () => ler('quieto', false) || matchMedia('(prefers-reduced-motion:reduce)').matches

let cenas, dados, projetos = [], P, V, sala = null, aba = 'material', lendo = false, espera = null, quadro = null, volta = null, realce = null
const largo = matchMedia('(min-width:900px)')
const fora = ler('fora', {}), conferidos = ler('conferidos', {}), pedidos = ler('pedidos', [])

// ---------- estado de cada sala ----------
const pendentes = (p, v, s) => (conferidos[p.id + '|' + s] === v.sha ? [] : v.trocas.filter((t) => t.para === s && !t.junto && usa(p, v, s) !== 'nao'))
function estado(p, v, s) {
  if (p.simulado) return treino.estado(s)
  if (pendentes(p, v, s).length) return 'revisar'
  const u = usa(p, v, s)
  if (u === 'falta' && p.publicado) return 'junto'
  if (u !== 'tem') return u
  return v.mudou[s].length && conferidos[p.id + '|' + s] !== v.sha ? 'mudou' : 'ok'
}
const conta = (p, v) => { const e = ORDEM.map((s) => estado(p, v, s)).filter((x) => x !== 'nao' && x !== 'junto'); return { nao: ORDEM.filter((s) => estado(p, v, s) === 'nao'), total: e.length, dia: e.filter((x) => x !== 'revisar' && x !== 'falta').length, revisar: ORDEM.filter((s) => estado(p, v, s) === 'revisar') } }
const nomeVersao = (p, v) => (p.simulado ? 'Simulação' : v.pr ? `Em trabalho · PR ${v.pr}` : v.id === 'publicada' ? (p.publicado ? 'Publicada' : p.fase) : 'Na ideia')
const etiqueta = (e) => `<span class="tag ${e}">${ic(ESTADOS[e][0])}${ESTADOS[e][1]}</span>`
const mini = (p, c = 'mini') => (p.capa ? `<img class="${c}" src="${esc(p.capa)}" alt="" loading="lazy">` : `<span class="${c}">${p.simulado ? ic('play') : esc(p.nome[0])}</span>`)

// ---------- navegação ----------
const rota = () => (quadro ? `#painel${quadro === 'geral' ? '' : '/' + quadro}` : `#${P.id}${sala ? '/' + sala : ''}`)
function irPainel(q) { quadro = q; sala = volta = null; if (location.hash !== rota()) history.pushState({}, '', rota()); desenhar(); scrollTo(0, 0) }
function ir(s, troca) { sala = s; quadro = null; if (!s) volta = null; aba = 'material'; if (location.hash !== rota()) history[troca ? 'replaceState' : 'pushState']({}, '', rota()); desenhar(); scrollTo(0, 0) }
function escolher(p, v) { P = p; V = v || p.versoes[0]; guardar('ultimo', p.id); espera = null }
function lerRota() {
  const [id, s] = decodeURIComponent(location.hash.slice(1)).split('/')
  quadro = id === 'painel' ? (valido(s) ? s : 'geral') : null
  if (quadro) return (sala = volta = null)
  const p = [TREINO, ...projetos].find((x) => x.id === id)
  if (p && p !== P) escolher(p)
  sala = PLANTA.includes(s) ? s : null
  if (!sala) volta = null
}
addEventListener('popstate', () => { fecharCamada(); lerRota(); desenhar() })

function desenhar() {
  document.documentElement.classList.toggle('quieto', parado())
  if (quadro) {
    topo.innerHTML = `<img class="redondo" src="../../icon.png" alt="Estúdio Tales" onerror="this.src='icone/icone-180.png'"><b class="titulo">Painel do Estúdio</b><button class="redondo" data-a="reler" aria-label="Ler o GitHub agora">${ic('girar')}</button>`
    palco.innerHTML = `${troca()}${painel(quadro, { projetos, estado, pendentes, porque, mini, nomeVersao, lido: dados.lido, largo: largo.matches })}`
    return $('.filtros [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }
  const jogar = P.simulado || V.jogar
  topo.innerHTML = `${sala ? `<button class="redondo" data-a="planta" aria-label="${volta ? 'Voltar para o painel' : 'Voltar para a planta'}">${ic('volta')}</button>` : `<img class="redondo" src="../../icon.png" alt="Estúdio Tales" onerror="this.src='icone/icone-180.png'">`}
    <button class="proj" data-a="projetos" aria-label="Trocar de projeto. Atual: ${esc(P.nome)}, ${esc(nomeVersao(P, V))}">${mini(P)}<div><b>${esc(P.nome)}</b><small>${esc(nomeVersao(P, V))}</small></div>${ic('baixo')}</button>
    ${jogar ? `<button class="jogar" data-a="jogar">${ic('play')}${P.classe === 'Jogo' || P.simulado ? 'Jogar' : 'Abrir'}</button>` : ''}`
  sala ? desenharSala() : desenharPlanta()
}

const troca = () => `<div class="abas troca" role="tablist"><button role="tab" aria-selected="${!quadro}" data-a="planta">Projeto aberto</button><button role="tab" aria-selected="${!!quadro}" data-painel="geral">Todos os projetos</button></div>`

// ---------- cenas prontas com o material por cima ----------
function cena(nome, T) {
  const c = cenas[nome], pl = nome === 'planta', un = pl ? 120 : 260
  let h = `<img src="salas/${nome}.webp" width="${c.l}" height="${c.a}" alt="">`
  for (const [k, q] of Object.entries(c.quadros)) {
    const [s, id] = pl ? k.split('.') : [nome, k], m = MEDIDA[s][id], t = T[s]?.[id]
    if (!t) continue
    const w = Math.round(m[0] * un), a = Math.round(m[1] * un)
    h += `<div class="tl" data-tela="${s}.${id}" style="width:${w}px;height:${a}px;--u:${Math.min(w, a * 1.5)}px;transform:${matriz(w, a, q)}">${t.html}</div>`
  }
  if (c.frente) h += `<img src="salas/${nome}-frente.webp" width="${c.l}" height="${c.a}" alt="">`
  c.gestos.forEach((g, i) => { if (!P.simulado && usa(P, V, g.sala) === 'nao') return; const [x, y, w, a] = g.rec; h += `<div class="gesto" style="left:${x}px;top:${y}px;width:${w}px;height:${a}px;background-image:url(salas/gesto-${pl ? 'planta-' : ''}${g.sala}.webp);background-size:${w * g.n}px ${a}px;--w:${w * g.n}px;--n:${g.n};--d:${(1.9 + (i % 4) * 0.37).toFixed(2)}s"></div>` })
  return `<div class="escala" data-base="${pl ? 0.5 : 0.62}" style="width:${c.l}px;height:${c.a}px">${h}</div>`
}
const observa = new ResizeObserver((es) => es.forEach(({ target: t }) => ajustar(t)))
function ajustar(cx) {
  const e = $('.escala', cx), f = +e.dataset.base, W = e.offsetWidth, H = e.offsetHeight, k = Math.max(cx.clientWidth / W, cx.clientHeight / H)
  e.style.transform = `translate(${(cx.clientWidth - W * k) / 2}px,${(cx.clientHeight - H * k) * f}px) scale(${k})`
  cx._pos = (x, y) => [(cx.clientWidth - W * k) / 2 + x * k, (cx.clientHeight - H * k) * f + y * k]
  $$('[data-xy]', cx).forEach((p) => { const [x, y] = cx._pos(...p.dataset.xy.split(',').map(Number)); const m = p.offsetWidth / 2 + 6; p.style.left = Math.min(cx.clientWidth - m, Math.max(m, x)) + 'px'; p.style.top = Math.max(26, y) + 'px' })
}
function vivas(raiz, T) {
  // Código e som de verdade entram depois, sem atrasar a sala.
  for (const el of $$('[data-tela]', raiz)) {
    const [s, id] = el.dataset.tela.split('.'), t = T[s][id]
    if (t.codigo) lerTexto(t.codigo).then((x) => { const p = $('.codigo', el); if (p) p.textContent = x.slice(0, 1800) }).catch(() => {})
    if (t.som && t.som.tam < 6e5 && sala === 'audio') desenharOnda($('.ondas', el), t.som).catch(() => {})
    $$('img', el).forEach((i) => (i.onerror = () => { i.replaceWith(Object.assign(document.createElement('div'), { className: 'cartaz vazio', textContent: 'A prévia não abriu' })) }))
  }
  treino.ligarTelas?.(raiz)
}
const textos = new Map()
async function lerTexto(a) {
  const u = a.url || url(a)
  if (!textos.has(u)) { const r = await fetch(u); if (!r.ok) throw Error('Não abriu'); textos.set(u, await r.text()) }
  return textos.get(u)
}
const materialDe = () => (P.simulado ? treino.telas() : telas(P, V))

const SEGUNDA = { planejamento: 'Banco de ideias', gamedesign: 'Regras e desafio', programacao: 'Código e versões', arte: 'Estilo e ícone', personagens: 'Modelos e gestos', cenarios: 'Mapas e fases', narrativa: 'Textos e falas', mesa: 'Biblioteca', audio: 'Sons do projeto', interface: 'Telas e comandos', testes: 'Prévias jogáveis', distribuicao: 'Vitrine e entrega' }
function desenharPlanta() {
  const T = materialDe(), c = cenas.planta, pc = (v, t) => (v / t) * 100 + '%', n = conta(P, V)
  const placas = PLANTA.map((s) => {
    const [x, y, w, h] = c.areas[s], m = s === 'mesa', e = m ? '' : estado(P, V, s), at = ['revisar', 'mudou', 'falta', 'nao', 'ficha', 'junto'].includes(e)
    const nome = m ? 'Mesa do projeto' : SETORES[s].curto || SETORES[s].nome
    return `<button class="sala-b ${e === 'nao' ? 'nao' : ''} ${!realce || m ? '' : GRUPOS[realce].setores.includes(s) ? 'realce' : 'apaga'}" data-sala="${s}" style="${m ? '' : `--g:${GRUPOS[grupoDe(s)].cor};`}left:${pc(x, c.l)};top:${pc(y, c.a)};width:${pc(w, c.l)};height:${pc(h, c.a)}" aria-label="${m ? nome : SETORES[s].nome}${m ? '' : ', ' + GRUPOS[grupoDe(s)].nome}${e ? ': ' + ESTADOS[e][1] : ''}">${e === 'nao' ? `<i class="luz">${ic('proibido')}</i>` : ''}<span class="placa ${e}"><b>${nome}</b><span>${at ? ic(ESTADOS[e][0]) + ESTADOS[e][1] : SEGUNDA[s]}</span></span></button>`
  }).join('')
  palco.innerHTML = `${troca()}<div class="planta"><div><nav class="grupos" aria-label="Categorias dos setores">${Object.entries(GRUPOS).map(([k, g]) => `<button data-realce="${k}" aria-pressed="${realce === k}" style="--g:${g.cor}"><i></i>${g.curto}</button>`).join('')}</nav><div class="chao">${cena('planta', T)}${fios()}${placas}</div></div><div class="lado">${proximo(n)}</div></div>`
  const ch = $('.chao'); ajustar(ch); observa.observe(ch); vivas(ch, T)
}
// Fios da troca: saem de quem mudou e chegam a quem precisa revisar.
function fios() {
  const c = cenas.planta, L = P.simulado ? treino.fios() : ORDEM.flatMap((s) => pendentes(P, V, s)).map((t) => [t.de, t.para])
  if (!L.length) return ''
  const meio = (s) => { const [x, y, w, h] = c.areas[s]; return [x + w / 2, y + h * 0.56] }
  return `<svg class="fios" viewBox="0 0 ${c.l} ${c.a}" aria-hidden="true">${L.slice(0, 9).map(([a, b], i) => {
    const [x0, y0] = meio(a), [x1, y1] = meio(b), k = 0.16 * (i % 2 ? 1 : -1), mx = (x0 + x1) / 2 + (y1 - y0) * k, my = (y0 + y1) / 2 - (x1 - x0) * k, d = `M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`
    return `<path d="${d}"/>${parado() ? `<circle r="12" cx="${x1}" cy="${y1}"/>` : `<circle r="12"><animateMotion dur="${2.2 + (i % 3) * 0.4}s" repeatCount="indefinite" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .3 1"/></circle>`}`
  }).join('')}</svg>`
}
const anel = (n) => { const c = 2 * Math.PI * 20; return `<div class="anel"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><circle cx="24" cy="24" r="20" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - n.dia / (n.total || 1))}"/></svg><div><h3>${n.dia} de ${n.total} setores em dia</h3><p>${n.revisar.length ? plural(n.revisar.length, 'sala precisa revisar', 'salas precisam revisar') : 'Nenhuma revisão pendente nesta versão.'}${n.nao.length ? `<br>${n.nao.length === 1 ? 'Não se aplica' : 'Não se aplicam'}: ${n.nao.map((s) => SETORES[s].nome).join(', ')}.` : ''}</p></div></div>` }
const porque = (ts) => ts.map((t) => `${SETORES[t.de].nome} mudou ${plural(t.arquivos.length, 'arquivo', 'arquivos')}`)
function proximo(n) {
  if (P.simulado) return treino.cartao()
  const lista = n.revisar.map((s) => `<li><button data-sala="${s}"><span class="quad revisar">${ic('alerta')}</span><span class="tx"><b>${SETORES[s].nome}</b><small>${esc(porque(pendentes(P, V, s)).join(' · '))}</small></span></button></li>`).join('')
  const meus = pedidos.filter((q) => q.projeto === P.id)
  return `<section class="cartao"><h2>${esc(P.nome)}</h2><p>${esc(P.frase || P.classe + ' ' + P.fase.toLowerCase())}</p><div class="versao" style="margin:12px 0">${versoes()}</div>${anel(n)}${lista ? `<ul class="linhas">${lista}</ul>` : ''}</section>
  ${meus.length ? `<section class="cartao"><h3>Evoluções pedidas</h3><ul class="linhas">${meus.map((q) => `<li><button data-sala="${q.setor}" data-aba="evoluir"><span class="quad">${ic('ideia')}</span><span class="tx"><b>${SETORES[q.setor].nome}</b><small>${situacao(q)} · ${esc(q.texto.slice(0, 70))}</small></span></button></li>`).join('')}</ul></section>` : ''}
  <section class="cartao"><h3>Como funciona</h3><p>Todas as salas trabalham ao mesmo tempo. Toque numa sala para ver o material dela nesta versão. Os fios mostram quem mudou algo e quem precisa revisar.</p><div class="acoes"><button class="bt" data-a="treinar">${ic('play')}Fazer o treino</button><button class="bt" data-a="ajustes">Ajustes</button></div></section>`
}
const versoes = () => P.versoes.map((v) => `<button class="tag ${v === V ? 'mudou' : ''}" data-versao="${v.id}" style="min-height:44px;padding:0 14px" aria-pressed="${v === V}">${v === V ? ic('certo') : ''}${esc(nomeVersao(P, v))}</button>`).join('')

// ---------- sala ----------
const PONTOS = {
  planejamento: { ferramenta: [720, 690], caderno: [250, 590] }, gamedesign: { ferramenta: [720, 650], caderno: [290, 770] }, programacao: { ferramenta: [930, 640], caderno: [330, 680] },
  arte: { ferramenta: [980, 700], caderno: [770, 300] }, personagens: { modelo: [850, 440], ferramenta: [470, 590], caderno: [200, 700] }, cenarios: { modelo: [800, 470], ferramenta: [560, 660], caderno: [190, 790] },
  narrativa: { ferramenta: [600, 660], caderno: [930, 440] }, mesa: { ferramenta: 'principal', caderno: [585, 250] }, audio: { ferramenta: [900, 690], caderno: [240, 640] },
  interface: { ferramenta: [960, 720], caderno: [840, 330] }, testes: { ferramenta: 'principal', caderno: [1020, 790] }, distribuicao: { ferramenta: [980, 730], caderno: [200, 830] },
}
const meioQ = (q) => [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2 + 42]
function desenharSala() {
  const T = materialDe(), c = cenas[sala], i = PLANTA.indexOf(sala), pt = { material: 'principal', ...PONTOS[sala] }
  const nomes = { material: ['imagem', 'Material'], modelo: ['cubo', sala === 'cenarios' ? 'Maquete' : 'Modelo'], ferramenta: ['ferramenta', sala === 'testes' ? 'Jogar' : sala === 'mesa' ? 'Projetos' : 'Ferramenta'], caderno: ['livro', sala === 'mesa' ? 'Biblioteca' : 'Caderno'] }
  if (sala === 'mesa' || sala === 'testes') delete pt.material
  if (P.simulado) for (const k of ['material', 'modelo', 'caderno', 'ferramenta']) if (!(k === 'ferramenta' && ['mesa', 'testes'].includes(sala))) delete pt[k]
  const semUso = !P.simulado && sala !== 'mesa' && usa(P, V, sala) === 'nao'
  if (semUso) for (const k in pt) delete pt[k]
  if (pt.modelo && !V.setores?.[sala].some((a) => a.tipo === 'modelo')) delete pt.modelo
  const pontos = Object.entries(pt).map(([k, v]) => { const xy = typeof v === 'string' ? meioQ(c.quadros[v]) : v; return `<button class="ponto" data-ponto="${k}" data-xy="${xy.map(Math.round)}"><span>${ic(nomes[k][0])}${nomes[k][1]}</span></button>` }).join('')
  palco.innerHTML = `<section class="sala"><div class="vista ${semUso ? 'nao' : ''}">${cena(sala, T)}${semUso ? `<div class="apagada">${ic('proibido')}<b>Não se aplica</b><span>${esc(P.nome)} não usa ${esc(SETORES[sala].nome)}</span></div>` : ''}<button class="setas ant" data-sala="${PLANTA[(i + 11) % 12]}" aria-label="Sala anterior">${ic('volta')}</button><button class="setas prox" data-sala="${PLANTA[(i + 1) % 12]}" aria-label="Próxima sala">${ic('volta')}</button>${pontos}</div><div class="painel"></div></section>`
  const vi = $('.vista'); ajustar(vi); observa.observe(vi); vivas(vi, T); deslizar(vi)
  corpo()
}
function deslizar(el) {
  let x0, y0
  el.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY })
  const fim = (e) => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { el._andou = Date.now(); ir(PLANTA[(PLANTA.indexOf(sala) + (dx < 0 ? 1 : 11)) % 12], true) } }
  el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', () => (x0 = null))
}
const Q = (s) => SETORES[s].nome
const etiquetaGrupo = (s) => `<button class="tag grupo" data-painel="${s}" style="--g:${GRUPOS[grupoDe(s)].cor}"><i></i>${GRUPOS[grupoDe(s)].nome} · ver em todos</button>`
const marcarFora = () => `<button class="bt" data-a="sem-uso">${ic('proibido')}Não se aplica a este projeto</button>`
function corpo() {
  const el = $('.painel')
  if (sala === 'mesa') return (el.innerHTML = mesa())
  const S = SETORES[sala], e = estado(P, V, sala)
  const cab = `<h1>${S.nome}</h1><p class="sub">${esc(P.classe === 'Aplicativo' && S.app ? S.app : S.cuida)}</p>`
  if (P.simulado) { el.innerHTML = cab + treino.sala(sala); treino.ligar(el); return }
  const pend = pendentes(P, V, sala)
  const pedido = pend.length ? `<div class="pedido"><h3 style="margin:0">Precisa revisar</h3><p>${esc(porque(pend).join('. '))}, e ${esc(Q(sala))} não mudou junto.</p><div class="acoes" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"><button class="bt" data-a="ver-pedido">Ver o que mudou</button><button class="bt e" data-a="conferi">${ic('certo')}Já conferi</button></div></div>` : ''
  if (e === 'nao' && aba !== 'evoluir') { el.innerHTML = `${cab}<div class="versao">${etiqueta(e)}${etiquetaGrupo(sala)}</div>${material()}`; return }
  const abas = [['material', 'Material'], ['mudancas', 'Mudanças'], ['evoluir', 'Evoluir'], ['caderno', 'Caderno']]
  el.innerHTML = `${cab}<div class="versao">${etiqueta(e)}${etiquetaGrupo(sala)}<span class="tag">${esc(P.nome)}</span><span class="tag">${esc(nomeVersao(P, V))}</span></div>${pedido}<div class="abas" role="tablist">${abas.map(([k, n]) => `<button role="tab" aria-selected="${k === aba}" data-aba="${k}">${n}</button>`).join('')}</div><div role="tabpanel">${{ material: material, mudancas: mudancas, evoluir: evoluir, caderno: caderno }[aba]()}</div>`
  if (aba === 'evoluir') $('textarea', el)?.addEventListener('input', previa)
}
const ICO = { imagem: 'imagem', som: 'som', modelo: 'cubo', texto: 'texto', codigo: 'codigo' }
const LIM = 60
let lista = []
const guarda = (a) => lista.push(a) - 1
const tamanho = (t) => (t > 1e6 ? (t / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(t / 1024)) + ' KB')
function arquivos(as) {
  const icone = (a) => (/ic(on|one)|touch/i.test(a.rel) ? 1 : 0), im = as.filter((a) => a.tipo === 'imagem' && a.st !== 'removed').sort((a, b) => icone(a) - icone(b)), ou = as.filter((a) => !im.includes(a)).sort((a, b) => (sala === 'audio' ? (b.tipo === 'som') - (a.tipo === 'som') : 0))
  return `${im.length ? `<div class="grade">${im.slice(0, LIM).map((a) => `<button data-arq="${guarda(a)}" aria-label="Abrir ${esc(a.rel)}">${a.tam < 1.6e6 ? `<img loading="lazy" src="${esc(url(a))}" alt="">` : ic('imagem')}<em>${esc(a.rel.split('/').pop())}</em>${a.st ? `<i>${a.st === 'added' ? 'novo' : 'mudou'}</i>` : ''}</button>`).join('')}</div>` : ''}${ou.length ? `<ul class="linhas">${ou.slice(0, LIM).map((a) => `<li><button data-${a.tipo === 'som' ? 'som' : 'arq'}="${guarda(a)}" ${a.st === 'removed' ? 'disabled' : ''}><span class="quad">${ic(ICO[a.tipo])}</span><span class="tx"><b>${esc(a.rel.split('/').pop())}</b><small>${a.st === 'removed' ? 'retirado nesta versão' : (a.st === 'added' ? 'novo · ' : a.st ? 'mudou · ' : '') + tamanho(a.tam || 0)}</small></span></button></li>`).join('')}</ul>` : ''}${as.length > LIM * 2 || im.length > LIM || ou.length > LIM ? `<p class="sub">São ${as.length} arquivos. Aqui aparecem os primeiros. <a href="${GITHUB}/tree/${V.sha}/${esc(P.pasta)}" target="_blank" rel="noopener">Ver todos no GitHub</a></p>` : ''}`
}
function material() {
  lista = []
  const S = SETORES[sala], as = [...V.setores[sala]].sort((a, b) => (b.st ? 1 : 0) - (a.st ? 1 : 0)), tr = trechos(P, sala), u = usa(P, V, sala)
  if (u === 'nao') return `<div class="calmo" style="margin-top:14px"><b>${esc(S.nome)} não faz parte deste projeto.</b><br>${esc(motivo(P, sala))} Não conta como pendência.<div style="margin-top:12px">${P.fora?.includes(sala) ? `<button class="bt" data-a="com-uso">${ic('girar')}Voltar a usar este setor</button>` : `<button class="bt" data-aba="evoluir">${ic('ideia')}Pedir para incluir</button>`}</div></div>`
  let h = ''
  if (sala === 'testes' && V.jogar) h += `<button class="bt v largo" data-a="jogar" style="margin-bottom:14px">${ic('play')}${P.classe === 'Jogo' ? 'Jogar' : 'Abrir'} ${V.pr ? 'a versão em trabalho' : 'esta versão'}</button>`
  if (as.length) h += arquivos(as)
  else if (u === 'falta' && P.publicado) h += `<div class="calmo"><b>Não há arquivo separado de ${esc(S.nome)}.</b><br>Neste projeto, esse conteúdo pode estar dentro do código, que fica em Programação.<div class="acoes"><button class="bt" data-aba="evoluir">${ic('ideia')}Pedir uma evolução</button>${marcarFora()}</div></div>`
  else h += `<div class="calmo"><b>Ainda não há arquivo de ${esc(S.nome)}.</b><br>Ponto de partida: ${esc(S.comecar)}<div class="acoes"><button class="bt" data-aba="evoluir">${ic('ideia')}Pedir a primeira versão</button>${u === 'falta' ? marcarFora() : ''}</div></div>`
  if (tr.length) h += tr.map(([k, t]) => `<h3>${esc(k)} <span class="sub" style="font-weight:500">· da ficha ${P.issue ? '#' + P.issue.n : ''}</span></h3><div class="md dobra" data-dobra>${marcar(t)}</div><button class="bt" data-a="abrir-dobra" style="margin-top:6px">Ler tudo</button>`).join('')
  return h
}
function mudancas() {
  lista = []
  if (!V.pr) {
    const outra = P.versoes.find((v) => v.pr)
    return `<div class="calmo">Esta é a versão ${esc(nomeVersao(P, V).toLowerCase())}. ${outra ? 'Existe uma versão em trabalho.' : 'Não há versão em trabalho aberta.'}${outra ? `<div style="margin-top:12px"><button class="bt" data-versao="${outra.id}">Ver ${esc(nomeVersao(P, outra))}</button></div>` : ''}</div>`
  }
  const m = V.mudou[sala], av = SETORES[sala].afeta.filter((s) => usa(P, V, s) !== 'nao')
  return `<p class="sub"><b>${esc(V.titulo)}</b><br>Atualizada ${quando(V.atualizado)}.${V.fora ? ' O estudo está na pasta de uma ferramenta.' : ''} <a href="${GITHUB}/pull/${V.pr}" target="_blank" rel="noopener">Abrir PR ${V.pr}</a></p>
  ${m.length ? `<h3>${plural(m.length, 'arquivo', 'arquivos')} de ${esc(Q(sala))}</h3>${arquivos(m)}<h3>Quem recebe o aviso</h3>${av.map((s) => { const t = V.trocas.find((x) => x.de === sala && x.para === s); return `<div class="calmo"><b>${Q(s)}</b> · ${!t ? 'ainda não usa este material' : t.junto ? 'mudou junto nesta versão' : conferidos[P.id + '|' + s] === V.sha ? 'conferido por você' : 'precisa revisar'}</div>` }).join('')}` : `<div class="calmo" style="margin-top:14px"><b>${esc(Q(sala))}</b> não mudou nesta versão. Continua valendo o material anterior.</div>`}`
}
function caderno() {
  const S = SETORES[sala], est = [...S.ferramentas]
  if (S.lab3d) { const l = projetos.find((p) => p.id === 'laboratorio-de-avatares-3d'); if (l?.versoes[0].jogar) est.push([`Laboratório de Avatares 3D · ${l.publicado ? 'publicado' : nomeVersao(l, l.versoes[0]).toLowerCase()}`, l.versoes[0].jogar]) }
  return `<h3 style="margin-top:0">Caderno do setor</h3><ul class="linhas">${S.caderno.map(([n, p]) => `<li><button data-guia="${p}"><span class="quad">${ic('livro')}</span><span class="tx"><b>${n}</b><small>Vale para todos os projetos</small></span></button></li>`).join('')}</ul>
  <h3>Ferramentas</h3><ul class="linhas">${est.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener"><span class="quad">${ic('ferramenta')}</span><span class="tx"><b>${n}</b><small>Abre em outra aba</small></span>${ic('fora')}</a></li>`).join('')}${S.breve.map((n) => `<li><button disabled style="opacity:.6"><span class="quad">${ic('ferramenta')}</span><span class="tx"><b>${n}</b><small>Em breve</small></span></button></li>`).join('')}</ul>`
}
const situacao = (q) => { const p = projetos.find((x) => x.id === q.projeto), v = p?.versoes[0]; return q.estado === 'enviado' ? (v && v.sha !== q.sha ? 'pronto para testar' : p?.prs.length ? 'em produção' : 'enviado') : 'texto preparado' }
function evoluir() {
  const af = SETORES[sala].afeta.filter((s) => usa(P, V, s) !== 'nao'), meus = pedidos.filter((q) => q.projeto === P.id && q.setor === sala)
  return `${meus.map((q) => `<div class="calmo" style="margin-bottom:8px"><span class="tag mudou">${situacao(q)}</span><p style="margin-top:6px">${esc(q.texto)}</p></div>`).join('')}
  <label for="ev"><h3 style="margin-top:0">O que deve mudar em ${esc(Q(sala))}?</h3></label><textarea id="ev" placeholder="Exemplo: ${esc({ audio: 'o som da chave precisa ser mais grave', cenarios: 'o começo precisa de um obstáculo mais fácil', personagens: 'a virada precisa ser mais suave', arte: 'as cores precisam de mais contraste' }[sala] || 'descreva o que você viu e como quer que fique')}">${esc(ler('rascunho/' + P.id + '|' + sala, ''))}</textarea>
  <h3>Quem recebe junto</h3><p class="sub">${af.length ? `${af.map((s) => `<b>${Q(s)}</b>`).join(', ')} ${af.length === 1 ? 'responde' : 'respondem'}: ajustei, não me afeta ou tenho uma ideia melhor.` : 'Nenhum outro setor usa este material.'}</p>
  <div class="acoes" style="display:grid;gap:8px;margin-top:14px"><button class="bt v largo" data-a="preparar">Preparar o texto</button></div><p class="sub" style="margin-top:10px">Nada é enviado sozinho. Você confere o texto e publica no GitHub.</p>`
}
const previa = (e) => guardar('rascunho/' + P.id + '|' + sala, e.target.value)
function preparar() {
  const t = $('#ev').value.trim()
  if (!t) { avisar('Escreva primeiro o que deve mudar.'); return $('#ev').focus() }
  const af = SETORES[sala].afeta.filter((s) => usa(P, V, s) !== 'nao'), s = sala, alvo = V.pr ? `${GITHUB}/pull/${V.pr}` : P.issue ? `${GITHUB}/issues/${P.issue.n}` : `${GITHUB}/issues/new`
  const txt = `**Evolução em ${Q(s)} · ${P.nome}**\n\nVersão analisada: ${nomeVersao(P, V)}${V.sha ? ` (\`${V.sha.slice(0, 7)}\`)` : ''}\n\n${t}\n${af.length ? `\nSetores que recebem o aviso: ${af.map(Q).join(', ')}. Na entrega, dizer em uma linha por setor se foi ajustado, se não afeta ou se há uma ideia melhor.\n` : ''}\nA versão publicada só muda com o aceite do Tales.`
  folha('Confira antes de enviar', `<textarea id="pronto" style="min-height:260px">${esc(txt)}</textarea><div style="display:grid;gap:8px;margin-top:12px"><button class="bt e largo" data-a="copiar">${ic('copiar')}Copiar o texto</button><a class="bt largo" href="${alvo}" target="_blank" rel="noopener">${ic('fora')}Abrir ${V.pr ? 'o PR ' + V.pr : P.issue ? 'a issue #' + P.issue.n : 'uma issue nova'}</a><button class="bt v largo" data-a="enviei">${ic('certo')}Já enviei</button></div><p class="sub" style="margin-top:10px;color:var(--c)">O texto não chama nenhuma IA. Depois de publicar, você decide quem produz.</p>`)
  camada._pedido = { projeto: P.id, setor: s, texto: t, sha: projetos.find((p) => p.id === P.id).versoes[0].sha, data: new Date().toISOString() }
}

// ---------- mesa ----------
function cartoes(filtro = '') {
  const f = chave(filtro), L = [TREINO, ...projetos].filter((p) => !f || chave(p.nome).includes(f))
  return L.map((p) => { const n = p.simulado ? null : conta(p, p.versoes[0]); return `<li><button data-projeto="${p.id}">${mini(p, 'quad')}<span class="tx"><b>${esc(p.nome)}</b><small>${p.simulado ? 'Simulação para aprender a decidir' : `${p.classe} · ${p.fase}${p.prs[0] ? ' · PR ' + p.prs[0].pr + ' aberto' : ''}`}</small></span>${n?.revisar.length && p.prs.length ? `<span class="tag revisar">${ic('alerta')}${n.revisar.length}</span>` : p === P || p.id === P.id ? ic('certo') : ''}</button></li>` }).join('') || '<li><p class="sub" style="padding:14px 0">Nenhum projeto com esse nome.</p></li>'
}
const seletor = () => `<input type="search" id="busca" placeholder="Buscar projeto" aria-label="Buscar projeto"><ul class="linhas" id="lista-projetos">${cartoes()}</ul><p class="sub" style="color:var(--c);margin-top:10px">Lido do GitHub ${quando(dados.lido)}. O número mostra quantas salas precisam revisar.</p>`
function mesa() {
  const n = conta(P, V)
  return `<h1>Mesa do projeto</h1><p class="sub">${esc(P.frase || 'A versão que você experimenta e a Biblioteca.')}</p>
  ${P.simulado ? treino.sala('mesa') : `<h3>Versão em análise</h3><div class="versao">${versoes()}</div><div style="margin:16px 0">${anel(n)}</div>${V.jogar ? `<button class="bt v largo" data-a="jogar">${ic('play')}${P.classe === 'Jogo' ? 'Jogar' : 'Abrir'} esta versão</button>` : '<div class="calmo">Ainda não há versão para abrir. As salas mostram a ideia e o que falta.</div>'}${P.publicado && P.prs.length ? `<p class="sub" style="margin-top:10px">A versão publicada só muda quando você aceitar o PR.</p>` : ''}`}
  <h3>Todos os projetos</h3>${seletor()}
  <h3>Biblioteca</h3><ul class="linhas">${[['Índice da Biblioteca', 'biblioteca/README.md'], ['Regras de trabalho', 'AGENTS.md'], ['Exemplos e modelos', 'biblioteca/EXEMPLOS.md']].map(([a, b]) => `<li><button data-guia="${b}"><span class="quad">${ic('livro')}</span><span class="tx"><b>${a}</b></span></button></li>`).join('')}</ul>`
}

// ---------- camadas ----------
let aoFechar = null, foco = null
function abrirCamada(html) { fecharCamada(); foco = document.activeElement; camada.innerHTML = html; document.body.style.overflow = 'hidden'; $('button', camada)?.focus({ preventScroll: true }) }
function fecharCamada() { aoFechar?.(); aoFechar = null; if (!camada.innerHTML) return; camada.innerHTML = ''; document.body.style.overflow = ''; foco?.isConnected && foco.focus({ preventScroll: true }) }
const folha = (t, h) => abrirCamada(`<div class="folha" data-fundo><div role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="cab"><h2>${esc(t)}</h2><button data-a="fechar" aria-label="Fechar">${ic('fechar')}</button></div>${h}</div></div>`)
const cheia = (t, sub, h, link) => abrirCamada(`<div class="tela-cheia" role="dialog" aria-modal="true" aria-label="${esc(t)}"><header><button data-a="fechar" aria-label="Fechar">${ic('volta')}</button><b>${esc(t)}<small>${esc(sub)}</small></b>${link ? `<a href="${esc(link)}" target="_blank" rel="noopener" aria-label="Abrir em outra aba">${ic('fora')}</a>` : ''}</header>${h}</div>`)
function avisar(t, bt) { avisos.innerHTML = `<div><span>${esc(t)}</span>${bt ? `<button data-a="${bt[1]}">${esc(bt[0])}</button>` : ''}</div>`; clearTimeout(avisar.t); if (!bt) avisar.t = setTimeout(() => (avisos.innerHTML = ''), 4200) }

async function exame(a) {
  const nome = a.rel.split('/').pop(), sub = `${P.nome} · ${nomeVersao(P, V)}`, no = a.sha ? `${GITHUB}/blob/${a.sha}/${a.p}` : null
  if (a.tipo === 'imagem') {
    const base = V.pr && a.st && a.st !== 'added' && P.main?.setores && ORDEM.flatMap((s) => P.main.setores[s]).find((x) => x.p === a.p)
    if (!base) return cheia(nome, sub, `<div class="exame"><img src="${esc(url(a))}" alt="${esc(nome)}"></div>`, no)
    cheia(nome, sub, `<div class="exame"><div class="comparar" style="--c:50%"><img src="${esc(url(a))}" alt="Depois"><img class="antes" src="${esc(url(base))}" alt="Antes"></div></div><div class="pe"><label for="cmp">Antes à esquerda, depois à direita</label><input id="cmp" type="range" value="50"></div>`, no)
    $('#cmp').oninput = (e) => $('.comparar').style.setProperty('--c', e.target.value + '%')
  } else if (a.tipo === 'modelo') {
    cheia(nome, sub, '<div class="exame claro"><p style="color:#33463f">Abrindo o modelo…</p></div><div class="pe"><p>Arraste para girar. Use dois dedos para aproximar.</p></div>', no)
    const cx = $('.exame')
    try { const m = await (await import('./modelo3d.js')).abrir(cx, url(a), parado()); if (!cx.isConnected) return m.fechar(); $('p', cx)?.remove(); aoFechar = m.fechar } catch { if (cx.isConnected) cx.innerHTML = '<p style="color:#33463f;padding:20px">O modelo não abriu neste aparelho.</p>' }
  } else {
    cheia(nome, sub, '<div class="leitura"><p>Abrindo…</p></div>', no)
    const cx = $('.leitura')
    if (/\.pdf$/i.test(a.p)) { cx.innerHTML = `<p>PDF abre no GitHub.</p><a class="bt" href="${no}" target="_blank" rel="noopener">Abrir</a>`; return }
    if (a.tam > 8e5) { cx.innerHTML = '<p>Este arquivo é grande demais para ler aqui. Use o botão no alto para abrir no GitHub.</p>'; return }
    try { const t = await lerTexto(a); if (cx.isConnected) cx.innerHTML = /\.md$/i.test(a.p) ? `<div class="md">${marcar(t)}</div>` : `<pre class="cod">${esc(t.slice(0, 60000))}</pre>` } catch { if (cx.isConnected) cx.innerHTML = '<p>Não deu para abrir agora. Confira a conexão e tente de novo.</p>' }
  }
}
let audio = null
function tocar(a, bt) {
  const parar = () => { audio?.pause(); audio = null; $$('.tocando').forEach((x) => { x.classList.remove('tocando'); x.innerHTML = ic('som') }) }
  const mesmo = audio?._u === url(a); parar(); if (mesmo) return
  audio = new Audio(url(a)); audio._u = url(a); const q = $('.quad', bt); q.classList.add('tocando'); q.innerHTML = ic('pausa')
  audio.onended = parar
  const erro = () => { parar(); avisar(/\.ogg$/i.test(a.p) ? 'Este iPhone pode não tocar arquivo OGG. No jogo o som funciona.' : 'O som não abriu.') }
  audio.onerror = erro; audio.play().catch((e) => e.name !== 'AbortError' && erro())
}
function jogar() {
  if (P.simulado) return treino.jogar()
  cheia(P.nome, nomeVersao(P, V), `<iframe src="${esc(V.jogar)}" title="${esc(P.nome)}" allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope"></iframe>`, V.jogar)
}

// ---------- leitura ao vivo ----------
function carregar(d) { dados = d; projetos = montar(d); for (const p of projetos) p.fora = fora[p.id] || [] }
function trocarDados() {
  const id = P.id, v = V.id, antes = P
  P = projetos.find((p) => p.id === id) || (antes.simulado ? TREINO : projetos[0]); V = P.versoes.find((x) => x.id === v) || P.versoes[0]
}
async function atualizar(forcar) {
  if (lendo) return; lendo = true
  if (forcar) avisar('Lendo o GitHub…')
  try {
    const d = await aoVivo(dados, forcar)
    if (d) {
      const antes = P.versoes[0].sha, era = P
      const novo = montar(d).find((p) => p.id === P.id)
      if (!era.simulado && novo && novo.versoes[0].sha !== antes && novo.versoes[0].pr) { espera = d; avisar(`Chegou uma versão nova de ${P.nome}.`, ['Ver agora', 'nova']) } else { carregar(d); trocarDados(); if (!camada.innerHTML && document.activeElement?.tagName !== 'TEXTAREA') desenhar(); if (forcar) avisar('Tudo atualizado.') }
    }
  } catch (e) { if (forcar) avisar(e.message || 'Sem conexão. Mostrando a última leitura.') }
  lendo = false
}

// ---------- toques ----------
const ACOES = {
  planta: () => (volta && sala ? irPainel(volta) : ir(null)),
  'sem-uso': () => { const s = sala; P.fora = fora[P.id] = [...new Set([...(P.fora || []), s])]; guardar('fora', fora); desenharSala(); avisar(`${Q(s)} saiu deste projeto, só neste aparelho.`) },
  'com-uso': () => { const s = sala; P.fora = fora[P.id] = P.fora.filter((x) => x !== s); guardar('fora', fora); desenharSala(); avisar(`${Q(s)} voltou para este projeto.`) },
  projetos: () => folha('Projetos do Estúdio', seletor()), jogar, fechar: () => fecharCamada(),
  treinar: () => { escolher(TREINO); fecharCamada(); ir(null) },
  conferi: () => { const s = sala; conferidos[P.id + '|' + s] = V.sha; guardar('conferidos', conferidos); const n = conta(P, V); desenharSala(); avisar(n.revisar.length ? `${Q(s)} em dia. ${plural(n.revisar.length, 'sala ainda precisa revisar', 'salas ainda precisam revisar')}.` : 'Todas as salas estão em dia nesta versão.') },
  'ver-pedido': () => { const de = pendentes(P, V, sala)[0].de; ir(de); aba = 'mudancas'; corpo() },
  'abrir-dobra': (b) => { b.previousElementSibling.classList.add('aberta'); b.remove() },
  preparar, copiar: async () => { const t = $('#pronto'); try { await navigator.clipboard.writeText(t.value) } catch { t.select(); document.execCommand('copy') } avisar('Texto copiado.') },
  enviei: () => { pedidos.push({ ...camada._pedido, estado: 'enviado' }); guardar('pedidos', pedidos); guardar('rascunho/' + P.id + '|' + sala, ''); fecharCamada(); corpo(); avisar('Anotado. A sala avisa quando chegar uma versão nova.') },
  nova: () => { avisos.innerHTML = ''; carregar(espera); espera = null; P = projetos.find((p) => p.id === P.id); V = P.versoes[0]; desenhar() },
  ajustes: () => folha('Ajustes', `<label style="display:flex;align-items:center;gap:12px;min-height:52px;font-weight:700"><input type="checkbox" id="quieto" ${ler('quieto', false) ? 'checked' : ''} style="width:24px;height:24px;accent-color:var(--e)">Reduzir movimento</label><button class="bt largo" data-a="reler">${ic('girar')}Ler o GitHub agora</button><h3 style="margin:18px 0 6px">De onde vêm as informações</h3><p style="color:var(--c)">O estúdio lê os arquivos, os pull requests e as fichas públicas do repositório. Ele nunca grava nada lá. O aviso “precisa revisar” é um cálculo: um setor mudou e o vizinho que usa o material não mudou junto. O que você marcou como conferido e os textos preparados ficam só neste aparelho.</p><p style="color:var(--c);margin-top:10px">Os especialistas se mexem para ilustrar cada sala. Eles não indicam que há uma IA trabalhando naquele momento.</p><p style="color:var(--c);margin-top:10px">Última leitura: ${quando(dados.lido)}.</p>`),
  reler: () => { fecharCamada(); atualizar(true) },
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a],[data-sala],[data-aba],[data-ponto],[data-arq],[data-som],[data-guia],[data-projeto],[data-versao],[data-painel],[data-abre],[data-realce]')
  if (!b) { if (e.target.matches('[data-fundo]')) fecharCamada(); return }
  const vi = b.closest('.vista'); if (vi?._andou && Date.now() - vi._andou < 400) return
  const d = b.dataset
  if (d.a) return ACOES[d.a]?.(b)
  if (d.versao) { V = P.versoes.find((v) => v.id === d.versao); return desenhar() }
  if (d.projeto) { escolher([TREINO, ...projetos].find((p) => p.id === d.projeto)); fecharCamada(); return ir(null) }
  if (d.painel) return irPainel(d.painel)
  if (d.realce) { realce = realce === d.realce ? null : d.realce; return desenharPlanta() }
  if (d.abre) { const [id, s] = d.abre.split('/'), de = quadro; escolher(projetos.find((p) => p.id === id)); ir(s); volta = de; return desenhar() }
  if (d.sala) {
    const alvo = d.aba, chao = $('.chao')
    const vai = () => { ir(d.sala, !!sala); if (alvo) { aba = alvo; corpo() } }
    if (chao && b.classList.contains('sala-b') && !parado()) { const [x, y, w, h] = cenas.planta.areas[d.sala], c = cenas.planta; chao.style.transformOrigin = `${((x + w / 2) / c.l) * 100}% ${((y + h / 2) / c.a) * 100}%`; chao.style.transform = 'scale(2.7)'; chao.style.opacity = 0; return setTimeout(vai, 380) }
    return vai()
  }
  if (d.aba) { aba = d.aba; return corpo() }
  if (d.arq) return exame(lista[+d.arq])
  if (d.som) return tocar(lista[+d.som], b)
  if (d.guia) return exame({ rel: d.guia, p: d.guia, sha: dados.main.sha, tipo: 'texto', tam: 0 })
  if (d.ponto) return ponto(d.ponto)
})
function ponto(k) {
  const desce = () => $('.painel').scrollIntoView({ behavior: parado() ? 'auto' : 'smooth', block: 'start' })
  if (sala === 'mesa') return k === 'ferramenta' ? ACOES.projetos() : exame({ rel: 'biblioteca/README.md', p: 'biblioteca/README.md', sha: dados.main.sha, tipo: 'texto', tam: 0 })
  if (k === 'ferramenta' && sala === 'testes') return P.simulado || V.jogar ? jogar() : avisar('Ainda não há versão para jogar.')
  if (k === 'modelo') return exame([...V.setores[sala]].filter((a) => a.tipo === 'modelo').sort((a, b) => (b.st ? 1 : 0) - (a.st ? 1 : 0) || a.tam - b.tam)[0])
  aba = k === 'material' ? 'material' : 'caderno'; corpo()
  const a = k === 'material' && [...V.setores[sala]].find((x) => x.tipo === 'imagem')
  a ? exame(a) : desce()
}
document.addEventListener('input', (e) => { if (e.target.id === 'busca') e.target.nextElementSibling.innerHTML = cartoes(e.target.value) })
document.addEventListener('change', (e) => { if (e.target.id === 'quieto') { guardar('quieto', e.target.checked); desenhar() } })
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') return camada.innerHTML ? fecharCamada() : sala ? ACOES.planta() : quadro && ir(null)
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || camada.innerHTML || !sala) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') ir(PLANTA[(PLANTA.indexOf(sala) + (e.key === 'ArrowRight' ? 1 : 11)) % 12], true)
})
largo.addEventListener('change', () => quadro && desenhar())
document.addEventListener('visibilitychange', () => { if (document.hidden) audio?.pause(); else atualizar() })

treino.iniciar({ cheia, avisar, desenhar: () => desenhar(), ir, fechar: fecharCamada, parado, ler, guardar, prender: (f) => (aoFechar = f), sala: () => sala })
try {
  ;[cenas, dados] = await Promise.all([fetch('dados/cenas.json').then((r) => r.json()), copia()])
  carregar(dados)
  const u = ler('ultimo'), recente = projetos.filter((p) => p.prs.length && p.pasta && p.classe !== 'Ferramenta').sort((a, b) => (a.prs[0].atualizado < b.prs[0].atualizado ? 1 : -1))[0]
  lerRota()
  if (!P) escolher([TREINO, ...projetos].find((p) => p.id === u) || recente || projetos[0])
  desenhar()
  if (!ler('visto')) { guardar('visto', 1); folha('Bem-vindo ao Estúdio', `<p style="color:var(--c)">Você dirige onze setores que trabalham ao mesmo tempo. Escolha um projeto, entre numa sala e veja o material de verdade na versão atual.</p><ul class="linhas"><li><button data-a="treinar"><span class="quad revisar">${ic('play')}</span><span class="tx"><b>Fazer o treino</b><small>Jogue, decida entre duas saídas e sinta a diferença. Cerca de 2 minutos.</small></span></button></li><li><button data-a="projetos"><span class="quad">${ic('mesa')}</span><span class="tx"><b>Escolher um projeto</b><small>${projetos.length} projetos do Estúdio, na versão mais recente</small></span></button></li></ul>`) }
  atualizar()
} catch (e) { console.error(e); palco.innerHTML = '<p class="abrindo">O estúdio não abriu. Confira a conexão e recarregue a página.</p>' }
