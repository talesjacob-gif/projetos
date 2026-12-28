import { icons } from './arte/icones.js'
import { git, site, repo, checkUpdates, textCut } from './catalogo.js'
import { rooms, sectors, byKey, material, editor, lab, guideUrl } from './salas.js'
import { trial, drawTrial, perform } from './ensaio.js'

const root = document.querySelector('#shell'),
  dialog = document.querySelector('#sheet')
const $ = (s) => document.querySelector(s)
const esc = (v) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const icon = (id, size = 19) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id] || icons.Info}</svg>`
const btn = (a, label, cl = 'btn', hint = '') =>
  `<button type="button" class="${cl}" data-a="${esc(a)}" ${hint ? 'aria-label="' + esc(hint) + '" title="' + esc(hint) + '"' : ''}>${label}</button>`
const out = (url, label, cl = 'btn') =>
  `<a href="${esc(url)}" class="${cl}" target="_blank" rel="noopener noreferrer">${label}${icon('ArrowUpRight', 16)}</a>`
const tag = (s, cl = '') => `<span class="tag ${cl}">${s}</span>`
const line = (id, sub, name, extra = '') =>
  `${icon(id, 21)}<span class="grow"><strong>${name}</strong>${sub ? '<small>' + sub + '</small>' : ''}</span>${extra || icon('ChevronRight', 16)}`
const row = (action, id, name, sub = '', extra = '') => btn(action, line(id, sub, name, extra), 'row')
const key = 'tales.projetos.prototipoB.4'
function read(k = key) {
  try {
    return JSON.parse(localStorage.getItem(k))
  } catch {
    return null
  }
}
let noSave = false
function save(k = key, v = state) {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    noSave = true
  }
}
let state = read() || {
  id: 99,
  projects: {},
  books: {},
  quiet: matchMedia('(prefers-reduced-motion: reduce)').matches,
}
let base = await fetch('./acervo.json')
  .then((r) => r.json())
  .catch(() => null)
if (!base) {
  root.innerHTML = '<div class="splash">Acervo indisponível. Reabra com conexão.</div>'
  throw Error('Sem acervo')
}
let data = read(key + '.data') || base,
  upcoming,
  checking = false,
  notice = '',
  page = 'map',
  room = '',
  p,
  pr,
  s,
  ver,
  experiment
let timer,
  playback,
  thruster,
  utter,
  backTo,
  overlay,
  selected = 'Todos',
  query = '',
  detail = 'material'
function toast(t) {
  clearTimeout(timer)
  ;(dialog.open ? dialog : document.body).append($('#toast'))
  $('#toast').textContent = t
  $('#toast').className = 'show'
  timer = setTimeout(() => ($('#toast').className = ''), 2900)
}
function select() {
  p = data.projects.find((v) => v.id === state.id) || data.projects[0]
  s = state.projects[p.id] ??= { sessions: {}, log: [] }
  pr = p.prs.find((a) => a.sha === s.pick) || (s.pick === 'base' && p.rev ? null : p.prs[0])
  ver = pr?.sha || p.rev || p.updated || 'pedido'
  experiment = s.sessions[ver] ??= { choice: 0, answers: {}, tests: [], seen: {}, revision: 0 }
}
select()
const short = (x) => esc(x?.slice(0, 7))
const typeIcon = (type) => (type === 'Jogo' ? 'Gamepad2' : type === 'Aplicativo' ? 'Smartphone' : 'Boxes')
const version = (v = p, a = pr) =>
  a ? 'PR #' + a.n + ' · ' + short(a.sha) : v.stage + (v.rev ? ' · ' + short(v.rev) : '')
const pic = (v) =>
  v.cover
    ? `<img class="cover" alt="" src="${esc(v.cover)}">`
    : `<span class="cover placeholder">${icon(typeIcon(v.type), 23)}</span>`
const baseUrl = () =>
  p.id === 143 ? lab : p.path === 'self' ? './index.html' : p.path != null ? site + p.path : null
const workUrl = () =>
  pr?.run
    ? 'https://rawcdn.githack.com/' + repo + '/' + pr.sha + '/' + pr.run
    : pr && p.demo?.pr === pr.n
      ? site + p.demo.path
      : !pr
        ? baseUrl()
        : null
const prLink = (a) => git + '/pull/' + a.n
const issue = () => git + '/issues/' + p.id
const file = (path = '', folder = false) =>
  git + '/' + (folder ? 'tree' : 'blob') + '/' + (pr?.sha || p.rev || 'main') + '/' + (p.dir || '') + path
const m = (k) => material(p, k, pr)
function messages(k) {
  const t = trial(p),
    ans = experiment.answers[k],
    result = []
  if (m(k).na) return result
  if (m(k).review)
    result.push({ kind: 'pr', from: 'PR #' + pr.n, text: m(k).delta, answered: experiment.seen[k] })
  if (experiment.choice && t.options[experiment.choice - 1].to.includes(k))
    result.push({
      kind: 'sim',
      from: byKey[t.options[experiment.choice - 1].from].name,
      text: t.options[experiment.choice - 1].change,
      answered: ans,
    })
  return result
}
const pending = (k) => messages(k).filter((v) => !v.answered).length
const total = () => sectors.filter((r) => pending(r.id)).length
function nav() {
  return `<nav aria-label="Navegação principal">${[
    ['map', 'House', 'Planta'],
    ['mesa', 'Armchair', 'Mesa'],
    ['trocas', 'ArrowLeftRight', 'Trocas'],
    ['library', 'BookOpen', 'Biblioteca'],
  ]
    .map(([a, i, l]) =>
      btn(
        a,
        icon(i, 21) + l + (a === 'trocas' && total() ? '<b>' + total() + '</b>' : ''),
        'navitem ' + (page === a && !dialog.open ? 'on' : ''),
      ),
    )
    .join('')}</nav>`
}
function top() {
  return `<header><div class="brand">${btn('map', '<img alt="" src="icone/icone-180.png"><span>Estúdio de Projetos</span>', 'home', 'Planta do estúdio')}<span>PROTÓTIPO B</span></div>
 ${btn('projects', pic(p) + '<span class="grow"><strong>' + esc(p.name) + '</strong><small>' + version() + (p.prs.length && !pr ? ' · revisão aberta' : '') + '</small></span>' + icon('ChevronsUpDown', 18), 'select', 'Trocar projeto · ' + p.name)}
 ${btn('settings', icon('Settings2', 22) + (upcoming ? '<i class="dot"></i>' : ''), 'round', 'Configurações e atualização')}</header>`
}
function hero(r) {
  const pas = p.id === 86 && r.id === 'elenco'
  const style = `--sx:${(r.i % 3) * 50}%;--sy:${(Math.floor(r.i / 3) * 100) / 3}%`
  const target = r.id === 'mesa' ? 'projects' : 'tools'
  const action =
    r.id === 'mesa'
      ? 'Escolher projeto'
      : r.soon
        ? 'Recursos do setor'
        : r.id === 'elenco'
          ? is3D()
            ? 'Laboratório 3D'
            : 'Estúdio de Personagens'
          : r.tool
  return `<div class="hero ${pas ? 'pas' : ''}" style="${style}"><div class="scene"></div>
 ${pas ? out(editor, '<span class="sr">Entrar no Estúdio de Personagens</span>', 'monitor') : ''}
 <div class="hot">${btn(target, icon(r.id === 'mesa' ? 'LayoutGrid' : 'Monitor', 17) + esc(action) + icon('ChevronRight', 16), 'hotspot')}</div></div>`
}
function overview() {
  const a = trial(p).options[experiment.choice - 1],
    flow = experiment.choice && a.from === 'regras' && a.to.includes('mundo') && !m('mundo').na
  return `<div class="map" aria-label="Planta do estúdio"><img src="arte/planta.webp" alt="" draggable="false">
 ${rooms
   .map((r) => {
     const k = r.id,
       desk = k === 'mesa',
       review = pending(k),
       na = m(k).na
     const word = na ? 'Não se aplica' : desk ? 'Projetos' : r.soon ? 'Em breve' : r.tool
     const cls = desk ? 'desk' : review ? 'attention' : na ? 'na' : ''
     return `<button class="door ${cls}" style="--col:${r.i % 3};--top:${[0, 21.8, 44.8, 67.5][Math.floor(r.i / 3)]}%;--height:${[21.8, 23, 22.7, 27][Math.floor(r.i / 3)]}%" data-a="${desk ? 'mesa' : 'room:' + k}" aria-label="${r.name} · ${word}${review ? ' · Precisa revisar' : ''}">
   ${review ? `<b class="signal">${icon('TriangleAlert', 13)}Revisar</b>` : ''}
   <span class="plate"><strong>${r.name}</strong><small>${word}</small></span></button>`
   })
   .join('')}
 ${flow ? `<svg class="path" viewBox="0 0 300 400" aria-hidden="true"><path d="M178 52Q198 49 199 69T222 102L246 112" stroke="#06231c" stroke-width="5" fill="none"/><path d="M178 52Q198 49 199 69T222 102L246 112" stroke="#3ee6a8" stroke-width="2" stroke-dasharray="5 3" fill="none"/><path d="M237 115L251 114L243 104" fill="#3ee6a8"/></svg>${btn('trocas', icon('Send', 15), 'mail', 'Pedido simulado para Cenários')}` : ''}
 </div>`
}
function testCard() {
  const t = trial(p),
    a = t.options[experiment.choice - 1]
  return btn(
    'trial',
    `<span class="testicon">${icon('FlaskConical', 22)}</span><span class="grow"><small>SIMULAÇÃO LOCAL</small><strong>${a ? a.label : t.name}</strong></span><span class="go">${a ? 'Retestar' : 'Testar'}${icon('Play', 15)}</span>`,
    'testcard',
  )
}
const heading = (t, a = 'map') =>
  `<div class="heading">${btn(a, icon('ChevronLeft', 22), 'round', 'Voltar')}<h1>${t}</h1></div>`
function openBtn() {
  const u = workUrl()
  if (p.id === 152 && !pr) return btn('map', icon('House') + 'Explorar o estúdio', 'btn primary')
  if (u)
    return out(
      u,
      icon(p.type === 'Jogo' ? 'Play' : 'AppWindow') +
        (p.type === 'Jogo' ? 'Jogar' : 'Abrir') +
        (pr ? ' prévia' : p.stage === 'Publicado' ? ' versão publicada' : ' versão atual'),
      'btn primary',
    )
  if (pr) return out(prLink(pr), 'Ver trabalho no PR #' + pr.n, 'btn primary')
  return out(issue(), 'Consultar pedido #' + p.id, 'btn primary')
}
function deskInfo(compact = false) {
  const alt = p.demo && p.demo.pr === pr?.n && p.demo.sha !== pr?.sha
  return `<article class="panel project">
  <div class="hrow">${pic(p)}<div class="grow"><small>${esc(p.type)} · #${p.id}</small><h2>${esc(p.name)}</h2></div></div>
  <p>${esc(p.goal)}</p>
  ${btn('versions', icon('Layers', 16) + version() + icon('ChevronDown', 16), 'current')}
  ${alt ? `<small>Última exportação disponível · ${short(p.demo.sha)}</small>` : ''}
  ${pr ? `<div class="review"><b>${icon('GitPullRequest', 16)}Revisão aberta #${pr.n}</b><p>${esc(pr.note || pr.title)}</p></div>` : p.prs.length ? btn('versions', 'Há uma revisão em andamento', 'current') : ''}
  <div class="stack">${openBtn()}${pr && baseUrl() ? out(baseUrl(), p.stage === 'Publicado' ? 'Abrir publicada' : 'Abrir versão da principal') : ''}
  ${pr && !workUrl() ? '<small>Sem pacote de teste desta revisão.</small>' : ''}</div>
  ${compact ? '' : row('projects', 'LayoutGrid', 'Todos os projetos', data.projects.length + ' fichas') + row('history', 'History', 'Histórico e versões', 'Decisões neste aparelho')}
 </article>`
}
function mapScreen() {
  return `<div class="layout"><section class="maparea"><div class="maplabel"><h1>Planta do estúdio</h1>${btn('trocas', icon('Inbox', 16) + (total() ? total() + ' para revisar' : 'Ver trocas'), 'reviewcount')}</div>
 ${overview()}${testCard()}</section>
 <aside class="sidebar"><div class="maplabel"><h2>Mesa do projeto</h2>${btn('projects', 'Trocar ' + icon('ChevronsUpDown', 16), 'subtle')}</div>${deskInfo(true)}
 ${row('mesa', 'Armchair', 'Abrir mesa', data.projects.length + ' projetos e ferramentas')}${row('trocas', 'ArrowLeftRight', 'Trocas entre setores', total() + ' setores com revisão pendente')}</aside></div>`
}
function mesa() {
  return `<div class="layout"><section>${heading('Mesa do projeto')}${hero(byKey.mesa)}${deskInfo()}${testCard()}</section><aside class="sidebar">${listForm()}</aside></div>`
}
function is3D() {
  return [150, 143, 145, 99].includes(p.id) || (p.id === 112 && pr)
}
function roomNav() {
  const i = sectors.findIndex((r) => r.id === room),
    arrow = (way, dir) =>
      btn(
        'room:' + sectors[(i + way + 11) % 11].id,
        icon('Chevron' + dir),
        'round',
        way < 0 ? 'Sala anterior' : 'Próxima sala',
      )
  return `<div class="heading">${btn('map', icon('Grid2x2'), 'round', 'Voltar à planta')}<h1>${byKey[room].name}</h1>${arrow(-1, 'Left')}${arrow(1, 'Right')}</div>`
}
function showPiece(r) {
  const k = r.id,
    d = m(k),
    changed = pr && p.verified && pr.sha !== p.verified
  let title = d.title,
    body = d.body,
    img = d.img,
    sound = d.sound
  if (k === 'arte' && p.cover && !img) img = p.cover
  if (pr?.n === 137 && ['arte', 'elenco', 'teste'].includes(k)) {
    img = 'materiais/pinguim-e.webp'
    title = 'Pinguim E · comparação'
    body =
      'Confira o volume dos ombros de frente e de perfil. O modelo do estudo tem oito expressões para avaliar.'
  }
  if (k === 'elenco' && p.id === 86) img = p.cover
  if (p.id === 127 && pr?.n === 136) {
    if (img?.endsWith('percurso.webp')) img = 'materiais/novo.webp'
    if (k === 'som') {
      title = 'Som da impressora'
      body = 'A impressão tem efeito próprio. Compare com o encaixe de uma peça.'
      sound = 'impressora'
    }
    if (k === 'plano' || k === 'entrega') {
      title = 'Até a abertura do capítulo 3'
      body =
        'Os capítulos 1 e 2 estão jogáveis. O terceiro começa na prévia. Faltam o restante desse capítulo, os finais e o vídeo definitivo.'
    }
  }
  const audio = (a) =>
    btn(
      'audio:' + a,
      icon('AudioLines') +
        {
          resmungo: 'Ouvir resmungo',
          captura: 'Ouvir captura',
          propulsor: 'Ouvir propulsores',
          anel: 'Ouvir aro solto',
          impressora: 'Ouvir impressora',
          encaixe: 'Ouvir encaixe',
        }[a],
    )
  return `<article class="panel piece">
 <div class="sectiontag">${icon(r.icon, 17)}${r.subtitle}</div>
 ${d.na ? tag('Não se aplica') : ''}
 ${img ? btn('photo:' + img, '<img src="' + img + '" alt="' + esc(title) + '"><span>' + icon('Maximize2', 16) + '</span>', 'thumb', 'Ampliar material') : ''}
 <h2>${esc(title)}</h2>
 <p>${esc(body || 'Ainda falta material desta área. ' + r.start)}</p>
 ${changed || p.fresh ? '<small>Referência da versão anterior. Consulte os arquivos atualizados abaixo.</small>' : ''}
 ${d.delta ? `<div class="review"><b>PR #${pr.n} · O que mudou</b><p>${esc(d.delta)}</p></div>` : ''}
 ${sound ? '<div class="flex">' + audio(sound) + (sound === 'impressora' ? audio('encaixe') : '') + '</div>' : ''}
 ${k === 'elenco' && p.id === 86 ? btn('photo:arte/pasqualin.webp', icon('Eye') + 'Ver a sala em detalhe') : ''}
 ${d.path && p.dir ? out(file(d.path, d.path === 'modelos'), esc(d.path), 'source') : ''}
 ${d.summary && d.summary !== body ? `<details><summary>Trecho do pedido #${p.id}</summary><p>${esc(d.summary)}</p></details>` : ''}
 ${!d.na && (!body || k === 'teste' || k === 'entrega') ? openBtn() : ''}
 </article>`
}
function roomScreen() {
  const r = byKey[room],
    num = pending(room)
  return `<div class="layout"><section id="visit">${roomNav()}${hero(r)}
 <div class="role">${icon(r.icon, 17)}${r.role}<span></span>${r.soon ? tag(r.tool + ' · em breve') : ''}</div>
 <div class="tabs">${[
   ['material', 'Material'],
   ['inbox', 'Pedidos' + (num ? ' · ' + num : '')],
   ['tools', 'Ferramentas'],
 ]
   .map(([k, l]) => btn('tab:' + k, l, detail === k ? 'active' : ''))
   .join('')}</div>
 ${detail === 'material' ? showPiece(r) : detail === 'inbox' ? inbox(room) : toolList(r)}
 ${num && detail !== 'inbox' ? row('tab:inbox', 'TriangleAlert', 'Precisa revisar', 'Ver pedido e responder') : ''}
 <div class="stack">${row('library', 'BookOpen', 'Caderno do setor', r.name)}${row('draft', 'FileText', 'Preparar uma evolução', 'Rascunho local para a issue #' + p.id)}</div>
 </section><aside class="sidebar">${deskInfo(true)}${testCard()}</aside></div>`
}

function toolList(r) {
  const k = r.id,
    item = (link, label) => out(link, label, 'btn')
  const g = (f) => item(guideUrl(f), f)
  const fromIssue = out(issue(), 'Abrir ficha #' + p.id)
  let cards = {
    plano: () => item(git + '/tree/main/ideias', 'Banco de Ideias') + fromIssue,
    regras: () => fromIssue,
    codigo: () =>
      item(git + '/actions/workflows/gerar-jogo-godot.yml', 'Exportações do Godot') +
      item(git + '/actions/workflows/claude.yml', 'Histórico do Claude') +
      g('GODOT.md'),
    arte: () => fromIssue + g('IDENTIDADE.md'),
    elenco: () =>
      is3D()
        ? item(
            p.id === 150 ? lab.replace('colecoes.html', 'index.html') : lab,
            p.id === 150 ? 'Abrir Pasqualin V9.1 no Laboratório' : 'Abrir Laboratório de Avatares 3D',
          ) + out(git + '/pull/144', 'Ver PR #144')
        : item(editor, 'Entrar no Estúdio de Personagens'),
    mundo: () => g('BLENDER.md'),
    texto: () => fromIssue,
    tela: () => g('APPLE-DEVELOPER.md'),
    som: () => btn('tab:material', 'Ver material sonoro'),
    teste: () => openBtn() + btn('trial', 'Executar simulação local'),
    entrega: () =>
      item(site, 'Abrir Vitrine') +
      item(git + '/blob/main/VITRINE.md', 'Guia da Vitrine') +
      btn('versions', 'Versões do projeto'),
  }[k]()
  if (k === 'elenco' && p.id === 145) cards = openBtn() + cards
  if (k === 'elenco' && pr?.n === 137) cards = out(workUrl(), 'Abrir estudo do Pinguim E') + cards
  return `<article class="panel stack"><h2>${r.name}</h2>
 <small>${esc(p.name)} · ${version()}</small>
 ${m(k).na ? tag('Não se aplica') : ''}
 ${r.soon ? `<p>${r.tool} · em breve</p>` : ''}
 ${k === 'elenco' ? '<p>' + ([86, 21, 112].includes(p.id) && !is3D() ? 'No editor, selecione o personagem nos exemplos. Confira o rascunho local ao entrar.' : p.id === 150 ? 'O Laboratório abre na versão 9.1 usada no jogo.' : is3D() ? 'A coleção abre separadamente. Selecione o modelo no Laboratório.' : 'Ferramenta geral. Escolha o material do projeto ao entrar.') + '</p>' : ''}
 ${cards}
 ${p.dir ? item(file('', true), 'Arquivos do projeto') : ''}
 ${g(r.guide)}</article>`
}
function inbox(k) {
  const items = messages(k)
  return `<article class="panel stack">${
    items.length
      ? items
          .map(
            (v) => `<div class="request">
 ${tag(v.kind === 'pr' ? 'GitHub' : 'Simulação local')}<h3>${v.from} → ${byKey[k].name}</h3>
 <p>${esc(v.text)}</p>
 ${
   v.kind === 'pr'
     ? out(prLink(pr), 'Ver revisão') +
       btn('ack:' + k, icon('Check') + (v.answered ? 'Conferido no aparelho' : 'Marcar como conferido'))
     : `
 ${btn('room:' + trial(p).options[experiment.choice - 1].from, 'Ir à origem')}
 <div class="flex">${['Ajustei', 'Não me afeta', 'Tenho uma ideia melhor'].map((x, i) => btn('reply:' + k + ':' + i, x, 'btn ' + (x === v.answered ? 'primary' : ''))).join('')}</div>`
 }
 </div>`,
          )
          .join('')
      : '<p>Sem pedidos para esta sala nesta versão.</p>'
  }
 ${btn('trial', icon('FlaskConical') + 'Testar uma decisão', 'btn primary')}</article>`
}
function exchange() {
  const t = trial(p)
  const items = sectors.flatMap((r) => messages(r.id).map((x) => ({ ...x, r })))
  return `<section class="single">${heading('Trocas entre setores')}<div class="panel stack">
 <h2>${esc(p.name)}</h2><small>${version()} · registros neste aparelho</small>
 ${
   items.length
     ? items
         .sort((a, b) => Number(!!a.answered) - Number(!!b.answered))
         .map((v) =>
           btn(
             'request:' + v.r.id,
             line(v.r.icon, esc(textCut(v.text, 88)), v.from + ' → ' + v.r.name, icon('ChevronRight')) +
               tag(v.answered || 'Precisa revisar', v.answered ? '' : 'amber'),
             'row exchange',
           ),
         )
         .join('')
     : '<p>Nenhuma revisão pendente nesta versão. Faça um teste para iniciar uma troca.</p>'
 }
 </div>${testCard()}${row('history', 'History', 'Decisões e versões', 'Ver histórico local')}</section>`
}
function listForm() {
  return `<div class="listform"><h2>Projetos <small>${data.projects.length}</small></h2>
 <label class="search">${icon('Search')}<input autocomplete="off" type="search" aria-label="Buscar projeto" id="filter" placeholder="Buscar projeto" value="${esc(query)}"></label>
 <div class="filters" id="filters"></div><div class="choices" id="choices"></div></div>`
}
function filters() {
  const norm = (str) =>
    str
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
  const el = dialog.querySelector('#choices') || root.querySelector('#choices')
  if (!el) return
  el.previousElementSibling.innerHTML = ['Todos', 'Jogos', 'Apps', 'Ferramentas', 'Em revisão']
    .map((l, i) => btn('filter:' + i, l, l === selected ? 'active' : ''))
    .join('')
  const items = data.projects.filter(
    (v) =>
      (selected === 'Todos' ||
        (selected === 'Em revisão'
          ? v.prs.length
          : v.type === { Jogos: 'Jogo', Apps: 'Aplicativo', Ferramentas: 'Ferramenta' }[selected])) &&
      norm(v.name + ' #' + v.id).includes(norm(query)),
  )
  el.innerHTML =
    items
      .map((v) =>
        btn(
          'pick:' + v.id,
          `${pic(v)}<span class="grow"><strong>${esc(v.name)}</strong><small>${esc(v.type)} · ${v.prs.length ? 'Revisão #' + v.prs[0].n : esc(v.stage)}</small></span>${icon(p.id === v.id ? 'CircleCheck' : 'ChevronRight', 19)}`,
          'row pick ' + (p.id === v.id ? 'active' : ''),
        ),
      )
      .join('') || '<p>Nenhum projeto encontrado.</p>'
}
function render() {
  document.documentElement.classList.toggle('quiet', state.quiet)
  document.body.dataset.page = page
  root.innerHTML =
    top() +
    `<main id="stage">${{ map: mapScreen, room: roomScreen, mesa, trocas: exchange }[page]()}</main>` +
    nav()
  if (page === 'mesa') filters()
  save()
}
function stopAudio() {
  playback?.pause()
  thruster?.dormir()
  clearTimeout(utter)
}
function resetToast() {
  if (dialog.querySelector('#toast')) document.body.append($('#toast'))
}
function close() {
  resetToast()
  stopAudio()
  if (dialog.open) dialog.close()
  overlay = ''
}
function sheet(title, body, kind = '', wide = false) {
  if (!dialog.open) backTo = document.activeElement
  resetToast()
  overlay = kind
  dialog.className = wide ? 'wide' : ''
  dialog.innerHTML = `<div class="sheetTop"><h2 id="sheetTitle">${title}</h2>${btn('close', icon('X', 20), 'round', 'Fechar')}</div><div class="scroll">${body}</div>`
  if (!dialog.open) dialog.showModal()
  else dialog.querySelector('button').focus({ preventScroll: true })
  dialog.scrollTop = 0
}
dialog.addEventListener('cancel', (e) => {
  e.preventDefault()
  close()
})
dialog.addEventListener('click', (e) => {
  if (e.target === dialog && e.clientY < dialog.getBoundingClientRect().top) close()
})
function move(where, k = '', tab = 'material') {
  const old = room
  close()
  room = k
  page = where
  detail = tab
  stopAudio()
  render()
  window.scrollTo(0, 0)
  const to = byKey[k || old]
  if (!state.quiet && to && $('#stage').animate) {
    const el = $('#stage')
    el.style.transformOrigin = (to.i % 3) * 33 + 16 + '% ' + (Math.floor(to.i / 3) * 24 + 11) + '%'
    el.animate(
      [
        { opacity: 0.38, transform: 'scale(.92)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 235, easing: 'ease-out' },
    )
  }
}
function projects() {
  query = ''
  selected = 'Todos'
  sheet('Mesa do projeto', listForm(), 'projects')
  filters()
}
function versions() {
  sheet(
    'Versões de ' + esc(p.name),
    `<div class="stack">
 <p>Selecione o material que quer examinar. As decisões de cada versão ficam separadas.</p>
 ${p.prs.map((a) => `<div class="panel">${row('version:' + a.sha, pr?.sha === a.sha ? 'CircleCheck' : 'GitPullRequest', 'Revisão aberta #' + a.n, short(a.sha) + ' · ' + esc(a.title))}${out(prLink(a), 'Conferir PR #' + a.n, 'source')}</div>`).join('')}
 ${p.rev || !p.prs.length ? row('version:base', !pr ? 'CircleCheck' : 'Layers', p.stage, short(p.rev) || 'Ficha do pedido') : ''}
 ${p.demo ? out(site + p.demo.path, 'Prévia #' + p.demo.pr + ' · ' + short(p.demo.sha)) : ''}
 ${baseUrl() ? out(baseUrl(), 'Abrir ' + (p.stage === 'Publicado' ? 'publicada' : 'versão principal')) : ''}
 ${out(issue(), 'Pedido original #' + p.id)}</div>`,
    'versions',
  )
}
function library(k = room || 'plano') {
  const r = byKey[k]
  sheet(
    'Biblioteca',
    `<div class="stack"><label>Caderno do setor<select id="dept">${sectors.map((v) => `<option value="${v.id}" ${k === v.id ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
 <article class="panel"><div class="sectiontag">${icon('BookMarked')}${r.name}</div><p>${r.start}</p>${out(guideUrl(r.guide), 'Abrir guia do setor')}</article>
 <h3>Para todos os projetos</h3>
 ${(state.books[k] || []).map((note) => `<p class="note">${esc(note)}</p>`).join('')}
 <label>Aprendizado reutilizável<textarea id="memo" maxlength="580" placeholder="Que técnica funcionou nesta área?"></textarea></label>
 ${btn('memo:' + k, icon('Bookmark') + 'Guardar neste aparelho', 'btn primary')}
 ${out(git + '/tree/main/biblioteca', 'Consultar Biblioteca do Estúdio')}</div>`,
    'library',
  )
}
function draft() {
  const text =
    experiment.drafts?.[room] ||
    [
      p.name + ' · ' + byKey[room].name,
      'Em análise · ' + version(),
      'O que encontrei: ' + (m(room).delta || m(room).body || ''),
      'Mudança proposta: ',
      'Como conferir: ',
    ].join('\n\n')
  sheet(
    'Preparar evolução',
    `<div class="stack"><p>Rascunho local para o pedido #${p.id}. Confira o texto antes de copiar. O envio é manual no GitHub.</p><textarea id="draft" rows="10" aria-label="Pedido de evolução">${esc(text)}</textarea>${btn('copy', icon('Copy') + 'Copiar texto', 'btn primary')}${out(issue(), 'Consultar issue #' + p.id)}</div>`,
    'draft',
  )
}
function log(t) {
  s.log.unshift({
    text: t,
    version: version(),
    date: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
  })
  s.log = s.log.slice(0, 80)
  save()
}
function historyView() {
  sheet(
    'Histórico local',
    `<div class="stack">${row('versions', 'Layers', 'Versões de ' + esc(p.name), version())}
 ${s.log.map((x) => `<article class="panel"><small>${esc(x.date)} · ${esc(x.version)}</small><p>${esc(x.text)}</p></article>`).join('') || '<p>Ainda não há decisões salvas para este projeto.</p>'}</div>`,
    'history',
  )
}
function settings() {
  sheet(
    'Ajustes do estúdio',
    `<div class="stack">
 <h3>GitHub · somente leitura</h3>
 <p>${data.projects.length} fichas no acervo · base ${short(data.sha)}. As decisões, respostas e anotações ficam apenas neste navegador.</p>
 ${noSave ? '<p>O navegador bloqueou o armazenamento. As alterações duram só nesta sessão.</p>' : ''}
 <span role="status">${esc(notice)}</span>
 ${upcoming ? btn('apply', 'Usar a atualização disponível', 'btn primary') : btn('sync', icon('RefreshCw') + (checking ? 'Conferindo…' : 'Conferir atualizações'))}
 ${row('quiet', state.quiet ? 'CircleCheck' : 'MoveRight', 'Reduzir movimento', state.quiet ? 'Ativado' : 'Desativado')}
 <h3>Instalar no iPhone</h3><p>No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Abra o ícone Estúdio B. A planta e os materiais salvos funcionam sem rede. Links externos exigem internet.</p>
 ${out(git + '/issues/152', 'Pedido #152')}</div>`,
    'settings',
  )
}
async function sync() {
  if (checking) return
  checking = true
  notice = 'Consultando projetos e revisões…'
  if (overlay === 'settings') settings()
  try {
    const next = await checkUpdates(data)
    if (JSON.stringify(data) !== JSON.stringify(next)) {
      upcoming = next
      notice = 'Há informações novas. Seu material atual permanece aberto até você aceitar.'
      if (!dialog.open) toast('Atualização disponível em Ajustes')
      const b = $('[data-a=settings]')
      if (b && !b.querySelector('i')) b.insertAdjacentHTML('beforeend', '<i class="dot"></i>')
    } else notice = 'Acervo conferido com o GitHub.'
  } catch {
    notice = 'Não foi possível consultar o GitHub agora. O acervo salvo continua disponível.'
  }
  checking = false
  if (overlay === 'settings') settings()
}

function runTrial() {
  const t = trial(p)
  sheet('Teste de decisão', drawTrial(t, experiment, { btn, icon, tag, esc, byKey, p }), 'trial')
}
async function hear(sound) {
  stopAudio()
  try {
    if (sound === 'propulsor') {
      const { criarSom } = await import('./materiais/propulsor.js')
      thruster ??= criarSom()
      thruster.ligar(true)
      thruster.empurrar(0.6, 0.15)
      utter = setTimeout(() => thruster.dormir(), 1600)
    } else {
      playback = new Audio('materiais/' + sound + '.mp3')
      await playback.play()
    }
    toast('Reproduzindo efeito do projeto')
  } catch {
    toast('O navegador não conseguiu tocar este efeito.')
  }
}
function change(i) {
  experiment.choice = Number(i)
  experiment.answers = {}
  experiment.revision++
  const t = trial(p),
    a = t.options[i - 1]
  log(
    'Simulação · ' +
      (a ? a.label + ' → ' + a.to.map((k) => byKey[k].name).join(', ') : 'Retorno à condição inicial'),
  )
  render()
  runTrial()
}
function click(action) {
  const [a, k, v] = action.split(':')
  switch (a) {
    case 'pick':
      state.id = Number(k)
      select()
      query = ''
      selected = 'Todos'
      move(page === 'room' ? 'room' : 'mesa', room)
      break
    case 'projects':
      projects()
      break
    case 'filter':
      selected = ['Todos', 'Jogos', 'Apps', 'Ferramentas', 'Em revisão'][Number(k)]
      filters()
      break
    case 'version':
      s.pick = k
      select()
      move(page, room)
      break
    case 'room':
      move('room', k)
      break
    case 'request':
      move('room', k, 'inbox')
      break
    case 'tools':
    case 'tab':
      detail = k || 'tools'
      stopAudio()
      render()
      break
    case 'map':
    case 'mesa':
    case 'trocas':
      query = ''
      selected = 'Todos'
      move(a)
      break
    case 'close':
      close()
      backTo?.focus({ preventScroll: true })
      break
    case 'photo':
      sheet(
        esc(byKey[room].name) + ' · ' + esc(p.name),
        `<img class="fullphoto" src="${esc(k)}" alt="Material de ${esc(p.name)}">`,
        'photo',
        true,
      )
      break
    case 'audio':
      hear(k)
      break
    case 'versions':
      versions()
      break
    case 'trial':
      runTrial()
      break
    case 'choice':
      change(k)
      break
    case 'try':
      perform(trial(p), experiment, state.quiet, (success, text) => {
        experiment.tests.unshift({ success, text, choice: experiment.choice })
        experiment.tests = experiment.tests.slice(0, 8)
        log('Teste local · ' + text)
      })
      break
    case 'library':
      library()
      break
    case 'settings':
      settings()
      break
    case 'sync':
      sync()
      break
    case 'apply':
      if (!upcoming) break
      data = upcoming
      save(key + '.data', data)
      upcoming = null
      notice = 'Acervo atualizado.'
      delete s.pick
      select()
      move(page, room)
      toast(notice)
      break
    case 'quiet':
      state.quiet = !state.quiet
      render()
      settings()
      break
    case 'memo': {
      const memo = $('#memo').value.trim()
      if (!memo) return toast('Escreva o aprendizado primeiro.')
      ;(state.books[k] ??= []).unshift(memo)
      save()
      library(k)
      toast('Guardado no caderno de ' + byKey[k].name)
      break
    }
    case 'draft':
      draft()
      break
    case 'copy':
      navigator.clipboard
        .writeText($('#draft').value)
        .then(() => toast('Texto copiado. Nada foi enviado.'))
        .catch(() => $('#draft').select())
      break
    case 'history':
      historyView()
      break
    case 'reply': {
      const res = ['Ajustei', 'Não me afeta', 'Tenho uma ideia melhor'][v]
      experiment.answers[k] = res
      log('Simulação · ' + byKey[k].name + ' respondeu “' + res + '”')
      render()
      if (v === '2') runTrial()
      else toast('Resposta registrada neste aparelho.')
      break
    }
    case 'ack':
      experiment.seen[k] = 'Conferido'
      log('Consulta local · ' + byKey[k].name + ' conferiu o PR #' + pr.n)
      render()
      toast('Conferido aqui. O PR permanece aberto.')
      break
  }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]')
  if (a) click(a.dataset.a)
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'filter') {
    query = e.target.value
    filters()
  }
  if (e.target.id === 'draft') {
    ;(experiment.drafts ??= {})[room] = e.target.value
    save()
  }
  if (e.target.id === 'dept') library(e.target.value)
})
function neighbor(delta) {
  const n = sectors.findIndex((r) => r.id === room)
  move('room', sectors[(n + delta + 11) % 11].id)
}
let start
document.addEventListener(
  'touchstart',
  (e) => {
    start =
      page === 'room' &&
      e.touches.length === 1 &&
      e.target.closest('.hero') &&
      !e.target.closest('button')
        ? e.touches[0]
        : null
  },
  { passive: true },
)
document.addEventListener('touchend', (e) => {
  if (!start || dialog.open) return
  const t = e.changedTouches[0],
    dx = t.clientX - start.clientX
  if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(t.clientY - start.clientY))
    neighbor(dx < 0 ? 1 : -1)
  start = null
})
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.target.matches('textarea,input,select')) return
  if (page === 'room' && ['ArrowLeft', 'ArrowRight'].includes(e.key))
    neighbor(e.key === 'ArrowLeft' ? -1 : 1)
  if (e.key === 'Escape' && page !== 'map') move('map')
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAudio()
})
render()
if ('serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => {
    notice = 'Instalação offline indisponível neste endereço.'
  })
if (navigator.onLine) setTimeout(sync, 1800)

let firstX
function tapTest(way) {
  perform(
    trial(p),
    experiment,
    true,
    (success, text) => {
      experiment.tests.unshift({ success, text, choice: experiment.choice })
      experiment.tests.length = Math.min(8, experiment.tests.length)
      log('Teste local · ' + text)
    },
    way,
  )
}
dialog.addEventListener('pointerdown', (e) => {
  if (e.target.closest('#touchpad')) firstX = e.clientX
})
dialog.addEventListener('pointerup', (e) => {
  if (firstX == null) return
  const dx = e.clientX - firstX
  firstX = null
  if (!e.target.closest('#touchpad') || e.target.closest('button')) return
  tapTest(experiment.choice === 2 && dx > 48 ? true : 'miss')
})
document.addEventListener('keydown', (e) => {
  if (dialog.open && $('#touchpad') && experiment.choice === 2 && e.key === 'ArrowRight') tapTest(true)
})
