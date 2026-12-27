import { Filhote, clamp } from './movimento.js'
import { nomes, intervalo } from './expressoes.js'
import { laboratorio } from './laboratorio.js'
import { renderizador } from './render.js'
const el = (id) => document.getElementById(id),
  canvas = document.querySelector('canvas')
const footer = document.querySelector('footer'),
  header = document.querySelector('header')
let lab,
  model,
  draw,
  paused = false,
  speed = 1,
  last = 0,
  dirty = true,
  quality = 1
let width, height, topY, bottomY, center, unit
let livre,
  galeria = false,
  retrato = false,
  aderecos = true,
  inicioSerie = null,
  selecionada = null
const status = (id, v) => {
  if (el(id).getAttribute('aria-pressed') !== String(v)) el(id).setAttribute('aria-pressed', v)
}
const playIcon =
    '<svg viewBox="0 0 24 24" class="solid"><path d="M6 4.5q0-2 2-.9l12 7.5q1.6 1 0 2L8 20.5q-2 1-2-1Z"/></svg>',
  pauseIcon = el('pausa').innerHTML
function resize() {
  width = canvas.clientWidth
  height = canvas.clientHeight
  const density =
    Math.min(devicePixelRatio || 1, 2.35, Math.sqrt(1500000 / width / height)) *
    (quality < 0.7 && !document.body.classList.contains('rodando') ? 0.8 : 1)
  canvas.width = Math.round(width * density)
  canvas.height = Math.round(height * density)
  const horizontal = height <= 560 && width > height
  topY = horizontal ? 0 : header.getBoundingClientRect().bottom + 8
  bottomY = horizontal ? height : footer.getBoundingClientRect().top - 5
  center = (topY + bottomY) * 0.5
  dirty = true
}
function hint() {
  const m = model
  const text = m.orbit
    ? 'Arraste para girar · Toque em Girar para voltar'
    : paused
      ? 'Avance quadro a quadro ou gire o filhote'
      : m.wait
        ? 'Terminando o movimento…'
        : m.gait.on
          ? 'Toque em Parar ou gire para ver de perfil'
          : m.time - m.events.asas < 2.1
            ? 'Observe a dobra dos ombros'
            : m.time - m.events.pulo < 1.26
              ? 'Observe o pouso das patas'
              : m.touch
                ? 'Mova o dedo devagar para ele acompanhar'
                : m.time % 16 > 10
                  ? 'Toque na cabeça ou na barriga'
                  : 'Arraste o dedo para guiar o olhar'
  if (el('hint').textContent !== text) el('hint').textContent = text
  const andando = m.gait.on || m.wait === 'andar'
  status('andar', andando)
  status('girar', m.orbit)
  const label = el('andar').querySelector('span')
  if (label.textContent !== (andando ? 'Parar' : 'Andar'))
    label.textContent = andando ? 'Parar' : 'Andar'
  for (const key of ['asas', 'pulo'])
    status(key, m.wait === key || m.time - m.events[key] < (key === 'asas' ? 2.1 : 1.26))
}
function pause(v) {
  paused = v
  model.touch = null
  el('frame').hidden = !v
  el('pausa').innerHTML = v ? playIcon : pauseIcon
  el('pausa').setAttribute('aria-label', v ? 'Continuar' : 'Pausar')
  el('pausa').classList.toggle('on', v)
  dirty = true
}
function render(alvo = model, nivel = quality) {
  const paisagem = galeria && height <= 560 && width > height
  const largura = paisagem ? width - footer.offsetWidth - 116 : width
  unit = galeria
    ? Math.min((bottomY - topY) / (retrato ? 4.97 : 7.04), largura / (retrato ? 4.07 : 7.06))
    : Math.min((bottomY - topY) / alvo.altura, width / alvo.largura)
  const y = center + (galeria ? unit * ((retrato ? 4.05 : 2.89) - 2.684) : 0)
  draw(
    alvo,
    [
      (2 * unit) / width,
      (2 * unit) / height,
      1 - (2 * y) / height,
      paisagem ? (88 - footer.offsetWidth) / width : 0,
    ],
    nivel,
  )
  if (galeria) atualizarGaleria()
  else if (alvo === model) hint()
}

function entrarGaleria(entrar) {
  galeria = entrar
  document.body.classList.toggle('atuando', entrar)
  for (const id of ['hint', 'teste']) el(id).hidden = entrar
  for (const id of ['galeria', 'voltarLivre']) el(id).hidden = !entrar
  document.querySelector('nav').hidden = entrar
  document.querySelector('h1').textContent = entrar ? 'Expressões' : 'Pinguim'
  inicioSerie = selecionada = null
  if (entrar) {
    livre = model
    livre.touch = null
    model = new Filhote(livre.names)
    model.aderecos = aderecos
    model.orbit = true
    model.update(0)
  } else model = livre
  pause(false)
  resize()
}
function escolher(nome) {
  selecionada = nome
  model.expressao(nome)
  if (paused) pause(false)
  dirty = true
}
function avancar(dt, tempoVista = dt) {
  model.update(dt, tempoVista)
  if (inicioSerie !== null) {
    const i = Math.floor((model.time - inicioSerie + 1e-8) / intervalo)
    if (i >= nomes.length) inicioSerie = null
    else if (nomes[i] !== selecionada) {
      selecionada = nomes[i]
      model.expressao(selecionada)
    }
  }
}
function atualizarGaleria() {
  if (model.time - model.atuacao.inicio >= intervalo - 1e-8 && inicioSerie === null)
    selecionada = null
  for (const botao of el('emocoes').children) status(botao.id, botao.textContent === selecionada)
  const restante = inicioSerie === null ? null : Math.ceil(30 - (model.time - inicioSerie))
  const titulo = restante === null ? 'Ver as 8 · 30 s' : 'Parar · ' + restante + ' s'
  if (el('sequencia').textContent !== titulo) el('sequencia').textContent = titulo
  const angulo = Math.abs(model.baseAngle % 360)
  const girado = angulo > 1 && angulo < 359
  const legenda = girado ? 'Voltar de frente' : 'Arraste para girar'
  if (el('frente').textContent !== legenda) {
    el('frente').textContent = legenda
    el('frente').disabled = !girado
  }
}
function prepararGaleria() {
  nomes.forEach((nome, i) => {
    const botao = document.createElement('button')
    botao.id = 'gesto' + i
    botao.textContent = nome
    botao.onclick = () => {
      inicioSerie = null
      escolher(nome)
    }
    el('emocoes').append(botao)
  })
  el('expressoes').onclick = () => entrarGaleria(true)
  el('voltarLivre').onclick = () => entrarGaleria(false)
  function enquadrar(rosto) {
    retrato = rosto
    el('enquadrar').textContent = retrato ? 'Corpo inteiro' : 'Ver rosto'
    dirty = true
  }
  function mostrarAderecos(ativar) {
    aderecos = ativar
    status('aderecos', aderecos)
    el('aderecos').textContent = aderecos ? 'Com efeitos' : 'Sem efeitos'
    if (galeria) model.aderecos = aderecos
    dirty = true
  }
  el('enquadrar').onclick = () => enquadrar(!retrato)
  el('aderecos').onclick = () => mostrarAderecos(!aderecos)
  el('sequencia').onclick = () => {
    if (inicioSerie !== null) {
      inicioSerie = null
      escolher(null)
    } else {
      inicioSerie = model.time
      escolher(nomes[0])
    }
  }
  el('frente').onclick = () => {
    model.angle = ((((model.angle + 180) % 360) + 360) % 360) - 180
    model.baseAngle = 0
    dirty = true
  }
  const params = new URLSearchParams(location.search)
  if (params.has('rosto')) {
    enquadrar(true)
    mostrarAderecos(false)
  }
  if ((params.has('expressoes') || params.has('rosto')) && !params.has('passos'))
    entrarGaleria(true)
}
let frames = 0,
  elapsed = 0,
  real = 0,
  rendered = 0
function measure(delta) {
  if (paused || delta > 1) {
    real = rendered = 0
    el('fps').textContent = 'Pausa'
    return
  }
  real += delta
  rendered++
  if (real >= 1) {
    el('fps').textContent = Math.round(rendered / real) + ' fps'
    real = rendered = 0
  }
}
function loop(now) {
  const wall = Math.max(0, now - last) / 1000,
    d = Math.min(wall, 0.1)
  last = now
  if (lab.ocupado) {
    lab.quadro(now)
    requestAnimationFrame(loop)
    return
  }
  if (!el('fps').hidden) measure(wall)
  if (
    !paused ||
    dirty ||
    Math.abs(model.angle - (model.orbit ? model.baseAngle : 34 * model.g.speed)) > 0.04
  ) {
    const dt = paused ? 0 : (inicioSerie !== null ? Math.min(30, wall) : d) * speed
    const parts = Math.max(1, Math.ceil(dt * 60))
    for (let i = 0; i < parts; i++) avancar(dt / parts, d / parts)
    render()
    dirty = false
    if (!paused && quality > 0.5 && model.time > 1) {
      elapsed += d
      frames++
      if (elapsed > 1.8) {
        if (frames / elapsed < 35) {
          quality = quality > 0.8 ? 0.68 : 0.46
          resize()
        }
        elapsed = frames = 0
      }
    }
  }
  requestAnimationFrame(loop)
}
function controls() {
  el('logo').onclick = () => {
    el('fps').hidden = !el('fps').hidden
    el('logo').setAttribute('aria-pressed', String(!el('fps').hidden))
    rendered = real = 0
    el('fps').textContent = paused ? 'Pausa' : 'Medindo…'
  }
  el('pausa').onclick = () => pause(!paused)
  el('frame').onclick = () => {
    avancar(1 / 60)
    avancar(1 / 60)
    dirty = true
  }
  el('vel').onclick = () => {
    speed = speed === 1 ? 0.5 : speed === 0.5 ? 0.25 : 1
    el('vel').textContent = String(speed).replace('.', ',') + '×'
    el('vel').classList.toggle('on', speed !== 1)
  }
  for (const key of ['andar', 'asas', 'pulo'])
    el(key).onclick = () => {
      if (paused) pause(false)
      model.action(key)
    }
  el('girar').onclick = () => {
    model.orbit = !model.orbit
    model.baseAngle = model.angle
    model.touch = null
    dirty = true
    if (!model.orbit) {
      const a = 34 * model.g.speed
      model.angle = ((((model.angle - a + 540) % 360) + 360) % 360) - 180 + a
    }
  }
  let press = null
  const follow = (e) => {
    model.touch = {
      x: clamp((e.clientX - width / 2) / (width * 0.416), -1, 1),
      y: clamp((center - unit * 1.61 - e.clientY) / (2.81 * unit), -1, 1),
    }
  }
  canvas.onpointerdown = (e) => {
    if (lab.ocupado || press || !e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    press = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      a: model.angle,
      at: performance.now(),
      move: 0,
    }
    if (!model.orbit && !paused) follow(e)
  }
  canvas.onpointermove = (e) => {
    if (!press || e.pointerId !== press.id) return
    let dx = e.clientX - press.x,
      dy = e.clientY - press.y
    press.move = Math.max(press.move, Math.hypot(dx, dy))
    if (model.orbit) {
      model.baseAngle = press.a + (dx * 270) / Math.min(width, 560)
      dirty = true
    } else if (!paused) follow(e)
  }
  function up(e) {
    if (!press || press.id !== e.pointerId) return
    if (
      e.type === 'pointerup' &&
      !paused &&
      !model.orbit &&
      press.move < 12 &&
      performance.now() - press.at < 500
    ) {
      const z = (center - e.clientY) / unit + 2.68
      if (Math.abs(e.clientX - width / 2) < unit * 1.86 && z > 0 && z < 5.65)
        model.action(z > 3.6 ? 'carinho' : z < 0.7 ? 'pulo' : 'oi')
    }
    model.touch = null
    press = null
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = up
  window.addEventListener('resize', resize)
  window.visualViewport?.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => {
    last = performance.now()
    press = null
    model.touch = null
    dirty = true
  })
}
async function asset(path) {
  const r = await fetch(path)
  if (!r.ok) throw Error(path + ' ' + r.status)
  return path.endsWith('bin') ? r.arrayBuffer() : r.text()
}
async function start() {
  const [bones, ...data] = await Promise.all(
    ['ossos.json', 'malha.bin', 'pele.vert', 'pele.frag', 'fundo.frag'].map(asset),
  )
  model = new Filhote(JSON.parse(bones))
  draw = renderizador(canvas, ...data)
  resize()
  model.update(0)
  render()
  lab = laboratorio(model.names, render, resize, () => {
    last = performance.now()
    rendered = real = 0
    dirty = true
  })
  controls()
  prepararGaleria()
  el('load').hidden = true
  last = performance.now()
  requestAnimationFrame(loop)
}
el('retry').onclick = () => location.reload()
canvas.onwebglcontextlost = (e) => {
  e.preventDefault()
  el('erro').hidden = false
}
canvas.onwebglcontextrestored = () => location.reload()
start().catch((e) => {
  console.error(e)
  el('load').hidden = true
  el('erro').hidden = false
})
