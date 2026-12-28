// Projeto simulado: jogar, achar o problema, decidir, ouvir os setores e jogar de novo.
import { SETORES, ORDEM } from './setores.js'
import { esc, ic, plural } from './texto.js'
import { PADRAO, LIMITES, SAIDAS, FIM, ESTRELA, LARGO, criar, passo, pular, respostas } from './trecho.js'

const vazio = () => ({ v: { ...PADRAO }, saida: null, evoluiu: false, resp: [], lidos: [], provas: {}, fim: null })
let E = vazio(), K
export const TREINO = { id: 'treino', nome: 'Trecho de treino', slug: 'treino', simulado: true, classe: 'Jogo', fase: 'Simulação', frase: 'Um trecho com uma plataforma que o pulo não alcança.', prs: [], versoes: [{ id: 'sim', trocas: [], sha: 'sim' }], ficha: { partes: {} } }
const n1 = (x) => x.toFixed(1).replace('.', ',')
const TIPO = { ajustei: ['certo', 'ajustei', 'ok'], nao: ['menos', 'não me afeta', ''], ideia: ['ideia', 'tenho uma ideia melhor', 'revisar'] }
const salvar = () => K.guardar('treino', E)
const mudou = () => E.v.pulo !== PADRAO.pulo || E.v.plataforma !== PADRAO.plataforma || E.v.degrau
const nomeV = () => (!mudou() ? 'original' : E.evoluiu ? 'com as respostas dos setores' : 'ajuste rápido')
const chaveProva = () => (!mudou() ? 'original' : !E.evoluiu ? 'rapido' : E.v.degrau ? 'degrau' : E.saida)

// ---------- desenho do trecho ----------
function pintar(c, j, t, cam) {
  const x = c.getContext('2d'), W = c.width, H = c.height, v = j.v
  const u = cam.u, px = (a) => (a - cam.x) * u, py = (a) => H * cam.base - a * u
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cfe6dc'); g.addColorStop(1, '#f7f1e2'); x.fillStyle = g; x.fillRect(0, 0, W, H)
  x.fillStyle = '#b9d8c9'; for (let i = -1; i < 9; i++) { x.beginPath(); x.ellipse(px(i * 5 + cam.x * 0.55), py(-0.2), u * 3.4, u * (1.7 + (i % 3) * 0.5), 0, Math.PI, 0); x.fill() }
  const cx = (a, b, l, h, cor, r = 0.14) => { x.fillStyle = cor; x.beginPath(); x.roundRect(px(a), py(b), l * u, h * u, r * u); x.fill() }
  for (const s of j.m.solidos) {
    const chao = s.tipo === 'chao', baixo = chao ? 6 : s.tipo === 'bloco' ? s.y : s.tipo === 'degrau' ? 0.45 : 0.55
    cx(s.x, s.y, s.l, s.tipo === 'plataforma' ? s.y + 6 : baixo, chao || s.tipo === 'plataforma' ? '#d9b384' : '#c9965e')
    cx(s.x - 0.05, s.y + 0.02, s.l + 0.1, 0.26, s.tipo === 'degrau' ? '#d9b36c' : s.tipo === 'plataforma' ? '#0a7a55' : '#2f9a6e', 0.12)
  }
  const c0 = j.m.teto; cx(c0.x, c0.y + 6, c0.l, 6, '#0d3a2d'); x.fillStyle = '#e2603f'
  for (let i = 0; i < 9; i++) { const a = c0.x + 0.1 + i * (c0.l - 0.2) / 9; x.beginPath(); x.moveTo(px(a), py(c0.y + 0.02)); x.lineTo(px(a + 0.38), py(c0.y + 0.02)); x.lineTo(px(a + 0.19), py(c0.y - 0.02) + u * 0.02); x.lineTo(px(a + 0.19), py(c0.y) + u * 0.28); x.fill() }
  if (!j.estrela) { x.save(); x.translate(px(ESTRELA), py(v.estrela)); x.rotate(Math.sin(t * 2) * 0.2); x.fillStyle = '#e7b53c'; x.strokeStyle = '#fff'; x.lineWidth = u * 0.07; x.beginPath(); for (let i = 0; i < 10; i++) { const r = (i % 2 ? 0.2 : 0.46) * u, a = -Math.PI / 2 + (i * Math.PI) / 5; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } x.closePath(); x.fill(); x.stroke(); x.restore() }
  x.strokeStyle = '#7a5630'; x.lineWidth = u * 0.1; x.beginPath(); x.moveTo(px(FIM), py(0)); x.lineTo(px(FIM), py(2.3)); x.stroke(); x.fillStyle = '#0a7a55'; x.beginPath(); x.moveTo(px(FIM), py(2.3)); x.lineTo(px(FIM + 1.1), py(1.95 + Math.sin(t * 4) * 0.05)); x.lineTo(px(FIM), py(1.55)); x.fill()
  // Marca de até onde o pulo chega, quando a bola está presa na parede.
  if (j.presa > 0.5) { const y = j.v.pulo; x.setLineDash([u * 0.18, u * 0.16]); x.strokeStyle = '#b3401f'; x.lineWidth = u * 0.06; x.beginPath(); x.moveTo(px(j.x - 4.2), py(y)); x.lineTo(px(j.x + 0.5), py(y)); x.stroke(); x.setLineDash([]); x.fillStyle = '#8f2f14'; x.font = `800 ${Math.round(u * 0.42)}px -apple-system,system-ui,sans-serif`; x.textAlign = 'right'; x.fillText('o pulo chega aqui', px(j.x - 0.55), py(y) - u * 0.16) }
  const longo = v.gesto === 'longo', e = j.chao ? 1 - (j.amassa || 0) * (longo ? 0.34 : 0.16) : 1 + Math.min(longo ? 0.3 : 0.12, Math.abs(j.vy) * (longo ? 0.026 : 0.01)), R = 0.34 * u
  x.fillStyle = 'rgba(40,25,5,.18)'; const ch = Math.max(...j.m.solidos.filter((s) => j.x > s.x && j.x < s.x + s.l && s.y <= j.y).map((s) => s.y), -9); if (ch > -9) { x.beginPath(); x.ellipse(px(j.x), py(ch) + u * 0.03, R * 0.95, R * 0.24, 0, 0, 7); x.fill() }
  x.save(); x.translate(px(j.x), py(j.y - 0.34) - R * e); x.scale(1 / Math.sqrt(e), e); const b = x.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R); b.addColorStop(0, '#ff9a76'); b.addColorStop(1, '#d84e2c'); x.fillStyle = b; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); x.restore()
}
function quadro(c, v = E.v) {
  c.width = 900; c.height = 520
  const j = criar(v); pintar(c, j, 0, { x: 5, u: 46, base: 0.76 })
}

// ---------- som ----------
let ac
function som(tipo) {
  if (K.ler('mudo', false)) return
  ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume()
  const longo = E.v.som === 'longo', t = ac.currentTime
  const S = { pulo: longo ? [230, 620, 0.34, 0.16] : [330, 560, 0.15, 0.15], pouso: longo ? [120, 58, 0.2, 0.3] : [190, 120, 0.09, 0.2], estrela: [880, 1320, 0.35, 0.14], fim: [523, 1046, 0.6, 0.16], queda: [260, 90, 0.35, 0.16], choque: [170, 70, 0.22, 0.24] }[tipo]
  const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo === 'choque' ? 'triangle' : 'sine'
  o.frequency.setValueAtTime(S[0], t); o.frequency.exponentialRampToValueAtTime(S[1], t + S[2] * 0.8); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(S[3], t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + S[2])
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + S[2] + 0.05)
}

// ---------- partida ----------
let atual = null
function jogar() {
  K.cheia('Trecho de treino', 'Simulação · ' + nomeV(), `<div class="treino" style="display:contents"><canvas aria-label="Trecho jogável. Toque ou use espaço para pular."></canvas><div class="pe"></div></div>`)
  const caixa = document.querySelector('.tela-cheia'), c = caixa.querySelector('canvas'), pe = caixa.querySelector('.pe')
  const bs = document.createElement('button'); const rot = () => { const m = K.ler('mudo', false); bs.innerHTML = ic(m ? 'mudo' : 'som'); bs.setAttribute('aria-label', m ? 'Ligar o som' : 'Desligar o som') }; rot(); bs.onclick = () => { K.guardar('mudo', !K.ler('mudo', false)); rot() }; caixa.querySelector('header').append(bs)
  let j = criar(E.v), vivo = true, ant = 0, sobra = 0, t = 0, camx = -1, chave = '', pausa = false
  atual = () => j
  const medir = () => { const d = Math.min(devicePixelRatio, 2); c.width = c.clientWidth * d; c.height = c.clientHeight * d }
  const ro = new ResizeObserver(medir); ro.observe(c)
  const toque = (e) => { e?.preventDefault(); if (!j.fim && !pausa) pular(j) }
  c.addEventListener('pointerdown', toque)
  const tecla = (e) => { if ([' ', 'ArrowUp'].includes(e.key) && !/BUTTON|INPUT/.test(e.target.tagName)) toque(e) }
  addEventListener('keydown', tecla)
  const recomecar = () => { j = criar(E.v); chave = ''; pausa = false; sobra = 0; camx = -1; caixa.querySelector('header small').textContent = 'Simulação · ' + nomeV() }
  K.prender(() => { vivo = false; ro.disconnect(); removeEventListener('keydown', tecla); atual = null; K.desenhar() })
  const painel = () => {
    const preso = j.presa > 1.1 && j.x < 9.4, emperrou = j.choques >= 2
    const k = j.fim ? 'fim' : emperrou ? 'teto' : preso || (chave === 'preso' && j.x < 9.4) ? 'preso' : 'joga'
    if (k === chave) return; chave = k
    if (k === 'joga') pe.innerHTML = `<h2 style="font-size:19px;font-weight:800">Leve a bola até a bandeira</h2><p>Ela anda sozinha. Toque na tela para pular.</p>`
    if (k === 'preso') { prova(false); pe.innerHTML = `<h2 style="font-size:19px;font-weight:800">A plataforma está alta demais</h2><p>O pulo chega a ${n1(E.v.pulo)} blocos e a plataforma está em ${n1(E.v.plataforma)}. Há duas saídas, e cada uma muda o jogo de um jeito.</p>${escolha()}` }
    if (k === 'teto') { prova(false); pe.innerHTML = `<h2 style="font-size:19px;font-weight:800">O pulo novo bate no teto</h2><p>O ajuste resolveu a plataforma e criou um problema no corredor. É por isso que Cenários precisa saber da mudança.</p><button class="bt v largo" data-t="evoluir">Avisar os setores</button><button class="bt largo" data-t="zerar">Voltar ao original</button>` }
    if (k === 'fim') { prova(true, j); pe.innerHTML = resultado(j) }
  }
  pe.onclick = (e) => {
    const b = e.target.closest('[data-t]'); if (!b) return
    e.stopPropagation()
    acao(b.dataset.t, b.dataset.v); if (['ajustar', 'evoluir', 'zerar', 'ideia', 'denovo'].includes(b.dataset.t)) { recomecar(); if (b.dataset.t === 'evoluir') { pe.innerHTML = `<h2 style="font-size:19px;font-weight:800">Os setores responderam</h2>${cartas()}<button class="bt v largo" data-t="denovo">${ic('play')}Jogar o resultado</button>`; pausa = true } }
    if (b.dataset.t === 'planta') K.fechar()
  }
  pe.oninput = (e) => { if (e.target.dataset.campo) { regular(e.target); recomecar(); chave = 'joga'; pe.querySelector('[data-testar]')?.removeAttribute('hidden') } }
  const laco = (ms) => {
    if (!vivo) return; requestAnimationFrame(laco)
    const dt = Math.min(0.05, (ms - ant) / 1000 || 0); ant = ms; t += dt; sobra += dt; j.amassa = Math.max(0, (j.amassa || 0) - dt * 6)
    if (pausa) sobra = 0
    while (sobra > 1 / 120 && !pausa) { sobra -= 1 / 120; passo(j, 1 / 120); for (const ev of j.eventos) { som(ev); if (ev === 'pouso') j.amassa = 1; if (ev === 'choque') navigator.vibrate?.(30) } painel() }
    const u = Math.min(c.width / 10.5, c.height / 7.2), alvo = Math.max(-0.8, Math.min(LARGO - c.width / u, j.x - (c.width / u) * 0.36)); camx = camx < -0.9 ? alvo : camx + (alvo - camx) * Math.min(1, dt * 7)
    if (c.width) pintar(c, j, t, { x: camx, u, base: 0.78 })
  }
  requestAnimationFrame(laco); painel()
}
function prova(chegou, j) { E.provas[chaveProva()] = chegou ? { ok: true, estrela: j.estrela, tempo: j.t, pulos: j.pulos } : { ok: false }; salvar() }

// ---------- decisão ----------
const escolha = () => `<div class="duas">${Object.entries(SAIDAS).map(([k, s]) => `<button class="saida" data-t="ajustar" data-v="${k}"><em>${s.alcance}</em><b>${s.titulo}</b><p>${s.porque}</p></button>`).join('')}</div>`
function acao(t, v) {
  if (t === 'ajustar') { E.v = { ...PADRAO, [SAIDAS[v].campo]: SAIDAS[v].sugerido }; E.saida = v; E.evoluiu = false; E.resp = []; E.fim = null }
  if (t === 'evoluir') { E.saida ||= E.v.pulo !== PADRAO.pulo ? 'pulo' : 'plataforma'; E.resp = respostas(E.saida, E.v); for (const r of E.resp) if (r.muda) Object.assign(E.v, r.muda); E.evoluiu = true; E.lidos = [] }
  if (t === 'ideia') { const r = E.resp.find((x) => x.opcao); Object.assign(E.v, r.opcao.muda); r.aceita = true }
  if (t === 'zerar') { E.v = { ...PADRAO }; E.saida = null; E.evoluiu = false; E.resp = []; E.fim = null }
  if (t === 'ficar') { E.fim = chaveProva(); K.avisar('Decisão guardada no treino. Num projeto de verdade, isto vira um pedido para você conferir.') }
  if (t === 'limpar') E = vazio()
  if (t === 'lido') E.lidos.push(K.sala())
  salvar()
}
function regular(i) { const c = i.dataset.campo; E.v = { ...(E.evoluiu || (E.saida && SAIDAS[E.saida].campo !== c) ? PADRAO : E.v), [c]: +i.value }; E.saida = c; E.evoluiu = false; E.resp = []; E.fim = null; salvar(); const o = i.previousElementSibling?.querySelector('output'); if (o) o.textContent = n1(+i.value) }
const controle = (k) => `<label class="valor" for="r-${k}"><span>${SAIDAS[k].rotulo} <span class="tag">valor provisório</span></span><output>${n1(E.v[k])}</output></label><input id="r-${k}" type="range" data-campo="${k}" min="${LIMITES[k][0]}" max="${LIMITES[k][1]}" step="0.1" value="${E.v[k]}">`
const cartas = () => E.resp.map((r) => { const [i, n, c] = TIPO[r.tipo]; return `<div class="resp"><header><b>${SETORES[r.setor].nome}</b><span class="tag ${c}">${ic(i)}${n}</span></header><p>${r.texto}</p>${r.opcao ? (E.v.degrau ? '<p><b>Você aceitou esta ideia.</b></p>' : `<button class="bt" style="margin-top:8px" data-t="ideia">${ic('ideia')}${r.opcao.rotulo}</button>`) : ''}</div>` }).join('')
const NOMES = { original: 'Original', rapido: 'Ajuste rápido', pulo: 'Pulo maior', plataforma: 'Plataforma mais perto', degrau: 'Plataforma alta com degrau' }
const placar = () => { const L = Object.entries(E.provas); return L.length ? `<table class="placar"><tr><th>Versão</th><th>Chega?</th><th>Estrela</th></tr>${L.map(([k, p]) => `<tr><td>${NOMES[k]}${E.fim === k ? ' <span class="tag ok">escolhida</span>' : ''}</td><td>${p.ok ? 'Sim' : 'Não'}</td><td>${p.ok ? (p.estrela ? 'Pegou' : 'Não pegou') : '—'}</td></tr>`).join('')}</table>` : '' }
function resultado(j) {
  const outra = E.saida === 'pulo' ? 'plataforma' : 'pulo'
  return `<h2 style="font-size:19px;font-weight:800">Você chegou${j.estrela ? ' e pegou a estrela' : ''}</h2><p>${E.saida === 'pulo' ? (j.estrela ? 'O pulo maior abriu um caminho novo no alto.' : 'Com este pulo, a estrela no alto fica ao alcance. Dá para tentar.') : 'O trecho ficou possível e o pulo continua o mesmo. A estrela no alto segue fora do alcance.'}</p>${placar()}
  <div class="acoes" style="display:grid;gap:8px">${E.evoluiu ? `<button class="bt v largo" data-t="ficar">${ic('certo')}Ficar com esta versão</button>` : '<button class="bt v largo" data-t="evoluir">Avisar os setores</button>'}<button class="bt largo" data-t="ajustar" data-v="${outra}">Experimentar: ${SAIDAS[outra].titulo.toLowerCase()}</button><button class="bt largo" data-t="denovo">Jogar de novo</button><button class="bt largo" data-t="planta">Voltar ao estúdio</button></div>`
}

// ---------- salas do treino ----------
const DIZ = {
  planejamento: ['Meta', 'Um trecho curto em que a pessoa aprende a pular e chega à bandeira.'], gamedesign: ['Regra', 'A bola anda sozinha. O único comando é pular.'], programacao: ['Comportamento', 'A altura do pulo e a posição das plataformas são valores que dá para regular.'],
  arte: ['Paleta', 'Verde para o chão, madeira para as paredes, vermelho para o perigo e dourado para o prêmio.'], personagens: ['Bola', 'Forma neutra. Estica ao subir e amassa ao chegar.'], cenarios: ['Trecho', 'Um bloco, uma plataforma, um corredor com teto e a bandeira.'],
  narrativa: ['Texto', 'O trecho não tem diálogo.'], audio: ['Sons', 'Pulo e chegada.'], interface: ['Comando', 'Um toque em qualquer lugar da tela.'], testes: ['Problema encontrado', 'A plataforma está em 2,6 blocos e o pulo chega a 1,7.'], distribuicao: ['Entrega', 'Este trecho existe só no treino. Nada é publicado.'],
}
export const treino = {
  iniciar(k) { K = k; E = { ...vazio(), ...k.ler('treino', {}) } },
  jogar, partida: () => atual?.(),
  estado(s) {
    const r = E.resp.find((x) => x.setor === s)
    if (r) return r.tipo === 'ideia' ? (E.v.degrau ? 'ok' : 'revisar') : r.tipo === 'nao' ? 'ok' : E.lidos.includes(s) ? 'ok' : 'mudou'
    if (mudou() && !E.evoluiu) return SETORES[SAIDAS[E.saida].setor] && s === SAIDAS[E.saida].setor ? 'mudou' : respostas(E.saida, E.v).some((x) => x.setor === s && x.tipo !== 'nao') ? 'revisar' : 'ok'
    return s === 'testes' && !mudou() ? 'revisar' : 'ok'
  },
  fios() { if (!mudou()) return [['testes', 'gamedesign'], ['testes', 'cenarios']]; const de = SAIDAS[E.saida].setor; return (E.resp.length ? E.resp : respostas(E.saida, E.v)).filter((r) => r.tipo !== 'nao').map((r) => (E.evoluiu ? [r.setor, de] : [de, r.setor])) },
  telas() {
    const q = { html: '<canvas class="trecho" style="width:100%;height:100%;display:block"></canvas>' }, T = Object.fromEntries([...ORDEM, 'mesa'].map((s) => [s, { principal: { html: `<div class="cartaz"><b>${DIZ[s]?.[0]}</b><p>${DIZ[s]?.[1]}</p></div>` } }]))
    for (const s of ['gamedesign', 'cenarios', 'testes', 'mesa', 'personagens', 'programacao']) T[s].principal = q
    for (const s of ['arte', 'personagens', 'cenarios', 'interface', 'distribuicao']) T[s].tablet = { html: `<div class="cartaz ferr">${ic('ferramenta')}</div>` }
    T.programacao.esquerda = { html: `<pre class="codigo" style="font-size:1.3em">pulo = ${E.v.pulo.toFixed(1)}\nplataforma = ${E.v.plataforma.toFixed(1)}\nteto = ${E.v.teto.toFixed(1)}\ndegrau = ${E.v.degrau}</pre>` }; T.programacao.direita = { html: `<div class="cartaz lista escuro"><b>${mudou() ? 'Mudou' : 'Original'}</b><p>${esc(nomeV())}</p></div>` }
    T.interface.segunda = q; T.distribuicao.segunda = { html: '<div class="cartaz etapa"><b>Simulação</b></div>' }; T.distribuicao.terceira = T.distribuicao.segunda
    return T
  },
  ligarTelas(r) { r.querySelectorAll('canvas.trecho').forEach((c) => quadro(c)) },
  cartao() {
    const [t, p, b] = !Object.keys(E.provas).length && !mudou() ? ['Jogue e ache o problema', 'Leve a bola até a bandeira. Em algum ponto você vai travar.', `<button class="bt v largo" data-a="jogar">${ic('play')}Jogar o trecho</button>`]
      : !mudou() ? ['Escolha uma saída', 'Testes avisou que o pulo não alcança a plataforma.', escolha()]
      : !E.evoluiu ? ['Você está num ajuste rápido', `${SAIDAS[E.saida].titulo}. Os outros setores ainda não sabem dessa mudança.`, `<button class="bt largo" data-a="jogar">${ic('play')}Testar assim</button><button class="bt v largo" data-t="evoluir">Avisar os setores</button>`]
      : [E.fim ? 'Decisão tomada' : 'Os setores responderam', E.fim ? 'Você comparou, escolheu e viu quem precisou ajustar. Num projeto de verdade, o caminho é o mesmo.' : 'Leia as respostas e jogue o resultado.', `${E.fim ? '' : cartas()}<button class="bt v largo" data-a="${E.fim ? 'projetos' : 'jogar'}">${E.fim ? 'Abrir um projeto de verdade' : ic('play') + 'Jogar o resultado'}</button>`]
    return `<section class="cartao" data-treino><span class="tag sim">Simulação</span><h2 style="margin-top:8px">${t}</h2><p>${p}</p>${placar()}<div style="display:grid;gap:8px;margin-top:12px">${b}${mudou() || Object.keys(E.provas).length ? '<button class="bt largo" data-t="limpar">Recomeçar o treino</button>' : ''}</div></section>`
  },
  sala(s) {
    const r = E.resp.find((x) => x.setor === s), k = Object.keys(SAIDAS).find((x) => SAIDAS[x].setor === s)
    let h = `<div class="versao"><span class="tag sim">Simulação</span><span class="tag">${esc(nomeV())}</span></div>`
    if (s === 'mesa') return h + this.cartao().replace('<span class="tag sim">Simulação</span>', '').replace('class="cartao"', 'class="calmo" style="margin-top:14px"')
    h += `<h3>${DIZ[s][0]}</h3><p class="sub">${s === 'testes' && mudou() ? 'Confira o trecho com a mudança e compare com as outras versões.' : DIZ[s][1]}</p>`
    if (r) { const [i, n, c] = TIPO[r.tipo]; h += `<div class="pedido"><span class="tag ${c}">${ic(i)}${n}</span><p>${r.texto}</p>${r.opcao && !E.v.degrau ? `<button class="bt e" style="margin-top:10px" data-t="ideia">${r.opcao.rotulo}</button>` : r.tipo === 'ajustei' && !E.lidos.includes(s) ? `<button class="bt" style="margin-top:10px" data-t="lido">${ic('certo')}Já conferi</button>` : ''}</div>` }
    else if (mudou() && !E.evoluiu && this.estado(s) === 'revisar') h += `<div class="pedido"><b>Precisa revisar</b><p>${SETORES[SAIDAS[E.saida].setor].nome} mudou: ${SAIDAS[E.saida].titulo.toLowerCase()}. Este setor ainda não respondeu.</p><button class="bt e" style="margin-top:10px" data-t="evoluir">Avisar os setores</button></div>`
    if (k) h += `<h3>Ajuste rápido</h3><p class="sub">${SAIDAS[k].alcance}. Mude o valor e jogue na hora.</p>${controle(k)}`
    if (s === 'cenarios') h += `<p class="sub">Teto do corredor: <b>${n1(E.v.teto)}</b>${E.v.degrau ? ' · com degrau' : ''}</p>`
    if (s === 'audio') h += `<div class="acoes" style="display:flex;gap:8px;margin-top:12px"><button class="bt" data-som-t="pulo">${ic('som')}Pulo</button><button class="bt" data-som-t="pouso">${ic('som')}Chegada</button></div>`
    if (s === 'testes') h += placar()
    return h + `<button class="bt v largo" style="margin-top:18px" data-a="jogar">${ic('play')}Jogar ${esc(nomeV() === 'original' ? 'o original' : nomeV())}</button>`
  },
  ligar(el) { el.oninput = (e) => { if (e.target.dataset.campo) { regular(e.target); document.querySelectorAll('canvas.trecho').forEach((c) => quadro(c)) } }; el.onchange = (e) => { if (e.target.dataset.campo) K.desenhar() } },
}
document.addEventListener('click', (e) => {
  const s = e.target.closest('[data-som-t]'); if (s) return som(s.dataset.somT)
  const b = e.target.closest('[data-t]'); if (!b || b.closest('.tela-cheia')) return
  acao(b.dataset.t, b.dataset.v)
  if (b.dataset.t === 'ajustar') return jogar()
  K.desenhar(); if (b.dataset.t === 'evoluir') K.avisar(`${plural(E.resp.length, 'setor respondeu', 'setores responderam')}.`)
})
