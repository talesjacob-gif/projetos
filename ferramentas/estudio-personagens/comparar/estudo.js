import { carregar3D } from './modelo.js?v=ombros2'
import { criarMotor, inicial, validar, amostra } from '../motor.js'
import { preparar, criarModelo } from './superficie.js'
import { movimento } from './movimento.js'

const $ = (seletor) => document.querySelector(seletor)
const todos = (seletor) => [...document.querySelectorAll(seletor)]
const telas = todos('canvas')
const palcos = todos('section')
const tempo = $('#tempo')
const dica = $('#dica')
const camera = $('#giro')
const foco3D = new URLSearchParams(location.search).get('versao') === 'C'
const celular = matchMedia('(max-width:700px) and (orientation:portrait)')
const numero = (valor) => valor.toFixed(2).replace('.', ',')

async function montar() {
  if (foco3D) {
    const video = $('#estado a')
    video.href = '../validacao/pinguim-3d.mp4'
    video.textContent = 'Assistir à versão 3D'
  }
  const dados = await fetch('../personagens/pinguim.projeto.json')
  if (!dados.ok) throw Error('Não consegui abrir o projeto do pinguim.')
  const p = validar(await dados.json())
  const [motor, tecidos, volume] = await Promise.all([
    criarMotor(telas[0]),
    preparar(p),
    carregar3D(telas[2]),
  ])
  await motor.montar(p)
  const plano = criarModelo(telas[1], tecidos)

  const ciclos = ['Repouso', 'vergonha', 'pulo'].map((nome, i) => {
    const indice = p.ciclos.findIndex((c) => c.nome === nome)
    return { indice, nome: i === 0 ? 'olhar' : nome, duracao: p.ciclos[indice].duracao }
  })
  let versao,
    gesto = 'todos',
    atual,
    instante = 0,
    duracao = 0,
    velocidade = 1
  let tocando = !matchMedia('(prefers-reduced-motion: reduce)').matches
  let ultimo = performance.now(),
    arrastando = false,
    alvo,
    guia = [0, 0],
    toque = -Infinity
  const dialog = $('dialog')
  const botao = $('#play')
  const sombras = todos('.sombra')
  const marcar = (grupo, valor) =>
    todos('[data-' + grupo + ']').forEach((el) =>
      el.setAttribute('aria-pressed', el.dataset[grupo] === valor),
    )
  function escolher(nome) {
    gesto = nome
    instante = 0
    duracao = ciclos.reduce((d, c) => d + (gesto === 'todos' || c.nome === gesto ? c.duracao : 0), 0)
    marcar('gesto', gesto)
  }
  function selecionar(id) {
    versao = id
    marcar('versao', id)
    const foco = versao !== 'todas'
    $('.palcos').classList.toggle('foco', foco)
    $('#camera').hidden = versao !== 'C'
    palcos.forEach((el) => {
      el.hidden = foco && id !== el.dataset.id
      const b = el.querySelector('button')
      b.setAttribute('aria-label', foco ? 'Mostrar todas as versões' : 'Ampliar versão ' + el.dataset.id)
      b.querySelector('use').setAttribute('href', foco ? '#reduzir' : '#ampliar')
    })
  }

  function desenhar() {
    let segundo = instante
    const ciclo = ciclos.find((c, i) => {
      if (gesto !== 'todos') return c.nome === gesto
      if (segundo <= c.duracao || i === ciclos.length - 1) return true
      segundo -= c.duracao
      return false
    })
    const fase = segundo / ciclo.duracao
    const nome = ciclo.nome
    if (nome !== atual) {
      atual = nome
      dica.textContent = {
        olhar: 'Arraste sobre o pinguim para guiar o olhar.',
        vergonha: 'Compare a dobra dos ombros ao cobrir os olhos.',
        pulo: 'Observe os pés e a compressão no pouso.',
      }[nome]
    }
    for (const el of todos('[data-gesto]'))
      el.classList.toggle('ativo', gesto === 'todos' && el.dataset.gesto === nome)
    const r = nome === 'olhar' ? fase * Math.PI * 2 : 0
    const automatico = [0.88 * Math.sin(r) * Math.sin(r / 2), -0.62 * Math.sin(2 * r) * Math.sin(r / 2)]
    const olhar = automatico.map((v, i) => v + (guia[i] - v) * peso)
    const estado = {
      ...inicial(),
      tempo: nome === 'olhar' ? segundo : 0,
      olhar,
      indice: ciclo.indice,
      toque: ciclo.indice ? segundo : -1,
    }
    const respiracao = nome === 'olhar' ? segundo : Math.sin(fase * Math.PI) ** 2 * 0.43
    const pose = movimento(respiracao, nome, fase, olhar)
    for (let i = 0; i < 3; i++) {
      if (palcos[i].hidden) continue
      let altura = pose.altura
      if (i === 0) {
        motor.renderizar(estado)
        altura = Math.max(0, -(amostra(p, estado).partes.corpo?.[1] ?? 0))
      } else if (i === 1) plano(pose)
      else {
        const giro = versao === 'C' ? (+camera.value * Math.PI) / 180 : 0
        const livre = 1 - pose.esconder
        volume(
          nome,
          segundo,
          giro,
          (olhar[0] - automatico[0]) * livre,
          (olhar[1] - automatico[1]) * livre,
        )
      }
      sombras[i].style.transform = 'scale(' + (1 - 0.003 * altura) + ',' + (1 + 0.003 * altura) + ')'
      sombras[i].style.opacity = 1 - 0.0063 * altura
    }
    tempo.value = Math.round((instante / duracao) * 10000)
    tempo.style.setProperty('--valor', tempo.value / 100 + '%')
    tempo.setAttribute('aria-valuetext', numero(instante) + ' segundos')
    $('#cronometro').value = numero(instante) + ' / ' + numero(duracao) + ' s'
  }
  function tocar(valor) {
    tocando = valor
    botao.setAttribute('aria-label', valor ? 'Pausar' : 'Reproduzir')
    botao.querySelector('use').setAttribute('href', valor ? '#pausa' : '#tocar')
  }
  let peso = 0
  function quadro(agora) {
    const dt = Math.min(0.1, (agora - ultimo) / 1000)
    ultimo = agora
    if (!dialog.open && !document.hidden) {
      const seguir = arrastando || agora - toque < 1700
      const animar = seguir || peso > 0.001
      if (animar) {
        const f = 1 - Math.exp(-dt * 12)
        peso += (+seguir - peso) * f
        if (alvo) guia = guia.map((v, i) => v + (alvo[i] - v) * f)
        if (!seguir && peso < 0.001) peso = 0
      }
      if (tocando) instante = (instante + dt * velocidade) % duracao
      if (tocando || animar) desenhar()
    }
    requestAnimationFrame(quadro)
  }

  for (const el of todos('[data-versao]'))
    el.onclick = () => {
      selecionar(el.dataset.versao)
      desenhar()
    }
  for (const el of todos('[data-gesto]'))
    el.onclick = () => {
      escolher(el.dataset.gesto)
      tocar(true)
      desenhar()
    }
  for (const el of palcos) {
    el.querySelector('button').onclick = () => {
      selecionar(versao === 'todas' ? el.dataset.id : 'todas')
      desenhar()
    }
    function seguir(e) {
      const rect = el.getBoundingClientRect()
      const pos = (x) => Math.max(-1, Math.min(1, x))
      alvo = [
        pos(((e.clientX - rect.left) / rect.width - 0.5) * 2.6),
        pos(((e.clientY - rect.top) / rect.height - 0.36) * 2.7),
      ]
      toque = performance.now()
    }
    el.onpointerdown = (e) => {
      if (e.target.closest('button')) return
      el.setPointerCapture(e.pointerId)
      arrastando = true
      seguir(e)
    }
    el.onpointermove = (e) => {
      if (arrastando || e.pointerType === 'mouse') seguir(e)
    }
    el.onlostpointercapture = () => {
      arrastando = false
    }
  }
  botao.onclick = () => tocar(!tocando)
  $('#inicio').onclick = () => {
    instante = 0
    desenhar()
  }
  tempo.oninput = () => {
    tocar(false)
    instante = duracao * (tempo.value / 10000)
    desenhar()
  }
  $('#velocidade').onclick = (e) => {
    velocidade = velocidade === 0.25 ? 1 : velocidade / 2
    const texto = String(velocidade).replace('.', ',') + '×'
    e.currentTarget.textContent = texto
    e.currentTarget.setAttribute('aria-label', 'Velocidade de reprodução ' + texto)
  }
  camera.oninput = () => {
    $('#centro').textContent = camera.value + '°'
    desenhar()
  }
  $('#centro').onclick = () => {
    camera.value = 0
    camera.oninput()
  }
  $('#foto').onclick = () => dialog.showModal()
  $('#fechar').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  window.addEventListener('keydown', (e) => {
    if (dialog.open || ['INPUT', 'BUTTON'].includes(e.target.tagName)) return
    if (e.code === 'Space') {
      e.preventDefault()
      tocar(!tocando)
    }
    const id = e.key.toUpperCase()
    if (['A', 'B', 'C'].includes(id)) {
      selecionar(id)
      desenhar()
    }
  })
  function adaptar() {
    selecionar(foco3D || celular.matches ? 'C' : 'todas')
    desenhar()
  }
  celular.addEventListener('change', adaptar)
  window.addEventListener('pageshow', desenhar)
  for (const tela of telas) {
    tela.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      $('#estado span').textContent = 'Retomando a animação…'
      $('#estado').hidden = false
    })
    tela.addEventListener('webglcontextrestored', () => location.reload())
  }
  escolher('todos')
  tocar(tocando)
  adaptar()
  $('#estado').hidden = true
  ultimo = performance.now()
  requestAnimationFrame(quadro)
}

montar().catch((e) => {
  console.error(e)
  $('#estado span').textContent = 'Não foi possível iniciar o 3D. Você ainda pode assistir ao vídeo.'
})
