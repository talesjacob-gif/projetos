import { icone } from './icones.js'
import { projeto, parte, exemplo, tela } from './modelos.js'
import { criarMotor, transferir, inicial, imagem, ancestrais, interpolar, validar } from './motor.js'

const $ = (id) => document.getElementById(id)
const main = document.querySelector('main')
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const clicar = (id, fn) => ($(id).onclick = fn)
const montarIcones = () =>
  document.querySelectorAll('[data-i]').forEach((el) => {
    el.innerHTML = icone(el.dataset.i)
    if (el.title) el.setAttribute('aria-label', el.title)
  })
montarIcones()
let relogio
function aviso(txt) {
  $('aviso').textContent = txt
  $('aviso').hidden = false
  clearTimeout(relogio)
  relogio = setTimeout(() => ($('aviso').hidden = true), 3800)
}
function dialogo(titulo, conteudo) {
  $('assunto').textContent = titulo
  $('conteudo').innerHTML = conteudo
  if (!$('janela').open) $('janela').showModal()
}
const fechar = () => $('janela').close()
clicar('fechar', fechar)
const botao = (id, simbolo, texto, tipo = 'borda') =>
  `<button class="${tipo}" id="${id}">${icone(simbolo)}${texto}</button>`
const painel = (nome) => {
  main.dataset.painel = nome
  for (const btn of $('abas').children) btn.classList.toggle('ativo', btn.dataset.painel === nome)
}
for (const btn of $('abas').children) btn.onclick = () => painel(btn.dataset.painel)

let motor,
  p,
  id,
  clipe = 0,
  rodando = true,
  repetir = true,
  modo = 'interagir',
  aba = 'animar'
let zoom = 100,
  sujo = false,
  simulando = false,
  arrasto = null,
  pose = null
let estado = inicial(),
  alvo = [0, 0],
  historico = [],
  futuro = []
const selecionada = () => p.partes.find((a) => a.id === id)
const ciclo = () => p.ciclos[clipe]
const posicao = () => (clipe ? Math.max(estado.toque, 0) : estado.tempo)
const cor = ['#6be3c4', '#a29bff', '#f4b67d']
const papeis = { corpo: 'Corpo', cabeca: 'Cabeça', olho: 'Olho', cauda: 'Cauda', livre: 'Livre' }
const comandos = {
  respirar: ['Wind', 'Respiração'],
  piscar: ['Eye', 'Piscar'],
  olhar: ['Focus', 'Seguir o olhar'],
  toque: ['MousePointerClick', 'Reagir ao toque'],
}
function snapshot() {
  // As texturas são strings imutáveis e podem ser partilhadas entre versões.
  const { imagens, referencia, ...dados } = p
  return { ...structuredClone(dados), imagens: { ...imagens }, referencia }
}
function registrar() {
  historico.push(snapshot())
  if (historico.length > 35) historico.shift()
  futuro = []
  sujo = true
  botoes()
}
function botoes() {
  $('desfazer').disabled = !historico.length
  $('refazer').disabled = !futuro.length
}
async function voltar(de, para) {
  if (!de.length) return
  para.push(snapshot())
  await abrir(de.pop(), false)
  sujo = true
}
clicar('desfazer', () => voltar(historico, futuro))
clicar('refazer', () => voltar(futuro, historico))
async function abrir(novo, limpar = true) {
  await motor.montar(novo)
  p = novo
  simulando = false
  if (limpar) {
    repetir = true
    $('repetir').classList.add('ativo')
    aba = 'animar'
    historico = []
    futuro = []
    sujo = false
    clipe = 0
    id = null
    estado = inicial()
    setZoom(100)
    selecionarModo('interagir')
    tocar(true)
  }
  id = selecionada()?.id || p.partes[0]?.id
  pose = null
  atualizar()
}
async function remontar() {
  await motor.montar(p)
  atualizar()
}
function atualizar() {
  $('nome').textContent = p.nome
  $('fantasma').src = p.referencia || 'arte/simbolo.svg'
  $('fantasma').hidden = $('referencia').hidden || !p.referencia
  $('vazio').hidden = !!p.partes.length
  $('testar').disabled = !p.movimentos.toque || !p.partes.length
  botoes()
  camadas()
  movimentos()
  inspecao()
  trilhas()
  mapa()
}
function selecionar(chave) {
  id = chave
  pose = null
  camadas()
  inspecao()
  mapa()
  trilhas()
}
function miniatura(b) {
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d')
  c.width = c.height = 92
  c.className = 'thumb'
  const raiz = ancestrais(p, b).find((a) => !a.area)
  const [x, y, rx, ry] = b.area || [375, 400, 410, 410]
  const d = Math.max(rx, ry) * 1.8
  imagem(p.imagens[raiz.id]).then((img) => ctx.drawImage(img, x - d / 2, y - d / 2, d, d, 0, 0, 92, 92))
  return c
}
function camadas() {
  const lista = $('camadas')
  lista.replaceChildren()
  // A ordem visual é da frente para trás, com regiões agrupadas à sua pintura.
  const ordenadas = []
  for (const raiz of [...p.partes].reverse().filter((a) => !a.area)) {
    ordenadas.push(
      raiz,
      ...p.partes.filter((a) => a.area && ancestrais(p, a).find((v) => !v.area) === raiz),
    )
  }
  for (const b of ordenadas) {
    const linha = document.createElement('div')
    linha.className = 'item' + (id === b.id ? ' escolhida' : '') + (!b.ativa ? ' desligada' : '')
    linha.innerHTML = `<button title="${esc(b.nome)}">${esc(b.nome)}</button><button data-i title="${b.area ? 'Alternar deformação' : 'Alternar visibilidade'}" aria-pressed="${b.ativa}">${icone(b.ativa ? 'Eye' : 'EyeOff')}</button>`
    const btn = linha.firstChild
    btn.style.paddingLeft = 6 + Math.min(2, ancestrais(p, b).length - 1) * 12 + 'px'
    btn.prepend(miniatura(b))
    btn.onclick = () => selecionar(b.id)
    linha.lastChild.onclick = () => {
      registrar()
      b.ativa = !b.ativa
      camadas()
    }
    lista.append(linha)
  }
  const pilha = p.partes.filter((b) => !b.area)
  const n = pilha.indexOf(selecionada())
  $('subir').disabled = n < 0 || n === pilha.length - 1
  $('descer').disabled = n <= 0
  $('apagar').disabled = $('renomear').disabled = !selecionada()
  const ordenar = (delta) => {
    registrar()
    const a = p.partes.indexOf(pilha[n]),
      b = p.partes.indexOf(pilha[n + delta])
    ;[p.partes[a], p.partes[b]] = [p.partes[b], p.partes[a]]
    remontar()
  }
  clicar('subir', () => ordenar(1))
  clicar('descer', () => ordenar(-1))
}
function movimentos() {
  $('movimentos').innerHTML = ''
  for (const [chave, [i, nome]] of Object.entries(comandos)) {
    const btn = document.createElement('button')
    btn.className = 'mov'
    btn.setAttribute('aria-pressed', p.movimentos[chave])
    btn.innerHTML = icone(i, 17) + nome + '<span class="chave"></span>'
    btn.onclick = () => {
      registrar()
      p.movimentos[chave] = !p.movimentos[chave]
      atualizar()
    }
    $('movimentos').append(btn)
  }
}
function bloco(node, simbolo, titulo) {
  const el = document.createElement('div')
  el.className = 'bloco'
  el.innerHTML = '<h3>' + icone(simbolo, 16) + esc(titulo) + '</h3>'
  node.append(el)
  return el
}
function pintarBarra(input) {
  input.style.setProperty('--peso', (100 * (+input.value - input.min)) / (input.max - input.min) + '%')
}
function barra(el, nome, dados, campo, min, max, unidade = '', passo = 1, fn = () => {}) {
  const label = document.createElement('label')
  label.innerHTML = `${esc(nome)}<span class="valor"></span><input type="range" aria-label="${esc(nome)}" min="${min}" max="${max}" step="${passo}" value="${dados[campo]}">`
  const input = label.lastChild
  function ler() {
    label.firstElementChild.textContent = input.value.replace('.', ',') + unidade
    pintarBarra(input)
  }
  let mudou = false
  input.oninput = () => {
    if (!mudou) {
      registrar()
      mudou = true
    }
    dados[campo] = Number(input.value)
    ler()
    fn()
    mapa()
  }
  input.onchange = () => (mudou = false)
  ler()
  el.append(label)
}
function opcoes(el, titulo, lista, valor, fn) {
  const l = document.createElement('label')
  l.textContent = titulo
  const sel = document.createElement('select')
  for (const [k, v] of Object.entries(lista)) sel.add(new Option(v, k))
  sel.value = valor
  sel.onchange = () => {
    registrar()
    fn(sel.value)
  }
  l.append(sel)
  el.append(l)
}
function inspecao() {
  const b = selecionada(),
    el = $('inspecao')
  el.replaceChildren()
  $('selecao').replaceChildren()
  $('animar').classList.toggle('ativo', aba === 'animar')
  $('montar').classList.toggle('ativo', aba === 'montar')
  if (!b) return
  $('selecao').innerHTML =
    `<div><b>${esc(b.nome)}</b><small>${b.area ? 'Região da malha' : 'Camada de imagem'}</small></div>`
  $('selecao').prepend(miniatura(b))
  if (pose) {
    const k = pose.ajustes[id]
    const r = bloco(el, 'Diamond', 'Pose · ' + (pose.t * ciclo().duracao).toFixed(2) + ' s')
    const i = ciclo().poses.indexOf(pose)
    if (i > 0 && i < ciclo().poses.length - 1) {
      const lista = ciclo().poses
      barra(
        r,
        'Instante',
        { t: pose.t * 100 },
        't',
        Math.floor(lista[i - 1].t * 100) + 1,
        Math.ceil(lista[i + 1].t * 100) - 1,
        '%',
        1,
        function () {
          pose.t = Number(r.querySelector('input').value) / 100
          ir(pose.t)
          trilhas()
        },
      )
    }
    barra(r, 'Deslocar X', k, 0, -300, 300, ' px')
    barra(r, 'Deslocar Y', k, 1, -300, 300, ' px')
    barra(r, 'Rotação', k, 2, -90, 90, '°')
    barra(r, 'Escala', k, 3, 30, 200, '%')
    barra(r, 'Curvatura', k, 4, -100, 100)
    const fim = document.createElement('div')
    fim.className = 'fila'
    fim.innerHTML =
      botao('fimPose', 'Check', 'Concluir', 'primario') + botao('removerPose', 'Trash2', 'Excluir')
    r.append(fim)
    $('removerPose').disabled = i === 0 || i === ciclo().poses.length - 1
    clicar('removerPose', () => {
      registrar()
      ciclo().poses.splice(i, 1)
      pose = null
      inspecao()
      trilhas()
    })
    clicar('fimPose', () => {
      pose = null
      inspecao()
      painel('tempo')
    })
  } else if (aba === 'animar') {
    const r = bloco(el, 'Activity', 'Movimento')
    barra(r, 'Respiração', p, 'intensidade', 0, 100, '%')
    barra(r, 'Duração do ciclo', ciclo(), 'duracao', 0.3, 10, ' s', 0.01, () => {
      ir(Math.min(1, posicao() / ciclo().duracao))
      trilhas()
    })
    barra(r, 'Elasticidade', p, 'elasticidade', 0, 100, '%')
    barra(r, 'Alcance do olhar', p, 'alcance', 0, 100, '%')
    const g = bloco(el, 'Clock3', 'Ajuste da parte')
    barra(g, 'Atraso', b, 'atraso', 0, 600, ' ms')
    barra(g, 'Curvatura', b, 'dobra', -100, 100)
  } else {
    const r = bloco(el, 'Link2', 'Vínculos')
    opcoes(r, 'Função', papeis, b.papel, (v) => {
      b.papel = v
      inspecao()
    })
    const pais = b.area ? {} : { '': 'Sem vínculo' }
    for (const a of p.partes) if (!ancestrais(p, a).includes(b)) pais[a.id] = a.nome
    opcoes(r, 'Segue', pais, b.pai, (v) => {
      b.pai = v
      remontar()
    })
    const g = bloco(el, 'Move', 'Transformação')
    barra(g, 'Posição X', b, 'dx', -750, 750, ' px')
    barra(g, 'Posição Y', b, 'dy', -800, 800, ' px')
    barra(g, 'Escala', b, 'escala', 5, 260, '%')
    barra(g, 'Rotação', b, 'angulo', -180, 180, '°')
    barra(g, 'Pivô X', b, 'x', 0, 750)
    barra(g, 'Pivô Y', b, 'y', 0, 800)
    if (b.area) {
      const h = bloco(el, 'ScanLine', 'Área de influência')
      ;['Centro X', 'Centro Y', 'Raio X', 'Raio Y'].forEach((nome, i) =>
        barra(h, nome, b.area, i, i > 1 ? 5 : 0, 800),
      )
    }
  }
}
for (const a of ['montar', 'animar'])
  clicar(a, () => {
    pose = null
    aba = a
    inspecao()
  })
function mapa() {
  $('mapa').innerHTML =
    modo === 'ossos'
      ? p.partes
          .map((b) => {
            const pai = p.partes.find((a) => a.id === b.pai)
            let html = pai
              ? `<path d="M${b.x} ${b.y} L${pai.x} ${pai.y}" stroke="#151a20" stroke-width="7"/><path d="M${b.x} ${b.y} L${pai.x} ${pai.y}" stroke="white" stroke-width="3"/>`
              : ''
            if (b.area && b.id === id) {
              const [x, y, w, h] = b.area
              html += `<rect x="${x - w}" y="${y - h}" width="${w * 2}" height="${h * 2}" fill="none" stroke="#6be3c4" stroke-width="3" stroke-dasharray="10 8"/>`
            }
            return (
              html +
              `<circle cx="${b.x}" cy="${b.y}" r="15" fill="${b.id === id ? '#6be3c4' : 'white'}" stroke="#181821" stroke-width="5"/>`
            )
          })
          .join('')
      : ''
}
function selecionarModo(m) {
  modo = m
  for (const tipo of ['interagir', 'mover', 'ossos']) $(tipo).classList.toggle('ativo', m === tipo)
  $('area').style.cursor = m === 'mover' ? 'move' : m === 'ossos' ? 'crosshair' : 'pointer'
  if (m !== 'interagir') {
    tocar(false)
    aba = 'montar'
    pose = null
    inspecao()
  }
  estado.estatico = m === 'ossos'
  mapa()
}
for (const m of ['interagir', 'mover', 'ossos']) clicar(m, () => selecionarModo(m))

function tocar(flag) {
  rodando = flag
  $('play').innerHTML = icone(rodando ? 'Pause' : 'Play')
  $('play').title = rodando ? 'Pausar' : 'Reproduzir'
  $('play').setAttribute('aria-label', $('play').title)
  if (flag && pose) {
    pose = null
    inspecao()
  }
  if (flag && modo === 'ossos') selecionarModo('interagir')
}
function ir(t) {
  simulando = false
  const valor = Math.min(1, Math.max(0, t)) * ciclo().duracao
  estado.tempo = clipe ? 0 : valor
  estado.toque = clipe ? valor : -1
}
function trilhas() {
  $('clipe').replaceChildren(...p.ciclos.map((c, i) => new Option(c.nome, i)))
  $('clipe').value = clipe
  const m = $('marcas')
  m.innerHTML = ''
  const n = window.innerWidth < 680 ? 4 : 10
  for (let i = 0; i <= n; i++)
    m.insertAdjacentHTML(
      'beforeend',
      `<span style="left:${(i / n) * 100}%">${((ciclo().duracao * i) / n).toFixed(1)}s</span>`,
    )
  $('nomes').replaceChildren()
  const todos = [...p.partes]
    .sort((a, b) => Number(a.papel === 'olho') - Number(b.papel === 'olho'))
    .slice(0, 3)
  if (selecionada() && !todos.includes(selecionada())) todos[2] = selecionada()
  todos.forEach((b, i) => {
    const btn = document.createElement('button')
    btn.innerHTML = '<i></i>' + esc(b.nome)
    btn.style.setProperty('--cor', cor[i])
    btn.onclick = () => selecionar(b.id)
    $('nomes').append(btn)
    const faixa = document.createElement('div')
    faixa.className = 'faixa'
    faixa.style.setProperty('--cor', cor[i])
    faixa.dataset.id = b.id
    for (const k of ciclo().poses) {
      const d = document.createElement('b')
      d.style.left = k.t * 100 + '%'
      d.title = 'Editar pose'
      d.dataset.t = k.t
      d.dataset.id = b.id
      faixa.append(d)
    }
    m.append(faixa)
  })
  $('trilhas').setAttribute('aria-valuemax', ciclo().duracao)
}
function editarPose() {
  if (!id) return
  tocar(false)
  if (modo === 'ossos') selecionarModo('interagir')
  const c = ciclo()
  let t = Math.round((posicao() / c.duracao) * 100) / 100
  if (clipe && (t === 0 || t === 1)) {
    aviso('Os extremos da reação preservam o repouso. Edite uma pose entre eles.')
    return
  }
  registrar()
  pose = c.poses.find((k) => Math.abs(k.t - t) < 0.009)
  if (!pose) {
    const ajustes = Object.fromEntries(
      p.partes.map((b) => [b.id, interpolar(c, b.id, t, p.elasticidade)]),
    )
    pose = { t, ajustes }
    c.poses.push(pose)
    c.poses.sort((a, b) => a.t - b.t)
  }
  pose.ajustes[id] ||= [0, 0, 0, 100, 0]
  if (!clipe && (t === 0 || t === 1)) {
    c.poses[0].ajustes[id] = c.poses.at(-1).ajustes[id] = pose.ajustes[id]
  }
  ir(pose.t)
  trilhas()
  inspecao()
  painel('direita')
  $('direita').scrollTop = 0
}
function alternar() {
  if (posicao() >= ciclo().duracao) ir(0)
  tocar(!rodando)
}
function avancar(d) {
  tocar(false)
  if (pose) {
    pose = null
    inspecao()
  }
  if (modo === 'ossos') selecionarModo('interagir')
  ir((posicao() + d) / ciclo().duracao)
}
clicar('play', alternar)
clicar('anterior', () => avancar(-1 / 60))
clicar('proximo', () => avancar(1 / 60))
clicar('inicio', () => avancar(-100))
clicar('novaPose', editarPose)
clicar('repetir', () => {
  if (simulando) {
    simulando = false
    repetir = false
  }
  repetir = !repetir
  $('repetir').classList.toggle('ativo', repetir)
})
$('clipe').onchange = () => {
  $('repetir').classList.toggle('ativo', repetir)
  clipe = +$('clipe').value
  pose = null
  ir(0)
  trilhas()
  inspecao()
  tocar(true)
}
function buscar(e) {
  const rect = $('trilhas').getBoundingClientRect()
  ir((e.clientX - rect.left) / rect.width)
}
$('trilhas').onpointerdown = (e) => {
  tocar(false)
  if (modo === 'ossos') selecionarModo('interagir')
  if (e.target.dataset.t) {
    selecionar(e.target.dataset.id)
    ir(+e.target.dataset.t)
    editarPose()
    return
  }
  pose = null
  inspecao()
  $('trilhas').setPointerCapture(e.pointerId)
  buscar(e)
}
$('trilhas').onpointermove = (e) => {
  if ($('trilhas').hasPointerCapture(e.pointerId)) buscar(e)
}
function testar() {
  if (!p.movimentos.toque || !p.partes.length) return
  if (simulando && rodando) return
  clipe = 1
  pose = null
  simulando = true
  estado.toque = 0
  $('repetir').classList.remove('ativo')
  selecionarModo('interagir')
  trilhas()
  inspecao()
  tocar(true)
}
clicar('testar', testar)
function setZoom(v) {
  zoom = Math.min(250, Math.max(40, v))
  $('prancheta').style.setProperty('--zoom', zoom / 100)
  $('zoom').textContent = zoom + '%'
  $('prancheta').dispatchEvent(new Event('zoom'))
}
clicar('menos', () => setZoom(zoom - 10))
clicar('mais', () => setZoom(zoom + 10))
for (const a of ['ajustar', 'zoom']) clicar(a, () => setZoom(100))
clicar('ampliar', () => {
  const ativo = document.body.classList.toggle('amplo')
  $('ampliar').innerHTML = icone(ativo ? 'Minimize' : 'Maximize')
})
function ponto(e) {
  const r = $('ator').getBoundingClientRect()
  return [((e.clientX - r.x) * 750) / r.width, ((e.clientY - r.y) * 800) / r.height]
}
const limitar = (x, m = 1) => Math.max(-m, Math.min(m, x))
$('area').onpointerdown = (e) => {
  if (!e.isPrimary || !selecionada()) return
  const [x, y] = ponto(e)
  $('area').setPointerCapture(e.pointerId)
  if (modo === 'interagir') {
    arrasto = { x, y, tempo: performance.now(), dist: 0 }
  } else {
    if (modo === 'ossos') {
      const alvo = [...p.partes].reverse().find((b) => Math.hypot(x - b.x, y - b.y) < 32)
      if (alvo) selecionar(alvo.id)
    }
    const b = selecionada()
    registrar()
    arrasto = { x, y, dx: b.dx, dy: b.dy }
  }
}
$('area').onpointermove = (e) => {
  if (!e.isPrimary) return
  const [x, y] = ponto(e)
  if (modo === 'interagir') {
    alvo = [limitar((x - 375) / 300), limitar((y - 400) / 340)]
    if (arrasto) arrasto.dist = Math.hypot(x - arrasto.x, y - arrasto.y)
  } else if (arrasto) {
    const b = selecionada()
    if (modo === 'ossos') {
      b.x = Math.max(0, limitar(Math.round(x), 750))
      b.y = Math.max(0, limitar(Math.round(y), 800))
    } else {
      b.dx = limitar(Math.round(arrasto.dx + x - arrasto.x), 750)
      b.dy = limitar(Math.round(arrasto.dy + y - arrasto.y), 800)
    }
    mapa()
    inspecao()
  }
}
$('area').onpointerup = () => {
  if (modo === 'interagir' && arrasto && arrasto.dist < 20 && performance.now() - arrasto.tempo < 450)
    testar()
  arrasto = null
}
$('area').onpointercancel = () => (arrasto = null)
$('area').onpointerleave = () => (alvo = [0, 0])

function referencia(mostrar) {
  $('referencia').hidden = !mostrar
  $('fantasma').hidden = !mostrar || !p.referencia
  $('comparar').classList.toggle('ativo', mostrar)
  $('fantasma').style.opacity = $('opacidade').value / 100
  pintarBarra($('opacidade'))
}
$('opacidade').oninput = () => referencia(true)
clicar('comparar', () => (p.referencia ? referencia($('referencia').hidden) : importar(true)))
clicar('fecharRef', () => referencia(false))
clicar('trocar', () => importar(true))
clicar('lado', () => {
  motor.renderizar({ ...inicial(), estatico: true })
  const foto = $('ator').toDataURL()
  dialogo(
    'Comparação em repouso',
    '<div class="fila"><div>Referência<img></div><div>Montagem<img></div></div>',
  )
  const imgs = $('conteudo').querySelectorAll('img')
  imgs[0].src = p.referencia
  imgs[1].src = foto
})
function importar(ref = false) {
  fechar()
  const input = $('arquivo')
  input.value = ''
  input.onchange = async () => {
    const arquivo = input.files[0]
    if (!arquivo) return
    const url = URL.createObjectURL(arquivo)
    try {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(arquivo.type))
        throw Error('Escolha uma imagem PNG, JPEG ou WebP.')
      const img = await imagem(url)
      const ctx = tela(),
        s = Math.min(750 / img.width, 800 / img.height)
      ctx.drawImage(
        img,
        (750 - img.width * s) / 2,
        (800 - img.height * s) / 2,
        img.width * s,
        img.height * s,
      )
      registrar()
      if (ref) {
        p.referencia = ctx.canvas.toDataURL()
        referencia(true)
      } else {
        id = 'i' + Date.now()
        const b = parte(
          id,
          arquivo.name.split('.')[0].slice(0, 30) || 'Imagem',
          p.partes.length ? 'livre' : 'corpo',
          375,
          400,
        )
        p.imagens[id] = ctx.canvas.toDataURL()
        p.partes.push(b)
        p.referencia ||= p.imagens[id]
        aba = 'montar'
      }
      pose = null
      await remontar()
    } catch (err) {
      aviso(err.message)
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  input.click()
}
clicar('vazio', () => importar())
clicar('adicionar', () => {
  if (p.partes.length >= 24) return aviso('Limite de 24 partes por personagem.')
  dialogo(
    'Adicionar ao personagem',
    botao('img', 'Image', 'Importar imagem') +
      '<p>Cria uma camada independente. Para manter o recorte, use PNG transparente.</p>' +
      botao('regiao', 'Bone', 'Criar região na malha') +
      '<p>Move uma área da pintura selecionada. Ajuste o pivô e o alcance em Montagem.</p>',
  )
  clicar('img', () => importar())
  $('regiao').disabled = !id
  clicar('regiao', () => {
    registrar()
    const b = parte('r' + Date.now(), 'Nova região', 'livre', 375, 400, id, [375, 400, 150, 160])
    p.partes.push(b)
    id = b.id
    fechar()
    selecionarModo('ossos')
    remontar()
    painel('direita')
  })
})
function nomear(obj) {
  dialogo(
    'Renomear',
    '<input aria-label="Nome" id="texto" maxlength="40">' +
      botao('ok', 'Check', 'Confirmar', 'primario'),
  )
  $('texto').value = obj.nome
  $('texto').select()
  $('texto').onkeydown = (e) => {
    if (e.key === 'Enter') $('ok').click()
  }
  clicar('ok', () => {
    if (!$('texto').value.trim()) return
    registrar()
    obj.nome = $('texto').value.trim()
    atualizar()
    fechar()
  })
}
clicar('renomear', () => nomear(selecionada()))
clicar('apagar', () => {
  const pai = selecionada().pai
  const remover = p.partes.filter(
    (b) => ancestrais(p, b).find((a) => !a.area) === selecionada() || b.id === id,
  )
  dialogo(
    'Remover ' + selecionada().nome + '?',
    `<p>Partes removidas: ${remover.map((a) => esc(a.nome)).join(', ')}.</p>` +
      botao('ok', 'Trash2', 'Remover'),
  )
  clicar('ok', () => {
    registrar()
    p.partes = p.partes.filter((a) => !remover.includes(a))
    for (const b of remover) {
      delete p.imagens[b.id]
      for (const c of p.ciclos) for (const k of c.poses) delete k.ajustes[b.id]
      for (const a of p.partes) if (a.pai === b.id) a.pai = a.area ? pai : ''
    }
    // Uma região removida pode ter outras regiões vinculadas à mesma pintura.
    for (const a of p.partes) if (a.area && !a.pai) a.pai = p.partes.find((b) => !b.area).id
    id = p.partes[0]?.id
    pose = null
    fechar()
    remontar()
  })
})
function baixar(dados, sufixo) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(dados)], { type: 'application/json' }))
  a.download = (p.nome.replace(/[^A-Za-z0-9_-]/g, '_') || 'personagem') + '.' + sufixo + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
clicar('salvar', () => {
  baixar(p, 'projeto')
  sujo = false
  aviso('Projeto salvo em arquivo. Use Abrir para retomar a edição.')
})
clicar('exportar', () => {
  if (!p.partes.length) return aviso('Importe uma imagem antes de exportar.')
  dialogo(
    'Exportar personagem',
    '<p>O pacote inclui as pinturas, a malha e os dois movimentos. A referência fica apenas no projeto editável.</p>' +
      botao('pacote', 'Download', 'Baixar pacote para o jogo', 'primario') +
      '<a href="./integracao/README.md" target="_blank">Integração no Godot</a><a href="./exemplos/index.html" target="_blank">Experimentar os exemplos</a>',
  )
  clicar('pacote', () => {
    const { referencia, ...dados } = p
    baixar(dados, 'personagem')
    fechar()
  })
})
async function trocar(fabrica) {
  if (sujo && !confirm('Abrir outro projeto e descartar as alterações ainda não salvas?')) return
  try {
    await abrir(await fabrica())
    referencia(false)
    fechar()
  } catch (e) {
    aviso(e.message)
  }
}
clicar('projeto', () => {
  dialogo(
    'Projeto',
    botao('novo', 'FilePlus', 'Novo projeto') +
      botao('ler', 'FolderOpen', 'Abrir arquivo salvo') +
      botao('batizar', 'Pencil', 'Renomear projeto') +
      botao('transferir', 'Copy', 'Trazer movimento de outro projeto') +
      '<small>Exemplos editáveis</small>' +
      botao('pasqualin', 'Box', 'Pasqualin · Camaleão') +
      botao('pipa', 'Box', 'Pipa · Coruja') +
      botao('manual', 'CircleHelp', 'Guia rápido'),
  )
  clicar('batizar', () => nomear(p))
  clicar('transferir', trazer)
  clicar('novo', () => trocar(() => projeto()))
  clicar('manual', guia)
  for (const tipo of ['pasqualin', 'pipa']) clicar(tipo, () => trocar(() => exemplo(tipo)))
  clicar('ler', () => {
    $('leitor').value = ''
    $('leitor').click()
  })
})
$('leitor').onchange = () => {
  const arq = $('leitor').files[0]
  if (!arq) return
  fechar()
  trocar(async () => {
    if (arq.size > 100e6) throw Error('Use um projeto com menos de 100 MB.')
    const dados = validar(JSON.parse(await arq.text()))
    dados.referencia ||= Object.values(dados.imagens)[0] || ''
    return dados
  })
}
function trazer() {
  fechar()
  const arquivo = document.createElement('input')
  arquivo.type = 'file'
  arquivo.accept = '.json,application/json'
  arquivo.onchange = async () => {
    try {
      if (!arquivo.files.length) return
      const outro = validar(JSON.parse(await arquivo.files[0].text()))
      const { ciclo: novo, partes } = transferir(outro, p, clipe)
      dialogo(
        'Trazer movimento',
        `<p>Substituir <b>${esc(ciclo().nome)}</b> por <b>${esc(novo.nome)}</b> de ${esc(outro.nome)}? As funções de ${partes} de ${outro.partes.length} partes têm correspondência. A pintura e o restante do projeto serão preservados.</p>` +
          botao('ok', 'Copy', 'Aplicar movimento', 'primario'),
      )
      clicar('ok', () => {
        registrar()
        p.ciclos[clipe] = novo
        pose = null
        ir(0)
        fechar()
        atualizar()
        tocar(true)
      })
    } catch (e) {
      aviso(e.message)
    }
  }
  arquivo.click()
}
function guia() {
  dialogo(
    'Guia rápido',
    `<p><b>1. Escolha um projeto.</b> Abra o menu no nome do personagem para trocar de exemplo, abrir um arquivo ou começar do zero.</p>
  <p><b>2. Monte.</b> Use + em Camadas. A seta interage, a cruz move a parte e o osso revela os pivôs. Arraste um pivô para ajustar a rotação. Use a tela dividida para conferir a referência.</p>
  <p><b>3. Anime.</b> Selecione a parte, escolha Repouso ou Toque, arraste a linha do tempo e use + Pose. Toque num losango para editar. Os ajustes de uma reação se somam ao repouso.</p>
  <p><b>4. Teste.</b> Arraste o dedo para guiar os olhos. Toque para disparar a reação. Use a barra de espaço para pausar e as setas para avançar ou voltar um quadro.</p>
  <p><b>5. Guarde.</b> Salvar baixa o arquivo editável. Exporte o pacote para usar em outro jogo.</p><a href="./exemplos/index.html" target="_blank">Abrir exemplos</a>`,
  )
}
clicar('ajuda', guia)
window.addEventListener('beforeunload', (e) => {
  if (sujo) {
    e.preventDefault()
    e.returnValue = ''
  }
})
window.addEventListener('keydown', (e) => {
  if (!p || $('janela').open || ['INPUT', 'SELECT'].includes(e.target.tagName)) return
  if (e.key === 'Escape') document.body.classList.remove('amplo')
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    $(e.shiftKey ? 'refazer' : 'desfazer').click()
  }
  if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
    e.preventDefault()
    alternar()
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    avancar((e.key === 'ArrowLeft' ? -1 : 1) / 60)
  }
})
let ultimo = 0,
  segundo = 0,
  quadros = 0
document.addEventListener('visibilitychange', () => {
  ultimo = performance.now()
  alvo = [0, 0]
  arrasto = null
})
function quadro(agora) {
  const dt = Math.min(0.08, (agora - ultimo) / 1000)
  ultimo = agora
  if (!document.hidden && !$('janela').open) {
    if (rodando) {
      const t = (posicao() + dt * Number($('velocidade').value)) / ciclo().duracao
      if (simulando) {
        estado.tempo = (estado.tempo + dt * Number($('velocidade').value)) % p.ciclos[0].duracao
        estado.toque = t * ciclo().duracao
        if (t >= 1) {
          simulando = false
          clipe = 0
          estado.toque = -1
          $('repetir').classList.toggle('ativo', repetir)
          trilhas()
          inspecao()
        }
      } else if (t >= 1 && !repetir) {
        if (clipe) {
          clipe = 0
          repetir = true
          $('repetir').classList.add('ativo')
          trilhas()
          inspecao()
          ir(0)
        } else {
          ir(1)
          tocar(false)
        }
      } else ir(t % 1)
    }
    for (let i = 0; i < 2; i++) estado.olhar[i] += (alvo[i] - estado.olhar[i]) * (1 - Math.exp(-dt * 11))
    motor.renderizar(estado)
    $('cursor').style.left = (100 * posicao()) / ciclo().duracao + '%'
    $('trilhas').setAttribute('aria-valuenow', posicao().toFixed(2))
    $('contador').textContent = posicao().toFixed(2) + ' / ' + ciclo().duracao.toFixed(2) + ' s'
    quadros++
    if (agora - segundo > 900) {
      $('fps').textContent = Math.round((quadros * 1000) / (agora - segundo)) + ' FPS'
      segundo = agora
      quadros = 0
    }
  }
  requestAnimationFrame(quadro)
}
try {
  main.inert = true
  const telaAtor = $('ator')
  const ajustarResolucao = () => {
    const largura = Math.min(750, Math.ceil(telaAtor.getBoundingClientRect().width * devicePixelRatio))
    if (largura > 0 && telaAtor.width !== largura) {
      telaAtor.width = largura
      telaAtor.height = Math.round((largura * 800) / 750)
    }
  }
  new ResizeObserver(ajustarResolucao).observe(telaAtor)
  $('prancheta').addEventListener('zoom', ajustarResolucao)
  motor = await criarMotor(telaAtor)
  await abrir(await exemplo('pasqualin'))
  main.inert = false
  window.addEventListener('resize', trilhas)
  requestAnimationFrame(quadro)
} catch (e) {
  console.error(e)
  dialogo('Falha ao abrir o editor', '<p>' + esc(e.message) + '</p>')
}
