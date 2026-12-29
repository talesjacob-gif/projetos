import { JOGO, SALAS, PECAS, AJUSTES, ajuste, ler, pecaDe, salaDe, somar } from './regras.js'
import * as E from './estado.js'
import * as P from './pecas.js'
import { nova, lingua } from './partida.js'
import { matriz } from '../../src/projecao.js'
import QUADROS, { TAMANHO } from '../salas/quadros.js'
import { ic } from '../../src/texto.js'

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), camada = $('#camada')
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches
const icone = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
const FALA = icone('<path d="M5 5h14v11h-7l-4.500 3.500V16H5Z"/>'), CAMADAS = icone('<path d="m12 4 8 4-8 4-8-4ZM4 12l8 4 8-4M4 16l8 4 8-4"/>')
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`
let palco = null // o que está vivo na tela: { fechar }
let pecaAtual = 'pasqualin', separado = false, comentando = false

// ---------- casca ----------
const topo = (sala) => `<header id="topo">${sala ? `<a class="bola" href="#" aria-label="Voltar às três salas">${ic('volta')}</a><div class="tit"><b>${sala.nome}</b><small>${JOGO.nome}</small></div>` : `<img src="pecas/icone.webp" alt=""><div class="tit"><b>${JOGO.nome}</b><small>Em teste</small></div>`}${sala ? `<a class="jogar" href="#testar">${ic('play')}<span></span></a>` : ''}</header>`
const barra = '<button id="cesta" type="button" data-a="pedido" hidden></button>'
function atualizarCesta() {
  const m = E.mudancas().length, n = E.notas().length, b = $('#cesta'), j = $('.jogar span')
  if (b) { b.hidden = !m && !n; const t = [m && plural(m, 'mudança', 'mudanças'), n && plural(n, 'comentário', 'comentários')].filter(Boolean).join(' e '), curto = b.closest('#salas'); b.setAttribute('aria-label', 'Ver pedido: ' + t); b.innerHTML = curto ? `<b>Pedido</b><em>${m + n}</em>` : `<span>${t}</span><b>Ver pedido</b>` }
  document.body.classList.toggle('com-cesta', !!(m || n))
  if (j) j.textContent = m ? 'Testar' : 'Jogar'
  for (const t of document.querySelectorAll('[data-conta]')) { const c = E.contar(t.dataset.conta); t.textContent = c || ''; t.hidden = !c }
}

// ---------- as três salas ----------
function telaInicio() {
  const v = E.valores(), m = E.mudancas().length, [LA, AL] = TAMANHO
  app.innerHTML = `${topo()}<main class="inicio"><div class="abre"><h1>Criação</h1><p>Três salas formam o jogo. Entre, mexa e teste.</p></div>
    <div class="trio"><div class="cena" style="aspect-ratio:${LA}/${AL}"><div class="escala" style="width:${LA}px;height:${AL}px"><img src="salas/trio.webp" width="${LA}" height="${AL}" alt=""></div></div>
    <div class="portas">${SALAS.map((s) => `<a class="porta" href="#${s.id}" data-sala="${s.id}"><span class="placa"><b>${s.nome}</b><small>${s.forma}</small><em data-conta="${s.id}" hidden></em></span></a>`).join('')}</div></div>
    <svg class="une" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0v7q0 8 8 8h84q8 0 8 8v7M150 0v30M250 0v7q0 8-8 8h-84q-8 0-8 8v7"/></svg>
    <a class="formado" href="#testar"><canvas width="780" height="300" aria-hidden="true"></canvas><span><b>${JOGO.nome}</b><small>${m ? `Com ${plural(m, 'mudança sua', 'mudanças suas')}` : 'Como é hoje'}</small></span><i class="jogar">${ic('play')}<span></span></i></a></main>${barra}`
  const escala = $('.escala'), por = (q, w, h, junto = '') => { const c = P.tela(w, h); c.style.cssText = `width:${w}px;height:${h}px;transform:${matriz(w, h, QUADROS[q])}`; c.className = 'peca ' + junto; escala.append(c); return c }
  const jogo = por('gamedesign.jogo', 390, 780), pas = por('personagens.principal', 600, 600, 'pe'), mos = por('personagens.segundo', 200, 200)
  const cam = ['luz', 'tras', 'chao'].map((q) => por('cenarios.' + q, 390, 780, 'vidro'))
  const medir = () => { escala.style.transform = `scale(${$('.cena').clientWidth / LA})` }
  const ro = new ResizeObserver(medir); ro.observe($('.cena')); medir()
  const p = nova(E.valores); p.robo = 1.4
  const fixo = () => {
    let x = pas.getContext('2d'); x.clearRect(0, 0, 600, 600); const f = P.pasqualin(v.cara_caca); if (f) x.drawImage(f, 0, 0, 600, 600)
    cam.forEach((c, i) => { x = c.getContext('2d'); if (!i) x.drawImage(P.clareira(v.hora, v.raios), 0, 0, 390, 780); else if (v[i === 1 ? 'folhas_tras' : 'folhas_chao']) P.folhas(x, i === 1 ? 'tras' : 'chao', v.hora) })
    x = $('.formado canvas').getContext('2d'); x.setTransform(2, 0, 0, 2, 0, -2 * 385); P.cena(x, v, v.cara_caca); P.mosca(x, 318, 440, 0.15, (v.tamanho / 100) * 1.2, v.cor, 1)
  }
  const anda = (t, d) => {
    // Uma partida que se joga sozinha, só para mostrar a sala viva.
    p.robo -= d; p.andar(d)
    if (p.robo < 0) { p.robo = 2.6; if (p.estado === 'vitoria' || p.estado === 'fim') Object.assign(p, nova(E.valores), { robo: 1.4 }); else { const m = p.onde(); p.tocar(m.x, m.y) } }
    let x = jogo.getContext('2d'); pintarPartida(x, p, v, false)
    x.fillStyle = 'rgba(6,35,28,.92)'; x.beginPath(); x.roundRect(45, 36, 300, 84, 42); x.fill(); x.fillStyle = '#fff'; x.font = '800 46px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText(`${p.pontos}/${v.meta} · ${Math.ceil(p.estado === 'ensino' ? v.tempo : p.resta)}s`, 195, 94)
    x = mos.getContext('2d'); x.clearRect(0, 0, 200, 200); P.mosca(x, 100, 108 + 7 * Math.sin(t * 3), 0.12 * Math.sin(t * 2), Math.min(2.9, (v.tamanho / 100) * 2.1), v.cor, t)
  }
  const eu = palco = { fechar: () => { ro.disconnect(); parar() } }, parar = rodar(anda)
  P.carregar.then(() => palco === eu && fixo())
}
// Um relógio só por tela. Com movimento reduzido, pinta uma vez.
function rodar(f) {
  let vivo = true, a = 0
  const q = (t) => { if (!vivo) return; const d = Math.min(0.05, (t - a) / 1000 || 0.016); a = t; if (!document.hidden) f(t / 1000, d); requestAnimationFrame(q) }
  if (parado) { f(1, 0.016); P.carregar.then(() => vivo && f(1, 0.016)) } else requestAnimationFrame(q)
  return () => { vivo = false }
}
function pintarPartida(c, p, v, mira) {
  P.cena(c, v, v[p.momento()])
  if (p.visivel !== false) {
    const m = p.onde()
    if (mira) { c.save(); c.setLineDash([5, 5]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.95)'; c.shadowColor = 'rgba(0,40,25,.8)'; c.shadowBlur = 4; c.beginPath(); c.arc(m.x, m.y, v.mira, 0, 7); c.stroke(); c.restore() }
    P.mosca(c, m.x, m.y, m.giro, v.tamanho / 100, v.cor, p.tempo)
  }
  lingua(c, p)
}

// ---------- controles ----------
function controle(a) {
  const v = E.valor(a.id), m = E.mudado(a.id)
  const volta = m ? `<button class="era" type="button" data-volta="${a.id}">${ic('girar')}Hoje: ${esc(ler(a, a.padrao).toLowerCase())}</button>` : a.dica ? `<small>${a.dica}</small>` : ''
  if (a.op) return `<fieldset class="linha op${m ? ' mudou' : ''}" data-linha="${a.id}"><legend>${a.nome}</legend><div class="opcoes">${a.op.map(([k, n, cor]) => `<button type="button" data-op="${a.id}" data-v="${k}" aria-pressed="${v === k}">${cor ? `<i style="background:${cor}"></i>` : ''}${n}</button>`).join('')}</div>${volta}</fieldset>`
  if (typeof a.padrao === 'boolean') return `<div class="linha${m ? ' mudou' : ''}" data-linha="${a.id}"><div class="tx"><b id="r-${a.id}">${a.nome}</b>${volta}</div><button class="chave" type="button" role="switch" aria-checked="${v}" aria-labelledby="r-${a.id}" data-liga="${a.id}"><i></i></button></div>`
  const [n, ...un] = ler(a, v).split(' ')
  return `<div class="linha${m ? ' mudou' : ''}" data-linha="${a.id}"><div class="tx"><b>${a.nome}</b>${volta}</div><div class="passo"><button type="button" data-passo="-1" data-id="${a.id}" aria-label="Diminuir: ${a.nome}" ${v <= a.min + 1e-6 ? 'disabled' : ''}>${ic('menos')}</button><output aria-live="polite"><b>${n}</b>${un.length ? `<small>${un.join(' ')}</small>` : ''}</output><button type="button" data-passo="1" data-id="${a.id}" aria-label="Aumentar: ${a.nome}" ${v >= a.max - 1e-6 ? 'disabled' : ''}>${ic('mais')}</button></div></div>`
}
const controles = (peca, menos = []) => AJUSTES.filter((a) => a.peca === peca && !menos.includes(a.id)).map(controle).join('')
function trocar(id, v) {
  E.mudar(id, v)
  const foco = document.activeElement?.dataset || {}, chave = foco.passo ? `[data-id=${id}][data-passo="${foco.passo}"]` : foco.op ? `[data-op=${id}][data-v=${v}]` : foco.liga ? `[data-liga=${id}]` : `[data-linha=${id}] button`
  for (const l of document.querySelectorAll(`[data-linha=${id}]`)) l.outerHTML = l.classList.contains('peca-liga') ? ligaPeca(ajuste(id)) : controle(ajuste(id))
  $(chave)?.focus({ preventScroll: true }); atualizarCesta(); palco?.mudou?.(id, v)
}

// ---------- uma sala ----------
const notasDe = (peca) => E.notas().filter((n) => n.peca === peca)
const lista = (peca) => { const n = notasDe(peca); return n.length ? `<h3>Seus comentários</h3><ul class="notas">${n.map((x, i) => `<li><i>${i + 1}</i><div>${x.parte ? `<small>${esc(x.parte)}</small>` : ''}${esc(x.texto)}</div><button type="button" data-apaga="${x.id}" aria-label="Apagar comentário ${i + 1}">${ic('fechar')}</button></li>`).join('')}</ul>` : '' }
const moldura = (sala, vista, folha) => `${topo(sala)}<main class="sala" data-sala="${sala.id}"><div class="vista">${vista}<div id="pinos"></div><button id="comentar" type="button" data-a="comentar" aria-pressed="false">${FALA}<span>Comentar</span></button><p id="guia" hidden>Toque no ponto que você quer comentar</p></div><div class="folha-sala">${folha}<div id="notas"></div></div></main><nav id="salas" aria-label="Salas">${SALAS.map((s) => `<a href="#${s.id}" ${s.id === sala.id ? 'aria-current="page"' : ''}>${s.nome}<em data-conta="${s.id}" hidden></em></a>`).join('')}${barra}</nav>`
function telaSala(sala) {
  if (sala.id === 'gamedesign') return salaRegras(sala)
  if (sala.id === 'personagens') return salaPersonagens(sala)
  return salaCenario(sala)
}
function pinos() {
  const c = $('#pinos'), peca = palco?.peca; if (!c || !peca) return
  c.innerHTML = notasDe(peca).map((n, i) => { const [x, y] = palco.para(n.x, n.y); return `<button type="button" class="pino" style="left:${x}px;top:${y}px" data-pino="${n.id}" aria-label="Comentário ${i + 1}: ${esc(n.texto)}">${i + 1}</button>` }).join('')
  c.hidden = palco.semPinos?.() || false
  $('#notas').innerHTML = lista(peca)
}
function modoComentar(sim) {
  comentando = sim; const b = $('#comentar'); if (!b) return
  b.setAttribute('aria-pressed', sim); b.querySelector('span').textContent = sim ? 'Cancelar' : 'Comentar'; $('#guia').hidden = !sim; $('.vista').classList.toggle('mira', sim)
  if (sim) palco?.comentar?.()
}

function salaRegras(sala) {
  app.innerHTML = moldura(sala, '<canvas id="partida" aria-label="Partida ao vivo. Toque na mosquinha."></canvas><div class="placar"><span></span><i><b></b></i></div><button id="fim" type="button" hidden></button>', `<h2>As regras do jogo</h2><p class="sub">Toque na mosquinha ali em cima para sentir cada mudança.</p>${controles('regras')}<h3>Sempre vale</h3><ul class="fatos"><li>O relógio só começa na primeira mosquinha.</li><li>Errar custa o tempo da língua, quase meio segundo.</li><li>Perde quem não pega todas antes de o tempo acabar.</li></ul>`)
  const c = $('#partida'), x = c.getContext('2d'); let p = nova(E.valores), k = 1, topoY = 0
  const medir = () => { const w = c.clientWidth, h = c.clientHeight, r = Math.min(devicePixelRatio, 2); c.width = w * r; c.height = h * r; k = Math.max(w / 390, h / 780); if (w / h > 1.05) k = Math.min(k, h / 460); topoY = Math.min(780 - h / k, Math.max(0, 572 - h / k)); x.setTransform(r, 0, 0, r, 0, 0); eu.lado = (w - 390 * k) / 2; pinos() }
  const de = (px, py) => [(px - eu.lado) / k, py / k + topoY]
  const eu = palco = {
    peca: 'regras', lado: 0, para: (a, b) => [a * k + eu.lado, (b - topoY) * k], de,
    parte: (a, b) => { const m = p.onde(); return Math.hypot(a - m.x, b - m.y) < 60 ? 'mosquinha voando' : b > 345 ? 'Pasqualin' : b < topoY + 70 ? 'placar e tempo' : 'área de voo' },
    mudou: () => { p = nova(E.valores); $('#fim').hidden = true }, fechar: () => { parar(); ro.disconnect() },
  }
  const ro = new ResizeObserver(medir); ro.observe(c); medir()
  c.addEventListener('pointerdown', (e) => { if (comentando) return; const b = c.getBoundingClientRect(); p.tocar(...de(e.clientX - b.left, e.clientY - b.top)) })
  c.alvo = () => { const m = p.onde(); return eu.para(m.x, m.y) } // usado pelo teste
  let desde = 0
  $('#fim').onclick = () => { if (performance.now() - desde < 700) return; p = nova(E.valores); $('#fim').hidden = true }
  const parar = rodar((t, d) => {
    if (!comentando) p.andar(d)
    const v = E.valores(), w = c.clientWidth, h = c.clientHeight; x.fillStyle = '#0c3d34'; x.fillRect(0, 0, w, h)
    x.save(); x.translate(eu.lado, -topoY * k); x.scale(k, k); x.beginPath(); x.rect(0, 0, 390, 780); x.clip(); pintarPartida(x, p, v, true); x.restore()
    const s = p.estado === 'ensino' ? `Pegue ${v.meta} em ${v.tempo} s` : `${p.pontos} de ${v.meta} · ${Math.ceil(p.resta)} s`, l = $('.placar span'); if (l.textContent !== s) l.textContent = s
    $('.placar b').style.width = (p.estado === 'ensino' ? 100 : (p.resta / v.tempo) * 100) + '%'
    const f = $('#fim'); if ((p.estado === 'fim' || p.estado === 'vitoria') && f.hidden) { f.innerHTML = `<b>${p.estado === 'fim' ? 'O tempo acabou' : 'Pegou todas!'}</b><span>${p.estado === 'fim' ? plural(p.pontos, 'mosquinha', 'mosquinhas') : `Sobraram ${Math.ceil(p.resta)} s`}. Toque para jogar de novo.</span>`; f.hidden = false; desde = performance.now() }
  })
  pinos()
}

function salaPersonagens(sala) {
  const peca = pecaDe(pecaAtual), pas = peca.id === 'pasqualin'
  app.innerHTML = moldura(sala, `<div class="fundo-p"></div><canvas id="modelo" aria-label="${peca.nome}"></canvas>`, `<div class="quem">${PECAS.filter((p) => p.sala === 'personagens').map((p) => `<button type="button" data-quem="${p.id}" aria-pressed="${p === peca}">${p.id === 'pasqualin' ? '<img src="pecas/pasqualin-desconfiado.webp" alt="">' : '<canvas width="96" height="96"></canvas>'}${p.nome}</button>`).join('')}</div><p class="sub">${peca.frase}</p>${pas ? '<h3>Que cara ele faz?</h3>' : ''}${controles(peca.id)}`)
  const c = $('#modelo'), mini = $('.quem canvas'); let av = null, vivo = true, girou = 0, parar = () => {}
  const lado = () => Math.min(c.clientWidth, c.clientHeight), ori = () => [(c.clientWidth - lado()) / 2, (c.clientHeight - lado()) / 2]
  const pequena = () => { const x = mini.getContext('2d'); x.clearRect(0, 0, 96, 96); P.mosca(x, 48, 54, 0, 1.45, E.valor('cor'), 1) }; pequena()
  const eu = palco = {
    peca: peca.id, para: (a, b) => { const [x, y] = ori(), l = lado(); return [x + a * l, y + b * l] }, de: (px, py) => { const [x, y] = ori(), l = lado(); return [(px - x) / l, (py - y) / l] },
    parte: (a, b) => (pas ? (b < 0.42 && a > 0.12 && a < 0.62 ? (b > 0.2 ? 'olhos' : 'topo da cabeça') : b < 0.62 && a < 0.62 ? 'boca e focinho' : a >= 0.62 && b < 0.72 ? 'cauda' : b < 0.72 ? 'corpo' : 'patas') : b < 0.42 ? 'asas' : 'corpo e olhos'),
    comentar: () => { av?.frente(); girou = 0; pinos() }, semPinos: () => Math.abs(girou) > 0.15,
    mudou: (id, v) => { if (pas) av?.cara(v); else pequena() }, fechar: () => { vivo = false; av?.fechar(); parar(); ro.disconnect() },
  }
  const ro = new ResizeObserver(() => pinos()); ro.observe(c)
  if (pas) {
    let ult = null
    c.addEventListener('pointerdown', (e) => { if (comentando) return; ult = e.clientX; c.setPointerCapture(e.pointerId) })
    c.addEventListener('pointermove', (e) => { if (ult === null) return; const d = (ult - e.clientX) * 0.012; ult = e.clientX; girou += d; av?.girar(d); $('#pinos').hidden = eu.semPinos() })
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { ult = null })
    c.classList.add('carregando')
    import('./avatar.js').then((m) => vivo && m.abrir(c)).then((a) => { if (!a) return; if (!vivo) return a.fechar(); av = eu.av = a; a.cara(E.valor('cara_caca')); c.classList.remove('carregando') })
      .catch((e) => { console.warn(e); if (!vivo) return; const i = new Image(); i.className = 'reserva'; i.alt = 'Pasqualin'; i.src = 'pecas/pasqualin-desconfiado.webp'; c.classList.remove('carregando'); c.after(i); eu.mudou = (id, v) => { i.src = `pecas/pasqualin-${v}.webp` }; avisar('O modelo 3D não abriu. Mostrando a imagem.') })
  } else parar = rodar((t) => { const r = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight, x = c.getContext('2d'); if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r) } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); const b = comentando || notasDe('mosquinha').length ? 0 : 1; P.mosca(x, w / 2, h * 0.47 + b * 9 * Math.sin(t * 2.6), b * 0.14 * Math.sin(t * 1.7), (lado() / 150) * (E.valor('tamanho') / 100), E.valor('cor'), t) })
  pinos()
}

const ligaPeca = (a) => `<button type="button" class="peca-liga${E.mudado(a.id) ? ' mudou' : ''}" data-linha="${a.id}" data-liga="${a.id}" role="switch" aria-checked="${E.valor(a.id)}"><i></i>${a.nome}</button>`
function salaCenario(sala) {
  const pecas = ['raios', 'folhas_tras', 'folhas_chao'], peca = pecaDe('clareira')
  app.innerHTML = moldura(sala, `<div class="lugar${separado ? ' separado' : ''}"><div class="pilha">${['luz', 'tras', 'chao', 'pasqualin'].map((n) => `<canvas data-camada="${n}" width="780" height="1560"></canvas>`).join('')}</div></div><button id="separar" type="button" data-a="separar" aria-pressed="${separado}">${CAMADAS}<span></span></button>`, `<h2>${peca.nome}</h2><p class="sub">${peca.frase}</p>${controles('clareira', pecas)}<h3>O que forma o lugar</h3><p class="sub">Toque para tirar ou pôr uma peça.</p><div class="ligas">${pecas.map((i) => ligaPeca(ajuste(i))).join('')}</div>`)
  const pintar = () => {
    const v = E.valores()
    for (const c of document.querySelectorAll('[data-camada]')) {
      const x = c.getContext('2d'), n = c.dataset.camada; x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 390, 780)
      if (n === 'luz') x.drawImage(P.clareira(v.hora, v.raios), 0, 0, 390, 780)
      else if (n === 'pasqualin') { const p = P.pasqualin(v.cara_caca, v.hora); if (p) x.drawImage(p, ...P.PALCO); P.mosca(x, 230, 300, 0.1, v.tamanho / 100, v.cor, 1) }
      else if (v['folhas_' + n]) P.folhas(x, n, v.hora)
    }
  }
  const pilha = $('.pilha'), eu = palco = {
    peca: 'clareira', para: (a, b) => [pilha.offsetLeft + pilha.parentElement.offsetLeft + (a / 390) * pilha.offsetWidth, pilha.offsetTop + pilha.parentElement.offsetTop + (b / 780) * pilha.offsetHeight],
    de: (px, py) => [((px - pilha.offsetLeft - pilha.parentElement.offsetLeft) / pilha.offsetWidth) * 390, ((py - pilha.offsetTop - pilha.parentElement.offsetTop) / pilha.offsetHeight) * 780],
    parte: (a, b) => (b > 690 || (b > 610 && (a < 95 || a > 295)) ? 'folhas do chão' : b > 620 ? 'chão' : a < 60 || a > 330 ? 'folhas de trás' : 'luz e fundo'),
    comentar: () => { if (separado) alternar() }, semPinos: () => separado, mudou: pintar, fechar: () => ro.disconnect(),
  }
  const texto = () => { $('#separar span').textContent = separado ? 'Juntar' : 'Separar as camadas' }
  const alternar = eu.separar = () => { separado = !separado; $('.lugar').classList.toggle('separado', separado); $('#separar').setAttribute('aria-pressed', separado); texto(); pinos() }
  const ro = new ResizeObserver(() => pinos()); ro.observe(pilha); texto(); pintar(); P.carregar.then(() => palco === eu && pintar()); pinos()
}

// ---------- jogo de verdade ----------
let comMudancas = true
function telaTeste() {
  const m = E.mudancas(); if (!m.length) comMudancas = false
  app.innerHTML = `<div class="teste"><header id="topo"><button class="bola" type="button" data-a="voltar" aria-label="Voltar">${ic('volta')}</button>${m.length ? `<div class="duas" role="group" aria-label="Versão do jogo"><button type="button" data-versao="0" aria-pressed="${!comMudancas}">Como é hoje</button><button type="button" data-versao="1" aria-pressed="${comMudancas}">Com ${plural(m.length, 'mudança', 'mudanças')}</button></div>` : `<div class="tit"><b>${JOGO.nome}</b><small>Como é hoje</small></div>`}</header><iframe title="${JOGO.nome}" allow="autoplay" src="jogo/index.html?a=${encodeURIComponent(JSON.stringify(comMudancas ? E.so() : {}))}"></iframe></div>`
  palco = { fechar: () => { const f = $('iframe'); if (f) f.src = 'about:blank' } }
}

// ---------- folhas ----------
let fecharFolha = null
function folha(titulo, html) {
  const antes = document.activeElement
  camada.innerHTML = `<div class="folha"><div role="dialog" aria-modal="true" aria-label="${titulo}"><div class="cab"><h2>${titulo}</h2><button type="button" data-a="fechar" aria-label="Fechar">${ic('fechar')}</button></div>${html}</div></div>`
  app.inert = true
  fecharFolha = () => { camada.innerHTML = ''; app.inert = false; fecharFolha = null; antes?.isConnected && antes.focus({ preventScroll: true }) }
}
function escrever(x, y) {
  const peca = pecaDe(palco.peca), parte = palco.parte(x, y); modoComentar(false)
  folha('Comentar', `<p class="sub">${peca.id === 'regras' ? 'Game Design' : peca.nome} · ${parte}</p><textarea id="nota" rows="4" aria-label="Seu comentário" placeholder="O que você quer mudar aqui?"></textarea><button class="bt v" type="button" data-a="anotar">Guardar comentário</button>`)
  const t = $('#nota'); t.focus()
  $('[data-a=anotar]').onclick = () => { if (!t.value.trim()) return t.focus(); const ok = E.anotar({ peca: peca.id, parte, x: +x.toFixed(3), y: +y.toFixed(3), texto: t.value.trim() }); fecharFolha(); pinos(); atualizarCesta(); avisar(ok ? 'Comentário guardado neste aparelho.' : 'Comentário guardado só até você fechar.') }
}
function folhaPedido() {
  const m = E.mudancas(), n = E.notas()
  if (!m.length && !n.length) return fecharFolha?.()
  folha('Seu pedido', `${m.length ? `<ul class="itens">${m.map((a) => `<li><div><small>${salaDe(pecaDe(a.peca).sala).nome}${a.peca === 'regras' ? '' : ' · ' + pecaDe(a.peca).nome}</small><b>${a.nome}</b><span>${ler(a, a.padrao)} → <strong>${ler(a, E.valor(a.id))}</strong></span></div><button type="button" data-tira="${a.id}" aria-label="Desfazer: ${a.nome}">${ic('girar')}</button></li>`).join('')}</ul>` : ''}${n.length ? `<ul class="itens">${n.map((x) => `<li><div><small>${salaDe(pecaDe(x.peca).sala).nome}${x.parte ? ' · ' + esc(x.parte) : ''}</small><span class="fala">${esc(x.texto)}</span></div><button type="button" data-tira-nota="${x.id}" aria-label="Apagar comentário">${ic('fechar')}</button></li>`).join('')}</ul>` : ''}
    ${m.length ? `<a class="bt" href="#testar" data-a="fechar">${ic('play')}Testar no jogo</a>` : ''}<button class="bt v" type="button" data-a="enviar">Copiar e abrir a issue</button><p class="sub meio">Na issue do jogo, cole e toque em Comment. Nada muda no jogo até você aprovar.</p><div class="dois"><button class="bt liso" type="button" data-a="copiar">Só copiar</button><button class="bt liso" type="button" data-a="limpar">Limpar tudo</button></div>`)
}
async function copiar(t) {
  try { await navigator.clipboard.writeText(t); return true } catch {
    const a = Object.assign(document.createElement('textarea'), { value: t }); a.style.cssText = 'position:fixed;opacity:0'; camada.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok
  }
}
let relogio
function avisar(t, acao, f) {
  const a = $('#aviso'); a.innerHTML = `<div><span>${t}</span>${acao ? `<button type="button">${acao}</button>` : ''}</div>`; if (acao) a.querySelector('button').onclick = () => { a.innerHTML = ''; f() }
  clearTimeout(relogio); relogio = setTimeout(() => { a.innerHTML = '' }, acao ? 7000 : 3600)
}

// ---------- caminhos e toques ----------
let anterior = '#'
function rota() {
  const h = location.hash.slice(1), sala = salaDe(h)
  fecharFolha?.(); palco?.fechar(); palco = null; comentando = false
  document.body.className = h === 'testar' ? 'jogando' : ''
  if (h === 'testar') telaTeste(); else { anterior = '#' + (sala ? h : ''); if (sala) telaSala(sala); else telaInicio(); scrollTo(0, 0) }
  document.title = (h === 'testar' ? JOGO.nome : sala ? sala.nome : 'Criação') + ' · Estúdio de Projetos'; atualizarCesta()
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button,a'), d = b?.dataset || {}
  if (comentando && !b && e.target.closest('.vista')) { const v = $('.vista').getBoundingClientRect(); return escrever(...palco.de(e.clientX - v.left, e.clientY - v.top)) }
  if (e.target.classList.contains('folha')) return fecharFolha?.()
  if (!b) return
  if (d.passo) { const a = ajuste(d.id); trocar(a.id, somar(a, E.valor(a.id), +d.passo)) } else if (d.op) trocar(d.op, d.v); else if (d.liga) trocar(d.liga, !E.valor(d.liga)); else if (d.volta) trocar(d.volta, ajuste(d.volta).padrao)
  else if (d.quem) { if (d.quem === pecaAtual) return; pecaAtual = d.quem; palco.fechar(); telaSala(salaDe('personagens')); atualizarCesta() }
  else if (d.apaga) { E.apagar(d.apaga); pinos(); atualizarCesta() } else if (d.pino) $(`[data-apaga="${d.pino}"]`)?.closest('li').scrollIntoView({ behavior: parado ? 'auto' : 'smooth', block: 'center' })
  else if (d.versao) { comMudancas = d.versao === '1'; telaTeste() }
  else if (d.tira) { trocar(d.tira, ajuste(d.tira).padrao); refazer() } else if (d.tiraNota) { E.apagar(d.tiraNota); refazer() }
  else if (d.a === 'comentar') modoComentar(!comentando); else if (d.a === 'separar') palco.separar()
  else if (d.a === 'fechar') fecharFolha?.(); else if (d.a === 'voltar') location.hash = anterior; else if (d.a === 'pedido') folhaPedido()
  else if (d.a === 'copiar') copiar(E.pedido()).then((ok) => avisar(ok ? 'Pedido copiado.' : 'Não consegui copiar neste navegador.'))
  else if (d.a === 'enviar') { const j = window.open('', '_blank'); copiar(E.pedido()).then((ok) => { const u = `https://github.com/talesjacob-gif/projetos/issues/${JOGO.issue}#new_comment_field`; if (j) { j.opener = null; j.location = u } else location.href = u; avisar(ok ? 'Copiado. Agora é só colar na issue.' : 'Não consegui copiar neste navegador.') }) }
  else if (d.a === 'limpar') { const desfaz = E.limpar(); fecharFolha?.(); rota(); avisar('Tudo voltou ao jogo de hoje.', 'Desfazer', () => { desfaz(); rota() }) }
})
function refazer() { fecharFolha?.(); if (!location.hash || location.hash === '#') { palco?.fechar(); telaInicio() } atualizarCesta(); pinos(); if (E.contar()) folhaPedido() }
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (fecharFolha) fecharFolha(); else if (comentando) modoComentar(false) } })
addEventListener('hashchange', rota)
rota()
